/** Table sounds: the poker cues of the real game plus small generated ones, all placed in a quiet room. */
const FILES = ['card_board_1', 'card_board_2', 'card_deal_1', 'card_deal_2', 'card_fold', 'card_shuffle', 'chips_allin', 'chips_bet_1', 'chips_bet_2', 'chips_payout', 'chips_pot_1', 'chips_pot_2', 'chips_win', 'dealer_flop', 'dealer_turn', 'dealer_river', 'dealer_all_in', 'dealer_winner', 'dealer_next_hand', 'dealer_welcome'];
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
    window.addEventListener('blur', () => c.suspend());
    window.addEventListener('focus', () => c.resume());
    await c.resume();
    await Promise.all(FILES.map(async (f) => { try { this.buffers[f] = await c.decodeAudioData(await (await fetch('assets/snd/' + f + '.wav')).arrayBuffer()); } catch (_err) { /* the game goes on without this cue */ } }));
  }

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
