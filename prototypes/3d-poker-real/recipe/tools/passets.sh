# passets.sh <man|lady> : converts one person for the page
P=/mnt/HC_Volume_107462648/copilot-work/claude-3d-poker-real/prototypes/3d-poker-real; W=$1; O=/tmp/xmas/man/out4/${2:-$W}; RT=/mnt/HC_Volume_107462648/copilot-work/agy-3d-poker-prototype-runtime
NODE_PATH=/mnt/HC_Volume_107462648/copilot-work/agy-1635-christmas-bots/node_modules node -e "
const s=require('sharp'),fs=require('fs'),O='$O/',A='$P/assets/',W='$W';(async()=>{const g=JSON.parse(fs.readFileSync(O+'man.gltf','utf8'));for(const im of g.images){const src=decodeURIComponent(im.uri);const o=W+'_'+src.replace(/\.(jpg|png)$/,'').replace(/[^a-zA-Z0-9]/g,'_')+'.webp';const nrm=/Image_2/.test(src),m=/_mr/.test(src);await s(O+src).resize({width:m?1024:nrm?2048:4096,withoutEnlargement:true}).webp({quality:nrm?82:86}).toFile(A+o);im.uri=o;delete im.mimeType}
fs.copyFileSync(O+'man.bin',A+W+'.bin');g.buffers[0].uri=W+'.bin';fs.writeFileSync(A+W+'.gltf',JSON.stringify(g))})()"
cat > $RT/tmp/gt/q3.mjs <<'E2'
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { quantize } from '@gltf-transform/functions'; import fs from 'node:fs';
const [A, W] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS), d = await io.read(`${A}/${W}.gltf`); await d.transform(quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }));
const { json, resources } = await io.writeJSON(d, { basename: W }); fs.writeFileSync(`${A}/${W}.gltf`, JSON.stringify(json)); for (const [k, v] of Object.entries(resources)) fs.writeFileSync(`${A}/${k}`, v); console.log(W, json.images.map((i) => i.uri).join(' '));
E2
(cd $RT/tmp/gt && node q3.mjs $P/assets $W | tail -1)
