/** Small promise-based tweens driven by the render loop. */
export const ease = {
  io: (x) => x * x * (3 - 2 * x),
  out: (x) => 1 - (1 - x) ** 3,
  in: (x) => x * x,
  line: (x) => x
};
const running = new Set();
export function tween(seconds, step, curve = ease.io) {
  return new Promise((done) => {
    if (seconds <= 0) { step(1); done(); return; }
    running.add({ t: 0, seconds, step, curve, done });
  });
}
const pause = () => {};
export const wait = (seconds) => tween(seconds, pause, ease.line);
export function tickTweens(dt) {
  for (const w of [...running]) {
    w.t = Math.min(1, w.t + dt / w.seconds);
    w.step(w.curve(w.t));
    if (w.t >= 1) { running.delete(w); w.done(); }
  }
}
export const clearTweens = () => running.clear();
/** how many movements (and pauses between them) are going on */
export const moving = () => running.size;
/** something really changes its place; a pause does not count */
export const acting = () => { for (const w of running) if (w.step !== pause) return true; return false; };
