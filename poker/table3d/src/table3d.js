import { setBase } from './files.js';
import { createStage } from './stage.js';
import { createPlates } from './plates.js';
import { LiveTable, likely } from './live-table.js';

/** Opens the 3D picture of a live table on a canvas of the page. The page keeps the game, the buttons and the connection. */
function open({ canvas, layer, android = false, base = '/poker/table3d/', lang = 'en', crew = [], theme = null, onReady, onResult, onFail, onTrouble }) {
  setBase(base + 'assets/');
  if (!document.querySelector('link[href$="table3d/table3d.css"]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: base + 'table3d.css' }));
  const plates = createPlates(layer, { lang, onSound: (on) => { if (stage.sound.on !== on) stage.sound.toggle(); }, onCamera: () => stage.home(), onTap: (chair) => live.tap(chair) });
  let live = null, over = false;
  const stage = createStage({ canvas, android, live: true, plates, free: (on) => plates.free(on), behind: () => live?.behind() || 0, everyFrame: (dt) => live?.tick(dt), failed: (error) => fail(error) });
  const close = () => {
    if (over) return;
    over = true;
    live.close();
    canvas.removeEventListener('webglcontextlost', lost);
    document.removeEventListener('pointerdown', wake, true);
    plates.close();
    stage.close();
  };
  const fail = (error) => { if (over) return; close(); onFail?.(error); };
  const lost = (e) => { e.preventDefault(); fail(new Error('The picture was lost')); };
  // browsers allow sound only after a tap
  const wake = () => { document.removeEventListener('pointerdown', wake, true); stage.sound.start().catch(() => {}); };
  const look = (id = 'classic') => { const known = id === 'classic-casino' ? 'classic' : id; return { table: known, room: known }; };
  const breathe = () => new Promise((r) => { setTimeout(r, 0); });
  live = new LiveTable({ stage, plates, crew: crew.filter((g) => g !== 'vegas'), look, breathe, onReady, onResult, onFail: fail, onTrouble });
  if (!plates.buttons.sound) stage.sound.toggle();
  canvas.addEventListener('webglcontextlost', lost);
  document.addEventListener('pointerdown', wake, true);
  if (theme) stage.prepare({ look: look(theme), breathe, likely: likely(crew) }).catch(fail); // while the page is still waiting for a seat
  return {
    attach: (tools) => live.attach(tools),
    frame: (f) => { try { live.frame(f); } catch (error) { fail(error); } },
    link: () => {}, // after a lost connection the page sends the whole view again
    visible: (on) => live.visible(Boolean(on)),
    resize: () => stage.resize(),
    close,
    stage, live // for checks
  };
}

window.PokerTable3DScene = { open };
