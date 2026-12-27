import assert from 'node:assert/strict';
import { GUESTS, Visits } from './src/visits.js';
import { Foyer } from '../../poker/table3d/src/foyer.js';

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

async function flushMicrotasks() {
  for (let i = 0; i < 8; i += 1) await Promise.resolve();
}

// 1. Unit edge cases for Foyer
{
  const freed = [];
  const loadCalls = [];
  const queue = ['young', 'bruno', 'nadia', 'wiera'];
  const deferreds = new Map();
  let throwOnFree = true;
  let forceAllFail = false;

  const f = new Foyer({
    load(guest) {
      loadCalls.push(guest);
      if (guest === 'syncThrow') throw new Error('sync load failure');
      if (forceAllFail) return Promise.reject(new Error('fail'));
      return new Promise((resolve, reject) => {
        deferreds.set(guest, { resolve, reject });
      });
    },
    free(guest) {
      freed.push(guest);
      if (throwOnFree) throw new Error('free error');
    },
    next(skip) {
      for (const g of queue) {
        if (!skip.has(g)) return g;
      }
      return null;
    },
    most: 5
  });

  // Unknown out() is ignored
  f.out('nobody');
  assert.equal(freed.length, 0);
  assert.equal(loadCalls.length, 0);

  f.begin(['grandma', 'student', 'marek', 'red']);
  assert.deepEqual(loadCalls, ['young']);
  assert.equal(f.loaded.size, 5);
  assert.equal(f.ready('young'), false);

  // loaded getter returns a copy
  const copy = f.loaded;
  copy.add('fake');
  assert.equal(f.loaded.has('fake'), false);

  // Reject young (even with throwing free); should remember failure and try bruno
  deferreds.get('young').reject(new Error('network'));
  await flushMicrotasks();
  assert.deepEqual(freed, ['young']);
  assert.deepEqual(loadCalls, ['young', 'bruno']);
  assert.equal(f.ready('young'), false);

  // Reject bruno -> tries nadia
  deferreds.get('bruno').reject(new Error('network'));
  await flushMicrotasks();
  assert.deepEqual(loadCalls, ['young', 'bruno', 'nadia']);

  // Reject nadia -> 3 failures in a row -> stops until next sat/out
  deferreds.get('nadia').reject(new Error('network'));
  await flushMicrotasks();
  assert.deepEqual(loadCalls, ['young', 'bruno', 'nadia']);
  assert.equal(f.loaded.size, 4);

  // leaving keeps guest in memory with ready=false; out frees and restarts loading (prefers unfailed wiera)
  throwOnFree = false;
  f.leaving('grandma');
  assert.equal(f.ready('grandma'), false);
  assert.equal(f.loaded.has('grandma'), true);
  assert.equal(loadCalls.length, 3);
  f.out('grandma');
  assert.equal(f.loaded.has('grandma'), false);
  assert.deepEqual(loadCalls, ['young', 'bruno', 'nadia', 'wiera']);

  // Resolving wiera makes it ready, still at most 1 waiting guest even with room
  deferreds.get('wiera').resolve();
  await flushMicrotasks();
  assert.equal(f.ready('wiera'), true);
  assert.equal(f.loaded.size, 4);
  assert.equal(loadCalls.length, 4);

  // sat(wiera) moves to seated and retries failed guest only when next offers nobody else
  queue.splice(0, queue.length, 'young');
  f.sat('wiera');
  assert.equal(f.ready('wiera'), true);
  assert.deepEqual(loadCalls, ['young', 'bruno', 'nadia', 'wiera', 'young']);
  deferreds.get('young').resolve();
  await flushMicrotasks();
  assert.equal(f.ready('young'), true);

  // Test synchronous throw in load
  const fSync = new Foyer({
    load: (g) => {
      if (g === 'bruno') throw new Error('sync');
      return Promise.resolve();
    },
    free: (g) => freed.push(g),
    next: (skip) => ['bruno', 'nadia'].find((g) => !skip.has(g)) ?? null,
    most: 5
  });
  fSync.begin(['grandma', 'student', 'marek', 'red']);
  await flushMicrotasks();
  assert.equal(fSync.ready('nadia'), true);
  assert.equal(fSync.loaded.size, 5);

  // Test most=5 blocks loading while leaving guest still occupies memory until out()
  const slowLoads = [];
  const fFull = new Foyer({
    load: (g) => {
      slowLoads.push(g);
      return Promise.resolve();
    },
    free: () => {},
    next: (skip) => ['bruno', 'nadia'].find((g) => !skip.has(g)) ?? null,
    most: 5
  });
  fFull.begin(['grandma', 'student', 'marek', 'red', 'young']);
  await flushMicrotasks();
  assert.deepEqual(slowLoads, []);
  fFull.leaving('grandma');
  await flushMicrotasks();
  assert.deepEqual(slowLoads, [], 'Leaving guest still occupies memory slot');
  fFull.out('grandma');
  await flushMicrotasks();
  assert.deepEqual(slowLoads, ['bruno']);
}

// 2. Full 6000-hand Visits + Foyer simulation
const rng = mulberry32(0xf07e2);
const chairs = ['p1', 'p2', 'p3', 'p4', 'p5'];
const guestKeys = Object.keys(GUESTS);
const TOTAL_HANDS = 6000;

let currentHand = 0;
let activeLoad = null;
let pendingLoad = null;
const pendingOut = [];
const currentlySeated = new Set();
const seatCounts = new Map(guestKeys.map((g) => [g, 0]));
let maxLoaded = 0;
let maxParallelLoads = 0;
let totalLoads = 0;
let totalLoadFailures = 0;
let totalFrees = 0;
let totalLeaves = 0;
let totalJoins = 0;
let lastChangeHand = 0;
let maxStall = 0;

let foyer;
const visits = new Visits({
  random: rng,
  ready: (g) => foyer.ready(g)
});

foyer = new Foyer({
  load(guest) {
    assert.equal(activeLoad, null, `Parallel load attempted for ${guest} while ${activeLoad} loading`);
    activeLoad = guest;
    totalLoads += 1;
    maxParallelLoads = Math.max(maxParallelLoads, 1);

    const delay = Math.floor(rng() * 4); // 0..3 hands
    const shouldReject = rng() < 0.08;
    if (shouldReject) totalLoadFailures += 1;

    if (delay === 0) {
      const base = shouldReject ? Promise.reject(new Error('load failed')) : Promise.resolve();
      return base.then(
        () => { activeLoad = null; },
        (err) => { activeLoad = null; throw err; }
      );
    }

    return new Promise((resolve, reject) => {
      pendingLoad = { guest, settleHand: currentHand + delay, shouldReject, resolve, reject };
    });
  },
  free(guest) {
    assert.equal(currentlySeated.has(guest), false, `Freed seated guest ${guest} on hand ${currentHand}`);
    totalFrees += 1;
  },
  next(skip) {
    return visits.next(skip);
  },
  most: 5
});

const initial = visits.start();
for (const g of Object.values(initial)) {
  if (g) {
    currentlySeated.add(g);
    seatCounts.set(g, seatCounts.get(g) + 1);
  }
}
foyer.begin(Array.from(currentlySeated));
await flushMicrotasks();

function checkInvariants(stepLabel) {
  const mem = foyer.loaded;
  if (mem.size > maxLoaded) maxLoaded = mem.size;
  assert.ok(mem.size <= 5, `More than 5 in memory (${mem.size}) at ${stepLabel}`);
  for (const g of currentlySeated) {
    assert.ok(mem.has(g), `Seated guest ${g} missing from memory at ${stepLabel}`);
  }
  const notSeatedInMem = [...mem].filter((g) => !currentlySeated.has(g));
  const waitingNotLeaving = notSeatedInMem.filter((g) => foyer.ready(g) || activeLoad === g);
  assert.ok(waitingNotLeaving.length <= 1, `More than 1 waiting guest at ${stepLabel}: ${waitingNotLeaving}`);
}

checkInvariants('start');

for (let h = 1; h <= TOTAL_HANDS; h += 1) {
  currentHand = h;

  // Deliver outs scheduled for this hand (1 hand after leave)
  while (pendingOut.length > 0 && pendingOut[0].hand <= h) {
    const item = pendingOut.shift();
    foyer.out(item.guest);
    await flushMicrotasks();
    checkInvariants(`hand ${h} delayed out`);
  }

  // Settle load if its 1..3 hand delay elapsed
  if (pendingLoad && pendingLoad.settleHand <= h) {
    const item = pendingLoad;
    pendingLoad = null;
    activeLoad = null;
    if (item.shouldReject) item.reject(new Error('load failed'));
    else item.resolve();
    await flushMicrotasks();
    checkInvariants(`hand ${h} load settled`);
  }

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

  const { leave, join } = visits.between(stacks);

  if (leave.length === 1) {
    const ev = leave[0];
    currentlySeated.delete(ev.guest);
    foyer.leaving(ev.guest);
    assert.equal(foyer.ready(ev.guest), false);
    assert.equal(foyer.loaded.has(ev.guest), true);
    totalLeaves += 1;

    if (rng() < 0.5) {
      foyer.out(ev.guest);
      await flushMicrotasks();
    } else {
      pendingOut.push({ guest: ev.guest, hand: h + 1 });
    }
  }

  if (join.length === 1) {
    const ev = join[0];
    assert.equal(foyer.ready(ev.guest), true, `Joiner ${ev.guest} was not ready on hand ${h}`);
    currentlySeated.add(ev.guest);
    foyer.sat(ev.guest);
    await flushMicrotasks();
    seatCounts.set(ev.guest, seatCounts.get(ev.guest) + 1);
    totalJoins += 1;
  }

  if (leave.length > 0 || join.length > 0) {
    const gap = h - lastChangeHand;
    if (gap > maxStall) maxStall = gap;
    assert.ok(gap <= 40, `Stall of ${gap} hands (> 40) at hand ${h}`);
    lastChangeHand = h;
  }

  checkInvariants(`hand ${h} end`);
}

assert.ok(TOTAL_HANDS - lastChangeHand <= 40, `Trailing stall > 40 hands`);
for (const g of guestKeys) {
  const count = seatCounts.get(g);
  assert.ok(count >= 50, `Guest ${g} only sat ${count} times (< 50)`);
}

process.stdout.write(
  `foyer.check.mjs PASSED: hands=${TOTAL_HANDS}, leaves=${totalLeaves}, joins=${totalJoins}, `
  + `loads=${totalLoads}, fails=${totalLoadFailures}, frees=${totalFrees}, maxMem=${maxLoaded}, `
  + `maxParallel=${maxParallelLoads}, maxStall=${maxStall}, seats=${JSON.stringify(Object.fromEntries(seatCounts))}\n`
);
