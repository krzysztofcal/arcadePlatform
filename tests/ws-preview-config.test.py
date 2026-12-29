"""Fundamental configuration/rollback tests; only unprivileged temporary fixtures."""
import fcntl
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import unittest
import base64

spec = importlib.util.spec_from_file_location('preview_config', Path(__file__).parents[1] / 'infra/vps/prepare-ws-preview-v3.py')
config = importlib.util.module_from_spec(spec)
spec.loader.exec_module(config)

BASE = b'''# preserve original comments
SUPABASE_STAGE_PROJECT_REF=krydukthwdvccggbyjfw
SUPABASE_URL=https://krydukthwdvccggbyjfw.supabase.co
SUPABASE_DB_URL=postgres://postgres.krydukthwdvccggbyjfw@aws-0-eu-west-3.pooler.supabase.com/postgres
POKER_WS_INTERNAL_TOKEN=fixture-internal
WS_AUTHORITATIVE_JOIN_ENABLED=1
PORT=3001
UNRELATED_VALUE="preserve=a=b"
'''
CREDS = {'UPSTASH_REDIS_REST_URL': 'https://fixture.upstash.io', 'UPSTASH_REDIS_REST_TOKEN': 'fixture-token'}


class Preparation(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.env = self.root / 'env'
        self.helper = self.root / 'helper'
        self.backup = self.root / 'backup'
        self.env.write_bytes(BASE)
        self.env.chmod(0o600)
        self.helper.write_bytes(b'old helper')
        self.helper.chmod(0o755)
        self.files = config.SecureFiles(os.getuid(), os.getgid(), self.root)
        self.sentinel = self.root / 'production-do-not-touch'
        self.sentinel.write_bytes(b'unchanged')

    def run_operation(self, rollback=False, files=None, credentials=None):
        return config.transaction(self.env, self.helper, self.backup, b'new helper',
                                  CREDS if credentials is None else credentials,
                                  rollback=rollback, files=files or self.files)

    def test_apply_repeat_and_rollback_repeat_preserve_original(self):
        self.assertEqual(self.run_operation(), 'complete')
        first = self.env.read_bytes()
        manifest = (self.backup / 'manifest.json').read_bytes()
        self.assertEqual(self.run_operation(), 'complete')
        self.assertEqual(self.env.read_bytes(), first)
        self.assertEqual((self.backup / 'manifest.json').read_bytes(), manifest)
        values = config.parse_env(first)
        self.assertEqual(values['ACCOUNT_DELETION_ENABLED'], '0')
        self.assertEqual(values['XP_KEY_NS'], 'kcswh:stage:xp:v3')
        self.assertEqual(values['UNRELATED_VALUE'], 'preserve=a=b')
        self.assertEqual((self.backup / 'env.before').read_bytes(), BASE)
        for filename in ('env.before', 'helper.before', 'manifest.json', 'operation.lock'):
            self.assertEqual((self.backup / filename).stat().st_mode & 0o777, 0o600)
        self.assertEqual(self.backup.stat().st_mode & 0o777, 0o700)
        self.assertEqual(self.run_operation(rollback=True), 'rolled_back')
        self.assertEqual(self.run_operation(rollback=True), 'rolled_back')
        self.assertEqual(self.env.read_bytes(), BASE)
        self.assertEqual(self.helper.read_bytes(), b'old helper')
        self.assertEqual(self.sentinel.read_bytes(), b'unchanged')

    def test_interruption_between_live_files_resumes_without_new_backup(self):
        outer = self

        class Interrupted(config.SecureFiles):
            def atomic(self, path, *args, **kwargs):
                super().atomic(path, *args, **kwargs)
                if path == outer.env:
                    raise OSError('injected termination after first replace')

        interrupted = Interrupted(os.getuid(), os.getgid(), self.root)
        with self.assertRaises(OSError):
            self.run_operation(files=interrupted)
        self.assertEqual(self.helper.read_bytes(), b'old helper')
        self.assertEqual(json.loads((self.backup / 'manifest.json').read_bytes())['phase'], 'prepared')
        self.assertEqual(self.run_operation(), 'complete')
        self.assertEqual((self.backup / 'env.before').read_bytes(), BASE)
        self.assertEqual(self.helper.read_bytes(), b'new helper')

    def test_interrupted_operation_can_be_rolled_back_directly(self):
        self.run_operation()
        self.helper.write_bytes(b'old helper')
        self.assertEqual(self.run_operation(rollback=True), 'rolled_back')
        self.assertEqual(self.env.read_bytes(), BASE)

    def test_changed_target_backup_or_requested_credentials_are_no_go(self):
        self.run_operation()
        original = self.env.read_bytes()
        self.env.write_bytes(original + b'OPERATOR_EDIT=keep\n')
        with self.assertRaises(config.Refused):
            self.run_operation(rollback=True)
        self.assertTrue(self.env.read_bytes().endswith(b'OPERATOR_EDIT=keep\n'))
        self.env.write_bytes(original)
        with self.assertRaises(config.Refused):
            self.run_operation(credentials={**CREDS, 'UPSTASH_REDIS_REST_TOKEN': 'different'})
        (self.backup / 'env.before').write_bytes(b'corrupt')
        with self.assertRaises(config.Refused):
            self.run_operation(rollback=True)
        self.assertEqual(self.env.read_bytes(), original)

    def test_symlinks_and_hardlinks_are_rejected_without_touching_target(self):
        self.env.unlink()
        self.env.symlink_to(self.sentinel)
        with self.assertRaises((OSError, config.Refused)):
            self.run_operation()
        self.assertEqual(self.sentinel.read_bytes(), b'unchanged')
        self.env.unlink()
        os.link(self.sentinel, self.env)
        self.env.chmod(0o600)
        with self.assertRaises(config.Refused):
            self.run_operation()
        self.assertFalse(self.backup.exists())

    def test_unsafe_parent_and_bad_mode_fail_before_backup(self):
        self.root.chmod(0o770)
        with self.assertRaises(config.Refused):
            self.run_operation()
        self.root.chmod(0o700)
        self.env.chmod(0o644)
        with self.assertRaises(config.Refused):
            self.run_operation()
        self.env.chmod(0o600)
        with self.assertRaises(config.Refused):
            self.run_operation(files=config.SecureFiles(os.getuid() + 1, os.getgid(), self.root))
        self.assertFalse(self.backup.exists())

    def test_concurrent_operation_is_rejected(self):
        self.run_operation()
        with (self.backup / 'operation.lock').open('r+b') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            with self.assertRaises(BlockingIOError):
                self.run_operation()

    def test_render_refuses_duplicates_other_stage_activation_and_key_changes(self):
        for original in (BASE + b'PORT=3001\n', BASE.replace(b'krydukthwdvccggbyjfw', b'other-project'),
                         BASE + b'ACCOUNT_DELETION_ENABLED=1\n', BASE + b'UPSTASH_REDIS_REST_TOKEN=different\n',
                         BASE + b'XP_KEY_NS=kcswh:prod:xp:v3\n'):
            with self.assertRaises(config.Refused):
                config.render_env(original, CREDS)
        for credentials in ({**CREDS, 'UPSTASH_REDIS_REST_URL': 'https://fixture.upstash.io.evil.invalid'},
                            {**CREDS, 'UPSTASH_REDIS_REST_URL': 'http://fixture.upstash.io'},
                            {**CREDS, 'UPSTASH_REDIS_REST_URL': 'https://fixture.upstash.io/\n#'},
                            {**CREDS, 'UPSTASH_REDIS_REST_TOKEN': 'bad\nvalue'}):
            with self.assertRaises(config.Refused):
                config.render_env(BASE, credentials)


window_spec = importlib.util.spec_from_file_location('window', Path(__file__).parents[1] / 'infra/vps/stage-deletion-window.py')
window = importlib.util.module_from_spec(window_spec)
window_spec.loader.exec_module(window)


class DeletionWindow(unittest.TestCase):
    run_operation = Preparation.run_operation
    def setUp(self):
        Preparation.setUp(self)
        self.run_operation()
        self.env.write_bytes(self.env.read_bytes() + b'ACCOUNT_DELETION_AVATAR_TRACKING_ENABLED=1\n')
        record = json.loads((self.backup / 'manifest.json').read_bytes())
        record['desired']['env'] = config.digest(self.env.read_bytes())
        (self.backup / 'manifest.json').write_text(json.dumps(record))
        self.before = self.env.read_bytes()
        self.window = self.root / 'window'
        self.helper.write_bytes(b'new helper')
        self.old = window.OLD_HELPER
        window.OLD_HELPER = config.digest(b'new helper')
        self.addCleanup(setattr, window, 'OLD_HELPER', self.old)

    def action(self, operation, files=None):
        return window.operate(operation, self.env, self.helper, self.backup / 'manifest.json',
                              self.window, b'window helper', files or self.files)

    def test_reviewed_helper_pins_match_bundle(self):
        helper_bytes = (Path(__file__).parents[1] / 'infra/vps/ws-preview-env-preflight.v3-pinned.mjs').read_bytes()
        self.assertEqual(config.digest(helper_bytes), config.HELPER_SHA256)
        self.assertEqual(config.digest(helper_bytes), window.HELPER_SHA256)

    def test_window_baseline_on_restore_and_drift(self):
        self.assertEqual(self.action('dry-run'), 'baseline')
        self.assertFalse(self.window.exists())
        with self.assertRaises(window.secure.Refused): self.action('activate')
        self.assertEqual(self.action('prepare'), 'prepared')
        self.assertEqual(self.env.read_bytes(), self.before)
        self.assertEqual(self.action('activate'), 'on')
        self.assertEqual(self.action('verify'), 'on')
        values = config.parse_env(self.env.read_bytes())
        self.assertEqual(values['ACCOUNT_DELETION_ENABLED'], '1')
        self.assertEqual(values['ACCOUNT_DELETION_AVATAR_TRACKING_MARKER'], window.MARKER)
        self.assertEqual(values['UPSTASH_REDIS_REST_TOKEN'], CREDS['UPSTASH_REDIS_REST_TOKEN'])
        on = self.env.read_bytes()
        self.env.write_bytes(on + b'DRIFT=1\n')
        with self.assertRaises(window.secure.Refused): self.action('restore')
        self.env.write_bytes(on)
        self.assertEqual(self.action('restore'), 'off')
        self.assertEqual(self.env.read_bytes(), self.before)
        self.assertEqual(self.action('restore'), 'off')

    def test_window_interrupted_activation_resumes_or_restores(self):
        self.action('prepare')
        outer = self
        class Interrupted(config.SecureFiles):
            def atomic(self, path, *args, **kwargs):
                super().atomic(path, *args, **kwargs)
                if path == outer.env: raise OSError('fixture interruption')
        with self.assertRaises(OSError):
            self.action('activate', Interrupted(os.getuid(), os.getgid(), self.root))
        with self.assertRaises(window.secure.Refused): self.action('verify')
        self.assertEqual(self.action('activate'), 'on')
        self.assertEqual(self.action('restore'), 'off')
        self.assertEqual(self.env.read_bytes(), self.before)

    def test_window_interrupted_restore_refuses_verify_then_restores_exact_off(self):
        self.action('prepare')
        self.action('activate')
        original_hash = config.digest(self.before)
        outer = self
        class Interrupted(config.SecureFiles):
            def atomic(self, path, *args, **kwargs):
                super().atomic(path, *args, **kwargs)
                if path == outer.env: raise OSError('fixture interruption after OFF replace')
        with self.assertRaises(OSError):
            self.action('restore', Interrupted(os.getuid(), os.getgid(), self.root))
        self.assertEqual(json.loads((self.window / 'manifest.json').read_bytes())['phase'], 'restoring')
        self.assertEqual(config.digest(self.env.read_bytes()), original_hash)
        with self.assertRaises(window.secure.Refused): self.action('verify')
        self.assertEqual(self.action('restore'), 'off')
        self.assertEqual(self.action('verify'), 'off')
        self.assertEqual(config.digest(self.env.read_bytes()), original_hash)

    def test_window_foreign_environment_and_permissions(self):
        for source in (self.before.replace(b'kcswh:stage:xp:v3', b'kcswh:prod:xp:v3'),
                       self.before.replace(b'krydukthwdvccggbyjfw', b'foreign')):
            with self.assertRaises(window.secure.Refused): window.render_on(source)
        self.root.chmod(0o770)
        with self.assertRaises(config.Refused): self.action('prepare')

    def test_window_prepare_interruption_preserves_off_and_resumes(self):
        outer = self
        class Interrupted(config.SecureFiles):
            def atomic(self, path, *args, **kwargs):
                super().atomic(path, *args, **kwargs)
                if path == outer.helper: raise OSError('fixture interruption')
        with self.assertRaises(OSError):
            self.action('prepare', Interrupted(os.getuid(), os.getgid(), self.root))
        self.assertEqual(self.env.read_bytes(), self.before)
        with self.assertRaises(window.secure.Refused): self.action('activate')
        self.assertEqual(self.action('prepare'), 'prepared')
        self.assertEqual(self.action('verify'), 'prepared')


# Production has its own fixed operator; only filesystem primitives are shared.
prod_spec = importlib.util.spec_from_file_location('prod_window', Path(__file__).parents[1] / 'infra/vps/production-deletion-window.py')
prod = importlib.util.module_from_spec(prod_spec)
prod_spec.loader.exec_module(prod)


def service_key(project='otbqfijerkieoxwpxjnm', role='service_role'):
    payload = base64.urlsafe_b64encode(json.dumps({'ref': project, 'role': role, 'exp': 4102444800}).encode()).decode().rstrip('=')
    return 'eyJhbGciOiJIUzI1NiJ9.' + payload + '.synthetic-signature'


class ProductionDeletionWindow(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.env, self.helper = self.root / 'env', self.root / 'helper'
        self.approval, self.directory = self.root / 'approval', self.root / 'window'
        self.before = BASE.replace(b'krydukthwdvccggbyjfw', b'otbqfijerkieoxwpxjnm').replace(b'SUPABASE_STAGE_PROJECT_REF=', b'FIXTURE_PROJECT_REF=').replace(b'PORT=3001', b'PORT=3000') + b'ACCOUNT_DELETION_ENABLED=0\nXP_REDIS_VERSION=3\nXP_REDIS_ENV=prod\nXP_KEY_NS=kcswh:prod:xp:v3\nUPSTASH_REDIS_REST_URL=https://fixture.upstash.io\nUPSTASH_REDIS_REST_TOKEN=fixture-token\n'
        self.before += ('SUPABASE_SERVICE_ROLE_KEY=' + service_key() + '\n').encode()
        self.env.write_bytes(self.before); self.env.chmod(0o600)
        self.old = b'fixture old protected production helper'
        self.helper.write_bytes(self.old); self.helper.chmod(0o755)
        self.previous_pin = prod.OLD_HELPER
        prod.OLD_HELPER = config.digest(self.old)
        self.addCleanup(setattr, prod, 'OLD_HELPER', self.previous_pin)
        # Actual preflight's old-helper pin is fixed; anchor pins the real reviewed hash.
        self.record = {'version':1,'phase':'committed','after':{'prod':config.digest(self.before),'helper':prod.OLD_HELPER}}
        self.approval.write_text(json.dumps(self.record)); self.approval.chmod(0o600)
        self.files = prod.secure.SecureFiles(os.getuid(), os.getgid(), self.root)
        self.new = (Path(__file__).parents[1] / 'infra/vps/ws-production-env-preflight.mjs').read_bytes()

    def action(self, mode, files=None):
        return prod.operate(mode,self.env,self.helper,self.approval,self.directory,self.new,files or self.files)

    def preflight(self, good=True, live=True):
        import subprocess
        # The old helper bytes are synthetic; the approved baseline record is protected,
        # while the new helper/module hash and all configuration derivation are real.
        script = """import {runPreflight} from './infra/vps/ws-production-env-preflight.mjs';
const [envFile,directory,anchor,helper,boundary]=process.argv.slice(1);
try {runPreflight({envFile,allowTestUid:true,requireRedisV3:true,queryRedisV3:()=>process.argv[6]==='1',querySystemIdentifier:()=> '7575202818581710058',protection:{directory,anchor,helper,boundary,legacyHelperHash:process.argv[7]}});process.exit(0);}catch {process.exit(1);}"""
        result = subprocess.run(['node','--input-type=module','-e',script,str(self.env),str(self.directory),str(self.approval),str(self.helper),str(self.root),'1' if live else '0',prod.LEGACY_WINDOW_HELPER],cwd=Path(__file__).parents[1],capture_output=True)
        self.assertEqual(result.returncode,0 if good else 1)

    def test_off_on_exact_restore_and_only_two_keys_change(self):
        self.assertEqual(self.action('dry-run'),'baseline'); self.assertFalse(self.directory.exists())
        self.assertEqual(self.action('prepare'),'prepared'); self.assertEqual(self.env.read_bytes(),self.before)
        self.preflight()
        self.assertEqual(self.action('activate'),'on'); self.preflight(); self.preflight(False,live=False)
        before, after = config.parse_env(self.before),config.parse_env(self.env.read_bytes())
        changed={key for key in before.keys()|after.keys() if before.get(key)!=after.get(key)}
        self.assertEqual(changed,{'ACCOUNT_DELETION_ENABLED','ACCOUNT_DELETION_AVATAR_TRACKING_MARKER'})
        self.assertEqual(self.action('activate'),'on'); self.assertEqual(self.action('restore'),'off')
        self.assertEqual(self.env.read_bytes(),self.before); self.preflight()
        self.assertEqual(self.action('restore'),'off')

    def test_missing_manifest_drift_and_forged_on_hash_are_denied(self):
        self.env.write_bytes(prod.render_on(self.before)); self.preflight(False)
        with self.assertRaises(prod.secure.Refused): self.action('activate')
        self.env.write_bytes(self.before); self.action('prepare'); self.action('activate')
        legitimate=self.env.read_bytes(); self.env.write_bytes(legitimate+b'OTHER=changed\n'); self.preflight(False)
        with self.assertRaises(prod.secure.Refused): self.action('restore')
        record=json.loads((self.directory/'manifest.json').read_text()); record['on']=config.digest(self.env.read_bytes())
        (self.directory/'manifest.json').write_text(json.dumps(record)); self.preflight(False)
        with self.assertRaises(prod.secure.Refused): self.action('verify')

    def test_interrupted_activation_and_restore_fail_closed_then_resume(self):
        self.action('prepare')
        outer=self
        class Interrupted(prod.secure.SecureFiles):
            def atomic(self,path,*args,**kwargs):
                super().atomic(path,*args,**kwargs)
                if path==outer.env: raise OSError('fixture response loss after replace')
        files=Interrupted(os.getuid(),os.getgid(),self.root)
        for mode,terminal in [('activate','on'),('restore','off')]:
            with self.assertRaises(OSError): self.action(mode,files)
            with self.assertRaises(prod.secure.Refused): self.action('verify')
            self.preflight(False)
            self.assertEqual(self.action(mode),terminal); self.preflight()
        self.assertEqual(config.digest(self.env.read_bytes()),config.digest(self.before))

    def test_foreign_environment_unsafe_paths_and_lock_are_denied(self):
        self.env.write_bytes(self.before.replace(b'kcswh:prod:xp:v3',b'kcswh:stage:xp:v3'))
        with self.assertRaises(prod.secure.Refused): self.action('prepare')
        self.env.write_bytes(self.before); self.env.chmod(0o644)
        with self.assertRaises(prod.secure.Refused): self.action('prepare')
        self.env.chmod(0o600); self.action('prepare')
        with (self.directory/'operation.lock').open('r+b') as lock:
            fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
            with self.assertRaises(BlockingIOError): self.action('activate')
        saved=self.directory/'env.before'; saved.unlink(); saved.symlink_to(self.env)
        self.preflight(False)
        with self.assertRaises((OSError,prod.secure.Refused)): self.action('activate')

    def test_interrupted_helper_install_stays_off_and_resumes(self):
        outer=self
        class Interrupted(prod.secure.SecureFiles):
            def atomic(self,path,*args,**kwargs):
                super().atomic(path,*args,**kwargs)
                if path==outer.helper: raise OSError('fixture helper install interrupted')
        with self.assertRaises(OSError): self.action('prepare',Interrupted(os.getuid(),os.getgid(),self.root))
        self.assertEqual(self.env.read_bytes(),self.before); self.preflight(False)
        with self.assertRaises(prod.secure.Refused): self.action('activate')
        self.assertEqual(self.action('prepare'),'prepared'); self.preflight()

    def test_reviewed_bundle_pins(self):
        self.assertEqual(config.digest(self.new),prod.HELPER_SHA256)
        self.assertEqual(config.digest((Path(__file__).parents[1]/'infra/vps/prepare-ws-preview-v3.py').read_bytes()),prod.SECURE_SHA256)

    def credential_fixture(self):
        self.before = b''.join(line for line in self.before.splitlines(keepends=True)
                               if not line.startswith(b'SUPABASE_SERVICE_ROLE_KEY='))
        self.env.write_bytes(self.before)
        self.record['after']['prod'] = config.digest(self.before)
        self.approval.write_text(json.dumps(self.record))
        self.action('prepare')
        legacy = b'previous reviewed Production window preflight'
        previous = prod.LEGACY_WINDOW_HELPER
        prod.LEGACY_WINDOW_HELPER = config.digest(legacy)
        self.addCleanup(setattr, prod, 'LEGACY_WINDOW_HELPER', previous)
        parent = json.loads((self.directory/'manifest.json').read_text())
        parent.update(helper=prod.LEGACY_WINDOW_HELPER, phase='on')
        (self.directory/'manifest.json').write_text(json.dumps(parent))
        self.helper.write_bytes(legacy)
        self.env.write_bytes(prod.render_on(self.before))
        self.historical = {p: p.read_bytes() for p in [self.approval,self.directory/'manifest.json',self.directory/'env.before',self.directory/'helper.before']}

    def install_credential(self, files=None, key=None, verifier=None):
        return prod.operate('prepare-service-role', self.env, self.helper,self.approval,self.directory,self.new,
                            files or self.files, {prod.SERVICE_KEY: key or service_key()}, verifier or (lambda value: None))

    def test_service_role_upgrade_preserves_anchor_and_restores_off_with_key(self):
        self.credential_fixture()
        self.preflight(False)
        unchanged=self.env.read_bytes()
        self.assertEqual(prod.operate('dry-run-service-role',self.env,self.helper,self.approval,self.directory,self.new,
                                     self.files,{prod.SERVICE_KEY:service_key()},lambda key: None),'service-role-ready')
        self.assertEqual(self.env.read_bytes(),unchanged)
        self.assertFalse((self.directory/'service-role.json').exists())
        self.assertFalse((self.directory/'service-role.env').exists())
        self.assertEqual(self.install_credential(), 'on'); self.preflight()
        self.assertEqual(self.install_credential(), 'on')
        for path, source in self.historical.items(): self.assertEqual(path.read_bytes(), source)
        self.assertEqual(self.action('restore'), 'off'); self.preflight()
        expected=self.before+('SUPABASE_SERVICE_ROLE_KEY='+service_key()+'\n').encode()
        self.assertEqual(self.env.read_bytes(), expected)
        self.assertEqual(self.action('activate'), 'on'); self.preflight()
        values=config.parse_env(self.env.read_bytes())
        self.assertEqual(values[prod.SERVICE_KEY], service_key())
        self.assertEqual(values['UPSTASH_REDIS_REST_TOKEN'],'fixture-token')
        for path, source in self.historical.items(): self.assertEqual(path.read_bytes(), source)

    def test_service_role_wrong_identity_provider_denial_and_missing_key_on_fail_closed(self):
        self.before=b''.join(line for line in self.before.splitlines(keepends=True)
                             if not line.startswith(b'SUPABASE_SERVICE_ROLE_KEY='))
        self.env.write_bytes(self.before)
        self.record['after']['prod']=config.digest(self.before)
        self.approval.write_text(json.dumps(self.record))
        self.action('prepare')
        with self.assertRaisesRegex(prod.secure.Refused,'invalid_service_role_format'): self.action('activate')
        state=json.loads((self.directory/'manifest.json').read_text())
        state['phase']='on'
        (self.directory/'manifest.json').write_text(json.dumps(state))
        self.env.write_bytes(prod.render_on(self.before)); self.preflight(False)
        # Rebuild only the synthetic fixture, then exercise historical-helper upgrade.
        import shutil
        shutil.rmtree(self.directory)
        self.env.write_bytes(self.before); self.helper.write_bytes(self.old)
        self.credential_fixture()
        with self.assertRaises(prod.secure.Refused): self.action('activate')
        for key in [service_key(project='krydukthwdvccggbyjfw'), service_key(role='anon'), 'not-a-credential']:
            with self.assertRaises(prod.secure.Refused): self.install_credential(key=key)
        def denied(key): raise prod.secure.Refused('provider_denied_fixture')
        with self.assertRaises(prod.secure.Refused): self.install_credential(verifier=denied)
        self.assertFalse((self.directory/'service-role.json').exists())

    def test_service_role_interrupted_helper_env_and_restore_resume_without_losing_backups(self):
        self.credential_fixture()
        outer=self
        class Interrupted(prod.secure.SecureFiles):
            fail_path=None
            def atomic(self,path,*args,**kwargs):
                super().atomic(path,*args,**kwargs)
                if path==self.fail_path: raise OSError('fixture interruption after atomic replace')
        files=Interrupted(os.getuid(),os.getgid(),self.root)
        for target in [self.helper,self.env]:
            files.fail_path=target
            with self.assertRaises(OSError): self.install_credential(files)
            self.preflight(False)
        self.assertEqual(self.install_credential(),'on'); self.preflight()
        files.fail_path=self.env
        with self.assertRaises(OSError): self.action('restore',files)
        self.preflight(False)
        self.assertEqual(self.action('restore'),'off'); self.preflight()
        for path,source in self.historical.items(): self.assertEqual(path.read_bytes(),source)

    def test_service_role_secret_or_env_drift_and_unsafe_permissions_are_denied(self):
        self.credential_fixture(); self.install_credential()
        secret=self.directory/'service-role.env'
        original=secret.read_bytes()
        secret.write_bytes(original.replace(b'synthetic-signature',b'changed-signature'))
        self.preflight(False)
        with self.assertRaises(prod.secure.Refused): self.action('verify')
        secret.write_bytes(original)
        secret.chmod(0o644); self.preflight(False)
        with self.assertRaises(prod.secure.Refused): self.action('verify')
        secret.chmod(0o600)
        self.env.write_bytes(self.env.read_bytes()+b'EXTRA=changed\n'); self.preflight(False)
        with self.assertRaises(prod.secure.Refused): self.action('restore')


# Isolation tests use only temporary paths, synthetic public material and fake commands.
isolation_spec = importlib.util.spec_from_file_location('preview_isolation', Path(__file__).parents[1] / 'infra/vps/ws-preview-isolation.py')
isolation = importlib.util.module_from_spec(isolation_spec)
isolation_spec.loader.exec_module(isolation)


class PreviewIsolation(unittest.TestCase):
    def setUp(self):
        from types import SimpleNamespace
        from unittest.mock import patch
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        root = Path(self.tmp.name)
        self.stop_error = False
        self.stop_completes = True
        self.stop_leaves_children = False
        self.policy_input = None
        outer = self

        class Fixture(isolation.Isolation):
            def clean_accounts(self):
                pass

            def old_runtime(self):
                return None

            def run(self, argv, expected=(0,), data=None):
                outer.calls.append(argv)
                if argv == ['/usr/bin/systemctl', 'stop', isolation.UNIT]:
                    if outer.stop_error:
                        raise isolation.secure.Refused('command_failed')
                    if outer.stop_completes:
                        outer.active = 'inactive'
                    (self.cgroup / 'cgroup.events').write_text('populated ' + ('1' if outer.stop_leaves_children else '0'))
                    return ''
                if 'KillMode' in argv:
                    return 'LoadState=loaded\nKillMode=control-group\nControlGroup=/system.slice/ws-server-preview.service'
                if argv == ['/usr/sbin/visudo', '-c', '-f', '-']:
                    outer.policy_input = data
                    return ''
                if 'ActiveState' in argv:
                    return 'ActiveState=' + outer.active + '\nMainPID=' + ('0' if outer.active == 'inactive' else '123') + '\nLoadState=loaded'
                if 'SupplementaryGroups' in argv:
                    return '\n'.join(k + '=' + v for k, v in {
                        'User':'arcade-preview', 'Group':'arcade-preview', 'SupplementaryGroups':'',
                        'NoNewPrivileges':'yes', 'ProtectSystem':'strict', 'ProtectHome':'yes',
                        'PrivateTmp':'yes', 'ReadWritePaths':'', 'AmbientCapabilities':'', 'DynamicUser':'no',
                        'CapabilityBoundingSet':'', 'WorkingDirectory':str(self.base / 'ws-server')}.items())
                if 'ExecStartEx' in argv:
                    return 'ExecStartEx={ path=/usr/bin/node ; argv[]=/usr/bin/node server.mjs ; flags= ; pid=0 }'
                if 'BindPaths' in argv:
                    return '\n'.join(k + '=' for k in ['BindPaths', 'BindReadOnlyPaths', 'StateDirectory',
                        'RuntimeDirectory', 'CacheDirectory', 'LogsDirectory', 'ConfigurationDirectory', 'RootDirectory', 'RootImage'])
                if 'DropInPaths' in argv:
                    return '/etc/systemd/system/ws-server-preview.service.d/99-preview-isolation.conf' if any(p.exists() for p in self.targets) else ''
                if '-T' in argv:
                    return '\n'.join(k + ' ' + v for k, v in {
                        'authorizedkeysfile':'.ssh/authorized_keys .ssh/authorized_keys2', 'authorizedkeyscommand':'none',
                        'trustedusercakeys':'none', 'kbdinteractiveauthentication':'no', 'hostbasedauthentication':'no',
                        'strictmodes':'yes', 'pubkeyauthentication':'yes'}.items())
                if '-G' in argv:
                    return str(outer.accounts[argv[-1]].pw_gid)
                if 'EnvironmentFiles' in argv:
                    return str(self.base / '.env.preview') + ' (ignore_errors=no)'
                if '-U' in argv:
                    if argv[-1] == isolation.RUNTIME:
                        return 'User arcade-preview is not allowed to run sudo on fixture.'
                    return 'Matching Defaults entries for arcade-preview-deploy on fixture:\n    env_reset, secure_path=/usr/bin:/bin, use_pty\nUser arcade-preview-deploy may run the following commands on fixture:\n    (root) NOPASSWD: /usr/local/sbin/arcade-ws-preview-env-preflight \"\", /usr/bin/systemctl restart ws-server-preview.service'
                if '--config-only' in argv:
                    return 'PASS CONFIG ONLY Redis V3 stage; live verification required'
                return ''

        self.task = Fixture()
        self.task.base = root / 'preview'
        self.task.base.mkdir(mode=0o755)
        self.task.cgroup = root / 'preview-cgroup'
        self.task.cgroup.mkdir()
        (self.task.cgroup / 'cgroup.events').write_text('populated 0')
        self.task.backup = root / 'backup'
        self.task.files = isolation.secure.SecureFiles(os.getuid(), os.getgid(), root)
        self.task.key = root / 'owner.pub'
        wire = b'\x00\x00\x00\x0bssh-ed25519\x00\x00\x00\x20' + bytes(32)
        self.task.key.write_bytes(b'ssh-ed25519 ' + base64.b64encode(wire))
        self.task.key.chmod(0o644)
        self.task.home = root / 'deploy-home'
        self.task.auth = self.task.home / '.ssh/authorized_keys'
        (root / 'sudoers.d').mkdir(mode=0o755)
        self.task.targets = {root / 'isolation.conf': isolation.DROPIN, root / 'sudoers.d/preview': isolation.SUDO}
        (self.task.base / '.env.preview').write_bytes(BASE)
        (self.task.base / '.env.preview').chmod(0o600)
        for name in isolation.SYNC:
            d = self.task.base / name
            d.mkdir(parents=True, exist_ok=True)
            (d / 'fixture.mjs').write_text('original')
        self.production = root / 'production-sentinel'
        self.production.write_bytes(b'unchanged')
        self.active = 'inactive'
        self.calls = []
        self.accounts = {
            isolation.DEPLOY: SimpleNamespace(pw_uid=os.getuid(), pw_gid=os.getgid(), pw_dir=str(root / 'deploy-home')),
            isolation.RUNTIME: SimpleNamespace(pw_uid=os.getuid() + 1, pw_gid=os.getgid() + 1, pw_dir='/nonexistent')}
        mock = patch.object(isolation.pwd, 'getpwnam', side_effect=lambda name: self.accounts[name])
        mock.start()
        self.addCleanup(mock.stop)

    def test_unprivileged_forced_session_supports_relative_scp_staging(self):
        import subprocess
        staging = Path(self.tmp.name) / 'session-staging'
        staging.mkdir(mode=0o700)
        command = isolation.session_command().replace('/var/lib/arcade-preview-deploy/staging', str(staging))
        result = subprocess.run(['/bin/bash', '--noprofile', '--norc', '-c', command],
                                env={'PATH':'/usr/bin:/bin', 'SSH_ORIGINAL_COMMAND':"printf archive > relative.tar.gz"},
                                capture_output=True)
        self.assertEqual(result.returncode, 0)
        self.assertEqual((staging / 'relative.tar.gz').read_text(), 'archive')
        key = isolation.public_key(self.task.key.read_bytes())
        self.assertIn(b'command="cd /var/lib/arcade-preview-deploy/staging', key)
        self.assertIn(b'\\"$SSH_ORIGINAL_COMMAND\\"', key)

    def test_active_stage_preflight_finishes_before_the_only_preview_stop(self):
        self.active = 'active'
        self.task.preflight()
        self.assertEqual(self.active, 'active')
        self.assertFalse(self.task.backup.exists())
        self.assertFalse(any(c[0].endswith('systemctl') and 'stop' in c for c in self.calls))
        self.assertEqual(self.policy_input, isolation.SUDO)
        self.calls.clear()
        self.assertEqual(self.task.provision('123'), 'provisioned_runtime_not_started')
        stop = ['/usr/bin/systemctl', 'stop', isolation.UNIT]
        self.assertEqual(self.calls.count(stop), 1)
        self.assertLess(self.calls.index(['/usr/sbin/visudo', '-c', '-f', '-']), self.calls.index(stop))
        self.assertLess(self.calls.index(stop), next(i for i,c in enumerate(self.calls) if c[0].endswith('useradd')))
        self.assertFalse(any('ws-server.service' in c or c[0].endswith('psql') for c in self.calls))
        self.assertFalse(any('safe-stop' in str(c) for c in self.calls))
        self.assertEqual(self.production.read_bytes(), b'unchanged')

    def test_invalid_preflight_never_stops_active_preview(self):
        self.active = 'active'
        self.task.key.write_bytes(b'')
        with self.assertRaisesRegex(isolation.secure.Refused, 'owner_public_key_missing'):
            self.task.provision('123')
        self.assertFalse(any('stop' in c for c in self.calls))
        self.assertFalse(self.task.backup.exists())

    def test_failed_or_incomplete_stop_never_changes_accounts_or_live_trees(self):
        for kind in ['stop_error', 'stop_completes', 'stop_leaves_children']:
            with self.subTest(kind=kind):
                self.active = 'active'
                self.stop_error = kind == 'stop_error'
                self.stop_completes = kind != 'stop_completes'
                self.stop_leaves_children = kind == 'stop_leaves_children'
                self.calls.clear()
                before = (self.task.base / 'ws-server').stat().st_ino
                with self.assertRaises(isolation.secure.Refused):
                    self.task.provision('123')
                self.assertTrue(self.task.mutation_started)
                self.assertFalse(self.task.backup.exists())
                self.assertFalse(any(c[0].endswith('useradd') for c in self.calls))
                self.assertEqual((self.task.base / 'ws-server').stat().st_ino, before)
                self.assertEqual(self.production.read_bytes(), b'unchanged')

    def test_untrusted_stop_policy_is_refused_before_stop(self):
        run = self.task.run
        self.task.run = lambda argv, **kwargs: 'LoadState=loaded\nKillMode=process\nControlGroup=/system.slice/ws-server.service' if 'KillMode' in argv else run(argv, **kwargs)
        with self.assertRaisesRegex(isolation.secure.Refused, 'unexpected_stop_policy'):
            self.task.provision('123')
        self.assertFalse(self.task.mutation_started)
        self.assertFalse(self.task.backup.exists())
        self.assertFalse(any('stop' in cmd for cmd in self.calls))

    def test_cli_distinguishes_preflight_refusal_from_attempted_stop(self):
        from types import SimpleNamespace
        import io
        from contextlib import redirect_stdout
        from unittest.mock import patch
        for started in [False, True]:
            task = SimpleNamespace(mutation_started=started)
            def fail(_):
                raise isolation.secure.Refused('fixture_refusal')
            task.provision = fail
            output = io.StringIO()
            with patch.object(isolation.os, 'geteuid', return_value=0), patch.object(isolation.sys, 'argv', ['fixture','provision','123']), patch.object(isolation, 'Isolation', return_value=task), redirect_stdout(output):
                with self.assertRaises(SystemExit) as error:
                    isolation.main()
                self.assertEqual(error.exception.code, 1)
            self.assertEqual(output.getvalue(), ('PREVIEW_FAILED' if started else 'PREVIEW_BLOCKED') + ' fixture_refusal\n')

    def test_cli_has_no_external_preflight_service_or_path_argument(self):
        from unittest.mock import patch
        for args in [['preflight','123'],['stop','123'],['provision','123','ws-server.service'],['provision','123','/tmp/other'],['rollback','../../other']]:
            with patch.object(isolation.os, 'geteuid', return_value=0), patch.object(isolation.sys, 'argv', ['fixture', *args]), patch.object(isolation, 'Isolation') as factory:
                with self.assertRaisesRegex(isolation.secure.Refused, 'unexpected_arguments'):
                    isolation.main()
                factory.assert_not_called()

    def test_provision_and_rollback_preserve_original_inodes_and_production(self):
        before = {name: (self.task.base / name).stat().st_ino for name in isolation.ROOTS}
        self.assertEqual(self.task.provision('123'), 'provisioned_runtime_not_started')
        self.assertTrue(self.task.auth.read_bytes().startswith(b'restrict,command='))
        self.assertEqual((self.task.base / 'ws-server/fixture.mjs').stat().st_mode & 0o777, 0o644)
        for name in isolation.ROOTS:
            self.assertEqual((self.task.backup / ('before-' + name)).stat().st_ino, before[name])
            self.assertNotEqual((self.task.base / name).stat().st_ino, before[name])
        self.assertEqual(self.task.rollback(), 'rolled_back_not_started')
        self.assertFalse(self.task.auth.exists())
        for name in isolation.ROOTS:
            self.assertEqual((self.task.base / name).stat().st_ino, before[name])
        self.assertEqual(self.production.read_bytes(), b'unchanged')
        self.assertEqual([cmd for cmd in self.calls if cmd[0].endswith('systemctl') and any(x in cmd for x in ['start','stop','restart'])], [['/usr/bin/systemctl','stop',isolation.UNIT]])
        self.assertFalse(any('ws-server.service' in cmd for cmd in self.calls))

    def test_external_symlink_blocks_without_touching_target_or_live_trees(self):
        (self.task.base / 'ws-server' / 'escape').symlink_to(self.production)
        before = (self.task.base / 'ws-server').stat().st_ino
        with self.assertRaisesRegex(isolation.secure.Refused, 'symlink_outside_preview'):
            self.task.provision('124')
        self.assertEqual((self.task.base / 'ws-server').stat().st_ino, before)
        self.assertEqual(self.production.read_bytes(), b'unchanged')
        self.assertFalse(self.task.auth.exists())
        self.assertFalse(self.task.backup.exists())

    def test_interruption_after_backup_rename_can_be_rolled_back(self):
        from unittest.mock import patch
        original = isolation.os.rename
        before = {name: (self.task.base / name).stat().st_ino for name in isolation.ROOTS}
        count = 0

        def interrupted(source, destination):
            nonlocal count
            original(source, destination)
            count += 1
            if count == 1:
                raise OSError('injected interruption')

        with patch.object(isolation.os, 'rename', side_effect=interrupted):
            with self.assertRaises(OSError):
                self.task.provision('126')
        self.assertFalse(self.task.auth.exists())
        self.assertEqual(self.task.rollback(), 'rolled_back_not_started')
        self.assertEqual({name: (self.task.base / name).stat().st_ino for name in isolation.ROOTS}, before)
        self.assertEqual(self.production.read_bytes(), b'unchanged')

    def test_rollback_refuses_changed_policy_and_active_runtime(self):
        self.task.provision('125')
        self.task.auth.write_bytes(b'changed')
        with self.assertRaisesRegex(isolation.secure.Refused, 'target_changed'):
            self.task.rollback()
        self.active = 'active'
        with self.assertRaisesRegex(isolation.secure.Refused, 'preview_must_be_stopped'):
            self.task.rollback()

    def test_existing_start_hook_is_not_silently_cleared(self):
        run = self.task.run
        def existing_hook(argv, **kwargs):
            value = run(argv, **kwargs)
            return value + '\nExecStartPre={ path=/fixture-existing-gate ; }' if 'ExecStartEx' in argv else value
        self.task.run = existing_hook
        with self.assertRaisesRegex(isolation.secure.Refused, 'unexpected_exec_hooks'):
            self.task.provision('131')
        self.assertFalse(self.task.backup.exists())
        self.assertFalse(any(cmd[0].endswith('useradd') for cmd in self.calls))

    def test_missing_sync_root_blocks_before_creating_accounts_or_backup(self):
        root = self.task.base / 'netlify/functions/_generated'
        (root / 'fixture.mjs').unlink()
        root.rmdir()
        with self.assertRaisesRegex(isolation.secure.Refused, 'missing_or_symlinked_sync_root'):
            self.task.provision('132')
        self.assertFalse(self.task.backup.exists())
        self.assertFalse(any(cmd[0].endswith('useradd') for cmd in self.calls))

    def test_optional_foreign_environment_is_not_ignored(self):
        run = self.task.run
        def with_foreign_optional(argv, **kwargs):
            if 'EnvironmentFiles' in argv:
                return str(self.task.base / '.env.preview') + ' (ignore_errors=no) /etc/foreign.env (ignore_errors=yes)'
            return run(argv, **kwargs)
        self.task.run = with_foreign_optional
        with self.assertRaisesRegex(isolation.secure.Refused, 'unexpected_environment_files'):
            self.task.provision('127')
        self.assertFalse(self.task.backup.exists())

    def test_private_or_runtime_owned_state_is_not_made_world_readable(self):
        private = self.task.base / 'ws-server/private-fixture'
        private.write_bytes(b'fixture confidential')
        private.chmod(0o600)
        with self.assertRaisesRegex(isolation.secure.Refused, 'private_file_requires_inventory'):
            self.task.provision('128')
        self.assertEqual(private.stat().st_mode & 0o777, 0o600)
        self.assertFalse(self.task.backup.exists())
        private.unlink()
        self.task.old_runtime = lambda: (os.getuid(), {os.getgid()})
        with self.assertRaisesRegex(isolation.secure.Refused, 'runtime_writable_(file|directory)_requires_inventory'):
            self.task.preflight()
        self.assertFalse(self.task.backup.exists())

    def test_post_install_invalid_sudo_is_removed_and_rollback_stays_available(self):
        run = self.task.run
        sudo = next(p for p in self.task.targets if p.parent.name == 'sudoers.d')
        def fail_only_installed(argv, **kwargs):
            if argv == ['/usr/sbin/visudo', '-c'] and sudo.exists():
                raise isolation.secure.Refused('command_failed')
            return run(argv, **kwargs)
        self.task.run = fail_only_installed
        with self.assertRaises(isolation.secure.Refused):
            self.task.provision('129')
        self.assertFalse(sudo.exists())
        self.assertFalse(self.task.auth.exists())
        self.assertEqual(self.task.rollback(), 'rolled_back_not_started')
        self.assertEqual(self.production.read_bytes(), b'unchanged')

    def test_effective_hardening_override_blocks_before_key_is_enabled(self):
        run = self.task.run
        def weakened_unit(argv, **kwargs):
            value = run(argv, **kwargs)
            return value.replace('NoNewPrivileges=yes', 'NoNewPrivileges=no')
        self.task.run = weakened_unit
        with self.assertRaisesRegex(isolation.secure.Refused, 'effective_unit_mismatch'):
            self.task.provision('130')
        self.assertFalse(self.task.auth.exists())
        self.assertEqual(self.task.rollback(), 'rolled_back_not_started')

    def test_local_financial_state_and_preexisting_config_block(self):
        env = self.task.base / '.env.preview'
        env.write_bytes(BASE + b'WS_PERSISTED_STATE_FILE=/tmp/local-state.json\n')
        with self.assertRaisesRegex(isolation.secure.Refused, 'local_financial_state_requires_separate_migration'):
            self.task.preflight()
        env.write_bytes(BASE)
        self.task.home.mkdir(mode=0o755)
        with self.assertRaisesRegex(isolation.secure.Refused, 'home_already_exists'):
            self.task.preflight()
        self.assertFalse(self.task.backup.exists())

    def _agent_pub_bytes(self, byte_fill=1, comment=b''):
        wire = b'\x00\x00\x00\x0bssh-ed25519\x00\x00\x00\x20' + bytes([byte_fill]) * 32
        return b'ssh-ed25519 ' + base64.b64encode(wire) + comment + b'\n'

    def test_agent_key_install_refuses_empty_invalid_matching_or_unprovisioned(self):
        self.task.agent_key = Path(self.tmp.name) / 'agent.pub'
        self.task.agent_key.write_bytes(self._agent_pub_bytes(7))
        self.task.agent_key.chmod(0o644)
        with self.assertRaisesRegex(isolation.secure.Refused, 'isolation_not_provisioned'):
            self.task.agent_key_install('200')
        self.assertFalse(self.task.auth.exists())

        # Provisioning still succeeds when agent.pub is populated in place.
        self.assertEqual(self.task.provision('201'), 'provisioned_runtime_not_started')
        owner_only = self.task.auth.read_bytes()
        self.calls.clear()

        for bad in [
            b'',
            b'   \n',
            b'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABgQC0\n',
            b'no-pty ' + self._agent_pub_bytes(7),
            self._agent_pub_bytes(7) + self._agent_pub_bytes(8),
            b'ssh-ed25519 not-valid-base64\n',
            b'ssh-ed25519 ' + base64.b64encode(b'short') + b'\n',
            b'-----BEGIN OPENSSH PRIVATE KEY-----\n',
            self.task.key.read_bytes(),
        ]:
            self.task.agent_key.write_bytes(bad)
            self.task.mutation_started = False
            with self.assertRaises(isolation.secure.Refused):
                self.task.agent_key_install('202')
            self.assertFalse(self.task.mutation_started)
            self.assertEqual(self.task.auth.read_bytes(), owner_only)
            self.assertFalse((self.task.backup / 'agent-key-manifest.json').exists())
            self.assertFalse(any(c[0].endswith('systemctl') for c in self.calls))

        # Unsafe sshd policy blocks before mutation.
        self.task.agent_key.write_bytes(self._agent_pub_bytes(7))
        orig_run = self.task.run
        self.task.run = lambda argv, **kwargs: 'authorizedkeysfile /tmp/other\n' if '-T' in argv else orig_run(argv, **kwargs)
        with self.assertRaisesRegex(isolation.secure.Refused, 'effective_ssh_policy_mismatch'):
            self.task.agent_key_install('203')
        self.assertEqual(self.task.auth.read_bytes(), owner_only)

    def test_agent_key_install_idempotent_and_isolation_rollback_removes_both(self):
        self.task.agent_key = Path(self.tmp.name) / 'agent.pub'
        self.task.agent_key.write_bytes(self._agent_pub_bytes(9, b' agent-phone-comment'))
        self.task.agent_key.chmod(0o644)
        self.assertEqual(self.task.provision('210'), 'provisioned_runtime_not_started')
        owner_only = self.task.auth.read_bytes()
        self.active = 'active'  # Install must work without stopping/starting/restarting Preview.
        self.calls.clear()

        result = self.task.agent_key_install('211')
        self.assertTrue(result.startswith('agent_key_installed auth_sha256='))
        self.assertFalse(any(c[0].endswith('systemctl') for c in self.calls))
        lines = self.task.auth.read_bytes().splitlines(keepends=True)
        self.assertEqual(len(lines), 2)
        self.assertEqual(lines[0], owner_only)
        expected_prefix = owner_only.split(b' ssh-ed25519 ', 1)[0] + b' ssh-ed25519 '
        self.assertTrue(lines[1].startswith(expected_prefix))
        self.assertNotIn(b'agent-phone-comment', lines[1])
        self.assertEqual((self.task.backup / 'authorized_keys.before-agent').read_bytes(), owner_only)
        manifest = json.loads((self.task.backup / 'agent-key-manifest.json').read_text())
        self.assertEqual(manifest['phase'], 'installed')
        self.assertEqual(manifest['before_sha256'], isolation.secure.digest(owner_only))
        self.assertEqual(manifest['desired_sha256'], isolation.secure.digest(self.task.auth.read_bytes()))

        # Idempotent re-run succeeds without changing authorized_keys or calling systemctl.
        before_ino = self.task.auth.stat().st_ino
        manifest_bytes = (self.task.backup / 'agent-key-manifest.json').read_bytes()
        self.task.mutation_started = False
        self.calls.clear()
        again = self.task.agent_key_install('212')
        self.assertTrue(again.startswith('agent_key_already_installed auth_sha256='))
        self.assertFalse(self.task.mutation_started)
        self.assertEqual(self.task.auth.stat().st_ino, before_ino)
        self.assertEqual((self.task.backup / 'agent-key-manifest.json').read_bytes(), manifest_bytes)
        self.assertFalse(any(c[0].endswith('systemctl') for c in self.calls))

        # Isolation rollback still succeeds when the agent line is present and removes authorized_keys.
        self.active = 'inactive'
        self.assertEqual(self.task.rollback(), 'rolled_back_not_started')
        self.assertFalse(self.task.auth.exists())

    def test_agent_key_revoke_restores_owner_only_and_is_idempotent(self):
        self.task.agent_key = Path(self.tmp.name) / 'agent.pub'
        self.task.agent_key.write_bytes(b'')
        self.task.agent_key.chmod(0o644)
        self.task.provision('220')
        owner_only = self.task.auth.read_bytes()

        # Idempotent revoke before any install keeps owner-only intact.
        self.task.mutation_started = False
        self.assertTrue(self.task.agent_key_revoke('221').startswith('agent_key_already_revoked auth_sha256='))
        self.assertFalse(self.task.mutation_started)
        self.assertEqual(self.task.auth.read_bytes(), owner_only)

        # Install agent key, then empty agent.pub and revoke (must not require agent.pub).
        self.task.agent_key.write_bytes(self._agent_pub_bytes(11))
        self.assertTrue(self.task.agent_key_install('222').startswith('agent_key_installed auth_sha256='))
        self.task.agent_key.write_bytes(b'')
        self.active = 'active'
        self.calls.clear()
        revoked = self.task.agent_key_revoke('223')
        self.assertTrue(revoked.startswith('agent_key_revoked auth_sha256='))
        self.assertEqual(self.task.auth.read_bytes(), owner_only)
        self.assertFalse(any(c[0].endswith('systemctl') for c in self.calls))
        manifest = json.loads((self.task.backup / 'agent-key-manifest.json').read_text())
        self.assertEqual(manifest['phase'], 'revoked')
        self.assertEqual(manifest['revoke_run'], '223')
        self.assertEqual(manifest['after_sha256'], isolation.secure.digest(owner_only))

        # Idempotent repeat of revoke.
        self.task.mutation_started = False
        self.assertTrue(self.task.agent_key_revoke('224').startswith('agent_key_already_revoked auth_sha256='))
        self.assertFalse(self.task.mutation_started)
        self.assertEqual(self.task.auth.read_bytes(), owner_only)

        # Re-installing a new key after revoke works cleanly.
        self.task.agent_key.write_bytes(self._agent_pub_bytes(12))
        self.assertTrue(self.task.agent_key_install('225').startswith('agent_key_installed auth_sha256='))
        self.assertEqual(len(self.task.auth.read_bytes().splitlines()), 2)

    def test_unexpected_extra_line_fails_closed_across_install_revoke_and_rollback(self):
        self.task.agent_key = Path(self.tmp.name) / 'agent.pub'
        self.task.agent_key.write_bytes(self._agent_pub_bytes(13))
        self.task.agent_key.chmod(0o644)
        self.task.provision('230')
        owner_only = self.task.auth.read_bytes()

        # Unexpected 2nd line before any agent install.
        rogue = owner_only + b'ssh-ed25519 AAAArogue\n'
        self.task.auth.write_bytes(rogue)
        for fn in [lambda: self.task.agent_key_install('231'), lambda: self.task.agent_key_revoke('232'), self.task.rollback]:
            with self.assertRaises(isolation.secure.Refused):
                fn()
            self.assertEqual(self.task.auth.read_bytes(), rogue)

        # Unexpected 3rd line after a valid agent install.
        self.task.auth.write_bytes(owner_only)
        self.task.agent_key_install('233')
        installed = self.task.auth.read_bytes()
        rogue_third = installed + b'ssh-ed25519 AAAArogue\n'
        self.task.auth.write_bytes(rogue_third)
        for fn in [lambda: self.task.agent_key_install('234'), lambda: self.task.agent_key_revoke('235'), self.task.rollback]:
            with self.assertRaises(isolation.secure.Refused):
                fn()
            self.assertEqual(self.task.auth.read_bytes(), rogue_third)

    def test_cli_routes_agent_key_actions_and_rejects_extra_args(self):
        from types import SimpleNamespace
        import io
        from contextlib import redirect_stdout
        from unittest.mock import patch
        for action, attr in [('agent-key-install', 'agent_key_install'), ('agent-key-revoke', 'agent_key_revoke')]:
            task = SimpleNamespace(mutation_started=False, **{attr: lambda run_id, a=attr: a + '_ok'})
            output = io.StringIO()
            with patch.object(isolation.os, 'geteuid', return_value=0), patch.object(isolation.sys, 'argv', ['fixture', action, '123']), patch.object(isolation, 'Isolation', return_value=task), redirect_stdout(output):
                isolation.main()
            self.assertEqual(output.getvalue(), f'PREVIEW_OK {attr}_ok\n')
        for bad in [['agent-key-install', '123', 'extra'], ['agent-key-revoke', 'bad']]:
            with patch.object(isolation.os, 'geteuid', return_value=0), patch.object(isolation.sys, 'argv', ['fixture', *bad]), patch.object(isolation, 'Isolation') as factory:
                with self.assertRaisesRegex(isolation.secure.Refused, 'unexpected_arguments'):
                    isolation.main()
                factory.assert_not_called()


class GitHubAppToken(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        spec = importlib.util.spec_from_file_location('github_token', Path(__file__).parents[1] / 'infra/vps/github-app-token.py')
        cls.module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.module)

    def test_scope_and_expiry_are_fixed_and_verified_before_disclosure(self):
        from unittest.mock import patch
        m = self.module
        body = {'token':'ghs_' + 'x' * 40, 'expires_at':'2026-11-07T01:00:00Z',
                'permissions':dict(m.PERMISSIONS), 'repository_selection':'selected',
                'repositories':[{'id':1076414433,'full_name':'krzysztofcal/arcadePlatform'}]}
        with patch.object(m.time, 'time', return_value=1794009600):
            # Use a deterministic epoch matching the response, independent of fixture host time.
            body['expires_at'] = m.datetime.datetime.fromtimestamp(m.time.time()+3600,m.datetime.timezone.utc).isoformat()
            self.assertEqual(m.validate_response(body), body['token'])
            self.assertEqual(m.validate_response({**body,'token':'ghs_5609023_' + 'x' * 1200}), 'ghs_5609023_' + 'x' * 1200)
            for change in [{'permissions':{**m.PERMISSIONS,'administration':'write'}},
                           {'permissions':{**m.PERMISSIONS,'actions':'read'}},
                           {'permissions':{k:v for k,v in m.PERMISSIONS.items() if k != 'workflows'}},
                           {'repositories':[{'id':1,'full_name':'foreign/repo'}]},
                           {'repository_selection':'all'}, {'expires_at':'2099-01-01T00:00:00Z'}, {'token':'secret\nleak'}]:
                with self.subTest(change=next(iter(change))):
                    with self.assertRaises(m.Refused):m.validate_response({**body,**change})

    def test_mint_uses_fixed_endpoint_permissions_and_no_redirect_or_proxy(self):
        from unittest.mock import patch, Mock
        m = self.module
        body = {'token':'ghs_'+'f'*40,'expires_at':m.datetime.datetime.fromtimestamp(m.time.time()+3600,m.datetime.timezone.utc).isoformat(),
                'permissions':m.PERMISSIONS,'repository_selection':'selected',
                'repositories':[{'id':1076414433,'full_name':'krzysztofcal/arcadePlatform'}]}
        response=Mock();response.status=201;response.read.return_value=json.dumps(body).encode()
        response.__enter__=Mock(return_value=response);response.__exit__=Mock(return_value=False)
        opener=Mock();opener.open.return_value=response
        signature=Mock(returncode=0,stdout=b'f' * 256)
        with patch.object(m,'validate_custody'),patch.object(m.subprocess,'run',return_value=signature) as sign,patch.object(m.urllib.request,'build_opener',return_value=opener) as build:
            self.assertEqual(m.mint()['token'],body['token'])
        argv=sign.call_args.args[0]
        self.assertEqual(argv,['/usr/bin/openssl','dgst','-sha256','-sign',str(m.KEY)])
        self.assertNotIn('fixture-signature',' '.join(argv))
        request=opener.open.call_args.args[0]
        self.assertEqual(request.full_url,'https://api.github.com/app/installations/178502493/access_tokens')
        self.assertEqual(json.loads(request.data)['permissions'].get('workflows'), 'write')
        self.assertEqual(json.loads(request.data),{'repository_ids':[1076414433],'permissions':m.PERMISSIONS})
        self.assertTrue(any(isinstance(h,m.urllib.request.ProxyHandler) and h.proxies=={} for h in build.call_args.args))
        with self.assertRaises(m.Refused):m.NoRedirect().redirect_request(None,None,302,'redirect',{},'https://foreign.invalid')

    def test_key_custody_rejects_copilot_owner_symlink_acl_and_extra_groups(self):
        from types import SimpleNamespace
        from unittest.mock import patch
        m=self.module
        good=SimpleNamespace(st_uid=0,st_gid=321,st_mode=0o100640,st_nlink=1,st_size=1675)
        with patch.object(m.pwd,'getpwuid',return_value=SimpleNamespace(pw_name=m.USER)),patch.object(m.os,'geteuid',return_value=320),patch.object(m.os,'getgid',return_value=321),patch.object(m.os,'getgroups',return_value=[321]),patch.object(m,'trusted_parents'),patch.object(m.os,'lstat',side_effect=lambda p: SimpleNamespace(st_gid=321,st_mode=0o40750) if p==m.KEY.parent else good),patch.object(m.os,'listxattr',return_value=[]):
            m.validate_custody()
            for field,value in [('st_uid',1001),('st_gid',1001),('st_mode',0o100644),('st_mode',0o120640),('st_nlink',2)]:
                bad=SimpleNamespace(**vars(good));setattr(bad,field,value)
                with patch.object(m.os,'lstat',side_effect=lambda p: SimpleNamespace(st_gid=321,st_mode=0o40750) if p==m.KEY.parent else bad):
                    with self.assertRaises(m.Refused):m.validate_custody()
            with patch.object(m.os,'listxattr',return_value=['system.posix_acl_access']):
                with self.assertRaises(m.Refused):m.validate_custody()
            with patch.object(m.os,'getgroups',return_value=[321,1001]):
                with self.assertRaises(m.Refused):m.validate_custody()

    def test_entry_point_rejects_arbitrary_root_actions_and_keeps_info_token_free(self):
        import io
        from contextlib import redirect_stdout
        from unittest.mock import patch
        m=self.module
        for args in [['prepare','123','/tmp/key'],['stop','123'],['prepare','../other']]:
            with patch.object(m.resource,'setrlimit'),patch.dict(m.os.environ,{},clear=True),patch.object(m.os,'geteuid',return_value=0),patch.object(m.sys,'argv',['fixture',*args]),patch.object(m,'Preparation') as factory:
                with self.assertRaises(m.Refused):m.main()
                factory.assert_not_called()
        body={'token':'fixture-never-print','expires_at':'fixture-expiry','permissions':m.PERMISSIONS,
              'repository_selection':'selected','repositories':[{'full_name':'krzysztofcal/arcadePlatform'}]}
        output=io.StringIO()
        with patch.object(m.resource,'setrlimit'),patch.dict(m.os.environ,{},clear=True),patch.object(m.os,'geteuid',return_value=1001),patch.object(m.sys,'argv',['fixture','--info']),patch.object(m,'mint',return_value=body),redirect_stdout(output):
            m.main()
        self.assertNotIn(body['token'],output.getvalue())
        self.assertEqual(json.loads(output.getvalue())['repositories'],['krzysztofcal/arcadePlatform'])

    def test_prepare_refuses_unverifiable_sudo_before_enabling_signer(self):
        from unittest.mock import patch
        from types import SimpleNamespace
        m=self.module
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory);task=m.Preparation();task.files=config.SecureFiles(os.getuid(),os.getgid(),root)
            task.directory=root/'private';task.backup=root/'backup';task.command=root/'issuer';task.policy=root/'policy'
            task.run=lambda argv,**kwargs: '321' if argv[0]=='/usr/bin/id' else ''
            account=SimpleNamespace(pw_uid=320,pw_gid=321,pw_dir='/nonexistent',pw_shell='/usr/sbin/nologin')
            with patch.object(task,'preflight',return_value=b'fixture issuer'),patch.object(m.pwd,'getpwnam',return_value=account):
                with self.assertRaisesRegex(m.Refused,'unexpected_signer_sudo_policy'):task.prepare('123')
            self.assertTrue((task.backup/'manifest.json').exists())
            self.assertFalse(task.directory.exists());self.assertFalse(task.command.exists());self.assertFalse(task.policy.exists())

    def test_prepare_preflights_before_mutation_and_retains_failure_manifest(self):
        from unittest.mock import patch
        from types import SimpleNamespace
        m=self.module
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory);files=config.SecureFiles(os.getuid(),os.getgid(),root)
            task=m.Preparation();task.files=files;task.directory=root/'private';task.backup=root/'backup';task.command=root/'issuer';task.policy=root/'sudoers';task.source=root/'source';task.source.write_bytes(b'fixture issuer');task.source.chmod(0o644)
            calls=[]
            task.run=lambda argv,**kwargs: calls.append(argv) or ('321' if argv[0]=='/usr/bin/id' else 'User arcade-github-token is not allowed to run sudo on fixture.' if '-U' in argv else '')
            with patch.object(m.pwd,'getpwnam',side_effect=KeyError),patch.object(m.grp,'getgrnam',side_effect=KeyError),patch.object(m,'trusted_parents'):
                task.preflight()
                self.assertFalse(task.backup.exists());self.assertFalse(calls and any('useradd' in a[0] for a in calls))
            account=SimpleNamespace(pw_uid=320,pw_gid=321,pw_dir='/nonexistent',pw_shell='/usr/sbin/nologin')
            with patch.object(task,'preflight',return_value=b'fixture issuer'),patch.object(m.pwd,'getpwnam',return_value=account),patch.object(m.os,'chown',side_effect=OSError('fixture failure')):
                with self.assertRaises(OSError):task.prepare('123')
            self.assertTrue(task.mutated)
            self.assertEqual(json.loads((task.backup/'manifest.json').read_text())['phase'],'preparing')
            self.assertFalse(task.policy.exists());self.assertFalse(task.command.exists())
            self.assertFalse(any('systemctl' in a[0] for a in calls))


class WwwRead(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        spec = importlib.util.spec_from_file_location('www_read', Path(__file__).parents[1]/'infra/vps/www-ws-read.py')
        cls.m = importlib.util.module_from_spec(spec); spec.loader.exec_module(cls.m)

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name); self.root.chmod(0o700)
        self.task = self.m.Preparation(root=self.root, files=config.SecureFiles(os.getuid(), os.getgid(), self.root))
        for rel in ['usr/local/sbin', 'usr/local/libexec/arcade-vps-admin', 'var/lib/arcade-admin', 'etc/ssh/sshd_config.d']:
            (self.root/rel).mkdir(parents=True, exist_ok=True)
        self.task.source.write_bytes((Path(__file__).parents[1]/'infra/vps/www-ws-read.py').read_bytes())
        self.task.key_source.write_bytes(b'')
        self.task.dependency.write_bytes((Path(__file__).parents[1]/'infra/vps/prepare-ws-preview-v3.py').read_bytes())
        (self.root/'etc/ssh/sshd_config').write_text('Include /etc/ssh/sshd_config.d/*.conf\n')
        for directory in self.root.rglob('*'):
            if directory.is_dir():directory.chmod(0o755)
            elif directory.is_file():directory.chmod(0o644)
        self.exists = False; self.calls = []
        from types import SimpleNamespace
        self.info = SimpleNamespace(pw_uid=999, pw_gid=998, pw_dir='/var/lib/arcade-www-read', pw_shell='/bin/sh')
        self.task.account = lambda: self.info if self.exists else None
        self.task.group_exists = lambda: self.exists
        self.task.approved = lambda action, run: 'a'*40
        self.task.check_reads = lambda: None
        self.task.current_main = lambda: 'a'*40
        policy = {'authorizedkeysfile':'.ssh/authorized_keys .ssh/authorized_keys2', 'authorizedkeyscommand':'none',
            'authorizedprincipalscommand':'none','authorizedprincipalsfile':'none','trustedusercakeys':'none',
            'forcecommand':'none','permituserenvironment':'no','passwordauthentication':'no',
            'kbdinteractiveauthentication':'no','hostbasedauthentication':'no',
            'gssapiauthentication':'no','kerberosauthentication':'no','permittunnel':'no','strictmodes':'yes','pubkeyauthentication':'yes','usepam':'yes'}
        self.policy=policy
        def run(argv, expected=(0,)):
            self.calls.append(argv)
            if argv[0].endswith('sshd'):return '\n'.join(k+' '+v for k,v in policy.items())
            if argv[0].endswith('useradd'):self.exists=True
            if argv[0].endswith('id'):return '998'
            if argv[0].endswith('getent'):return 'arcade-www-read:x:998:'
            if argv[0].endswith('passwd'):return 'arcade-www-read L fixture'
            if argv[0].endswith('sudo'):return 'User arcade-www-read is not allowed to run sudo on fixture.'
            return ''
        self.task.run=run

    def test_prepare_sync_revoke_and_repeats_touch_only_owned_authorization(self):
        self.assertEqual(self.task.execute('prepare','123'),'prepared')
        original = self.task.auth.read_bytes();self.assertEqual(original,b'')
        self.assertEqual(self.task.execute('prepare','124'),'verified')
        wire=b'\x00\x00\x00\x0bssh-ed25519\x00\x00\x00\x20'+b'x'*32
        self.task.key_source.write_bytes(b'ssh-ed25519 '+base64.b64encode(wire)+b' fixture\n')
        self.assertEqual(self.task.execute('key-sync','125'),'key_enabled')
        auth=self.task.auth.read_text();self.assertIn('restrict,no-agent-forwarding,no-port-forwarding,no-X11-forwarding,no-pty,no-user-rc,command=',auth)
        self.assertNotIn('fixture',auth)
        self.assertEqual(self.task.execute('key-sync','126'),'verified')
        self.task.key_source.write_bytes(b'')
        self.assertEqual(self.task.execute('key-sync','127'),'key_disabled')
        self.assertEqual(self.task.auth.read_bytes(),b'')
        self.assertFalse(any(a[0].endswith('systemctl') for a in self.calls))
        self.assertFalse(any('sudoers' in str(a) or 'PRIVATE KEY' in str(a) for a in self.calls))

    def test_match_foreign_account_and_partial_prepare_stop_without_repair(self):
        (self.root/'etc/ssh/sshd_config.d/other.conf').write_text('Match Address 192.0.2.1\n ForceCommand other\n')
        (self.root/'etc/ssh/sshd_config.d/other.conf').chmod(0o644)
        with self.assertRaisesRegex(self.m.Refused,'sshd_match_requires_review'):self.task.execute('prepare','123')
        self.assertFalse(self.task.base.exists())
        (self.root/'etc/ssh/sshd_config.d/other.conf').unlink()
        for name,value in [('authorizedkeyscommand','/other'),('authorizedkeysfile','/other'),
                ('gssapiauthentication','yes'),('kerberosauthentication','yes'),('permittunnel','yes')]:
            previous=self.policy[name];self.policy[name]=value
            with self.assertRaisesRegex(self.m.Refused,'effective_ssh_policy_mismatch'):self.task.execute('prepare','123')
            self.assertFalse(self.task.base.exists())
            self.policy[name]=previous
        original=self.task.run
        def unsafe_env(argv,expected=(0,)):
            output=original(argv,expected)
            return output+'\nacceptenv LD_*\nacceptenv LANG\nacceptenv LC_*' if argv[0].endswith('sshd') else output
        self.task.run=unsafe_env
        with self.assertRaisesRegex(self.m.Refused,'unsafe_acceptenv'):self.task.execute('prepare','123')
        self.task.run=original
        self.exists=True
        with self.assertRaisesRegex(self.m.Refused,'existing_identity'):self.task.execute('prepare','123')
        self.exists=False
        previous=self.task.run
        def fail(argv, expected=(0,)):
            if argv[0].endswith('useradd'):raise self.m.Refused('fixture_failure')
            return previous(argv,expected)
        self.task.run=fail
        with self.assertRaises(self.m.Refused):self.task.execute('prepare','123')
        self.assertEqual(json.loads(self.task.manifest.read_text())['phase'],'preparing')
        with self.assertRaisesRegex(self.m.Refused,'partial_state'):self.task.execute('prepare','124')

    def test_authorization_drift_and_options_or_private_key_input_are_rejected(self):
        self.task.execute('prepare','123')
        for data in [b'-----BEGIN OPENSSH PRIVATE KEY-----',b'command="other" ssh-ed25519 AAAA',b'ssh-ed25519 invalid']:
            self.task.key_source.write_bytes(data)
            with self.assertRaises(self.m.Refused):self.task.execute('key-sync','124')
            self.assertEqual(self.task.auth.read_bytes(),b'')
        self.task.auth.write_text('unexpected authorization')
        with self.assertRaisesRegex(self.m.Refused,'authorization_drift'):self.task.execute('prepare','125')

    def approval_api(self, action):
        sha='a'*40;operation='www-ws-read-'+action
        run={'id':123,'path':'.github/workflows/vps-admin-operation.yml','event':'workflow_dispatch',
             'head_branch':'main','status':'in_progress','head_sha':sha,'run_attempt':1,
             'actor':{'login':'arcade-code-agent[bot]'},'triggering_actor':{'login':'arcade-code-agent[bot]'},
             'display_title':'VPS Admin: '+operation+' (requested by arcade-code-agent[bot])'}
        jobs=[{'run_id':123,'run_attempt':1,'head_sha':sha,'name':'1. Review request: '+operation,'status':'completed','conclusion':'success'},
              {'run_id':123,'run_attempt':1,'head_sha':sha,'name':'2. Run on the VPS after approval: '+operation,'status':'in_progress','conclusion':None}]
        records={'actions/runs/123':run,'actions/runs/123/attempts/1/jobs?per_page=10':{'total_count':2,'jobs':jobs},
                 'actions/runs/123/approvals':[{'state':'approved','user':{'login':'krzysztofcal'},'environments':[{'name':'vps-admin'}]}]}
        def api(route):
            if route in records:return records[route]
            path=self.task.dependency if 'prepare-ws-preview-v3.py?' in route else self.task.source if 'www-ws-read.py?' in route else self.task.key_source
            data=path.read_bytes()
            return {'type':'file','path':'infra/vps/'+path.name,
                    'sha':self.m.hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()}
        self.task.api=api
        return records

    def test_owner_approval_must_cover_this_operation_and_first_attempt(self):
        for action in ['prepare','key-sync']:
            self.approval_api(action)
            self.assertEqual(self.m.Preparation.approved(self.task,action,'123'),'a'*40)
        for wrong in ['operation','job_operation','missing_approval','other_reviewer','other_environment','rejected','ambiguous_approval','rerun','missing_job']:
            records=self.approval_api('prepare')
            reviews=records['actions/runs/123/approvals']
            jobs=records['actions/runs/123/attempts/1/jobs?per_page=10']
            if wrong=='operation':records['actions/runs/123']['display_title']='VPS Admin: www-ws-read-key-sync (requested by arcade-code-agent[bot])'
            if wrong=='job_operation':jobs['jobs'][1]['name']='2. Run on the VPS after approval: www-ws-read-key-sync'
            if wrong=='missing_approval':reviews.clear()
            if wrong=='other_reviewer':reviews[0]['user']['login']='arcade-code-agent[bot]'
            if wrong=='other_environment':reviews[0]['environments'][0]['name']='ws-production'
            if wrong=='rejected':reviews[0]['state']='rejected'
            if wrong=='ambiguous_approval':reviews.append(reviews[0].copy())
            if wrong=='rerun':records['actions/runs/123']['run_attempt']=2
            if wrong=='missing_job':jobs['jobs'].pop()
            with self.subTest(wrong=wrong),self.assertRaises(self.m.Refused):
                self.m.Preparation.approved(self.task,'prepare','123')
            self.assertFalse(self.task.base.exists());self.assertFalse(self.calls)

    def test_exact_main_source_and_incomplete_key_sync_fail_closed(self):
        from unittest.mock import patch
        sha='a'*40
        self.approval_api('key-sync');api=self.task.api
        self.assertEqual(self.m.Preparation.approved(self.task,'key-sync','123'),sha)
        with patch.object(self.task,'current_main',return_value='b'*40):
            with self.assertRaisesRegex(self.m.Refused,'main_advanced'):self.m.Preparation.approved(self.task,'key-sync','123')
        with patch.object(self.task,'api',side_effect=lambda route: api(route) if route.startswith('actions/') else {'sha':'bad'}):
            with self.assertRaisesRegex(self.m.Refused,'staged_source_mismatch'):self.m.Preparation.approved(self.task,'key-sync','123')
        self.task.execute('prepare','123')
        self.task.key_source.write_bytes(b'ssh-ed25519 '+base64.b64encode(b'\0\0\0\x0bssh-ed25519\0\0\0\x20'+b'x'*32)+b'\n')
        original=self.task.files.atomic
        def fail(path,*args,**kwargs):
            if path==self.task.auth:raise OSError('synthetic interruption')
            return original(path,*args,**kwargs)
        with patch.object(self.task.files,'atomic',side_effect=fail):
            with self.assertRaises(OSError):self.task.execute('key-sync','124')
        self.assertEqual(json.loads(self.task.manifest.read_text())['phase'],'key_syncing')
        with self.assertRaisesRegex(self.m.Refused,'partial_state'):self.task.execute('key-sync','125')
        self.assertEqual(self.task.auth.read_bytes(),b'')

    def test_revoke_after_uncertain_enable_ignores_unrelated_health_but_checks_preimage(self):
        from unittest.mock import patch
        self.task.execute('prepare','123')
        self.task.key_source.write_bytes(b'ssh-ed25519 '+base64.b64encode(b'\0\0\0\x0bssh-ed25519\0\0\0\x20'+b'x'*32)+b'\n')
        original=self.task.files.atomic
        def after_rename(path,*args,**kwargs):
            original(path,*args,**kwargs)
            if path==self.task.auth:raise OSError('synthetic fsync failure after rename')
        with patch.object(self.task.files,'atomic',side_effect=after_rename):
            with self.assertRaises(OSError):self.task.execute('key-sync','124')
        self.assertTrue(self.task.auth.read_bytes())
        self.assertEqual(json.loads(self.task.manifest.read_text())['phase'],'key_syncing')
        self.task.key_source.write_bytes(b'')
        self.task.source.write_bytes(self.task.source.read_bytes()+b'\n# future code\n')
        with patch.object(self.task,'ssh_policy',side_effect=AssertionError('must not gate revocation')),patch.object(self.task,'check_reads',side_effect=AssertionError('WS unavailable')):
            self.assertEqual(self.task.execute('key-sync','125'),'key_disabled')
        self.assertEqual(self.task.auth.read_bytes(),b'')
        self.assertEqual(json.loads(self.task.manifest.read_text())['phase'],'prepared')
        self.task.auth.write_bytes(b'unknown authorization')
        with self.assertRaisesRegex(self.m.Refused,'authorization_drift'):self.task.execute('key-sync','126')

    def test_sudo_denial_accepts_both_documented_statuses_but_not_grants(self):
        from unittest.mock import patch
        from types import SimpleNamespace
        for status in [0,1]:
            with patch.object(self.m.subprocess,'run',return_value=SimpleNamespace(returncode=status,stdout=b'User arcade-www-read is not allowed to run sudo on fixture.')):
                self.assertIn('not allowed',self.m.run_fixed(['/usr/bin/sudo','-n','-l','-U',self.m.USER],expected=(0,1)))
        self.task.execute('prepare','123')
        original=self.task.run
        self.task.run=lambda argv,expected=(0,): 'User arcade-www-read may run the following commands on fixture: (ALL) ALL' if argv[0].endswith('sudo') else original(argv,expected)
        with self.assertRaisesRegex(self.m.Refused,'reader_sudo_not_verified'):self.task.execute('prepare','124')

    def test_wrapper_returns_only_fixed_public_evidence(self):
        from unittest.mock import patch
        target=self.root/('opt/ws-server/releases/'+'a'*40+'/ws-server')
        target.mkdir(parents=True)
        (target.parents[2]/'current').symlink_to(target)
        (target/'release-metadata.json').write_text(json.dumps({'releaseSha':'a'*40,'environment':'production','deployRef':'main','extra':'not returned'}))
        (target.parent/'.deployed-at').write_text('2026-11-15T10:00:00Z\n')
        calls=[]
        def run(argv):
            calls.append(argv)
            return 'ActiveState=active\nExecMainStartTimestamp=@1794736860\n'
        with patch.object(self.m.pwd,'getpwnam',return_value=self.info),patch.object(self.m.os,'geteuid',return_value=999),patch.object(self.m.os,'getgroups',return_value=[998]):
            output=self.m.serve(self.m.VPS_READ,[],self.root,run)
            self.assertNotIn('not returned',output)
            self.assertTrue(output.startswith('/opt/ws-server/releases/'+'a'*40+'/ws-server\n'))
            self.assertEqual(calls,[['/usr/bin/systemctl','show','ws-server.service','-p','ActiveState','-p','ExecMainStartTimestamp','--timestamp=unix']])
            (target/'release-metadata.json').unlink()
            (target/'release-metadata.json').symlink_to(self.task.source)
            with self.assertRaises(OSError):self.m.serve(self.m.VPS_READ,[],self.root,run)

    def test_wrapper_rejects_every_nonexact_command_or_uid_before_reading(self):
        from unittest.mock import patch
        with patch.object(self.m.pwd,'getpwnam',return_value=self.info),patch.object(self.m.os,'geteuid',return_value=999),patch.object(self.m.os,'getgroups',return_value=[998]):
            for command in ['',self.m.VPS_READ+' ',self.m.VPS_READ+'; id','bash','sudo id']:
                with self.assertRaises(self.m.Refused):self.m.serve(command,[],self.root)
            with self.assertRaises(self.m.Refused):self.m.serve(self.m.VPS_READ,['extra'],self.root)
        with patch.object(self.m.os,'geteuid',return_value=0):
            with self.assertRaises(self.m.Refused):self.m.serve(self.m.VPS_READ,[],self.root)


class ProductionPoker(unittest.TestCase):
    def setUp(self):
        from unittest.mock import patch
        spec = importlib.util.spec_from_file_location('poker', Path(__file__).parents[1] / 'infra/vps/poker-production.py')
        self.p = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.p)
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.p.RECEIPTS = directory.name
        self.p.LOCK = Path(directory.name) / "lock"
        self.p.LOCK.touch()
        self.p.production_token = lambda: "synthetic"
        self.p.command = lambda cmd, *args: "pid=42," if cmd == "/usr/bin/ss" else "42"
        self.conn = patch.object(self.p.http.client, "HTTPConnection")
        self.addCleanup(self.conn.stop)
        self.factory = self.conn.start()
        self.client = self.factory.return_value
        self.client.sock.getsockname.return_value = ("127.0.0.1", 42000)
        self.response = self.client.getresponse.return_value
        self.response.status = 200

    @staticmethod
    def profile(target, tables=None):
        return {"ok": True, "environment": "production",
                "newHandsHold": {"configured": True, "active": False, "drain": False},
                "continuous": {"maintenanceEnabled": target == 2, "desiredTableCount": target,
                               "effectiveDesiredTableCount": target, "maxDesiredTableCount": 2,
                               "supervisor": {"started": True, "lastError": None}, "tables": tables or []}}

    def responses(self, *values):
        self.response.read.side_effect = [json.dumps(v).encode() if isinstance(v, dict) else v for v in values]

    def test_exact_transitions_and_pending_retirement(self):
        table = {"lifecycleKind": "CONTINUOUS_BOT", "managedProfileKey": "CONTINUOUS_BOT_DEFAULT",
                 "status": "OPEN", "humanParticipation": "none"}
        for action, target, run in [("pause", 0, "101"), ("resume-two", 2, "102")]:
            self.client.reset_mock()
            tables = [] if target else [table]
            self.responses(self.profile(2-target, tables),
                           {"ok": True, "environment": "production", "operation": "set_desired_state",
                            "effectiveDesiredTableCount": target, "profileChanged": True, "reconciliationResult": "ok"},
                           self.profile(target, tables))
            self.assertEqual(self.p.apply(action, run), (0, f"production profile_confirmed desired={target} convergence=unverified"))
            self.factory.assert_called_with("127.0.0.1", 3000, timeout=5)
            calls = self.client.request.call_args_list
            self.assertEqual([c.args[0] for c in calls], ["GET", "POST", "GET"])
            self.assertTrue(all(c.args[1] == "/internal/admin/poker-maintenance" for c in calls))
            self.assertEqual(json.loads(calls[1].args[2]), {"operation": "set_desired_state", "actorUserId": self.p.ACTOR,
                             "enabled": target == 2, "desiredTableCount": target, "requestId": "vps-admin-" + run})

    def test_refuses_foreign_target_hold_human_and_stale_profile(self):
        for field in ("environment", "hold", "human", "unexpected", "remaining"):
            profile = self.profile(0 if field == "remaining" else 2)
            if field == "environment":
                profile["environment"] = "preview"
            if field == "hold":
                profile["newHandsHold"]["active"] = True
            if field in ("human", "remaining"):
                profile["continuous"]["tables"] = [{"lifecycleKind": "CONTINUOUS_BOT", "status": "OPEN",
                    "managedProfileKey": "CONTINUOUS_BOT_DEFAULT", "humanParticipation": "present"}]
            self.responses(profile)
            with self.assertRaises(ValueError):
                self.p.apply("resume-two" if field in ("remaining", "unexpected") else "pause", "103")
        self.assertEqual([c.args[0] for c in self.client.request.call_args_list], ["GET"] * 5)

    def test_wrong_listener_gets_no_request(self):
        self.p.command = lambda cmd, *args: "pid=43," if cmd == "/usr/bin/ss" else "42"
        with self.assertRaises(ValueError):
            self.p.apply("pause", "104")
        self.client.request.assert_not_called()

    def test_unknown_post_or_wrong_readback_consumes_run(self):
        for run, result in [("105", TimeoutError()), ("106", {"ok": True, "environment": "production",
                "operation": "set_desired_state", "profileChanged": True, "effectiveDesiredTableCount": 0,
                "reconciliationResult": "ok"})]:
            self.client.reset_mock()
            self.responses(self.profile(2), result, self.profile(2))
            self.assertEqual(self.p.apply("pause", run), (1, "inspect_no_retry"))
            self.responses(self.profile(2))
            with self.assertRaises(FileExistsError):
                self.p.apply("pause", run)
            self.assertEqual([c.args[0] for c in self.client.request.call_args_list].count("POST"), 1)


class ProductionAuth0(unittest.TestCase):
    def setUp(self):
        # Match the installer for the entire fixture, including intermediate parents.
        self.addCleanup(os.umask, os.umask(0o077))
        spec = importlib.util.spec_from_file_location('auth0', Path(__file__).parents[1] / 'infra/vps/ws-production-auth0.py')
        self.m = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.m)
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.files = self.m.secure.SecureFiles(os.getuid(), os.getgid(), self.root)
        self.lock = self.root / self.m.LOCK
        self.drop = self.root / self.m.DROP
        self.source = self.root / self.m.SOURCE
        for directory in (self.lock.parent, self.drop.parent, self.source.parent, self.root/'run', self.root/'var/lib/arcade-admin'):
            directory.mkdir(parents=True)
        self.lock.touch()
        self.sentinel = self.source.parent / 'ws-server.env'
        self.sentinel.write_bytes(b'protected')
        self.pending, self.receipt = self.m.inputs(self.files, '17')
        self.pair = b'x'*32 + b'\n' + b'y'*64 + b'\n'

    def apply(self, run='17'):
        self.m.apply(self.files, run, lambda: None)

    def test_owner_deposit_promotion_rotation_and_replay(self):
        from unittest.mock import patch
        with patch.object(self.m.sys.stdin, 'isatty', return_value=True), \
                patch.object(self.m.getpass, 'getpass', side_effect=[self.m.DOMAIN, 'x'*32, 'y'*64]):
            self.m.deposit(self.files, '17')
        self.assertFalse(self.source.exists())
        self.assertFalse(self.drop.exists())
        with self.assertRaises(FileNotFoundError):
            self.apply('18')
        self.apply()
        self.assertFalse(self.pending.exists())
        self.assertEqual(self.files.read(self.source, 0o600), self.pair)
        self.assertEqual(self.files.read(self.drop, 0o644), self.m.CONFIG)
        self.assertNotIn(b'y'*64, self.drop.read_bytes() + self.receipt.read_bytes())
        self.assertEqual(self.sentinel.read_bytes(), b'protected')
        self.files.once(self.pending, self.pair)
        with self.assertRaises(self.m.secure.Refused):
            self.apply()
        next_input, _ = self.m.inputs(self.files, '18')
        self.files.once(next_input, self.pair.replace(b'y', b'z'))
        self.apply('18')
        self.assertEqual(self.source.read_bytes(), self.pair.replace(b'y', b'z'))
        self.drop.write_bytes(b'drift')
        self.files.once(self.m.inputs(self.files, '19')[0], self.pair)
        with self.assertRaises(self.m.secure.Refused):
            self.apply('19')
        self.assertEqual(self.drop.read_bytes(), b'drift')

    def test_deposit_requires_confirmed_retirement_and_private_input(self):
        from unittest.mock import patch
        with patch.object(self.m.sys.stdin, 'isatty', return_value=True), \
                patch.object(self.m.getpass, 'getpass', return_value='wrong') as prompt:
            with self.assertRaises(self.m.secure.Refused):
                self.m.deposit(self.files, '17')
            self.assertEqual(prompt.call_count, 1)
        with patch.object(self.m.sys.stdin, 'isatty', return_value=False), self.assertRaises(self.m.secure.Refused):
            self.m.deposit(self.files, '17')
        self.assertFalse(self.pending.exists())

    def test_refuse_unsafe_or_conflicting_input_before_promotion(self):
        for data in (b'', self.pair[:-1], self.pair + b'EXTRA=1\n', self.pair.replace(b'y', b' ')):
            self.files.once(self.pending, data)
            with self.assertRaises(self.m.secure.Refused):
                self.apply()
            self.pending.unlink()
        self.pending.symlink_to(self.sentinel)
        with self.assertRaises(OSError):
            self.apply()
        self.pending.unlink()
        self.files.once(self.pending, self.pair)
        self.pending.chmod(0o644)
        with self.assertRaises(self.m.secure.Refused):
            self.apply()
        self.pending.chmod(0o600)
        with self.lock.open() as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            with self.assertRaises(BlockingIOError):
                self.apply()
        self.drop.symlink_to(self.sentinel)
        with self.assertRaises(self.m.secure.Refused):
            self.apply()
        self.assertFalse(self.receipt.exists())
        self.assertFalse(self.source.exists())
        self.assertEqual(self.sentinel.read_bytes(), b'protected')

    def test_preflight_checks_running_identities_and_production_with_fixed_commands(self):
        from unittest.mock import patch
        from types import SimpleNamespace
        commands = []
        uids = {'arcade': 101, 'arcade-preview': 102}

        def run(*args):
            commands.append(args)
            if args[0] == '/usr/local/sbin/arcade-ws-production-env-preflight':
                return 'PASS LIVE Redis V3 prod'
            self.assertEqual(args[0], '/usr/bin/systemctl')
            if args[1] == '--version':
                return 'systemd 255'
            self.assertEqual(args[1], 'show')
            preview = args[2] == 'ws-server-preview.service'
            return {'User': 'arcade-preview' if preview else 'arcade', 'ActiveState': 'active',
                    'NeedDaemonReload': 'no', 'MainPID': '102' if preview else '101'}[args[4]]

        with patch.object(self.m, 'command', run), \
                patch.object(self.m.pwd, 'getpwnam', side_effect=lambda name: SimpleNamespace(pw_uid=uids[name])), \
                patch.object(Path, 'stat', autospec=True, side_effect=lambda path: SimpleNamespace(st_uid=int(path.name))):
            self.m.preflight()
            self.assertEqual(commands[-1], ('/usr/local/sbin/arcade-ws-production-env-preflight',))
            uids['arcade-preview'] = 101
            with self.assertRaises(self.m.secure.Refused):
                self.m.preflight()

    def test_preflight_refusal_and_interrupted_install(self):
        from unittest.mock import patch
        self.files.once(self.pending, self.pair)
        with patch.object(self.m, 'command', return_value='arcade-preview'), self.assertRaises(self.m.secure.Refused):
            self.m.apply(self.files, '17')
        self.assertFalse(self.receipt.exists())
        self.assertFalse(self.source.exists())
        original = self.files.atomic

        def interrupted(path, *args):
            if path == self.drop:
                raise OSError()
            original(path, *args)

        with patch.object(self.files, 'atomic', interrupted), self.assertRaises(OSError):
            self.apply()
        self.assertTrue(self.receipt.exists())
        self.assertFalse(self.drop.exists())
        self.assertEqual(self.files.read(self.source, 0o600), self.pair)
        with self.assertRaises(self.m.secure.Refused):
            self.apply()


if __name__ == '__main__':
    unittest.main()
