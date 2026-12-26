// node cake.mjs <folder with strawberry_chocolate_cake 1k glTF from Poly Haven> <assets/gifts>: lighter pictures for the same model
import sharp from 'sharp';
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
const [, , from, to] = process.argv, g = JSON.parse(readFileSync(from + '/cake.gltf'));
for (const im of g.images) {
  const kind = /diff/.test(im.uri) ? ['diff', 768] : /nor/.test(im.uri) ? ['nor', 512] : ['arm', 384];
  await sharp(from + '/' + im.uri).resize(kind[1]).webp({ quality: kind[0] === 'nor' ? 88 : 82 }).toFile(`${to}/cake_${kind[0]}.webp`);
  im.uri = `cake_${kind[0]}.webp`; im.mimeType = 'image/webp';
}
g.buffers[0].uri = 'cake.bin';
copyFileSync(from + '/strawberry_chocolate_cake.bin', to + '/cake.bin');
writeFileSync(to + '/cake.gltf', JSON.stringify(g));
