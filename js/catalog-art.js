/* =========================================================
   PREPPERVERSE — artes geradas (SVG animado) para cada título
   Enquanto não há mídia, cada obra ganha uma "key art" própria,
   interpretada a partir do nome e da história.
   ========================================================= */
window.PV_ART = (() => {
  'use strict';

  let uid = 0;
  const seeded = (str) => {
    let h = 2166136261;
    for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
  };
  const n1 = (v) => Math.round(v * 10) / 10;
  const CX = 1020, CY = 430;

  /* ---------- partículas ---------- */
  function particles(R, count, kind, color, area = {}) {
    const { x0 = 0, x1 = 1600, y0 = 520, y1 = 900 } = area;
    let s = '';
    for (let i = 0; i < count; i++) {
      const x = n1(x0 + R() * (x1 - x0)), y = n1(y0 + R() * (y1 - y0));
      const r = n1(1 + R() * (kind === 'snow' ? 3.2 : 2.4));
      const t = n1(6 + R() * 9), d = n1(-R() * 15);
      const dx = n1((R() - 0.5) * 160);
      const dy = kind === 'snow' || kind === 'ash' ? n1(500 + R() * 400) : n1(-(380 + R() * 420));
      s += `<circle class="a-move" cx="${x}" cy="${y}" r="${r}" fill="${color}" style="--t:${t}s;--d:${d}s;--dx:${dx}px;--dy:${dy}px"/>`;
    }
    return s;
  }

  const sine = (y, amp, k, ph, x0 = -40, x1 = 1640) => {
    let d = '';
    for (let x = x0; x <= x1; x += 20) d += `${x === x0 ? 'M' : 'L'}${x} ${n1(y + amp * Math.sin(x * k + ph))}`;
    return d;
  };

  /* ---------- motivos ---------- */
  const M = {};

  // Half-Blood: sol do Olimpo, louros, raio, gregas e brasas da fogueira
  M.olympus = (c, R, id, v) => {
    const [a, b, k] = c;
    let s = '';
    if (v === 'storm') {
      s += `<g class="a-drift" style="--t:38s">${[0, 1, 2, 3].map(i => `<ellipse cx="${300 + i * 380}" cy="${120 + (i % 2) * 70}" rx="420" ry="90" fill="${a}" opacity=".7" filter="url(#${id}-b)"/>`).join('')}</g>`;
    }
    if (v === 'marble') {
      for (let i = 0; i < 9; i++) s += `<path d="M${n1(R() * 1600)} -20 C ${n1(R() * 1600)} 300, ${n1(R() * 1600)} 500, ${n1(R() * 1600)} 920" stroke="${k}" stroke-width="${n1(0.6 + R() * 1.6)}" fill="none" opacity=".14"/>`;
    }
    s += `<g class="a-spin" style="--t:140s">`;
    for (let i = 0; i < 48; i++) {
      const ang = (i / 48) * Math.PI * 2;
      s += `<line x1="${CX}" y1="${CY}" x2="${n1(CX + Math.cos(ang) * 1000)}" y2="${n1(CY + Math.sin(ang) * 1000)}" stroke="${k}" stroke-width="${i % 2 ? 1 : 3}" opacity=".06"/>`;
    }
    s += `</g>`;
    s += `<circle cx="${CX}" cy="${CY}" r="250" fill="url(#${id}-glow)"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="170" fill="none" stroke="${k}" stroke-width="2" opacity=".55"/>`;
    s += `<circle class="a-spin" style="--t:70s" cx="${CX}" cy="${CY}" r="250" fill="none" stroke="${k}" stroke-width="2" stroke-dasharray="2 12" opacity=".45"/>`;
    s += `<circle class="a-spin a-rev" style="--t:120s" cx="${CX}" cy="${CY}" r="330" fill="none" stroke="${k}" stroke-width="1.5" stroke-dasharray="60 18" opacity=".2"/>`;
    // louros
    let leaves = '';
    for (const side of [-1, 1]) {
      for (let i = 0; i < 11; i++) {
        const t = 0.15 + i * 0.075;
        const ang = Math.PI / 2 + side * (t * Math.PI);
        const x = CX + Math.cos(ang) * 212, y = CY + 40 + Math.sin(ang) * 212;
        const rot = (ang * 180 / Math.PI) + (side > 0 ? 70 : 110);
        leaves += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="26" ry="9" transform="rotate(${n1(rot)} ${n1(x)} ${n1(y)})" fill="${k}" opacity="${n1(0.55 + i * 0.03)}"/>`;
      }
    }
    s += `<g class="a-breathe" style="--t:7s">${leaves}</g>`;
    // raio
    const bolt = `M${CX + 20} 250 L${CX - 60} 450 L${CX - 5} 450 L${CX - 45} 625 L${CX + 75} 395 L${CX + 15} 395 L${CX + 60} 250 Z`;
    s += `<path d="${bolt}" fill="${k}" filter="url(#${id}-g)" opacity=".8" class="a-flicker" style="--t:${v === 'storm' ? 2.6 : 5}s"/>`;
    s += `<path d="${bolt}" fill="url(#${id}-metal)"/>`;
    // montanhas do Olimpo
    s += `<path d="M-20 900 L-20 700 L180 610 L330 680 L520 560 L700 660 L860 600 L1020 520 L1180 610 L1330 570 L1500 650 L1620 610 L1620 900 Z" fill="${a}" opacity=".92"/>`;
    // friso grego
    s += `<defs><pattern id="${id}-key" width="60" height="44" patternUnits="userSpaceOnUse"><path d="M0 40 H52 V8 H12 V30 H40 V20 H24" fill="none" stroke="${k}" stroke-width="4"/></pattern></defs>`;
    s += `<rect class="a-slide" style="--t:30s" x="-60" y="812" width="1720" height="44" fill="url(#${id}-key)" opacity=".38"/>`;
    if (v === 'cut') {
      for (let i = 0; i < 3; i++) s += `<polygon class="a-flicker" style="--t:${3 + i}s" points="${300 + i * 260},0 ${360 + i * 260},0 ${1060 + i * 260},900 ${1000 + i * 260},900" fill="${k}" opacity=".22"/>`;
      let perf = '';
      for (let x = 0; x < 1600; x += 46) perf += `<rect x="${x}" y="14" width="24" height="16" rx="3"/><rect x="${x}" y="870" width="24" height="16" rx="3"/>`;
      s += `<g class="a-slide" style="--t:6s" fill="#fff" opacity=".18">${perf}</g>`;
    }
    s += particles(R, 34, v === 'snow' ? 'snow' : 'ember', v === 'snow' ? '#fff' : k, v === 'snow' ? { y0: -100, y1: 400 } : {});
    return s;
  };

  // Higgins Haven: lua, lago, pinheiros, névoa e uma luz acesa na cabana
  M.lake = (c, R, id, v) => {
    const [a, b, k] = c;
    const winter = v === 'winter';
    let s = '';
    s += `<circle cx="1090" cy="230" r="230" fill="url(#${id}-moon)" class="a-breathe" style="--t:9s"/>`;
    s += `<circle cx="1090" cy="230" r="92" fill="#f2efe6" opacity=".92"/>`;
    s += `<circle cx="1062" cy="214" r="16" fill="#d9d4c6" opacity=".5"/><circle cx="1110" cy="252" r="11" fill="#d9d4c6" opacity=".45"/>`;
    s += `<rect y="560" width="1600" height="340" fill="${winter ? b : a}" opacity="${winter ? .85 : 1}"/>`;
    for (let i = 0; i < 9; i++) {
      s += `<ellipse class="a-shimmer" style="--t:${n1(2 + R() * 3)}s;--d:${n1(-R() * 3)}s" cx="1090" cy="${590 + i * 30}" rx="${n1(120 - i * 9 + R() * 30)}" ry="3" fill="#f2efe6" opacity="${n1(0.5 - i * 0.04)}"/>`;
    }
    if (winter) {
      for (let i = 0; i < 7; i++) s += `<path d="M${n1(200 + R() * 1200)} ${n1(600 + R() * 280)} l${n1(R() * 120 - 60)} ${n1(R() * 40)} l${n1(R() * 90)} ${n1(R() * 30 - 15)}" stroke="#e8f4ff" stroke-width="1.4" fill="none" opacity=".35"/>`;
    }
    let trees = '';
    for (let x = -40; x < 1640;) {
      const w = 40 + R() * 46;
      const h = 90 + R() * 150 + Math.abs(x - 1090) * 0.1;
      trees += `<polygon points="${n1(x)},562 ${n1(x + w / 2)},${n1(562 - h)} ${n1(x + w)},562"/>`;
      x += w * (0.45 + R() * 0.35);
    }
    s += `<g fill="${winter ? '#0b1a2a' : '#020507'}">${trees}</g>`;
    s += `<g fill="${winter ? '#0b1a2a' : '#020507'}" opacity=".35" transform="translate(0 1124) scale(1 -1)">${trees}</g>`;
    if (winter) s += `<g fill="#e8f4ff" opacity=".18">${trees}</g>`;
    s += `<rect class="a-flicker" style="--t:4s" x="612" y="536" width="12" height="9" fill="${winter ? '#ffcf7a' : k}" filter="url(#${id}-g)"/>`;
    s += `<rect x="612" y="536" width="12" height="9" fill="${winter ? '#ffcf7a' : k}"/>`;
    s += `<g class="a-drift" style="--t:26s">`;
    for (let i = 0; i < 4; i++) s += `<ellipse cx="${300 + i * 420}" cy="${560 + (i % 2) * 30}" rx="520" ry="46" fill="#cfd9e0" opacity=".09" filter="url(#${id}-b)"/>`;
    s += `</g>`;
    if (winter) s += particles(R, 46, 'snow', '#fff', { y0: -100, y1: 500 });
    return s;
  };

  // Crimson Circle: círculos rituais girando, runas, gotas de sangue
  M.sigil = (c, R, id) => {
    const [, , k] = c;
    const runes = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
    const ring = (r) => `M ${CX - r} ${CY} a ${r} ${r} 0 1 1 ${r * 2} 0 a ${r} ${r} 0 1 1 ${-r * 2} 0`;
    let s = '';
    s += `<circle cx="${CX}" cy="${CY}" r="360" fill="url(#${id}-glow)"/>`;
    s += `<defs><path id="${id}-r1" d="${ring(290)}"/><path id="${id}-r2" d="${ring(158)}"/></defs>`;
    s += `<circle cx="${CX}" cy="${CY}" r="320" fill="none" stroke="${k}" stroke-width="2" opacity=".55"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="262" fill="none" stroke="${k}" stroke-width="1" opacity=".5"/>`;
    s += `<g class="a-spin" style="--t:90s"><text font-size="30" fill="${k}" opacity=".75" letter-spacing="10"><textPath href="#${id}-r1">${runes.repeat(3)}</textPath></text></g>`;
    let star = '';
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI / 2 + (i * 3 * Math.PI * 2) / 7;
      star += `${n1(CX + Math.cos(ang) * 230)},${n1(CY + Math.sin(ang) * 230)} `;
    }
    s += `<g class="a-spin a-rev" style="--t:120s"><polygon points="${star}" fill="none" stroke="${k}" stroke-width="2" opacity=".7"/><circle cx="${CX}" cy="${CY}" r="230" fill="none" stroke="${k}" stroke-width="1.4" opacity=".5"/></g>`;
    s += `<g class="a-spin" style="--t:50s"><text font-size="20" fill="${k}" opacity=".6" letter-spacing="6"><textPath href="#${id}-r2">${runes.repeat(2)}</textPath></text></g>`;
    s += `<circle class="a-breathe" style="--t:4s" cx="${CX}" cy="${CY}" r="80" fill="${k}" opacity=".35" filter="url(#${id}-g)"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="34" fill="${k}" opacity=".9"/>`;
    for (let i = 0; i < 7; i++) {
      const x = n1(120 + R() * 1400), l = n1(60 + R() * 200);
      s += `<g class="a-drip" style="--t:${n1(5 + R() * 5)}s;--d:${n1(-R() * 6)}s"><line x1="${x}" y1="0" x2="${x}" y2="${l}" stroke="${k}" stroke-width="3" opacity=".5"/><circle cx="${x}" cy="${l}" r="5" fill="${k}" opacity=".6"/></g>`;
    }
    s += particles(R, 26, 'ember', k);
    return s;
  };

  // Westeros: coroa de cinco pontas, cinco espadas, cinzas — ou chamas (Targaryen)
  M.crown = (c, R, id, v) => {
    const [, , k] = c;
    let s = `<circle cx="${CX}" cy="${CY + 40}" r="380" fill="url(#${id}-glow)"/>`;
    if (v === 'flame') {
      for (let i = 0; i < 7; i++) {
        const x = CX - 300 + i * 100, h = 260 + R() * 240;
        s += `<path class="a-flame" style="--t:${n1(1.6 + R() * 1.4)}s;--d:${n1(-R() * 2)}s" d="M${x - 70} 760 C ${x - 80} ${760 - h * 0.5}, ${x} ${760 - h * 0.7}, ${x + 10} ${760 - h} C ${x + 30} ${760 - h * 0.6}, ${x + 90} ${760 - h * 0.45}, ${x + 70} 760 Z" fill="url(#${id}-fire)" opacity="${n1(0.55 + R() * 0.4)}"/>`;
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const rot = -44 + i * 22;
        s += `<g transform="rotate(${rot} ${CX} 700)" opacity=".7"><rect x="${CX - 9}" y="150" width="18" height="520" rx="4" fill="url(#${id}-steel)"/><rect x="${CX - 55}" y="610" width="110" height="14" rx="5" fill="${k}" opacity=".8"/><rect x="${CX - 8}" y="624" width="16" height="70" fill="#2a2522"/></g>`;
      }
    }
    const crown = `M${CX - 190} 640 L${CX - 205} 470 L${CX - 130} 545 L${CX - 95} 420 L${CX - 40} 530 L${CX} 380 L${CX + 40} 530 L${CX + 95} 420 L${CX + 130} 545 L${CX + 205} 470 L${CX + 190} 640 Z`;
    s += `<g class="a-bob" style="--t:6s"><path d="${crown}" fill="${k}" filter="url(#${id}-g)" opacity=".45"/><path d="${crown}" fill="url(#${id}-metal)" stroke="${k}" stroke-width="3"/>`;
    s += `<rect x="${CX - 190}" y="600" width="380" height="40" fill="${v === 'flame' ? '#2a0a06' : '#1d1a16'}" opacity=".55"/>`;
    [[-205, 470], [-95, 420], [0, 380], [95, 420], [205, 470]].forEach(([dx, y]) => {
      s += `<circle cx="${CX + dx}" cy="${y}" r="10" fill="${v === 'flame' ? '#ff3b1f' : '#7a1220'}" stroke="${k}" stroke-width="2"/>`;
    });
    s += `</g>`;
    s += particles(R, 40, v === 'flame' ? 'ember' : 'ash', v === 'flame' ? '#ffb057' : '#b9b2a6', v === 'flame' ? {} : { y0: -80, y1: 500 });
    return s;
  };

  // Project Odessa: laboratório, radar psíquico, grade, varredura e REC
  M.lab = (c, R, id) => {
    const [, , k] = c;
    let s = `<defs><pattern id="${id}-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${k}" stroke-width="1"/></pattern></defs>`;
    s += `<rect width="1600" height="900" fill="url(#${id}-grid)" opacity=".08"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="300" fill="url(#${id}-glow)"/>`;
    for (let i = 0; i < 4; i++) s += `<circle class="a-ping" style="--t:4.8s;--d:${-i * 1.2}s" cx="${CX}" cy="${CY}" r="60" fill="none" stroke="${k}" stroke-width="2"/>`;
    s += `<line x1="0" y1="${CY}" x2="1600" y2="${CY}" stroke="${k}" stroke-dasharray="4 10" opacity=".3"/><line x1="${CX}" y1="0" x2="${CX}" y2="900" stroke="${k}" stroke-dasharray="4 10" opacity=".3"/>`;
    let ticks = '';
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2, r1 = i % 6 ? 160 : 148;
      ticks += `<line x1="${n1(CX + Math.cos(a) * r1)}" y1="${n1(CY + Math.sin(a) * r1)}" x2="${n1(CX + Math.cos(a) * 172)}" y2="${n1(CY + Math.sin(a) * 172)}"/>`;
    }
    s += `<g class="a-spin" style="--t:40s" stroke="${k}" stroke-width="2" opacity=".6">${ticks}</g>`;
    s += `<circle cx="${CX}" cy="${CY}" r="110" fill="none" stroke="${k}" stroke-width="1.5" opacity=".5"/>`;
    s += `<g class="a-spin" style="--t:6s"><path d="M${CX} ${CY} L${CX + 172} ${CY} A172 172 0 0 0 ${n1(CX + 172 * Math.cos(-0.5))} ${n1(CY + 172 * Math.sin(-0.5))} Z" fill="${k}" opacity=".18"/></g>`;
    s += `<circle class="a-breathe" style="--t:2.4s" cx="${CX}" cy="${CY}" r="16" fill="${k}" filter="url(#${id}-g)"/><circle cx="${CX}" cy="${CY}" r="7" fill="#fff"/>`;
    s += `<g font-family="'Major Mono Display', monospace" fill="${k}" font-size="22" opacity=".7"><text x="${CX + 200}" y="${CY - 190}">odessa-4 // subj. 07</text><text x="${CX + 200}" y="${CY - 160}">psi 98.2 — instável</text><text x="${CX - 420}" y="${CY + 230}">ala c · nível -3</text></g>`;
    s += `<circle class="a-flicker" style="--t:1.4s" cx="1440" cy="80" r="9" fill="#ff4d4d"/><text x="1458" y="88" font-family="'Major Mono Display', monospace" font-size="22" fill="#ff4d4d">rec</text>`;
    for (let i = 0; i < 14; i++) s += `<rect class="a-bob" style="--t:${n1(3 + R() * 4)}s;--d:${n1(-R() * 4)}s" x="${n1(CX - 380 + R() * 760)}" y="${n1(CY - 260 + R() * 520)}" width="${n1(4 + R() * 6)}" height="${n1(4 + R() * 6)}" fill="${k}" opacity="${n1(0.3 + R() * 0.5)}"/>`;
    s += `<rect class="a-scan" style="--t:5s" x="0" y="0" width="1600" height="3" fill="${k}" opacity=".35"/>`;
    return s;
  };

  // Hotel: corredor de arcos art déco que respira, raios de sol, quarto 7
  M.deco = (c, R, id) => {
    const [, , k] = c;
    let s = '';
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (0.08 + (i / 25) * 0.84);
      s += `<line x1="${CX}" y1="60" x2="${n1(CX + Math.cos(a) * 1400)}" y2="${n1(60 + Math.sin(a) * 1400)}" stroke="${k}" opacity=".07" stroke-width="2"/>`;
    }
    for (let i = 0; i < 14; i++) {
      const x = -200 + i * 140;
      s += `<line x1="${CX}" y1="560" x2="${x * 1.6 - 300}" y2="900" stroke="${k}" opacity=".12"/>`;
    }
    let arches = '';
    for (let i = 0; i < 8; i++) {
      const sc = 1 - i * 0.115, w = 560 * sc, h = 760 * sc, x = CX - w / 2, y = 840 - h - i * 26;
      arches += `<path class="${i === 3 ? 'a-flicker' : ''}" style="--t:3.6s" d="M${n1(x)} ${n1(y + h)} V${n1(y + w / 2)} A${n1(w / 2)} ${n1(w / 2)} 0 0 1 ${n1(x + w)} ${n1(y + w / 2)} V${n1(y + h)}" fill="none" stroke="${k}" stroke-width="${n1(4 * sc)}" opacity="${n1(0.95 - i * 0.1)}"/>`;
    }
    s += `<g class="a-breathe" style="--t:10s">${arches}</g>`;
    s += `<circle cx="${CX}" cy="470" r="160" fill="url(#${id}-glow)"/>`;
    s += `<text x="${CX}" y="520" text-anchor="middle" font-family="'Poiret One', serif" font-size="120" fill="${k}" opacity=".9">7</text>`;
    s += `<g class="a-bob" style="--t:5s"><rect x="1260" y="560" width="86" height="130" rx="12" fill="none" stroke="${k}" stroke-width="3" opacity=".7"/><circle cx="1303" cy="590" r="10" fill="none" stroke="${k}" stroke-width="3" opacity=".7"/><text x="1303" y="660" text-anchor="middle" font-family="'Poiret One', serif" font-size="40" fill="${k}" opacity=".8">07</text></g>`;
    s += particles(R, 18, 'ember', k);
    return s;
  };

  // Cassino: roleta girando, bolinha, fichas e naipes
  M.roulette = (c, R, id) => {
    const [, , k] = c;
    const wx = 1060, wy = 450;
    let s = '';
    for (let i = 0; i < 40; i++) s += `<text x="${n1(R() * 1600)}" y="${n1(R() * 900)}" font-size="${n1(20 + R() * 40)}" fill="${k}" opacity=".06">${'♠♥♦♣'[i % 4]}</text>`;
    s += `<circle cx="${wx}" cy="${wy}" r="380" fill="url(#${id}-glow)"/>`;
    let seg = '';
    for (let i = 0; i < 37; i++) {
      const a0 = (i / 37) * Math.PI * 2, a1 = ((i + 1) / 37) * Math.PI * 2;
      const p = (a, r) => `${n1(wx + Math.cos(a) * r)} ${n1(wy + Math.sin(a) * r)}`;
      const col = i === 0 ? '#0f7a3c' : i % 2 ? '#a8102a' : '#121212';
      seg += `<path d="M${p(a0, 200)} L${p(a0, 290)} A290 290 0 0 1 ${p(a1, 290)} L${p(a1, 200)} A200 200 0 0 0 ${p(a0, 200)} Z" fill="${col}"/>`;
    }
    s += `<g class="a-spin" style="--t:26s">${seg}<circle cx="${wx}" cy="${wy}" r="200" fill="url(#${id}-metal)"/>`;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += `<line x1="${wx}" y1="${wy}" x2="${n1(wx + Math.cos(a) * 150)}" y2="${n1(wy + Math.sin(a) * 150)}" stroke="${c[0]}" stroke-width="10" stroke-linecap="round" opacity=".6"/>`; }
    s += `<circle cx="${wx}" cy="${wy}" r="40" fill="${k}"/></g>`;
    s += `<circle cx="${wx}" cy="${wy}" r="296" fill="none" stroke="${k}" stroke-width="8"/><circle cx="${wx}" cy="${wy}" r="320" fill="none" stroke="${k}" stroke-width="2" opacity=".5"/>`;
    s += `<g class="a-spin a-rev" style="--t:7s"><circle cx="${wx}" cy="${wy - 245}" r="11" fill="#fff"/></g>`;
    for (let i = 0; i < 6; i++) {
      const x = n1(200 + R() * 460), y = n1(560 + R() * 260);
      s += `<g class="a-bob" style="--t:${n1(4 + R() * 3)}s;--d:${n1(-R() * 3)}s"><circle cx="${x}" cy="${y}" r="38" fill="${['#a8102a', '#121212', '#e8c35b'][i % 3]}"/><circle cx="${x}" cy="${y}" r="30" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="8 8" opacity=".85"/></g>`;
    }
    return s;
  };

  // Possession: fazenda, plantação em perspectiva, moinho, janela piscando, relâmpago
  M.farm = (c, R, id) => {
    const [a, , k] = c;
    let s = `<circle cx="640" cy="250" r="190" fill="url(#${id}-moon)" opacity=".7"/><circle cx="640" cy="250" r="64" fill="${k}" opacity=".35"/>`;
    s += `<path d="M-20 900 L-20 600 L1620 600 L1620 900 Z" fill="${a}"/>`;
    for (let i = -14; i <= 14; i++) s += `<line x1="1000" y1="600" x2="${1000 + i * 150}" y2="900" stroke="${k}" stroke-width="2" opacity=".1"/>`;
    s += `<g fill="#030503"><path d="M820 600 V480 L930 400 L1040 480 V600 Z"/><rect x="990" y="410" width="22" height="50"/><path d="M1040 600 V510 H1150 V600 Z"/></g>`;
    s += `<rect class="a-flicker" style="--t:3.2s" x="900" y="500" width="22" height="30" fill="${k}" filter="url(#${id}-g)"/><rect class="a-flicker" style="--t:3.2s" x="900" y="500" width="22" height="30" fill="${k}"/>`;
    s += `<rect x="950" y="500" width="22" height="30" fill="${k}" opacity=".15"/>`;
    s += `<g stroke="#030503" stroke-width="5"><line x1="1290" y1="600" x2="1270" y2="440"/><line x1="1250" y1="600" x2="1270" y2="440"/></g>`;
    s += `<g class="a-spin" style="--t:22s">${[0, 1, 2, 3].map(i => `<rect x="1266" y="350" width="8" height="90" fill="#030503" transform="rotate(${i * 90} 1270 440)"/>`).join('')}</g>`;
    s += `<g class="a-drift" style="--t:30s" fill="none" stroke="#030503" stroke-width="3">${[0, 1, 2, 3, 4].map(i => `<path d="M${400 + i * 160} ${150 + (i % 3) * 40} q12 -12 24 0 q12 -12 24 0"/>`).join('')}</g>`;
    
    s += `<g class="a-drift" style="--t:34s">${[0, 1, 2].map(i => `<ellipse cx="${300 + i * 560}" cy="620" rx="520" ry="40" fill="${k}" opacity=".06" filter="url(#${id}-b)"/>`).join('')}</g>`;
    return s;
  };

  // Melody of the Forest: troncos, névoa e ondas de uma melodia atravessando
  M.forest = (c, R, id) => {
    const [a, b, k] = c;
    let s = '';
    for (let i = 0; i < 8; i++) s += `<polygon points="${n1(R() * 1600)},0 ${n1(R() * 1600 + 60)},0 ${n1(R() * 1600 + 200)},900 ${n1(R() * 1600)},900" fill="${k}" opacity=".035"/>`;
    for (let i = 0; i < 22; i++) { const w = 10 + R() * 22; s += `<rect x="${n1(R() * 1600)}" y="0" width="${n1(w)}" height="900" fill="${b}" opacity=".7"/>`; }
    s += `<g class="a-drift" style="--t:28s">${[0, 1, 2].map(i => `<ellipse cx="${300 + i * 520}" cy="${480 + i * 40}" rx="520" ry="70" fill="${k}" opacity=".07" filter="url(#${id}-b)"/>`).join('')}</g>`;
    for (let i = 0; i < 4; i++) s += `<path class="a-flow" style="--t:${6 + i * 2}s" d="${sine(410 + i * 32, 30 + i * 6, 0.006 + i * 0.001, i)}" fill="none" stroke="${k}" stroke-width="${i === 1 ? 3 : 1.6}" stroke-dasharray="${i === 1 ? '2 0' : '6 14'}" opacity="${i === 1 ? 0.8 : 0.45}" ${i === 1 ? `filter="url(#${id}-g)"` : ''}/>`;
    for (let i = 0; i < 10; i++) { const w = 26 + R() * 50; s += `<rect x="${n1(R() * 1600)}" y="0" width="${n1(w)}" height="900" fill="${a}"/>`; }
    s += particles(R, 24, 'ember', k);
    return s;
  };

  // Scream: anéis de telefone, três cortes, estática
  M.slash = (c, R, id, v) => {
    const [, , k] = c;
    let s = `<circle cx="${CX}" cy="${CY}" r="380" fill="url(#${id}-glow)"/>`;
    for (let i = 0; i < 3; i++) s += `<circle class="a-ping" style="--t:3.6s;--d:${-i * 1.2}s" cx="${CX}" cy="${CY}" r="90" fill="none" stroke="${k}" stroke-width="2"/>`;
    const n = v === 'two' ? 2 : 3;
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 120;
      s += `<path class="a-cut" style="--d:${i * 0.25}s" d="M${CX - 200 + o} 160 L${CX - 170 + o} 150 L${CX + 230 + o} 720 L${CX + 205 + o} 740 Z" fill="${k}"/>`;
    }
    s += `<defs><pattern id="${id}-st" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff"/></pattern></defs>`;
    s += `<rect class="a-scan" style="--t:.8s" width="1600" height="900" fill="url(#${id}-st)" opacity=".05"/>`;
    return s;
  };

  // Runeterra: emblema de lâminas de Noxus, estandartes e brasas
  M.noxus = (c, R, id) => {
    const [, b, k] = c;
    let s = `<defs><pattern id="${id}-hex" width="56" height="97" patternUnits="userSpaceOnUse"><path d="M28 0 L56 16 V48 L28 64 L0 48 V16 Z M28 64 V97" fill="none" stroke="${k}" stroke-width="1"/></pattern></defs>`;
    s += `<rect width="1600" height="900" fill="url(#${id}-hex)" opacity=".06"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="360" fill="url(#${id}-glow)"/>`;
    for (const x of [CX - 420, CX + 420]) s += `<g class="a-sway" style="--t:6s"><path d="M${x - 70} 60 H${x + 70} V560 L${x} 500 L${x - 70} 560 Z" fill="${b}" opacity=".9"/><rect x="${x - 70}" y="60" width="140" height="18" fill="${k}"/><path d="M${x} 200 L${x + 40} 300 L${x} 400 L${x - 40} 300 Z" fill="${k}" opacity=".7"/></g>`;
    let blades = '';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2, l = i % 2 ? 190 : 300;
      const p = (ang, r) => `${n1(CX + Math.cos(ang) * r)},${n1(CY + Math.sin(ang) * r)}`;
      blades += `<polygon points="${p(a - 0.16, 60)} ${p(a, l)} ${p(a + 0.16, 60)}" fill="url(#${id}-metal)" stroke="${k}" stroke-width="2"/>`;
    }
    s += `<g class="a-spin" style="--t:80s">${blades}</g>`;
    s += `<circle cx="${CX}" cy="${CY}" r="70" fill="${c[0]}" stroke="${k}" stroke-width="5"/><path d="M${CX} ${CY - 40} L${CX + 34} ${CY} L${CX} ${CY + 40} L${CX - 34} ${CY} Z" fill="${k}" class="a-breathe" style="--t:3s"/>`;
    s += particles(R, 36, 'ember', k);
    return s;
  };

  // Exit 51: sol listrado, dunas, estrada, placa EXIT 51 e calor tremulando
  M.desert = (c, R, id) => {
    const [a, b, k] = c;
    let s = `<circle class="a-breathe" style="--t:8s" cx="1000" cy="420" r="190" fill="${k}" opacity=".95"/>`;
    for (let i = 0; i < 7; i++) s += `<rect x="780" y="${440 + i * 22}" width="440" height="${4 + i * 1.6}" fill="${b}"/>`;
    s += `<circle cx="1000" cy="420" r="340" fill="url(#${id}-glow)"/>`;
    s += `<g class="a-shimmer" style="--t:3s"><path d="${sine(560, 18, 0.004, 1)} L1640 900 L-40 900 Z" fill="${b}"/></g>`;
    s += `<path d="${sine(640, 30, 0.003, 2)} L1640 900 L-40 900 Z" fill="${a}" opacity=".75"/>`;
    s += `<polygon points="990,570 1010,570 1380,900 620,900" fill="#140906"/>`;
    s += `<line class="a-flow" style="--t:1.4s" x1="1000" y1="575" x2="1000" y2="900" stroke="${k}" stroke-width="6" stroke-dasharray="26 30"/>`;
    s += `<path d="${sine(760, 40, 0.0025, 4)} L1640 900 L-40 900 Z" fill="${a}" opacity=".6"/>`;
    s += `<g><line x1="1235" y1="540" x2="1235" y2="640" stroke="#222" stroke-width="6"/><line x1="1345" y1="540" x2="1345" y2="640" stroke="#222" stroke-width="6"/><rect x="1200" y="470" width="180" height="90" rx="8" fill="#1d6b3c" stroke="#fff" stroke-width="3"/><text x="1290" y="530" text-anchor="middle" font-family="'Bebas Neue', sans-serif" font-size="48" fill="#fff" letter-spacing="2">EXIT 51</text></g>`;
    s += particles(R, 20, 'ember', '#ffd9a3', { y0: 500, y1: 900 });
    return s;
  };

  // Hunger Games: arena em anéis (doze distritos), rosa branca, neve caindo
  M.arena = (c, R, id) => {
    const [, , k] = c;
    let s = `<circle cx="${CX}" cy="${CY}" r="360" fill="url(#${id}-glow)"/>`;
    let g = '';
    for (const r of [320, 250, 180]) g += `<circle cx="${CX}" cy="${CY}" r="${r}" fill="none" stroke="${k}" stroke-width="2" opacity=".28"/>`;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g += `<line x1="${n1(CX + Math.cos(a) * 180)}" y1="${n1(CY + Math.sin(a) * 180)}" x2="${n1(CX + Math.cos(a) * 320)}" y2="${n1(CY + Math.sin(a) * 320)}" stroke="${k}" stroke-width="2" opacity=".24"/><text x="${n1(CX + Math.cos(a + 0.26) * 285)}" y="${n1(CY + Math.sin(a + 0.26) * 285 + 8)}" text-anchor="middle" font-family="'Cormorant Garamond', serif" font-size="22" fill="${k}" opacity=".45">${i + 1}</text>`; }
    s += `<g class="a-spin" style="--t:180s">${g}</g>`;
    let rose = '';
    for (const [r, n, o] of [[78, 7, 0.55], [56, 6, 0.75], [36, 5, 0.9], [18, 4, 1]]) {
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r; rose += `<ellipse cx="${n1(CX + Math.cos(a) * r * 0.5)}" cy="${n1(CY + Math.sin(a) * r * 0.5)}" rx="${n1(r * 0.62)}" ry="${n1(r * 0.42)}" transform="rotate(${n1(a * 57.3)} ${n1(CX + Math.cos(a) * r * 0.5)} ${n1(CY + Math.sin(a) * r * 0.5)})" fill="${k}" opacity="${o}" stroke="#c9c6bd" stroke-width="1"/>`; }
    }
    s += `<g class="a-breathe" style="--t:6s">${rose}<circle cx="${CX + 6}" cy="${CY - 4}" r="4" fill="#b3122e"/></g>`;
    s += particles(R, 50, 'snow', '#fff', { y0: -120, y1: 500 });
    return s;
  };

  // D&D: d20 em wireframe, olho de dragão piscando, brasas arcanas
  M.dice = (c, R, id) => {
    const [, , k] = c;
    let s = '';
    for (let i = 0; i < 60; i++) s += `<circle cx="${n1(R() * 1600)}" cy="${n1(R() * 900)}" r="${n1(R() * 1.8)}" fill="#fff" opacity="${n1(R() * 0.6)}"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="340" fill="url(#${id}-glow)"/>`;
    const P = (a, r) => [n1(CX + Math.cos(a * Math.PI / 180) * r), n1(CY + Math.sin(a * Math.PI / 180) * r)];
    const O = [-90, -30, 30, 90, 150, 210].map(a => P(a, 240));
    const I = [-90, 30, 150].map(a => P(a, 125));
    let lines = `<polygon points="${O.map(p => p.join(',')).join(' ')}" fill="${k}" fill-opacity=".08"/>`;
    lines += `<polygon points="${I.map(p => p.join(',')).join(' ')}" fill="${k}" fill-opacity=".14"/>`;
    const L = (p, q) => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
    lines += L(I[0], O[0]) + L(I[0], O[1]) + L(I[0], O[5]) + L(I[1], O[1]) + L(I[1], O[2]) + L(I[1], O[3]) + L(I[2], O[3]) + L(I[2], O[4]) + L(I[2], O[5]);
    s += `<g class="a-bob" style="--t:5s"><g stroke="${k}" stroke-width="3" filter="url(#${id}-g)" opacity=".6">${lines}</g><g stroke="${k}" stroke-width="2.5" fill="none">${lines}</g><text x="${CX}" y="${CY + 30}" text-anchor="middle" font-family="'Cinzel', serif" font-weight="700" font-size="62" fill="#fff">20</text></g>`;
    s += `<g class="a-blink" style="--t:5s;transform-origin:1320px 190px"><ellipse cx="1320" cy="190" rx="70" ry="28" fill="${k}" filter="url(#${id}-g)" opacity=".6"/><ellipse cx="1320" cy="190" rx="64" ry="24" fill="#f6c35a"/><ellipse cx="1320" cy="190" rx="6" ry="22" fill="#120612"/></g>`;
    s += particles(R, 30, 'ember', k);
    return s;
  };

  // Supernatural: estrada à noite, faróis, árvores, relâmpago
  M.road = (c, R, id) => {
    const [a, , k] = c;
    let s = `<circle cx="1180" cy="180" r="70" fill="#e9e1cf" opacity=".85"/><circle cx="1180" cy="180" r="190" fill="url(#${id}-moon)"/>`;
    s += `<polygon points="-20,900 -20,560 1620,560 1620,900" fill="${a}"/>`;
    s += `<polygon points="985,540 1015,540 1500,900 500,900" fill="#0c0a08"/>`;
    s += `<line class="a-flow a-rev" style="--t:.9s" x1="1000" y1="545" x2="1000" y2="900" stroke="${k}" stroke-width="7" stroke-dasharray="30 40"/>`;
    let trees = '';
    for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
      const x = 1000 + side * (120 + i * 70 + i * i * 6), h = 80 + i * 40;
      trees += `<polygon points="${x - 26 - i * 4},${560 + i * 8} ${x},${n1(560 - h)} ${x + 26 + i * 4},${560 + i * 8}"/>`;
    }
    s += `<g fill="#020202">${trees}</g>`;
    s += `<ellipse class="a-breathe" style="--t:3s" cx="900" cy="860" rx="180" ry="60" fill="${k}" opacity=".25" filter="url(#${id}-b)"/><ellipse class="a-breathe" style="--t:3s" cx="1100" cy="860" rx="180" ry="60" fill="${k}" opacity=".25" filter="url(#${id}-b)"/>`;
    
    return s;
  };

  /* ---------- montagem ---------- */
  function svg(art, key = 'x') {
    const id = `pv${++uid}`;
    const R = seeded(key + (art.variant || ''));
    const [a, b, k] = art.c;
    const body = (M[art.motif] || M.olympus)(art.c, R, id, art.variant);
    return `<svg class="art__svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="${id}-bg" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>
        <radialGradient id="${id}-glow"><stop offset="0" stop-color="${k}" stop-opacity=".45"/><stop offset=".5" stop-color="${k}" stop-opacity=".12"/><stop offset="1" stop-color="${k}" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}-moon"><stop offset="0" stop-color="#fff6e0" stop-opacity=".5"/><stop offset=".4" stop-color="#fff6e0" stop-opacity=".12"/><stop offset="1" stop-color="#fff6e0" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8e1"/><stop offset=".35" stop-color="${k}"/><stop offset="1" stop-color="${a}"/></linearGradient>
        <linearGradient id="${id}-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b7078"/><stop offset=".5" stop-color="#d6dbe2"/><stop offset="1" stop-color="#4a4e55"/></linearGradient>
        <linearGradient id="${id}-fire" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${k}"/><stop offset=".6" stop-color="#ffb347"/><stop offset="1" stop-color="#fff3c4"/></linearGradient>
        <radialGradient id="${id}-vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
        <filter id="${id}-g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
        <filter id="${id}-b" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="22"/></filter>
      </defs>
      <rect width="1600" height="900" fill="url(#${id}-bg)"/>
      ${body}
      <rect width="1600" height="900" fill="url(#${id}-vig)"/>
    </svg>`;
  }

  // Modo leve (celular): o Safari desenha desfoques SVG no processador, quadro a quadro.
  // Brilhos e névoas viram gradientes radiais (mesmo efeito suave, custo quase zero).
  const api = { lite: false };
  function svgOut(art, key) {
    let s = svg(art, key);
    if (!api.lite) return s;
    const id = s.match(/id="(pv\d+)-bg"/)[1];
    const soft = new Map();
    s = s.replace(new RegExp(`<(circle|ellipse)([^>]*?) fill="(#[0-9a-fA-F]{3,8})"([^>]*?) filter="url\\(#${id}-[gb]\\)"`, 'g'), (m, tag, pre, col, post) => {
      if (!soft.has(col)) soft.set(col, `${id}-s${soft.size}`);
      return `<${tag}${pre} fill="url(#${soft.get(col)})"${post}`;
    });
    s = s.replace(new RegExp(` filter="url\\(#${id}-[gb]\\)"`, 'g'), '');
    const defs = [...soft].map(([col, sid]) => `<radialGradient id="${sid}"><stop offset="0" stop-color="${col}"/><stop offset=".45" stop-color="${col}" stop-opacity=".55"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`).join('');
    return s.replace(/<filter[\s\S]*?<\/filter>/g, '').replace('</defs>', defs + '</defs>');
  }

  const FONT = {
    olympus: 'cinzel', crown: 'cinzel', noxus: 'cinzel', dice: 'cinzel',
    lake: 'bebas', slash: 'bebas', desert: 'bebas',
    sigil: 'cormorant', forest: 'cormorant', arena: 'cormorant',
    deco: 'poiret', roulette: 'poiret', lab: 'mono', farm: 'fell', road: 'fell',
  };

  const esc = (s) => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  function logo(t, extra = '') {
    const [k, m, s] = t.logo || ['', t.title, ''];
    const font = FONT[t.art.motif] || 'cinzel';
    return `<div class="tlogo tlogo--${font} ${extra}" style="--k:${t.art.c[2]}">
      ${k ? `<span class="tlogo__k">${esc(k)}</span>` : ''}
      <span class="tlogo__m">${esc(m)}</span>
      ${s ? `<span class="tlogo__s">${esc(s)}</span>` : ''}
    </div>`;
  }

  return Object.assign(api, { svg: svgOut, logo, esc });
})();
