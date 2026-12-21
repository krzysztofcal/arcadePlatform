"""One fixed WS maintenance request per approved VPS Admin run. No SQL or retries."""
import fcntl
import http.client
import json
import os
import re
import stat
import subprocess
import sys
from contextlib import closing

# Audit identity of the catalog, never a player's or approver's account.
ACTOR = "336b4933-0ea6-5b35-ad95-6a30654d56d9"
LOCK = "/opt/ws-server/.deploy-maintenance.lock"
ENV = "/etc/arcadeplatform/ws-server.env"
RECEIPTS = "/var/lib/arcade-admin"


def require(condition):
    if not condition:
        raise ValueError("unverified")


def command(*args, timeout=5):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                          text=True, timeout=timeout, env={"PATH": "/usr/bin:/bin"}).stdout.strip()


def production_token():
    require(command("/usr/local/sbin/arcade-ws-production-env-preflight", timeout=30) == "PASS LIVE Redis V3 prod")
    with os.fdopen(os.open(ENV, os.O_RDONLY | os.O_NONBLOCK | os.O_NOFOLLOW)) as source:
        meta = os.fstat(source.fileno())
        require(stat.S_ISREG(meta.st_mode) and meta.st_nlink == 1 and meta.st_size <= 1048576
                and meta.st_uid == meta.st_gid == 0 and stat.S_IMODE(meta.st_mode) == 0o600)
        values = [line.strip().split("=", 1)[1].strip() for line in source
                  if line.strip().startswith("POKER_WS_INTERNAL_TOKEN=")]
    require(len(values) == 1)
    token = values[0]
    if len(token) >= 2 and token[0] in ("'", '"') and token[0] == token[-1]:
        token = token[1:-1]
    require(re.fullmatch(r"[!-~]{1,4096}", token))
    return token


def ws_pid():
    pid = command("/usr/bin/systemctl", "show", "ws-server.service", "-p", "MainPID", "--value")
    require(re.fullmatch(r"[1-9][0-9]*", pid))
    return pid


def request(pid, token, body=None):
    with closing(http.client.HTTPConnection("127.0.0.1", 3000, timeout=5)) as client:
        client.connect()
        # Verify the established socket before sending credentials, even across a WS restart.
        client.auto_open = False
        port = client.sock.getsockname()[1]
        peer = command("/usr/bin/ss", "-Htnp", "state", "established", f"sport = :3000 and dport = :{port}")
        require(re.findall(r"pid=(\d+),", peer) == [pid] and ws_pid() == pid)
        client.request("GET" if body is None else "POST", "/internal/admin/poker-maintenance",
                       None if body is None else json.dumps(body),
                       {"Authorization": "Bearer " + token, "Content-Type": "application/json"})
        response = client.getresponse()
        require(response.status == 200)
        data = response.read(65537)
        require(len(data) <= 65536)
        result = json.loads(data)
        require(result["ok"] is True and result["environment"] == "production")
        return result


def verify_profile(status, target):
    hold = status["newHandsHold"]
    require(hold["configured"] is True and hold["active"] is False and hold["drain"] is False)
    profile = status["continuous"]
    require(profile["maintenanceEnabled"] is (target == 2) and profile["maxDesiredTableCount"] == 2
            and type(profile["desiredTableCount"]) is int and profile["desiredTableCount"] == target
            and type(profile["effectiveDesiredTableCount"]) is int and profile["effectiveDesiredTableCount"] == target
            and profile["supervisor"]["started"] is True
            and profile["supervisor"]["lastError"] is None and isinstance(profile["tables"], list))
    return profile["tables"]


def apply(action, run_id):
    require(action in ("pause", "resume-two") and re.fullmatch(r"[1-9][0-9]{0,19}", run_id))
    target = 0 if action == "pause" else 2
    marker_path = os.path.join(RECEIPTS, "poker-production-" + run_id)
    with os.fdopen(os.open(LOCK, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)) as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        meta = os.fstat(lock.fileno())
        require(stat.S_ISREG(meta.st_mode) and meta.st_nlink == 1
                and os.path.samestat(meta, os.lstat(LOCK)))
        token = production_token()
        pid = ws_pid()
        tables = verify_profile(request(pid, token), 2 - target)
        require(len(tables) <= 2 and (target == 0 or not tables))
        require(all(t["lifecycleKind"] == "CONTINUOUS_BOT" and t["managedProfileKey"] == "CONTINUOUS_BOT_DEFAULT"
                    and t["status"] == "OPEN" and t["humanParticipation"] == "none" for t in tables))
        # Consume this approval before the only POST. Keep it consumed after any ambiguous outcome.
        with open(marker_path, "x") as marker:
            marker.write(action + "\n")
        try:
            result = request(pid, token, {"operation": "set_desired_state", "enabled": target == 2,
                                         "desiredTableCount": target, "actorUserId": ACTOR,
                                         "requestId": "vps-admin-" + run_id})
            require(result["operation"] == "set_desired_state" and result["profileChanged"] is True
                    and type(result["effectiveDesiredTableCount"]) is int and result["effectiveDesiredTableCount"] == target
                    and result["reconciliationResult"] == "ok")
            verify_profile(request(pid, token), target)
        except Exception:
            return 1, "inspect_no_retry"
        return 0, f"production profile_confirmed desired={target} convergence=unverified"


if __name__ == "__main__":
    try:
        require(os.geteuid() == 0 and len(sys.argv) == 3)
        code, message = apply(*sys.argv[1:])
    except Exception:
        code, message = 2, "preflight_refused"
    print(message)
    sys.exit(code)
