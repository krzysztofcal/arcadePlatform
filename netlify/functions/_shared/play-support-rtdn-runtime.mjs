import { createPlaySupportIntake } from './play-support-intake.mjs';
import { createPlaySupportRtdnHandler } from './play-support-rtdn.mjs';

export function createPlaySupportRtdnRuntime({
  environment, packageName, subscription, verifyAuthorization, codec, store, publisher, recoveryHealthy
}) {
  return createPlaySupportRtdnHandler({
    environment, packageName, subscription, verifyAuthorization, recoveryHealthy,
    ...createPlaySupportIntake({ environment, packageName, codec, store, publisher })
  });
}
