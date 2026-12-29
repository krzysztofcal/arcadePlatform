import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { person } from './people.js';
import { room, cake, hand } from './things.js';
import { pictures, picture, reflections, sounds } from './pictures.js';
import { FILES } from '../src/sound.js';

const PEOPLE = ['marek', 'vegas', 'grandma', 'student', 'red', 'young', 'bruno', 'nadia', 'wiera', 'omar'];
export async function bake({ source, out, only }) {
  const jobs = {
    room: ['room.p3d', () => room(source)],
    cake: ['gifts/cake.p3d', () => cake(source)],
    ...Object.fromEntries(['h_man', 'h_lady', 'h_old', 'h_dark'].map((n) => [n, ['hands/' + n + '.p3d', () => hand(source, n)]])),
    env: ['env.webp', () => reflections(source)],
    snd: ['snd/sounds.p3d', () => sounds(source, FILES)],
    own: ['crew/own.p3d', () => person({ source, name: 'marek', own: true, body: 9000 })],
    ...Object.fromEntries(PEOPLE.map((name) => [name, ['crew/' + name + '.p3d', () => person({ source, name, head: 10000, body: 8000, hairKeep: 0.55 })]])),
    pictures: [null, async () => { let sum = 0; for (const [file, how] of Object.entries(pictures(PEOPLE))) { const b = await picture(source, file, how); sum += b.length; await writeFile(join(out, file), b); } return { bytes: { length: sum }, report: {} }; }]
  };
  for (const [name, [file, make]] of Object.entries(jobs)) {
    if (only.length && !only.includes(name)) continue;
    const { bytes, report } = await make();
    if (file) await writeFile(join(out, file), bytes);
    console.log(name, (bytes.length / 1024).toFixed(0) + ' KB', JSON.stringify(report));
  }
}
