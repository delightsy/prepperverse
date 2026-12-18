// Cenário: colina do acampamento à noite, sob tempestade.
window.STAGE = (() => {
  const W = 1280, H = 720, WW = 1900, GROUND = 640;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const PAR = { far: .15, mid: .4, near: .7 };
  const lw = p => Math.ceil(W + (WW - W) * p) + 4;

  const sky = mk(W, H, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#05061a'); gr.addColorStop(.45, '#151745'); gr.addColorStop(.75, '#2c2a5e'); gr.addColorStop(1, '#3b2f55');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .7})`; g.fillRect(rnd() * W, rnd() * H * .55, 1.6, 1.6); }
    // lua atrás das nuvens
    const m = g.createRadialGradient(980, 150, 10, 980, 150, 160);
    m.addColorStop(0, 'rgba(230,235,255,.9)'); m.addColorStop(.25, 'rgba(180,190,255,.35)'); m.addColorStop(1, 'rgba(120,130,255,0)');
    g.fillStyle = m; g.fillRect(800, 0, 380, 330);
  });

  const far = mk(lw(PAR.far), H, (g, w) => {
    // montanha do Olimpo com templo brilhando
    g.fillStyle = '#1a1b44';
    g.beginPath(); g.moveTo(0, 520);
    for (let x = 0; x <= w; x += 40) g.lineTo(x, 470 - Math.sin(x * .004) * 60 - rnd() * 30);
    g.lineTo(w, H); g.lineTo(0, H); g.fill();
    const px = w * .55;
    g.fillStyle = '#20224f';
    g.beginPath(); g.moveTo(px - 380, 560); g.lineTo(px - 60, 250); g.lineTo(px + 40, 235); g.lineTo(px + 400, 560); g.fill();
    g.fillStyle = 'rgba(255,214,120,.9)';
    for (let i = 0; i < 6; i++) g.fillRect(px - 50 + i * 18, 205, 6, 32);
    g.fillRect(px - 58, 200, 108, 7); g.beginPath(); g.moveTo(px - 62, 200); g.lineTo(px - 4, 182); g.lineTo(px + 54, 200); g.fill();
    const glow = g.createRadialGradient(px - 4, 215, 4, px - 4, 215, 120);
    glow.addColorStop(0, 'rgba(255,210,120,.45)'); glow.addColorStop(1, 'rgba(255,210,120,0)');
    g.fillStyle = glow; g.fillRect(px - 130, 95, 260, 240);
  });

  const mid = mk(lw(PAR.mid), H, (g, w) => {
    g.fillStyle = '#121433';
    g.beginPath(); g.moveTo(0, 600);
    for (let x = 0; x <= w; x += 30) g.lineTo(x, 540 - Math.sin(x * .007 + 1) * 30);
    g.lineTo(w, H); g.lineTo(0, H); g.fill();
    // pinheiros
    for (let i = 0; i < 46; i++) {
      const x = rnd() * w, s = 50 + rnd() * 90, y = 560 - Math.sin(x * .007 + 1) * 30;
      g.fillStyle = `rgb(${12 + rnd() * 8},${20 + rnd() * 12},${36 + rnd() * 10})`;
      for (let k = 0; k < 4; k++) {
        const ty = y - s * (k * .28), tw = s * (.5 - k * .1);
        g.beginPath(); g.moveTo(x - tw, ty); g.lineTo(x, ty - s * .45); g.lineTo(x + tw, ty); g.fill();
      }
    }
    // chalés do acampamento com janelas acesas
    for (let i = 0; i < 7; i++) {
      const x = 120 + i * (w - 240) / 6 + rnd() * 40, y = 575, bw = 70 + rnd() * 30;
      g.fillStyle = '#1c1c3c'; g.fillRect(x, y - 40, bw, 40);
      g.beginPath(); g.moveTo(x - 8, y - 40); g.lineTo(x + bw / 2, y - 70); g.lineTo(x + bw + 8, y - 40); g.fill();
      g.fillStyle = 'rgba(255,190,90,.85)'; g.fillRect(x + 12, y - 28, 10, 12); g.fillRect(x + bw - 24, y - 28, 10, 12);
    }
  });

  const near = mk(lw(PAR.near), H, (g, w) => {
    // ruínas: colunas gregas
    const col = (x, h, broken) => {
      const top = GROUND - 30 - h;
      const gr = g.createLinearGradient(x - 22, 0, x + 22, 0);
      gr.addColorStop(0, '#2b2c55'); gr.addColorStop(.5, '#4b4c7e'); gr.addColorStop(1, '#22234a');
      g.fillStyle = gr; g.fillRect(x - 20, top, 40, h);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2;
      for (let k = -12; k <= 12; k += 8) { g.beginPath(); g.moveTo(x + k, top); g.lineTo(x + k, top + h); g.stroke(); }
      g.fillStyle = '#3c3d6a'; g.fillRect(x - 28, GROUND - 32, 56, 14);
      if (broken) { g.fillStyle = '#121433'; g.beginPath(); g.moveTo(x - 21, top); g.lineTo(x - 5, top + 18); g.lineTo(x + 8, top + 4); g.lineTo(x + 21, top + 22); g.lineTo(x + 21, top - 2); g.lineTo(x - 21, top - 2); g.fill(); }
      else { g.fillStyle = '#4a4b7c'; g.fillRect(x - 30, top - 14, 60, 14); }
    };
    [[160, 250], [300, 210, 1], [w - 380, 280], [w - 240, 190, 1], [w * .5 - 60, 140, 1]].forEach(([x, h, b]) => col(x, h, b));
    g.fillStyle = '#3a3b68'; g.fillRect(130, GROUND - 304, 210, 22);
  });

  const floor = mk(WW, H - GROUND + 40, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#2c2b52'); gr.addColorStop(1, '#141329');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2;
    for (let r = 0; r < 4; r++) {
      const y = 6 + r * r * 7 + r * 8; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      for (let x = (r % 2) * 40; x < w; x += 80 + r * 14) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x - w / 2) * .04, y + 8 + r * 10); g.stroke(); }
    }
    g.fillStyle = '#3d5a3a';
    for (let x = 0; x < w; x += 6) { const hh = 4 + rnd() * 10; g.fillRect(x, -hh + 2, 2, hh); }
    g.fillStyle = 'rgba(143,227,255,.12)'; g.fillRect(0, 0, w, 2);
  });

  const torches = [240, 760, 1140, 1660];
  const clouds = Array.from({ length: 9 }, () => ({ x: rnd() * 1800, y: 30 + rnd() * 220, s: 120 + rnd() * 200, v: 6 + rnd() * 14 }));
  const rain = Array.from({ length: 140 }, () => ({ x: rnd() * W, y: rnd() * H, v: 900 + rnd() * 500 }));
  let flash = 0, nextFlash = 3, bolt = null, time = 0;

  function update(dt, storm) {
    time += dt;
    clouds.forEach(c => { c.x += c.v * dt; if (c.x > 1900) c.x = -400; });
    nextFlash -= dt * (storm ? 3 : 1);
    if (nextFlash <= 0) {
      nextFlash = 4 + Math.random() * 7; flash = 1;
      const x = 100 + Math.random() * 1080; bolt = { pts: [[x, 0]], t: .25 };
      let y = 0, xx = x; while (y < 420) { y += 30 + Math.random() * 40; xx += (Math.random() - .5) * 80; bolt.pts.push([xx, y]); }
      if (Math.random() < .5) SFX.play('thunder');
    }
    flash = Math.max(0, flash - dt * 3);
    if (bolt) { bolt.t -= dt; if (bolt.t <= 0) bolt = null; }
    rain.forEach(r => { r.y += r.v * dt; r.x -= r.v * .25 * dt; if (r.y > H) { r.y = -20; r.x = Math.random() * (W + 300); } });
  }

  function drawBack(g, cam, storm) {
    const off = cam - W / 2; // câmera: centro x do mundo
    g.drawImage(sky, 0, 0);
    if (storm) { g.fillStyle = `rgba(5,5,20,${.45 * storm})`; g.fillRect(0, 0, W, H); }
    if (bolt) {
      g.strokeStyle = `rgba(220,240,255,${bolt.t * 4})`; g.lineWidth = 3; g.beginPath();
      bolt.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    }
    g.drawImage(far, -off * PAR.far, 0);
    g.fillStyle = 'rgba(70,70,120,.35)';
    clouds.forEach(c => { const x = c.x - off * .1; g.beginPath(); g.ellipse(x, c.y, c.s, c.s * .22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + c.s * .4, c.y - c.s * .1, c.s * .5, c.s * .2, 0, 0, 7); g.fill(); });
    g.drawImage(mid, -off * PAR.mid, 0);
    g.drawImage(near, -off * PAR.near, 0);
    g.drawImage(floor, -off, GROUND - 4);
    // tochas
    torches.forEach(tx => {
      const x = tx - off; if (x < -60 || x > W + 60) return;
      g.fillStyle = '#2a2440'; g.fillRect(x - 5, GROUND - 90, 10, 90); g.fillRect(x - 16, GROUND - 96, 32, 10);
      const f = Math.sin(time * 17 + tx) * 4 + Math.sin(time * 29 + tx) * 3;
      const gl = g.createRadialGradient(x, GROUND - 110, 4, x, GROUND - 110, 120);
      gl.addColorStop(0, 'rgba(255,170,70,.45)'); gl.addColorStop(1, 'rgba(255,120,40,0)');
      g.fillStyle = gl; g.fillRect(x - 120, GROUND - 230, 240, 240);
      g.fillStyle = '#ff9a3a'; g.beginPath(); g.ellipse(x, GROUND - 108 - f * .3, 11, 20 + f, 0, 0, 7); g.fill();
      g.fillStyle = '#ffe08a'; g.beginPath(); g.ellipse(x, GROUND - 102, 5, 10 + f * .4, 0, 0, 7); g.fill();
    });
  }

  function drawFront(g, storm) {
    if (storm > 0) {
      g.strokeStyle = `rgba(170,190,255,${.35 * storm})`; g.lineWidth = 1.5; g.beginPath();
      rain.forEach(r => { g.moveTo(r.x, r.y); g.lineTo(r.x - 6, r.y + 22); }); g.stroke();
    }
    if (flash > 0) { g.fillStyle = `rgba(200,220,255,${flash * .35})`; g.fillRect(0, 0, W, H); }
  }

  return { W, H, WW, GROUND, update, drawBack, drawFront, flashNow() { flash = 1; } };
})();
