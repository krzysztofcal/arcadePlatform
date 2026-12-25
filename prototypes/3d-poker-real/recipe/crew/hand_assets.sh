# hand_assets.sh <name> : web files of one hand (assets/hands)
D=/mnt/HC_Volume_107462648/copilot-work/_offload/3d-duel-models; P=/mnt/HC_Volume_107462648/copilot-work/claude-3d-poker-real/prototypes/3d-poker-real; W=$1; O=$D/hands/out_$W; T=$D/hands/tmp_$W; A=$P/assets/hands; mkdir -p $T $A; rm -f $A/$W[._]*
NODE_PATH=/mnt/HC_Volume_107462648/copilot-work/agy-1635-christmas-bots/node_modules nice -n 19 node -e "
const s=require('sharp'),fs=require('fs'),O='$O/',T='$T/',A='$A/',W='$W';(async()=>{const g=JSON.parse(fs.readFileSync(O+'hand.gltf','utf8'));for(const im of g.images){const src=decodeURIComponent(im.uri),n=src.replace(/\.(jpg|png)$/,'')+'.webp';await s(O+src).resize(src.includes('_nor')?512:1024).webp({quality:src.includes('_nor')?84:88}).toFile(A+n);fs.copyFileSync(A+n,T+n);im.uri=n;delete im.mimeType}
fs.copyFileSync(O+'hand.bin',T+W+'.bin');g.buffers[0].uri=W+'.bin';fs.writeFileSync(T+W+'.gltf',JSON.stringify(g));fs.copyFileSync(O+'hand.json',A+W+'.json')})()"
(cd /mnt/HC_Volume_107462648/copilot-work/agy-3d-poker-prototype-runtime/tmp/gt && nice -n 19 node lite.mjs $T/$W.gltf $A $W 900000 900000 2>&1 | grep -E "\->|rror"); rm -rf $T; du -ch $A/$W[._]* | tail -1
