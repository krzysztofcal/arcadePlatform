# run.sh out WxH dpr query < steps
P=/mnt/HC_Volume_107462648/copilot-work/claude-3d-poker-real/prototypes/3d-poker-real
PLAYWRIGHT_BROWSERS_PATH=$HOME/.cache/ms-playwright NODE_PATH=/mnt/HC_Volume_107462648/copilot-work/agy-1635-christmas-bots/node_modules timeout 560 systemd-run --user --scope -q -p MemoryMax=1800M -p CPUQuota=130% nice -n 19 node /tmp/xmas/duel/dshot.js $P $1 $2 $3 $4
