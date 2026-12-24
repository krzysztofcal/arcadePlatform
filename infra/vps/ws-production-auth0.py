"""OWNER supplies an inert input locally. Only the approved catalog promotes it."""
import fcntl
import getpass
import importlib.util
import os
import pwd
from pathlib import Path
import re
import stat
import subprocess
import sys
import warnings

# Installed alongside the existing root-owned file primitives by stage-vps-admin.sh.
_spec = importlib.util.spec_from_file_location('secure', Path(__file__).with_name('prepare-ws-preview-v3.py'))
secure = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(secure)
require = secure.require

SOURCE = 'etc/arcadeplatform/ws-production-auth0.credential'
DROP = 'etc/systemd/system/ws-server.service.d/70-auth0-deletion.conf'
LOCK = 'opt/ws-server/.deploy-maintenance.lock'
UNIT = 'ws-server.service'
DOMAIN = 'dev-v3trcqzgd3b2xceh.eu.auth0.com'
CONFIG = (f'[Service]\nLoadCredential=arcade-auth0-deletion:/{SOURCE}\n'
          f'Environment=AUTH_FACEBOOK_AUTH0_ISSUER=https://{DOMAIN}/\n'
          f'Environment=AUTH_FACEBOOK_AUTH0_STAGE_RETIRED={DOMAIN}\n').encode()


def command(*args):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                          text=True, timeout=30, env={'PATH': '/usr/bin:/bin'}).stdout.strip()


def preflight():
    def prop(unit, key):
        return command('/usr/bin/systemctl', 'show', unit, '-p', key, '--value')

    require(prop(UNIT, 'User') == 'arcade' and prop(UNIT, 'ActiveState') == 'active'
            and prop(UNIT, 'NeedDaemonReload') == 'no'
            and prop('ws-server-preview.service', 'User') == 'arcade-preview', 'service_identity')
    prod_uid = pwd.getpwnam('arcade').pw_uid
    preview_uid = pwd.getpwnam('arcade-preview').pw_uid
    require(prod_uid != preview_uid and min(prod_uid, preview_uid) > 0, 'shared_service_identity')
    for unit, uid in ((UNIT, prod_uid), ('ws-server-preview.service', preview_uid)):
        pid = prop(unit, 'MainPID')
        if unit != UNIT and pid == '0':
            continue
        require(re.fullmatch(r'[1-9][0-9]*', pid) and Path('/proc', pid).stat().st_uid == uid, 'running_identity')
    require(int(command('/usr/bin/systemctl', '--version').split()[1]) >= 247, 'systemd_version')
    require(command('/usr/local/sbin/arcade-ws-production-env-preflight') == 'PASS LIVE Redis V3 prod',
            'production_preflight')


def validate(data):
    require(re.fullmatch(rb'[A-Za-z0-9_-]{32}\n[A-Za-z0-9_-]{43,128}\n', data), 'invalid_pair')


def inputs(files, run):
    require(re.fullmatch(r'[1-9][0-9]{0,19}', run), 'invalid_run')
    pending = files.boundary / ('run/arcade-auth0-' + run + '.pending')
    receipt = files.boundary / ('var/lib/arcade-admin/auth0-' + run)
    files.parents(pending)
    files.parents(receipt)
    require(not os.path.lexists(receipt), 'consumed')
    return pending, receipt


def deposit(files, run):
    pending, _ = inputs(files, run)
    require(sys.stdin.isatty() and not os.path.lexists(pending), 'private_terminal_required')
    # Never accept getpass's fallback to an echoed prompt.
    warnings.simplefilter('error', getpass.GetPassWarning)
    confirmation = getpass.getpass('Confirm Stage retired by entering ' + DOMAIN + ': ')
    require(confirmation == DOMAIN, 'stage_not_retired')
    client = getpass.getpass('Account Deletion M2M Client ID: ')
    secret = getpass.getpass('Account Deletion M2M Client Secret: ')
    data = (client + '\n' + secret + '\n').encode()
    validate(data)
    with pending.open('xb') as stream:
        files.check_fd(stream.fileno(), 0o600)
        stream.write(data)


def apply(files, run, check=preflight):
    pending, receipt = inputs(files, run)
    root = files.boundary
    source, drop, lock = root / SOURCE, root / DROP, root / LOCK
    files.parents(source)
    files.parents(drop)
    with os.fdopen(os.open(lock, os.O_RDONLY | os.O_NONBLOCK | os.O_NOFOLLOW), 'rb') as stream:
        fcntl.flock(stream, fcntl.LOCK_EX | fcntl.LOCK_NB)
        meta = os.fstat(stream.fileno())
        require(stat.S_ISREG(meta.st_mode) and meta.st_nlink == 1
                and os.path.samestat(meta, lock.lstat()), 'invalid_lock')
        data = files.read(pending, 0o600)
        validate(data)
        replacing = os.path.lexists(source)
        require(replacing == os.path.lexists(drop), 'partial_state')
        allowed = None
        if replacing:
            old = files.read(source, 0o600)
            validate(old)
            require(old[:32] == data[:32] and files.read(drop, 0o644) == CONFIG, 'drift')
            allowed = {secure.digest(old)}
        check()
        # A partial run stays consumed. Install the required source before its reference.
        with receipt.open('xb') as marker:
            marker.write(b'promotion attempted\n')
            marker.flush()
            os.fsync(marker.fileno())
        files.sync_dir(receipt.parent)
        pending.unlink()
        files.atomic(source, data, 0o600, allowed)
        if not replacing:
            files.atomic(drop, CONFIG, 0o644)
        require(files.read(source, 0o600) == data and files.read(drop, 0o644) == CONFIG, 'readback')


if __name__ == '__main__':
    try:
        os.umask(0o077)
        require(os.geteuid() == os.getegid() == 0 and len(sys.argv) == 3, 'invalid_call')
        action, run_id = sys.argv[1:]
        require(action in ('deposit', 'apply'), 'invalid_action')
        if action == 'deposit':
            deposit(secure.SecureFiles(), run_id)
            print('input_staged_only')
        else:
            require(os.getenv('SUDO_USER') == 'arcade-admin' and not sys.stdin.isatty(), 'catalog_only')
            apply(secure.SecureFiles(), run_id)
            print('production auth0_staged restart=no reload=no')
    except (Exception, KeyboardInterrupt):
        sys.exit('STOP: inspect protected state before any new request')
