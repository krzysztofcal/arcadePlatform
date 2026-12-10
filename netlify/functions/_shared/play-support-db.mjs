import { X509Certificate } from 'node:crypto';

const STAGE_PROJECT = 'krydukthwdvccggbyjfw';
const STAGE_POOLER = 'aws-0-eu-west-3.pooler.supabase.com';
const PRODUCTION_PROJECT = 'otbqfijerkieoxwpxjnm';
const PRODUCTION_POOLERS = new Set(['aws-0-eu-west-3.pooler.supabase.com', 'aws-1-eu-west-3.pooler.supabase.com']);
const WRITER = 'play_support_writer';

function normalizeCa(ca) {
  return typeof ca === 'string' && ca.includes('\\n') ? ca.replace(/\\n/g, '\n') : ca;
}

// Pass explicit options to postgres.js. URI options cannot override TLS,
// database, role or pool limits.
function playSupportConnection(value, ca, { project, poolers, errorCode }) {
  try {
    const pem = normalizeCa(ca);
    if (typeof value !== 'string' || /[?#]/.test(value) || typeof pem !== 'string' ||
        !new X509Certificate(pem).ca) throw new Error();
    const url = new URL(value);
    const username = decodeURIComponent(url.username);
    const password = decodeURIComponent(url.password);
    const direct = url.hostname === `db.${project}.supabase.co` && (!url.port || url.port === '5432') &&
      username === WRITER;
    const pooled = poolers.has(url.hostname) && url.port === '6543' &&
      username === `${WRITER}.${project}`;
    if (!['postgresql:', 'postgres:'].includes(url.protocol) || url.pathname !== '/postgres' ||
        !password || password.includes('\u0000') || (!direct && !pooled)) {
      throw new Error();
    }

    return {
      host: url.hostname, port: pooled ? 6543 : 5432, username, database: 'postgres', password,
      ssl: { ca: pem, rejectUnauthorized: true }, max: 1, prepare: false, idle_timeout: 20, connect_timeout: 5
    };
  } catch {
    throw new Error(errorCode);
  }
}

export function playSupportStageConnection(value, ca) {
  return playSupportConnection(value, ca, {
    project: STAGE_PROJECT, poolers: new Set([STAGE_POOLER]), errorCode: 'play_support_stage_db_config'
  });
}

export function playSupportProductionConnection(value, ca) {
  return playSupportConnection(value, ca, {
    project: PRODUCTION_PROJECT, poolers: PRODUCTION_POOLERS, errorCode: 'play_support_production_db_config'
  });
}
