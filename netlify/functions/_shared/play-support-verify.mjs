import { createPlaySupportCapabilities, playSupportBinding, playSupportUuid } from './play-support-capability.mjs';
import { createPlaySupportIntake } from './play-support-intake.mjs';
import { inspectPlaySupportPurchase, isRealStagePurchase } from './play-support-purchase.mjs';

const PACKAGES = new Map([
  ['stage', 'pl.kcswh.arcadepoker.stage'],
  ['production', 'pl.kcswh.arcadepoker']
]);
const maxBodyBytes = 12 * 1024;

async function readToken(request) {
  if (!request.body || Number(request.headers.get('content-length')) > maxBodyBytes) return null;
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request.body) {
    bytes += chunk.length;
    if (bytes > maxBodyBytes) return null;
    chunks.push(chunk);
  }
  const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  const token = body?.token;
  if (typeof token !== 'string' || Object.keys(body).length !== 1 || !token || Buffer.byteLength(token) > 8192 ||
      /[\u0000-\u0020\u007f]/.test(token) || token === '.' || token === '..') return null;
  return token;
}

export function createPlaySupportVerification({
  environment = 'stage', packageName = 'pl.kcswh.arcadepoker.stage',
  signingKey, getActiveBinding, allowSubmission, recoveryHealthy, codec, store, publisher, now = Date.now
}) {
  if (PACKAGES.get(environment) !== packageName ||
      [getActiveBinding, allowSubmission, recoveryHealthy].some(fn => typeof fn !== 'function')) {
    throw new Error('play_support_verification_config');
  }
  const capabilities = createPlaySupportCapabilities(signingKey, now, { environment, packageName });
  const intake = createPlaySupportIntake({ environment, packageName, codec, store, publisher });

  return {
    // The caller must obtain userId from freshly verified Supabase auth.
    // Lookup must verify active status and return only that account's Stage binding.
    async issueRestore(userId) {
      if (typeof userId !== 'string' || !playSupportUuid.test(userId)) return null;
      const binding = await getActiveBinding(userId);
      if (typeof binding !== 'string' || !playSupportBinding.test(binding)) return null;
      return capabilities.issue({ purpose: 'restore', binding }, now() + 60000);
    },

    // The transport must pin the approved Stage target and rate-limit by binding.
    // This submission returns no product, receipt, entitlement or owner details.
    async submit(request) {
      const reply = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
      if (request.method !== 'POST') return reply(405);
      const auth = request.headers.get('authorization');
      const scope = auth?.startsWith('Bearer ') && capabilities.verify(auth.slice(7));
      if (scope?.purpose !== 'restore') return reply(401);
      let token;
      try { token = await readToken(request); } catch { return reply(400); }
      if (!token) return reply(400);

      try {
        if (await allowSubmission(request, scope.binding) !== true) return reply(403);
        // Admit only authoritative evidence matching the signed account scope.
        // The shared worker re-reads Google under its lease before applying.
        const signal = AbortSignal.timeout(10000);
        const purchase = await publisher.readPurchase(token, signal);
        const observed = inspectPlaySupportPurchase(purchase, {
          environment, accountBinding: scope.binding
        });
        const realStagePurchase = environment === 'stage' && isRealStagePurchase(purchase, scope.binding);
        if (observed.state === 'REJECTED' && !realStagePurchase) return reply(202);
        if (!await intake.enqueue({ token, realStageBinding: realStagePurchase ? scope.binding : null })) return reply(503);
        if (realStagePurchase) return reply(503);
        const result = await intake.process({ token }, scope, signal);
        if (result.state === 'REAL_STAGE_PURCHASE') return reply(503);
        if (result.state !== 'COMPLETE' && await recoveryHealthy() !== true) return reply(503);
        return reply(202);
      } catch {
        return reply(503);
      }
    }
  };
}
