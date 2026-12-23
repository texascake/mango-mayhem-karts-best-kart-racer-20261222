// input.js — keyboard + mouse. On-screen hold-buttons mirror every key so the
// game is fully playable with mouse alone, and every control is labelled on screen.

export const BUTTONS = [
  { id: 'left',  label: '◀',        sub: 'STEER', x: 18,   y: 398, w: 64, h: 64 },
  { id: 'right', label: '▶',        sub: 'STEER', x: 92,   y: 398, w: 64, h: 64 },
  { id: 'slide', label: 'SLIDE',    sub: 'HOLD',  x: 166,  y: 398, w: 86, h: 64 },
  { id: 'item',  label: '? ITEM',   sub: 'K',     x: 1028, y: 398, w: 86, h: 64 },
  { id: 'brake', label: 'BRAKE',    sub: '↓',     x: 1124, y: 398, w: 64, h: 64 },
  { id: 'gas',   label: 'GAS',      sub: '↑',     x: 1198, y: 398, w: 64, h: 64 },
];

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'gas', KeyW: 'gas',
  ArrowDown: 'brake', KeyS: 'brake',
  ShiftLeft: 'slide', ShiftRight: 'slide', KeyJ: 'slide',
  KeyK: 'item', Enter: 'item', Space: 'item',
};

export function createInput(canvas, toGameCoords) {
  const input = {
    left: false, right: false, gas: false, brake: false, slide: false,
    item: false, pressed: new Set(), mouse: { x: -99, y: -99, down: false },
    consume(code) { const hit = this.pressed.has(code); this.pressed.delete(code); return hit; },
  };
  const held = new Set();
  const sync = () => {
    for (const id of ['left', 'right', 'gas', 'brake', 'slide']) {
      input[id] = held.has(id) || (input.mouse.down && buttonAt(input.mouse.x, input.mouse.y)?.id === id);
    }
  };
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) input.pressed.add(e.code);
    const id = KEYMAP[e.code];
    if (id === 'item' && !e.repeat) input.item = true;
    if (id) { held.add(id); sync(); }
  });
  window.addEventListener('keyup', (e) => {
    const id = KEYMAP[e.code];
    if (id) { held.delete(id); sync(); }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = toGameCoords(e);
    input.mouse.x = p.x; input.mouse.y = p.y; sync();
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGameCoords(e);
    input.mouse.x = p.x; input.mouse.y = p.y; input.mouse.down = true;
    input.pressed.add('MouseDown');
    const btn = buttonAt(p.x, p.y);
    if (btn?.id === 'item') input.item = true;
    sync();
  });
  const release = () => { input.mouse.down = false; sync(); };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointerleave', release);
  return input;
}

export function buttonAt(x, y) {
  return BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}
