import { createHmac } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

const maxRunnerMinutes = 90;
const states = new Set(['NO_WORK', 'COMPLETE', 'PENDING', 'RETRY', 'STALE', 'SUPPORT_REQUIRED', 'REAL_STAGE_PURCHASE']);

async function main([deployId, sha, duration]) {
  const token = process.env.PLAY_SUPPORT_STAGE_RUNNER_TOKEN;
  const minutes = Number(duration);
  if (!/^[a-f0-9]{24}$/.test(deployId ?? '') || !/^[a-f0-9]{40}$/.test(sha ?? '') ||
      !Number.isInteger(minutes) || minutes < 1 || minutes > maxRunnerMinutes || !/^[a-f0-9]{64}$/.test(token ?? '')) {
    throw new Error('invalid_runner_config');
  }

  const bearer = createHmac('sha256', Buffer.from(token, 'hex')).update(deployId + ':' + sha).digest('hex');
  const url = `https://${deployId}--playkcswh.netlify.app/.netlify/functions/play-support-reconcile`;
  const stopAt = performance.now() + minutes * 60000;
  while (performance.now() < stopAt) {
    const started = performance.now();
    let response;
    try {
      response = await fetch(url, {
        method: 'POST', headers: { Authorization: 'Bearer ' + bearer }, redirect: 'error',
        signal: AbortSignal.timeout(Math.max(1, Math.min(15000, Math.floor(stopAt - started))))
      });
    } catch (error) {
      throw new Error(error?.name === 'TimeoutError' ? 'recovery_timeout' : 'recovery_transport');
    }
    if (!response.ok) throw new Error(`recovery_http_${response.status}`);
    const { state, checkoutPaused, voidState } = await response.json().catch(() => {
      throw new Error('recovery_response');
    });
    if (!states.has(state)) throw new Error('recovery_state');
    process.stdout.write(state + '\n');
    if (voidState === 'VOID_HISTORY_GAP' || voidState === 'VOID_RETRY') process.stdout.write(voidState + '\n');
    if (checkoutPaused === true) process.stdout.write('STAGE_CHECKOUT_PAUSED_NOTIFY_OWNER\n');
    const remaining = Math.min(stopAt - performance.now(), started + 10000 - performance.now());
    if (remaining > 0) await sleep(remaining);
  }
  process.stdout.write('SESSION_ENDED_VERIFY_DISPOSITION\n');
}

main(process.argv.slice(2)).catch(error => {
  const reason = /^(invalid_runner_config|recovery_(timeout|transport|response|state|http_[1-5][0-9]{2}))$/.test(error?.message)
    ? error.message : 'unconfirmed';
  process.stderr.write(`STAGE_RECOVERY_STOPPED_VERIFY_DISPOSITION ${reason}\n`);
  process.exitCode = 1;
});
