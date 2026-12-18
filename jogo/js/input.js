// Teclado, controle (Gamepad API) e controles de toque.
window.INPUT = (() => {
  const MAP = [
    { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], pun: ['KeyF'], kic: ['KeyG'], pow: ['KeyH'], def: ['KeyR'], sup: ['KeyT'] },
    { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], pun: ['KeyJ', 'Numpad1'], kic: ['KeyK', 'Numpad2'], pow: ['KeyL', 'Numpad3'], def: ['KeyU', 'Numpad4'], sup: ['KeyI', 'Numpad5'] },
  ];
  const GAME_KEYS = new Set(MAP.flatMap(m => Object.values(m).flat()).concat(['Space']));
  const keys = new Set();
  const touch = { l: 0, r: 0, u: 0, d: 0, pun: 0, kic: 0, pow: 0, def: 0, sup: 0 };
  let blockKeys = () => false;

  addEventListener('keydown', e => {
    if (blockKeys() && GAME_KEYS.has(e.code)) e.preventDefault();
    keys.add(e.code);
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  function pad(i) {
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    const g = [...list].filter(Boolean)[i];
    if (!g) return null;
    const b = n => g.buttons[n] && g.buttons[n].pressed;
    const ax = g.axes[0] || 0, ay = g.axes[1] || 0;
    return {
      l: ax < -.4 || b(14), r: ax > .4 || b(15), u: ay < -.5 || b(12), d: ay > .5 || b(13),
      pun: b(0), kic: b(2), pow: b(1), def: b(4) || b(5) || b(6) || b(7), sup: b(3), start: b(9),
    };
  }

  function read(slot, useTouch) {
    const m = MAP[slot], o = {};
    for (const k in m) o[k] = m[k].some(c => keys.has(c));
    const p = pad(slot);
    if (p) for (const k in o) o[k] = o[k] || p[k];
    if (useTouch) for (const k in o) o[k] = o[k] || !!touch[k];
    return o;
  }

  // ----- toque -----
  function bindTouch() {
    const padEl = document.getElementById('pad'), knob = padEl.querySelector('i');
    let pid = null;
    const move = e => {
      const r = padEl.getBoundingClientRect();
      let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
      const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
      knob.style.transform = `translate(${x * 70}%, ${y * 70}%)`;
      touch.l = x < -.35; touch.r = x > .35; touch.u = y < -.5; touch.d = y > .5;
    };
    const end = () => { pid = null; knob.style.transform = ''; touch.l = touch.r = touch.u = touch.d = 0; };
    padEl.addEventListener('pointerdown', e => { pid = e.pointerId; padEl.setPointerCapture(pid); move(e); e.preventDefault(); });
    padEl.addEventListener('pointermove', e => { if (e.pointerId === pid) move(e); });
    padEl.addEventListener('pointerup', end); padEl.addEventListener('pointercancel', end);
    document.querySelectorAll('#tbtn button').forEach(b => {
      const k = b.dataset.k;
      const on = e => { touch[k] = 1; b.classList.add('on'); e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} };
      const off = () => { touch[k] = 0; b.classList.remove('on'); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
      b.addEventListener('contextmenu', e => e.preventDefault());
    });
  }

  return { read, pad, keys, bindTouch, setBlock(fn) { blockKeys = fn; } };
})();
