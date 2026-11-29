import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reconcilePlaySupportVoids } from '../netlify/functions/_shared/play-support-void-reconcile.mjs';

test('void cursor repeats an interrupted page, fixes the window and stops at the history gap', async () => {
  const day = 86400000;
  let time = Date.UTC(2026, 10, 29);
  const originalTime = time;
  const cursor = { checked_through: new Date(time - day), window_end: null, page_token: null };
  const requests = [];
  const orders = [];
  let fail = true;
  let rejectContinuation = false;
  const input = {
    environment: 'stage', packageName: 'pl.kcswh.arcadepoker.stage', now: () => time,
    codec: { encrypt: token => ({ encryptedFixture: token }) },
    publisher: { listVoidedPurchases: async options => {
      requests.push(options);
      if (options.pageToken && rejectContinuation) throw Object.assign(new Error(), { status: 400, phase: 'voided' });
      return options.pageToken ? { purchases: [], nextPageToken: null } : {
        purchases: [{ purchaseToken: 'old', orderId: 'old-order' },
          { purchaseToken: 'partial', orderId: 'partial-order', voidedQuantity: 1 },
          { purchaseToken: 'second', orderId: 'second-order' }],
        nextPageToken: 'following-page'
      };
    } },
    store: {
      readVoidCursor: async () => cursor,
      enqueue: async (_, __, envelope, { verifiedVoidOrder }) => {
        if (verifiedVoidOrder === 'second-order' && fail) throw new Error('interrupted');
        orders.push([envelope.encryptedFixture, verifiedVoidOrder]);
        return true;
      },
      advanceVoidCursor: async (_, expected, end, next, restart) => {
        assert.equal(expected, cursor);
        if (!next && !restart) cursor.checked_through = end;
        cursor.window_end = next || restart ? end : null;
        cursor.page_token = next;
        return true;
      }
    }
  };
  assert.equal(await reconcilePlaySupportVoids(input), 'VOID_RETRY');
  assert.equal(cursor.page_token, null);
  fail = false;
  assert.equal(await reconcilePlaySupportVoids(input), 'VOID_PAGE_SAVED');
  assert.equal(cursor.checked_through.valueOf(), originalTime - day);
  assert.equal(cursor.page_token, 'following-page');
  time += 15000;
  rejectContinuation = true;
  assert.equal(await reconcilePlaySupportVoids(input), 'VOID_RETRY');
  assert.equal(cursor.checked_through.valueOf(), originalTime - day);
  assert.equal(cursor.page_token, null);
  rejectContinuation = false;
  assert.equal(await reconcilePlaySupportVoids(input), 'VOID_PAGE_SAVED');
  assert.equal(requests[3].endMs, originalTime - 5000);
  assert.equal(await reconcilePlaySupportVoids(input), 'VOID_PAGE_SAVED');
  assert.equal(cursor.checked_through.valueOf(), originalTime - 5000);
  assert.equal(requests[2].endMs, originalTime - 5000);
  assert.equal(requests[2].pageSize, 5);
  assert.deepEqual(orders, [['old', 'old-order'], ['old', 'old-order'], ['second', 'second-order'],
    ['old', 'old-order'], ['second', 'second-order']]);
  time += 31 * day;
  assert.equal(await reconcilePlaySupportVoids(input), 'VOID_HISTORY_GAP');
  assert.equal(requests.length, 5);
  assert.equal(cursor.checked_through.valueOf(), originalTime - 5000);
});
