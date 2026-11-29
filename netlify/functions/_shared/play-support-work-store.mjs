import { createPlaySupportAckStore } from './play-support-ack-worker.mjs';

export function createPlaySupportWorkStore(beginSupportSql) {
  const query = (statement, args) => beginSupportSql(async tx => {
    const [row] = await tx.unsafe(statement, args);
    return row;
  });
  return {
    ...createPlaySupportAckStore(beginSupportSql),

    async stageCheckoutSafe() {
      const row = await query('select arcade_play_api.play_support_stage_checkout_safe() as safe', []);
      if (typeof row?.safe !== 'boolean') throw new Error('play_support_incident_gate_unconfirmed');
      return row.safe;
    },

    async recordIncident(claim, reason, binding) {
      const row = await query('select arcade_play_api.play_support_record_incident($1,$2,$3,$4,$5) as result',
        [claim.packageName, claim.tokenHash, claim.generation, reason, binding ?? null]);
      return row?.result === true;
    },

    async enqueue(packageName, tokenHash, envelope, { messageId = null, eventAt = null, realStageBinding = null, verifiedVoidOrder = null, voidHint = null } = {}) {
      return beginSupportSql(async tx => {
        const [row] = await tx.unsafe(
          'select arcade_play_api.play_support_enqueue_inbox($1,$2,$3,$4,$5,$6,$7,$8) as result',
          [packageName, tokenHash, envelope.keyVersion, envelope.nonce, envelope.ciphertext, envelope.tag, messageId, eventAt]
        );
        if (row?.result !== true) return false;
        if (realStageBinding !== null) {
          const [incident] = await tx.unsafe(
            "select arcade_play_api.play_support_record_incident($1,$2,null,'REAL_STAGE_PURCHASE',$3) as result",
            [packageName, tokenHash, realStageBinding]
          );
          if (incident?.result !== true) throw new Error('play_support_incident_unconfirmed');
        }
        if (voidHint !== null) {
          const [hint] = await tx.unsafe('select arcade_play_api.play_support_record_void_hint($1,$2,$3) as result',
            [packageName, tokenHash, voidHint]);
          if (hint?.result !== true) throw new Error('play_support_void_hint_unconfirmed');
        }
        if (verifiedVoidOrder !== null) {
          const [voidEvidence] = await tx.unsafe(
            'select arcade_play_api.play_support_record_verified_void($1,$2,$3) as result',
            [packageName, tokenHash, verifiedVoidOrder]
          );
          if (voidEvidence?.result !== true) throw new Error('play_support_void_evidence_unconfirmed');
        }
        return true;
      });
    },

    async readVoidCursor(packageName) {
      return query('select * from arcade_play_api.play_support_void_cursor($1)', [packageName]);
    },

    async advanceVoidCursor(packageName, cursor, end, next, restart = false) {
      const row = await query('select arcade_play_api.play_support_advance_void_cursor($1,$2,$3,$4,$5,$6,$7) as result',
        [packageName, cursor.checked_through, cursor.window_end, cursor.page_token, end, next, restart]);
      return row?.result === true;
    },

    async isVoidComplete(packageName, tokenHash, orderId) {
      const row = await query('select arcade_play_api.play_support_void_complete($1,$2,$3) as result',
        [packageName, tokenHash, orderId]);
      return row?.result === true;
    },

    async claim(packageName, tokenHash) {
      const row = await query('select * from arcade_play_api.play_support_claim_with_void($1,$2)', [packageName, tokenHash]);
      if (!row?.token_hash) return null;
      return {
        packageName,
        tokenHash: row.token_hash,
        generation: row.generation,
        failureCount: Number(row.failure_count),
        verifiedVoid: row.verified_void === true,
        voidPending: row.verified_void === null,
        envelope: {
          keyVersion: row.token_key_version, nonce: row.token_nonce,
          ciphertext: row.token_ciphertext, tag: row.token_tag
        }
      };
    },

    async applyVerifiedVoid(claim) {
      const row = await query('select * from arcade_play_api.play_support_apply_verified_void($1,$2,$3)',
        [claim.packageName, claim.tokenHash, claim.generation]);
      return { outcome: row?.outcome, receiptId: row?.receipt_id, ackUncertain: row?.ack_uncertain === true };
    },

    async applyPurchase(purchase) {
      const row = await query('select * from arcade_play_api.play_support_apply_purchase($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)', [
        purchase.packageName, purchase.tokenHash, purchase.generation, purchase.accountBinding,
        purchase.sku, purchase.state, purchase.isTest, purchase.orderId, purchase.completedAt, purchase.acknowledged
      ]);
      if (typeof row?.outcome !== 'string') throw new Error('play_support_purchase_result_missing');
      return { outcome: row.outcome, receiptId: row.receipt_id };
    },

    async complete(receiptId, generation) {
      const row = await query('select arcade_play_api.play_support_complete_inbox($1,$2) as result', [receiptId, generation]);
      return row?.result === true;
    },

    async isComplete(packageName, tokenHash, messageId) {
      const row = await query('select arcade_play_api.play_support_inbox_is_complete($1,$2,$3) as result',
        [packageName, tokenHash, messageId]);
      return row?.result === true;
    },

    async reschedule(claim, nextCheckAt, failed) {
      const row = await query('select arcade_play_api.play_support_reschedule_inbox($1,$2,$3,$4,$5) as result',
        [claim.packageName, claim.tokenHash, claim.generation, nextCheckAt, failed]);
      return row?.result === true;
    }
  };
}
