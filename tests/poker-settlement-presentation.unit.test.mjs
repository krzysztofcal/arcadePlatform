import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function loadHooks(){
  const source = fs.readFileSync(path.join(process.cwd(), 'poker', 'poker-v2.js'), 'utf8');
  const sandbox = {
    window: {
      __RUNNING_POKER_UI_TESTS__: true,
      location: { search: '' }
    },
    document: {
      readyState: 'loading',
      addEventListener(){},
      getElementById(){ return null; },
      querySelector(){ return null; }
    },
    URLSearchParams,
    Date,
    console
  };
  sandbox.window.document = sandbox.document;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: 'poker/poker-v2.js' });
  return sandbox.window.__POKER_V2_TEST_HOOKS__;
}

function plain(value){
  return JSON.parse(JSON.stringify(value));
}

function project(hooks, showdown, payouts, settledAt = '2026-07-14T12:00:00.000Z'){
  return plain(hooks.buildSettlementPresentation({
    showdown,
    handSettlement: { handId: showdown.handId, settledAt, payouts }
  }));
}

function celebrationInput(hooks, amount = 500){
  const showdown = { handId: 'h', reason: 'computed', winners: ['a'], potAwardedTotal: amount,
    potsAwarded: [{ amount, winners: ['a'], eligibleUserIds: ['a', 'b'] }] };
  return { handId: 'h', phase: 'SETTLED', buyIn: 100, showdown,
    handSettlement: { handId: 'h', payouts: { a: amount } },
    settlementPresentation: project(hooks, showdown, { a: amount }), communityCards: [], revealedShowdownCardsByUserId: {} };
}

test('celebrations prove a royal from legal cards and fail closed when winner proof is insufficient', () => {
  const hooks = loadHooks();
  const input = celebrationInput(hooks, 500);
  input.communityCards = ['10', 'J', 'Q'].map(r => ({ r, s: 'S' }));
  input.revealedShowdownCardsByUserId.a = ['K', 'A'].map(r => ({ r, s: 'S' }));
  assert.deepEqual(plain(hooks.selectCelebrationForSettlement(input)), {
    kind: 'hand', userId: 'a', title: 'ROYAL FLUSH', cards: ['10', 'J', 'Q', 'K', 'A'].map(r => ({ r, s: 'S' }))
  });
  input.revealedShowdownCardsByUserId.a = [{ r: 'K', s: 'H' }, { r: '2', s: 'C' }];
  assert.equal(hooks.selectCelebrationForSettlement(input).kind, 'pot');
  input.buyIn = null;
  assert.equal(hooks.selectCelebrationForSettlement(input), null);
  input.revealedShowdownCardsByUserId.a = [];
  input.heroCards = ['K', 'A'].map(r => ({ r, s: 'S' }));
  assert.equal(hooks.selectCelebrationForSettlement(input), null, 'never consult private cards');
  input.buyIn = 100;
  input.currentUserId = 'a';
  assert.deepEqual(plain(hooks.selectCelebrationForSettlement(input)), {
    kind: 'hand', userId: 'a', title: 'ROYAL FLUSH', cards: ['10', 'J', 'Q', 'K', 'A'].map(r => ({ r, s: 'S' }))
  }, 'the viewer may use their own current-hand cards to prove the winning hand');
  input.currentUserId = 'spectator';
  assert.equal(hooks.selectCelebrationForSettlement(input).kind, 'pot', 'a spectator still cannot inspect the winner private cards');
  input.communityCards = ['10', 'J', 'Q', 'K', 'A'].map(r => ({ r, s: 'H' }));
  assert.equal(hooks.selectCelebrationForSettlement(input).title, 'ROYAL FLUSH', 'board royal is public proof');
  input.showdown.reason = 'all_folded';
  input.showdown.potsAwarded[0].eligibleUserIds = ['a'];
  input.settlementPresentation = project(hooks, input.showdown, input.handSettlement.payouts);
  assert.equal(hooks.selectCelebrationForSettlement(input).title, 'ROYAL FLUSH', 'confirmed fold winner can prove a public board royal');
  input.handId = 'other';
  assert.equal(hooks.selectCelebrationForSettlement(input), null);
});

test('live royal presentation never invents cards while preview may use an explicit demo hand', () => {
  const hooks = loadHooks();
  assert.equal(hooks.resolveCelebrationRoyalCards(undefined, false), null);
  assert.equal(hooks.resolveCelebrationRoyalCards(['10S', 'JS', 'QH', 'KS', 'AS'], false), null);
  assert.deepEqual(plain(hooks.resolveCelebrationRoyalCards(undefined, true)),
    ['10', 'J', 'Q', 'K', 'A'].map(r => ({ r, s: 'S' })));
});

test('verified winning hands select their authentic best five cards before Monster Pot', () => {
  const hooks = loadHooks();
  const cases = [
    { title: 'STRAIGHT', board: ['2S', '3H', '4D', '8C', 'KS'], hole: ['5H', 'AC'], cards: ['2S', '3H', '4D', '5H', 'AC'] },
    { title: 'FLUSH', board: ['2S', '4S', '6S', '8S', '10S'], hole: ['3H', '5D'], cards: ['2S', '4S', '6S', '8S', '10S'] },
    { title: 'FULL HOUSE', board: ['2S', '2H', '2D', '9C', 'KD'], hole: ['9S', '4H'], cards: ['2S', '2H', '2D', '9C', '9S'] },
    { title: 'FOUR OF A KIND', board: ['7S', '7H', '7D', 'KC', '3S'], hole: ['7C', 'AH'], cards: ['7S', '7H', '7D', '7C', 'AH'] },
    { title: 'STRAIGHT FLUSH', board: ['6S', '7S', '8S', '9S', '2D'], hole: ['10S', 'KH'], cards: ['6S', '7S', '8S', '9S', '10S'] },
    { title: 'ROYAL FLUSH', board: ['10S', 'JS', 'QS', '2D', '3H'], hole: ['KS', 'AS'], cards: ['10S', 'JS', 'QS', 'KS', 'AS'] }
  ];
  for (const hand of cases){
    const input = celebrationInput(hooks, 500);
    input.communityCards = hand.board.map(card => ({ r: card.slice(0, -1), s: card.slice(-1) }));
    input.revealedShowdownCardsByUserId.a = hand.hole.map(card => ({ r: card.slice(0, -1), s: card.slice(-1) }));
    const selected = hooks.selectCelebrationForSettlement(input);
    assert.equal(selected.kind, 'hand', hand.title);
    assert.equal(selected.title, hand.title);
    assert.equal(selected.userId, 'a');
    assert.deepEqual(plain(selected.cards).map(card => card.r + card.s).sort(), hand.cards.slice().sort(), hand.title + ' cards');
  }
  const hidden = celebrationInput(hooks, 499);
  hidden.communityCards = ['2S', '3H', '4D', '8C', 'KS'].map(card => ({ r: card.slice(0, -1), s: card.slice(-1) }));
  assert.equal(hooks.selectCelebrationForSettlement(hidden), null, 'a public non-royal board cannot prove a hidden winner hand');
  const ordinary = celebrationInput(hooks, 499);
  ordinary.communityCards = ['2S', '5H', '7D', '9C', 'KC'].map(card => ({ r: card.slice(0, -1), s: card.slice(-1) }));
  ordinary.revealedShowdownCardsByUserId.a = [{ r: '2', s: 'D' }, { r: 'A', s: 'H' }];
  assert.equal(hooks.selectCelebrationForSettlement(ordinary), null, 'a pair does not qualify for card art');
});

test('monster pot uses each contested recipient award, excludes returns and fails closed', () => {
  const hooks = loadHooks();
  assert.equal(hooks.selectCelebrationForSettlement(celebrationInput(hooks, 499)), null);
  assert.deepEqual(plain(hooks.selectCelebrationForSettlement(celebrationInput(hooks, 500))), {
    kind: 'pot', userId: 'a', amount: 500
  });
  const input = celebrationInput(hooks);
  input.showdown.potAwardedTotal = 1000;
  input.showdown.potsAwarded = [{ amount: 600, winners: ['a', 'b'], eligibleUserIds: ['a', 'b'] }, { amount: 400, winners: ['a'], eligibleUserIds: ['a'] }];
  input.handSettlement.payouts = { a: 700, b: 300 };
  input.settlementPresentation = project(hooks, input.showdown, input.handSettlement.payouts);
  assert.equal(hooks.selectCelebrationForSettlement(input), null);
  input.showdown.potsAwarded[1].eligibleUserIds = ['a', 'c'];
  input.settlementPresentation = project(hooks, input.showdown, input.handSettlement.payouts);
  assert.deepEqual(plain(hooks.selectCelebrationForSettlement(input)), {
    kind: 'pot', userId: 'a', amount: 700
  }, 'sum main and side awards for the same winner');
  input.settlementPresentation.valid = false;
  assert.equal(hooks.selectCelebrationForSettlement(input), null);
});

test('Monster Pot accepts an awarded all-folded main pot and never counts an uncalled return', () => {
  const hooks = loadHooks();
  const input = celebrationInput(hooks, 500);
  input.showdown.reason = 'all_folded';
  input.showdown.potsAwarded = [{ amount: 500, winners: ['a'], eligibleUserIds: ['a'] }];
  input.handSettlement.payouts = { a: 500 };
  input.settlementPresentation = project(hooks, input.showdown, input.handSettlement.payouts);
  assert.deepEqual(plain(hooks.selectCelebrationForSettlement(input)), {
    kind: 'pot', userId: 'a', amount: 500
  });
  input.showdown.reason = 'computed';
  input.showdown.potsAwarded = [{ amount: 500, winners: ['a'], eligibleUserIds: ['a'] }];
  input.settlementPresentation = project(hooks, input.showdown, input.handSettlement.payouts);
  assert.equal(hooks.selectCelebrationForSettlement(input), null);
});

test('celebrations prefer the local qualifying winner without overriding royal priority', () => {
  const hooks = loadHooks();
  const input = celebrationInput(hooks);
  input.currentUserId = 'b';
  input.showdown.winners = ['a', 'b'];
  input.showdown.potAwardedTotal = 1000;
  input.showdown.potsAwarded = [{ amount: 1000, winners: ['a', 'b'], eligibleUserIds: ['a', 'b'] }];
  input.handSettlement.payouts = { a: 500, b: 500 };
  input.settlementPresentation = project(hooks, input.showdown, input.handSettlement.payouts);
  assert.equal(hooks.selectCelebrationForSettlement(input).userId, 'b', 'split contested awards qualify independently');
  input.communityCards = ['10', 'J', 'Q', 'K', 'A'].map(r => ({ r, s: 'S' }));
  assert.equal(hooks.selectCelebrationForSettlement(input).userId, 'b', 'shared board royal prefers viewer');
  input.communityCards = ['10', 'J', 'Q'].map(r => ({ r, s: 'S' }));
  input.revealedShowdownCardsByUserId.a = ['K', 'A'].map(r => ({ r, s: 'S' }));
  assert.deepEqual(plain(hooks.selectCelebrationForSettlement(input)).userId, 'a', 'opponent royal outranks local pot');
  input.revealedShowdownCardsByUserId = {};
  input.currentUserId = 'spectator';
  assert.equal(hooks.selectCelebrationForSettlement(input).userId, 'a', 'unknown viewer never becomes winner');
  input.currentUserId = 'b';
  input.showdown.potsAwarded = [{ amount: 1000, winners: ['a'], eligibleUserIds: ['a', 'b'] }];
  input.handSettlement.payouts = { a: 1000 };
  input.settlementPresentation = project(hooks, input.showdown, input.handSettlement.payouts);
  assert.equal(hooks.selectCelebrationForSettlement(input).userId, 'a', 'viewer must actually qualify');
});

function streakSettlement(hooks, options){
  const handId = options.handId;
  const pots = options.pots || [{ amount: 100, winners: options.winners, eligibleUserIds: options.eligible }];
  const payouts = {};
  for (const pot of pots){
    const share = Math.floor(pot.amount / pot.winners.length);
    let remainder = pot.amount - share * pot.winners.length;
    for (const userId of pot.winners){
      payouts[userId] = (payouts[userId] || 0) + share + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder -= 1;
    }
  }
  const showdown = {
    handId,
    reason: options.reason || 'computed',
    winners: options.showdownWinners || options.winners || [],
    potAwardedTotal: pots.reduce((total, pot) => total + pot.amount, 0),
    potsAwarded: pots
  };
  return {
    tableId: options.tableId || 'table-a', currentUserId: 'viewer', currentSeatNo: options.currentSeatNo || 1,
    handId, version: options.version, phase: 'SETTLED', transition: true,
    sequenceIntact: options.sequenceIntact !== false,
    settlementPresentation: project(hooks, showdown, payouts),
    seats: options.seats || [],
    foldedByUserId: options.foldedByUserId || {}
  };
}

test('celebration lifetime completes in about two seconds regardless of the Winner deadline', () => {
  const { celebrationDuration, celebrationExitDuration } = loadHooks();
  const heroMs = celebrationDuration(1000, [1001]);
  assert.equal(heroMs, 1600);
  const exitMs = celebrationExitDuration();
  assert.equal(exitMs, 400);
  assert.equal(heroMs + exitMs, 2000);
});

test('local win streak counts distinct confirmed awards through ×5, ×6 and beyond', () => {
  const hooks = loadHooks();
  const cursor = hooks.newWinStreakCursor();
  for (let version = 1; version <= 4; version++){
    assert.deepEqual(plain(hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
      handId: 'hand-' + version, version, winners: ['a'], eligible: ['a', 'b']
    }))), []);
  }
  assert.deepEqual(plain(hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'hand-5', version: 5, winners: ['a'], eligible: ['a', 'b']
  }))), [{ userId: 'a', count: 5 }]);
  assert.deepEqual(plain(hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'hand-6', version: 6, winners: ['a'], eligible: ['a', 'b']
  }))), [{ userId: 'a', count: 6 }]);
  assert.deepEqual(plain(hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'hand-6', version: 7, winners: ['a'], eligible: ['a', 'b']
  }))), []);
  assert.equal(cursor.counts.a, 6, 'a repeated patch cannot increment or erase the count');
  assert.deepEqual(plain(hooks.recordWinStreakSettlement(cursor, {
    ...streakSettlement(hooks, { handId: 'hand-7', version: 8, winners: ['a'], eligible: ['a', 'b'] }),
    transition: false
  })), []);
  assert.equal(cursor.counts.a, 6, 'a non-settlement patch leaves the confirmed streak intact');
});

test('split awards count for each winner while a sit-out is not treated as a loss', () => {
  const hooks = loadHooks();
  const cursor = hooks.newWinStreakCursor();
  hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'split', version: 1, winners: ['a', 'b'], eligible: ['a', 'b']
  }));
  assert.equal(cursor.counts.a, 1);
  assert.equal(cursor.counts.b, 1);
  hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'while-a-sits-out', version: 2, winners: ['b'], eligible: ['b', 'c'],
    seats: [{ userId: 'a', status: 'WAITING_NEXT_HAND' }]
  }));
  assert.equal(cursor.counts.a, 1, 'a receives no win and no loss while sitting out');
  assert.equal(cursor.counts.b, 2);
});

test('local streak resets on a known loss, a fold, an uncalled return and an uncertain hand', () => {
  const hooks = loadHooks();
  const cursor = hooks.newWinStreakCursor();
  for (let version = 1; version <= 3; version++){
    hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
      handId: 'win-' + version, version, winners: ['a'], eligible: ['a', 'b']
    }));
  }
  hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'loss', version: 4, winners: ['b'], eligible: ['a', 'b']
  }));
  assert.equal(cursor.counts.a || 0, 0);
  assert.equal(cursor.counts.b, 1);
  hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'win-before-fold', version: 5, winners: ['a'], eligible: ['a', 'b']
  }));
  assert.equal(cursor.counts.a, 1);
  hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'folded', version: 6, winners: ['b'], eligible: ['b'], reason: 'all_folded',
    foldedByUserId: { a: true }
  }));
  assert.equal(cursor.counts.a || 0, 0, 'a folded player is a known loser');
  hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'win-again', version: 7, winners: ['a'], eligible: ['a', 'b']
  }));
  assert.equal(cursor.counts.a, 1);
  hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'return', version: 8, winners: ['a'], eligible: ['a'],
    pots: [{ amount: 100, winners: ['a'], eligibleUserIds: ['a'] }]
  }));
  assert.equal(cursor.counts.a || 0, 0, 'uncalled returned chips are not a win');
  hooks.recordWinStreakSettlement(cursor, {
    ...streakSettlement(hooks, { handId: 'uncertain', version: 9, winners: ['a'], eligible: ['a', 'b'] }),
    settlementPresentation: { valid: false, handId: 'uncertain', pots: [] }
  });
  assert.equal(cursor.counts.b || 0, 0, 'an incomplete result clears pending streaks');
});

test('local streak restarts at one after reconnect or a broken hand sequence', () => {
  const hooks = loadHooks();
  const cursor = hooks.newWinStreakCursor();
  for (let version = 1; version <= 4; version++){
    hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
      handId: 'before-' + version, version, winners: ['a'], eligible: ['a', 'b']
    }));
  }
  hooks.resetWinStreakCursor(cursor);
  assert.deepEqual(plain(hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'after-reconnect', version: 1, winners: ['a'], eligible: ['a', 'b']
  }))), []);
  assert.equal(cursor.counts.a, 1);
  assert.deepEqual(plain(hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'missed-hand', version: 2, winners: ['a'], eligible: ['a', 'b'], sequenceIntact: false
  }))), []);
  assert.equal(cursor.counts.a, 1, 'a missed hand restarts at one instead of extending an old run');
});

test('local streak resets when the table or current seat identity changes', () => {
  const hooks = loadHooks();
  const cursor = hooks.newWinStreakCursor();
  hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'before-seat-change', version: 1, winners: ['a'], eligible: ['a', 'b']
  }));
  assert.equal(cursor.counts.a, 1);
  assert.deepEqual(plain(hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'after-seat-change', version: 2, currentSeatNo: 2, winners: ['a'], eligible: ['a', 'b']
  }))), []);
  assert.equal(cursor.counts.a, undefined);
  hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'after-table-change', version: 3, currentSeatNo: 2, tableId: 'table-b', winners: ['a'], eligible: ['a', 'b']
  }));
  assert.equal(cursor.counts.a, undefined);
  hooks.recordWinStreakSettlement(cursor, streakSettlement(hooks, {
    handId: 'new-session', version: 4, currentSeatNo: 2, tableId: 'table-b', winners: ['a'], eligible: ['a', 'b']
  }));
  assert.equal(cursor.counts.a, 1);
});

test('celebration cursor consumes initial, duplicate, stale and recovery settlements without replay', () => {
  const { claimCelebrationTransition: claim } = loadHooks();
  const cursor = { tableId: null, handId: null, version: -1, consumed: false };
  const input = { tableId: 't', handId: 'h', phase: 'RIVER' };
  assert.equal(claim(cursor, input, { initial: true }, 1, false), false);
  input.phase = 'SETTLED';
  assert.equal(claim(cursor, input, {}, 2, true), true);
  assert.equal(claim(cursor, input, {}, 2, true), false);
  assert.equal(claim(cursor, input, {}, 3, true), false);
  input.handId = 'older';
  assert.equal(claim(cursor, input, {}, 1, true), false);
  input.handId = 'new';
  assert.equal(claim(cursor, input, { initial: true }, 4, false), false);
  assert.equal(claim(cursor, input, {}, 5, true), false);
  input.handId = 'recovery'; input.phase = 'RIVER';
  claim(cursor, input, {}, 6, false);
  input.phase = 'SETTLED';
  assert.equal(claim(cursor, input, { suppressSettlementAnimation: true }, 7, true), false);
  assert.equal(claim(cursor, input, {}, 8, true), false);
});

test('projects ordered main, side, and returned awards with exact per-seat amounts', () => {
  const hooks = loadHooks();
  const presentation = project(hooks, {
    handId: 'hand-1',
    reason: 'computed',
    potAwardedTotal: 345,
    potsAwarded: [
      { amount: 300, winners: ['a'], eligibleUserIds: ['a', 'b', 'c'] },
      { amount: 40, winners: ['b'], eligibleUserIds: ['b', 'c'] },
      { amount: 5, winners: ['c'], eligibleUserIds: ['c'] }
    ]
  }, { a: 300, b: 40, c: 5 });

  assert.equal(presentation.valid, true);
  assert.deepEqual(presentation.pots.map((pot) => [pot.kind, pot.sidePotNumber, pot.amount]), [
    ['main', null, 300],
    ['side', 1, 40],
    ['return', null, 5]
  ]);
  assert.deepEqual(presentation.byUserId.a.map((award) => award.amount), [300]);
  assert.deepEqual(presentation.byUserId.b.map((award) => award.amount), [40]);
  assert.deepEqual(presentation.byUserId.c.map((award) => award.amount), [5]);
});

test('uses server winner order for split-pot floor shares and remainder chips', () => {
  const hooks = loadHooks();
  const presentation = project(hooks, {
    handId: 'hand-split',
    reason: 'computed',
    potAwardedTotal: 5,
    potsAwarded: [{ amount: 5, winners: ['b', 'a'], eligibleUserIds: ['a', 'b'] }]
  }, { b: 3, a: 2 });

  assert.equal(presentation.valid, true);
  assert.deepEqual(presentation.pots[0].recipients, [
    { userId: 'b', amount: 3 },
    { userId: 'a', amount: 2 }
  ]);
});

test('classifies all-folded singleton award as main pot instead of return', () => {
  const hooks = loadHooks();
  const presentation = project(hooks, {
    handId: 'hand-fold',
    reason: 'all_folded',
    potAwardedTotal: 12,
    potsAwarded: [{ amount: 12, winners: ['a'], eligibleUserIds: ['a'] }]
  }, { a: 12 });

  assert.equal(presentation.valid, true);
  assert.equal(presentation.pots[0].kind, 'main');
});

test('fails closed for malformed identities, amounts, totals, payouts, and return shapes', () => {
  const hooks = loadHooks();
  const base = {
    handId: 'hand-invalid',
    reason: 'computed',
    potAwardedTotal: 10,
    potsAwarded: [{ amount: 10, winners: ['a'], eligibleUserIds: ['a', 'b'] }]
  };
  const cases = [
    [{ ...base, potsAwarded: [{ amount: -1, winners: ['a'], eligibleUserIds: ['a', 'b'] }] }, { a: 10 }],
    [{ ...base, potsAwarded: [{ amount: Number.NaN, winners: ['a'], eligibleUserIds: ['a', 'b'] }] }, { a: 10 }],
    [{ ...base, potsAwarded: [{ amount: '10', winners: ['a'], eligibleUserIds: ['a', 'b'] }] }, { a: 10 }],
    [{ ...base, potsAwarded: [{ amount: Number.MAX_SAFE_INTEGER + 1, winners: ['a'], eligibleUserIds: ['a', 'b'] }] }, { a: 10 }],
    [{ ...base, potsAwarded: [{ amount: 10, winners: ['a', 'a'], eligibleUserIds: ['a', 'b'] }] }, { a: 10 }],
    [{ ...base, potsAwarded: [{ amount: 10, winners: ['c'], eligibleUserIds: ['a', 'b'] }] }, { c: 10 }],
    [{ ...base, potAwardedTotal: 11 }, { a: 10 }],
    [base, { a: 9 }],
    [{ ...base, potsAwarded: [base.potsAwarded[0], { amount: 1, winners: ['b'], eligibleUserIds: ['a'] }], potAwardedTotal: 11 }, { a: 10, b: 1 }]
  ];

  cases.forEach(([showdown, payouts]) => assert.equal(project(hooks, showdown, payouts).valid, false));
  const mismatch = plain(hooks.buildSettlementPresentation({
    showdown: base,
    handSettlement: { handId: 'different-hand', settledAt: null, payouts: { a: 10 } }
  }));
  assert.equal(mismatch.valid, false);
  assert.equal(mismatch.failureReason, 'hand_id_mismatch');
});

test('hand history entry: winnings exclude returned bets, hand rank only from shown cards, all-folded never shows a rank (#1115)', () => {
  const hooks = loadHooks();
  const showdown = { handId: 'h1', reason: 'computed', winners: ['a'], potAwardedTotal: 300,
    potsAwarded: [{ amount: 200, winners: ['a'], eligibleUserIds: ['a', 'b'] }, { amount: 100, winners: ['a'], eligibleUserIds: ['a'] }] };
  const reveal = {
    settlementPresentation: project(hooks, showdown, { a: 300 }),
    communityCards: [{ r: 'A', s: 'S' }, { r: 'A', s: 'H' }, { r: '7', s: 'D' }, { r: '2', s: 'C' }, { r: '9', s: 'S' }],
    revealedShowdownCardsByUserId: { a: [{ r: 'A', s: 'D' }, { r: 'K', s: 'C' }] }
  };
  const entry = plain(hooks.buildHandHistoryEntry(reveal, 'computed'));
  assert.equal(entry.handId, 'h1');
  assert.equal(entry.total, 200, 'the pot excludes the returned uncalled bet');
  assert.equal(entry.allFolded, false);
  assert.equal(entry.board.length, 5);
  assert.equal(entry.winners.length, 1);
  assert.equal(entry.winners[0].amount, 200, 'the returned uncalled 100 is not counted as winnings');
  assert.equal(typeof entry.winners[0].hand, 'string', 'shown cards give a rank');

  const hidden = plain(hooks.buildHandHistoryEntry({ ...reveal, revealedShowdownCardsByUserId: {} }, 'computed'));
  assert.equal(hidden.winners[0].hand, null, 'no rank without shown cards');

  const folded = { handId: 'h2', reason: 'all_folded', winners: ['b'], potAwardedTotal: 30, potsAwarded: [{ amount: 30, winners: ['b'], eligibleUserIds: ['b'] }] };
  const foldEntry = plain(hooks.buildHandHistoryEntry({ settlementPresentation: project(hooks, folded, { b: 30 }), communityCards: [], revealedShowdownCardsByUserId: { b: [{ r: 'A', s: 'S' }, { r: 'A', s: 'C' }] } }, 'all_folded'));
  assert.equal(foldEntry.allFolded, true);
  assert.deepEqual(foldEntry.winners.map((w) => [w.amount, w.hand]), [[30, null]], 'the folded-to winner is listed without a hand rank');

  assert.equal(hooks.buildHandHistoryEntry({ settlementPresentation: { valid: false } }, 'computed'), null, 'invalid settlement is not recorded');
  assert.equal(hooks.buildHandHistoryEntry({ ...reveal, handId: 'h-next' }, 'computed'), null, 'a settlement of another hand is not recorded');
  const padded = plain(hooks.buildHandHistoryEntry({ settlementPresentation: project(hooks, { ...folded, reason: ' all_folded ' }, { b: 30 }), communityCards: reveal.communityCards, revealedShowdownCardsByUserId: { b: [{ r: 'A', s: 'S' }, { r: 'A', s: 'C' }] } }, ' all_folded '));
  assert.equal(padded.allFolded, true, 'reason is normalized like the settlement validator');
  assert.equal(padded.winners[0].hand, null);
});
