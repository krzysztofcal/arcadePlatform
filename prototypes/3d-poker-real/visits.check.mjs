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
const chairSeatedAt = new Map();
const chairEmptyAt = new Map([['p5', 0]]);
const guestLeftAt = new Map([['young', -2]]);
let lastLeftGuest = null;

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
      assert.ok(len >= 5, `Visit length < 5: ${len}`);
      for (let prevH = startH + 12; prevH < h; prevH += 1) {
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

// Generic test with >5 guests (7 guests, 5 chairs, least 3)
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

const avgHandsBetweenChanges = TOTAL_CALLS / Math.max(1, changes);
process.stdout.write(
  `visits.check.mjs PASSED: calls=${TOTAL_CALLS}, leaves=${totalLeaves}, joins=${totalJoins}, `
  + `avgHandsBetweenChanges=${avgHandsBetweenChanges.toFixed(2)}, reasons=${JSON.stringify(reasonCounts)}\n`
);
