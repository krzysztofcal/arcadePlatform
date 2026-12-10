import { createHmac, timingSafeEqual } from 'node:crypto';

const TARGETS = new Map([
  ['stage', { issuer: 'arcade-play-support-stage', audience: 'pl.kcswh.arcadepoker.stage' }],
  ['production', { issuer: 'arcade-play-support-production', audience: 'pl.kcswh.arcadepoker' }]
]);
const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
export const playSupportUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const playSupportBinding = /^[0-9a-f]{32}$/;
export const playSupportSkus = new Set(['supporter_bronze', 'supporter_silver', 'supporter_gold']);

export function createPlaySupportCapabilities(key, now = Date.now, { environment = 'stage', packageName } = {}) {
  const target = TARGETS.get(environment);
  if (!target || (packageName !== undefined && packageName !== target.audience) ||
      !Buffer.isBuffer(key) || key.length < 32) {
    throw new Error('play_support_capability_config');
  }
  const { issuer, audience } = target;
  const sign = value => createHmac('sha256', key).update(value).digest();
  const seconds = () => Math.floor(now() / 1000);
  return {
    issue(scope, expiresAt) {
      const iat = seconds();
      const exp = Math.min(Math.floor(expiresAt / 1000), iat + 60);
      if (!Number.isFinite(exp) || exp <= iat) return null;
      const claims = { ...scope, iss: issuer, aud: audience, iat, exp };
      const unsigned = header + '.' + Buffer.from(JSON.stringify(claims)).toString('base64url');
      return unsigned + '.' + sign(unsigned).toString('base64url');
    },

    verify(value) {
      if (typeof value !== 'string' || value.length > 2048) return null;
      const parts = value.split('.');
      const [encodedHeader, payload, signature] = parts;
      if (parts.length !== 3 || encodedHeader !== header || !/^[A-Za-z0-9_-]+$/.test(payload) ||
          !/^[A-Za-z0-9_-]{43}$/.test(signature)) return null;
      if (!timingSafeEqual(sign(header + '.' + payload), Buffer.from(signature, 'base64url'))) return null;
      try {
        const { iss, aud, iat, exp, purpose, binding, sku, attempt } =
          JSON.parse(Buffer.from(payload, 'base64url').toString());
        const time = seconds();
        if (iss !== issuer || aud !== audience || !Number.isInteger(iat) || !Number.isInteger(exp) ||
            iat > time || exp <= time || exp - iat > 60 ||
            typeof binding !== 'string' || !playSupportBinding.test(binding)) return null;
        if (purpose === 'restore' && sku === undefined && attempt === undefined) {
          return { purpose, binding };
        }
        if (purpose === 'launch' && playSupportSkus.has(sku) && playSupportUuid.test(attempt)) {
          return { purpose, binding, sku, attempt };
        }
        return null;
      } catch {
        return null;
      }
    }
  };
}
