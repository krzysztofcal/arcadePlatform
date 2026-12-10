import { createPlaySupportClientEntry } from './_shared/play-support-stage-client.mjs';

export const config = {
  path: '/.netlify/functions/play-support-verify',
  rateLimit: { action: 'rate_limit', aggregateBy: ['ip', 'domain'], windowSize: 60, windowLimit: 30 }
};

export default createPlaySupportClientEntry(config.path, 'verify');
