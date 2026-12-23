import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { convertCharacter } from './convert-character.mjs';

const __filename = fileURLToPath(import.meta.url);

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  await convertCharacter('fox', process.argv[2] || process.env.FOX_GLB_PATH, process.argv[3] || process.env.FOX_OUT_DIR);
}
