// node recipe/rooms.mjs : walls of the halls, cut from the room pictures of the live table (from the ceiling to the edge of the floor)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../../..');
const sharp = createRequire(join(root, 'package.json'))('sharp');
mkdirSync(join(here, '../../../poker/table3d/assets/rooms'), { recursive: true });
for (const id of ['royal-gold', 'neon-vegas', 'midnight-sapphire', 'crimson-velvet', 'emerald-palace']) {
  const out = join(here, '../../../poker/table3d/assets/rooms', id + '.webp');
  const i = await sharp(join(root, 'poker/assets/themes', id, 'room.webp')).extract({ left: 0, top: 0, width: 1600, height: 350 }).webp({ quality: 84 }).toFile(out);
  console.log(id, i.width, i.height, i.size);
}
