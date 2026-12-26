// node crop.cjs <from> <to> <name[:scale]...> (needs sharp): cuts the two photos of a person the way the other steps expect them.
// The numbers in crew.json count thousandths of the uncut square photo, after `scale` (0.9 makes the head smaller and leaves room below the chin or a beard).
const sharp = require('sharp'), [, , from, to, ...names] = process.argv;
(async () => {
  for (const entry of names) {
    const [n, s = 1] = entry.split(':'), size = Math.round(1254 * s), side = Math.floor((1254 - size) / 2), top = s < 1 ? 6 : 0;
    const flat = (k, z) => sharp(`${from}/${n}_${k}.png`).resize(z, z).removeAlpha().png().toBuffer();
    const whole = await sharp(await flat('head', size)).extend({ top, bottom: 1254 - size - top, left: side, right: 1254 - size - side, extendWith: 'copy' }).png().toBuffer();
    if (s < 1) await sharp(whole).toFile(`${from}/${n}_uncut.png`);
    const wide = await sharp(whole).extend({ top: 50, extendWith: 'copy' }).png().toBuffer();
    await sharp(wide).extract({ left: 125, top: 0, width: 1003, height: 1128 }).resize(1808, 2033, { kernel: 'lanczos3' }).png().toFile(`${to}/c_${n}_head.png`);
    await sharp(await flat('body', 1254)).extract({ left: 0, top: 0, width: 1254, height: 1191 }).png().toFile(`${to}/c_${n}_body.png`);
  }
})();
