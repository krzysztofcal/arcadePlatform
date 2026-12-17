// Original rising major arpeggio with a sustained final chord. No external samples.
import { writeFileSync } from 'node:fs';

const rate = 44100;
const samples = rate * 1.5;
const wav = Buffer.alloc(44 + samples * 2);
wav.write('RIFF');
wav.writeUInt32LE(wav.length - 8, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(rate, 24);
wav.writeUInt32LE(rate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
wav.writeUInt32LE(samples * 2, 40);

const notes = [[0, 523.25], [.14, 659.25], [.28, 784], [.45, 1046.5], [.45, 659.25], [.45, 784]];
for (let i = 0; i < samples; i++) {
  let mix = 0;
  for (const [start, hz] of notes) {
    const t = i / rate - start;
    if (t <= 0) continue;
    const phase = 2 * Math.PI * hz * t;
    const gain = Math.min(1, t / .012) * Math.exp(-t * (start < .45 ? 10 : 5));
    mix += gain * (Math.sin(phase) + .28 * Math.sin(2 * phase) + .12 * Math.sin(3 * phase));
  }
  wav.writeInt16LE(Math.round(5300 * mix * Math.min(1, (samples - i) / 1800)), 44 + 2 * i);
}
writeFileSync(new URL('tournament_fanfare.wav', import.meta.url), wav);
