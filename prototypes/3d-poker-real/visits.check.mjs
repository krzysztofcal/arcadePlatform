import assert from 'node:assert/strict';
import { GUESTS, Visits } from './src/visits.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(0x715175);
const visits = new Visits({ random: rng });

const initial = visits.start();
assert.deepEqual(initial, {
  p1: 'grandma',
  p2: 'student',
  p3: 'marek',
  p4: 'red',
  p5: null
});
assert.deepEqual(visits.seated, initial);

const chairs = ['p1', 'p2', 'p3', 'p4', 'p5'];
const guestKeys = Object.keys(GUESTS);
assert.deepEqual(guestKeys, [
  'grandma', 'student', 'marek', 'red', 'young', 'bruno', 'nadia', 'wiera', 'omar'
]);
assert.deepEqual(GUESTS.bruno, { name: 'Bruno', profile: 'TIGHT' });
assert.deepEqual(GUESTS.nadia, { name: 'Nadia', profile: 'LOOSE' });
assert.deepEqual(GUESTS.wiera, { name: 'Wiera', profile: 'NORMAL' });
assert.deepEqual(GUESTS.omar, { name: 'Omar', profile: 'NORMAL' });

const initialSeatedSet = new Set(Object.values(initial).filter(Boolean));
const chairSeatedAt = new Map();
const chairEmptyAt = new Map([['p5', 0]]);
const guestLeftAt = new Map(guestKeys.filter((g) => !initialSeatedSet.has(g)).map((g) => [g, -2]));
let lastLeftGuest = null;
const seatedSeen = new Set(initialSeatedSet);

for (const c of chairs) {
  if (initial[c]) chairSeatedAt.set(c, 0);
}

let firstLeaveHand = null;
let totalLeaves = 0;
let totalJoins = 0;
let changes = 0;
const reasonCounts = { bust: 0, ahead: 0, time: 0 };

const leaveHappenedAt = new Set();
const seatedCountBeforeCall = new Map();

const TOTAL_CALLS = 20000;
for (let h = 1; h <= TOTAL_CALLS; h += 1) {
  const stacks = {};
  for (const c of chairs) {
    if (!visits.seated[c]) {
      stacks[c] = 0;
    } else {
      const r = rng();
      if (r < 0.08) stacks[c] = 0;
      else if (r < 0.18) stacks[c] = 1100 + Math.floor(rng() * 500);
      else stacks[c] = 20 + Math.floor(rng() * 900);
    }
  }

  const prevSeated = visits.seated;
  seatedCountBeforeCall.set(h, Object.values(prevSeated).filter(Boolean).length);
  const { leave, join } = visits.between(stacks);
  assert.ok(leave.length <= 1, `More than 1 leave on call ${h}`);
  assert.ok(join.length <= 1, `More than 1 join on call ${h}`);

  if (leave.length === 1) {
    const ev = leave[0];
    leaveHappenedAt.add(h);
    if (firstLeaveHand === null) firstLeaveHand = h;
    assert.ok(h >= 3, `First leave happened at hand ${h} (< 3)`);
    assert.equal(prevSeated[ev.who], ev.guest);
    assert.ok(['bust', 'ahead', 'time'].includes(ev.reason));
    reasonCounts[ev.reason] += 1;

    if (ev.reason === 'bust') {
      assert.ok(stacks[ev.who] < 2);
    } else if (ev.reason === 'ahead') {
      assert.ok(stacks[ev.who] >= 1100);
    } else if (ev.reason === 'time') {
      const startH = chairSeatedAt.get(ev.who);
      const len = h - startH;
      assert.ok(len >= 8, `Visit length < 8: ${len}`);
      for (let prevH = startH + 20; prevH < h; prevH += 1) {
        assert.ok(
          leaveHappenedAt.has(prevH) || seatedCountBeforeCall.get(prevH) <= 3,
          `Time leave delayed at hand ${prevH} without max-1-leave or least constraint (len=${len})`
        );
      }
    }

    chairSeatedAt.delete(ev.who);
    chairEmptyAt.set(ev.who, h);
    guestLeftAt.set(ev.guest, h);
    lastLeftGuest = ev.guest;
    totalLeaves += 1;
  }

  if (join.length === 1) {
    const ev = join[0];
    assert.equal(prevSeated[ev.who], null);
    if (leave.length === 1) {
      assert.notEqual(ev.who, leave[0].who, 'Chair left in this call cannot be filled in the same call');
    }
    const leftAt = guestLeftAt.get(ev.guest);
    assert.ok(h - leftAt >= 2, `Guest ${ev.guest} returned within ${h - leftAt} hands (< 2)`);

    // Check empty duration when eligible guest existed
    const emptyDuration = h - chairEmptyAt.get(ev.who);
    assert.ok(emptyDuration >= 1, `Empty duration < 1: ${emptyDuration}`);
    // If someone was eligible before this call, wait should not exceed 3 hands when only 1 chair was waiting
    const seatedSet = new Set(Object.values(prevSeated).filter(Boolean));
    const otherEligible = guestKeys.filter((g) => !seatedSet.has(g) && g !== lastLeftGuest && h - 1 - (guestLeftAt.get(g) ?? -2) >= 2);
    if (otherEligible.length > 0 && Object.values(prevSeated).filter((v) => v === null).length === 1) {
      assert.ok(emptyDuration <= 3, `Single empty chair stayed empty ${emptyDuration} hands despite eligible guests`);
    }

    // Last left guest only comes back when nobody else is away
    const afterLeaveSeated = new Set(Object.values(prevSeated).filter(Boolean));
    if (leave.length === 1) afterLeaveSeated.delete(leave[0].guest);
    const awayBeforeJoin = guestKeys.filter((g) => !afterLeaveSeated.has(g));
    if (awayBeforeJoin.length > 1 && lastLeftGuest === ev.guest) {
      assert.fail(`Last left guest ${ev.guest} returned while others were away: ${awayBeforeJoin.join(',')}`);
    }

    chairEmptyAt.delete(ev.who);
    chairSeatedAt.set(ev.who, h);
    guestLeftAt.delete(ev.guest);
    seatedSeen.add(ev.guest);
    totalJoins += 1;
  }

  if (leave.length > 0 || join.length > 0) changes += 1;

  const nowSeated = visits.seated;
  const seatedList = Object.values(nowSeated).filter(Boolean);
  assert.ok(seatedList.length >= 3, `Seated count dropped below least (3): ${seatedList.length}`);
  assert.equal(new Set(seatedList).size, seatedList.length, 'Duplicate guest on two chairs');
}

assert.ok(firstLeaveHand >= 3);
assert.ok(reasonCounts.bust > 0 && reasonCounts.ahead > 0 && reasonCounts.time > 0);
assert.equal(seatedSeen.size, guestKeys.length, 'Every guest should sit at least once');

// Generic test with >5 guests (11 guests, 5 chairs, least 3)
const extraGuests = {
  ...GUESTS,
  vip: { name: 'Ewa', profile: 'NORMAL' },
  doc: { name: 'Jan', profile: 'TIGHT' }
};
const manyVisits = new Visits({ random: mulberry32(0x999), guests: extraGuests });
const manyStart = manyVisits.start();
assert.equal(Object.values(manyStart).filter(Boolean).length, 4);
for (let h = 1; h <= 200; h += 1) {
  const res = manyVisits.between({ p1: 500, p2: 500, p3: 500, p4: 500, p5: 500 });
  assert.ok(res.leave.length <= 1 && res.join.length <= 1);
  const seated = Object.values(manyVisits.seated).filter(Boolean);
  assert.ok(seated.length >= 3);
  assert.equal(new Set(seated).size, seated.length);
}

// ready() filter: unready guests never join, chair waits, and last-left is judged among ready guests
{
  const readySet = new Set(['bruno']);
  const vReady = new Visits({
    random: mulberry32(0x1234),
    ready: (g) => readySet.has(g)
  });
  readySet.clear();
  for (let h = 1; h <= 6; h += 1) {
    const res = vReady.between({ p1: 500, p2: 500, p3: 500, p4: 500, p5: 500 });
    assert.equal(res.join.length, 0, `Unready guests must not join (hand ${h})`);
  }
  assert.equal(vReady.seated.p5, null, 'Chair p5 waits while nobody away is ready');

  readySet.add('omar');
  const resJoin = vReady.between({ p1: 500, p2: 500, p3: 500, p4: 500, p5: 500 });
  assert.equal(resJoin.join.length, 1);
  assert.equal(resJoin.join[0].who, 'p5');
  assert.equal(resJoin.join[0].guest, 'omar');

  // Force a leave and verify last-left returns if it is the only ready away guest
  const vLastReady = new Visits({
    random: mulberry32(0x555),
    ready: (g) => readySet.has(g)
  });
  readySet.clear();
  const s1 = vLastReady.between({ p1: 500, p2: 500, p3: 500, p4: 500, p5: 500 });
  const s2 = vLastReady.between({ p1: 500, p2: 500, p3: 500, p4: 500, p5: 500 });
  assert.equal(s1.join.length + s2.join.length, 0);
  const s3 = vLastReady.between({ p1: 0, p2: 500, p3: 500, p4: 500, p5: 500 });
  assert.equal(s3.leave.length, 1);
  const departed = s3.leave[0].guest;
  assert.equal(s3.leave[0].who, 'p1');
  readySet.add(departed);
  let returned = false;
  for (let h = 4; h <= 10; h += 1) {
    const r = vLastReady.between({ p1: 0, p2: 500, p3: 500, p4: 500, p5: 500 });
    if (r.join.some((j) => j.guest === departed)) {
      returned = true;
      break;
    }
  }
  assert.ok(returned, 'Last left guest should return when it is the only ready away guest');
}

// first option: ignores unknown/repeated keys and fills remaining chairs in GUESTS order
{
  const vFirst = new Visits({
    random: mulberry32(0x42),
    first: ['omar', 'ghost', 'bruno', 'omar', 'nadia']
  });
  assert.deepEqual(vFirst.start(), {
    p1: 'omar',
    p2: 'bruno',
    p3: 'nadia',
    p4: 'grandma',
    p5: null
  });
}

// next(skip): never returns seated or skipped, prefers never-sat (using random), then longest away, last-left last
{
  const vNext = new Visits({ random: mulberry32(0x777) });
  vNext.start();
  const initialSeated = new Set(Object.values(vNext.seated).filter(Boolean));
  const seenPicked = new Set();
  for (let i = 0; i < 40; i += 1) {
    const pick = vNext.next();
    assert.ok(pick && !initialSeated.has(pick));
    seenPicked.add(pick);
  }
  assert.ok(seenPicked.size >= 3, 'next() should pick randomly among guests who never sat');

  // Skip via Array and Set
  assert.equal(vNext.next(['young', 'bruno', 'nadia', 'wiera']), 'omar');
  assert.equal(vNext.next(new Set(['young', 'bruno', 'nadia', 'wiera', 'omar'])), null);

  // Seat every guest at least once so we also test away-longest & last-left fallback
  const satAll = new Set(initialSeated);
  let lastDeparted = null;
  const awayOrder = [];
  for (let h = 1; h <= 80 && satAll.size < guestKeys.length; h += 1) {
    const stacks = { p1: 500, p2: 500, p3: 500, p4: 500, p5: 500 };
    const r = vNext.between(stacks);
    for (const ev of r.leave) {
      lastDeparted = ev.guest;
      const idx = awayOrder.indexOf(ev.guest);
      if (idx !== -1) awayOrder.splice(idx, 1);
      awayOrder.push(ev.guest);
    }
    for (const ev of r.join) {
      satAll.add(ev.guest);
      const idx = awayOrder.indexOf(ev.guest);
      if (idx !== -1) awayOrder.splice(idx, 1);
    }
  }
  assert.equal(satAll.size, guestKeys.length, 'All 9 guests should have sat in test game');
  // Ensure at least one leave occurred so lastDeparted exists
  if (lastDeparted === null || awayOrder.length < 2) {
    for (let h = 0; h < 20 && awayOrder.length < 2; h += 1) {
      const r = vNext.between({ p1: 0, p2: 500, p3: 500, p4: 500, p5: 500 });
      for (const ev of r.leave) {
        lastDeparted = ev.guest;
        const idx = awayOrder.indexOf(ev.guest);
        if (idx !== -1) awayOrder.splice(idx, 1);
        awayOrder.push(ev.guest);
      }
      for (const ev of r.join) {
        const idx = awayOrder.indexOf(ev.guest);
        if (idx !== -1) awayOrder.splice(idx, 1);
      }
    }
  }
  const nowSeated = new Set(Object.values(vNext.seated).filter(Boolean));
  const awayNonLast = awayOrder.filter((g) => !nowSeated.has(g) && g !== lastDeparted);
  if (awayNonLast.length > 0) {
    assert.equal(vNext.next(), awayNonLast[0], 'next() should pick the non-last-left guest away longest');
    assert.equal(vNext.next(new Set(awayNonLast)), lastDeparted, 'next() returns lastLeft only when nobody else is possible');
  }
}

const avgHandsBetweenChanges = TOTAL_CALLS / Math.max(1, changes);
process.stdout.write(
  `visits.check.mjs PASSED: calls=${TOTAL_CALLS}, leaves=${totalLeaves}, joins=${totalJoins}, `
  + `avgHandsBetweenChanges=${avgHandsBetweenChanges.toFixed(2)}, reasons=${JSON.stringify(reasonCounts)}\n`
);
