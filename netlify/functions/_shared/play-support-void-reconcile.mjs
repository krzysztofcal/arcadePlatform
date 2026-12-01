import { createPlaySupportIntake } from './play-support-intake.mjs';

const day = 86_400_000;
const overlapMs = 60 * 60_000;
const historyMs = 30 * day;
const pageSize = 5;

function fullVoid(entry) {
  // The publisher list only contains revocations. Partial quantity refunds
  // are outside this one-unit product contract.
  if (Object.hasOwn(entry, 'voidedQuantity')) return null;
  const token = entry.purchaseToken;
  const order = entry.orderId;
  if (typeof token !== 'string' || !token || Buffer.byteLength(token) > 8192 ||
      /[\u0000-\u0020\u007f]/.test(token) || token === '.' || token === '..' ||
      typeof order !== 'string' || !order || order.length > 128 || order !== order.trim()) {
    throw new Error('play_support_invalid_void_evidence');
  }
  return { token, verifiedVoidOrder: order };
}

export async function reconcilePlaySupportVoids({ packageName, publisher, store, codec, environment,
  signal, now = Date.now }) {
  const cursor = await store.readVoidCursor(packageName);
  const time = now();
  const through = cursor?.checked_through?.valueOf();
  const startMs = through - overlapMs;
  // Leave margin for the time between selecting the window and the API call.
  // Do not jump the checkpoint if an old window cannot be reproduced.
  if (!Number.isSafeInteger(through) || startMs < time - historyMs + 60000) return 'VOID_HISTORY_GAP';
  const wait = cursor.has_hint ? 60000 : day;
  if (!cursor.window_end && time - through < wait) return 'VOID_NOT_DUE';

  const endMs = cursor.window_end?.valueOf() ?? (time - 5000);
  let page;
  try {
    page = await publisher.listVoidedPurchases({
      startMs, endMs, pageToken: cursor.page_token, pageSize
    }, signal);
  } catch (error) {
    // A saved continuation may be rejected after a restart. Replay the
    // fixed window without advancing the completed high-water mark.
    if (cursor.page_token && error?.phase === 'voided' && error.status === 400 && !signal?.aborted) {
      await store.advanceVoidCursor(packageName, cursor, new Date(endMs), null, true);
    }
    return 'VOID_RETRY';
  }

  try {
    const intake = createPlaySupportIntake({ packageName, environment, codec, store, publisher });
    const entries = page.purchases.map(fullVoid).filter(Boolean);
    for (const entry of entries) {
      signal?.throwIfAborted();
      if (!await intake.enqueue(entry)) return 'VOID_RETRY';
    }
    signal?.throwIfAborted();
    return await store.advanceVoidCursor(packageName, cursor, new Date(endMs), page.nextPageToken)
      ? 'VOID_PAGE_SAVED' : 'VOID_RETRY';
  } catch {
    return 'VOID_RETRY';
  }
}
