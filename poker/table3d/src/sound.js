import { load } from './models.js';

/** Table sounds: the poker cues of the real game plus small generated ones, all placed in a quiet room. */
export const FILES = ['card_board_1', 'card_board_2', 'card_deal_1', 'card_deal_2', 'card_fold', 'card_shuffle', 'chips_allin', 'chips_bet_1', 'chips_bet_2', 'chips_payout', 'chips_pot_1', 'chips_pot_2', 'chips_win', 'dealer_flop', 'dealer_turn', 'dealer_river', 'dealer_all_in', 'dealer_winner', 'dealer_next_hand', 'dealer_welcome'];
export const STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export class Sound {
  constructor() { this.buffers = {}; this.on = true; this.ctx = null; }

  /** must be called from a tap, browsers keep audio locked before that */
  async start() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || this.ctx) return;
    const c = this.ctx = new Ctx();
    this.master = c.createGain();
    this.master.gain.value = this.on ? 1 : 0;
    const limit = c.createDynamicsCompressor();
    limit.threshold.value = -14; limit.ratio.value = 4;
    this.master.connect(limit).connect(c.destination);
    // small panelled room
    const len = Math.floor(c.sampleRate * 0.42), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) { const d = ir.getChannelData(ch); let low = 0; for (let i = 0; i < len; i += 1) { low += (Math.random() * 2 - 1 - low) * 0.35; d[i] = low * Math.exp(-i / len * 6.5) * (i < 200 ? i / 200 : 1); } }
    this.room = c.createConvolver(); this.room.buffer = ir;
    const wet = c.createGain(); wet.gain.value = 0.32;
    this.room.connect(wet).connect(this.master);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const n = this.noise.getChannelData(0);
    for (let i = 0; i < n.length; i += 1) n[i] = Math.random() * 2 - 1;
    this.air = this.bed('lowpass', 170, 0.02);
    this.sleeve = { bot: this.bed('bandpass', 1500, 0), you: this.bed('bandpass', 1150, 0) };
    this.away = () => c.suspend(); this.back = () => c.resume();
    window.addEventListener('blur', this.away);
    window.addEventListener('focus', this.back);
    await c.resume();
    try { await this.unpack(await load('snd/sounds.p3d')); } catch { /* the game goes on without these cues */ }
  }

  /** four bits per sample (IMA ADPCM), see pack/pictures.js */
  async unpack({ about, data }) {
    for (const [name, [rate, n, at]] of Object.entries(about)) {
      if (!this.ctx) return;
      const b = this.ctx.createBuffer(1, n, rate), out = b.getChannelData(0);
      let value = 0, k = 0;
      for (let i = 0; i < n; i += 1) {
        const code = (data[at + (i >> 1)] >> (i & 1 ? 4 : 0)) & 15, step = STEP[k];
        let add = step >> 3;
        if (code & 4) add += step;
        if (code & 2) add += step >> 1;
        if (code & 1) add += step >> 2;
        value = Math.min(32767, Math.max(-32768, value + (code & 8 ? -add : add)));
        k = Math.min(88, Math.max(0, k + (code & 4 ? ((code & 3) + 1) * 2 : -1)));
        out[i] = value / 32768;
      }
      this.buffers[name] = b;
      await null;
    }
  }

  close() { if (!this.ctx) return; window.removeEventListener('blur', this.away); window.removeEventListener('focus', this.back); this.ctx.close(); this.ctx = null; }

  bed(type, freq, level) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = 0.7; g.gain.value = level;
    s.connect(f).connect(g).connect(this.master);
    s.start(0, Math.random());
    return g.gain;
  }

  toggle() { this.on = !this.on; if (this.ctx) this.master.gain.setTargetAtTime(this.on ? 1 : 0, this.ctx.currentTime, 0.03); return this.on; }

  /** x: -1 left .. 1 right, z: table depth, near sounds are louder */
  out(x, z, level) {
    const c = this.ctx, g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    g.gain.value = level * 1.35 * (0.62 + 0.75 * Math.max(0, z + 0.45));
    if (p.pan) p.pan.value = Math.max(-0.8, Math.min(0.8, x * 2.1));
    g.connect(p); p.connect(this.master); p.connect(this.room);
    return g;
  }

  play(name, x = 0, z = 0, level = 0.6, delay = 0) {
    const b = this.ctx && this.buffers[Array.isArray(name) ? pick(name) : name];
    if (!b) return;
    const s = this.ctx.createBufferSource();
    s.buffer = b;
    s.playbackRate.value = 0.94 + Math.random() * 0.12;
    s.connect(this.out(x, z, level));
    s.start(this.ctx.currentTime + delay);
  }

  /** croupier's line; returns its length in seconds */
  voice(name, x, z) {
    const b = this.ctx && this.buffers[name];
    if (!b) return 0;
    const s = this.ctx.createBufferSource();
    s.buffer = b;
    s.connect(this.out(x, z, 0.62));
    s.start();
    return b.duration;
  }

  burst(freq, q, seconds, level, x, z, attack = 0.004) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    s.connect(f).connect(g).connect(this.out(x, z, 1));
    s.start(t, Math.random()); s.stop(t + seconds + 0.02);
  }

  knock(x, z, level = 0.8) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(72, t + 0.07);
    g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    o.connect(g).connect(this.out(x, z, 1)); o.start(t); o.stop(t + 0.15);
    this.burst(620, 1.2, 0.05, level * 0.5, x, z, 0.001);
  }

  /** something is put down on the felt: glass and china ring, wood knocks, a diamond sparkles */
  touch(key, x, z, level) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime, tones = { coffee: [2350, 3870, 5200], beer: [1240, 2710, 4100], whisky: [1900, 3300, 5100], cake: [1700, 2950], pizza: [], diamond: [3136, 4186, 6272] }[key] || [];
    tones.forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), late = key === 'diamond' ? i * 0.07 : 0; o.frequency.value = f * (0.99 + Math.random() * 0.02); g.gain.setValueAtTime(0.0001, t); g.gain.setValueAtTime((level * 0.055) / (i + 1), t + late); g.gain.exponentialRampToValueAtTime(0.0001, t + late + (key === 'diamond' ? 0.7 : 0.2)); o.connect(g).connect(this.out(x, z, 1)); o.start(t); o.stop(t + late + 0.75); });
    this.burst(key === 'pizza' ? 380 : 260, 0.9, 0.09, level * 0.4, x, z, 0.001);
  }

  /** the soft sound of a base gliding over felt; it gets quieter as the thing slows down */
  slide(seconds, x, z) { this.burst(720, 0.6, seconds, 0.1, x, z, 0.06); }

  /** a chair on the wooden floor; a shoe on the same floor */
  chair(x, z) { this.burst(210, 1.6, 0.75, 0.2, x, z, 0.12); this.burst(520, 3, 0.5, 0.05, x, z, 0.2); }
  step(x, z) { this.burst(150 + Math.random() * 40, 1.2, 0.1, 0.24, x, z, 0.002); this.burst(1400, 0.8, 0.03, 0.03, x, z, 0.001); }

  clap(x, z) { const f = 1050 + Math.random() * 350; this.burst(f, 1.1, 0.07, 0.34, x, z, 0.001); this.burst(f * 2.4, 0.8, 0.035, 0.16, x, z, 0.001); }

  /** the last seconds of the own turn */
  tick(last) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.value = last ? 1180 : 880;
    g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g).connect(this.out(0, 0.3, 1)); o.start(t); o.stop(t + 0.09);
  }

  flex(x, z) { this.burst(2600, 0.9, 0.22, 0.05, x, z, 0.09); this.burst(5200, 1.4, 0.03, 0.05, x, z); }
  snap(x, z) { this.burst(3100, 0.8, 0.05, 0.16, x, z, 0.001); }

  /** cloth and skin on felt, driven by the real speed of the hands */
  moving(who, speed) {
    const g = this.sleeve && this.sleeve[who];
    if (g) g.setTargetAtTime(Math.min(0.03, speed * 0.028) * (who === 'you' ? 1.15 : 0.8), this.ctx.currentTime, 0.05);
  }
}
