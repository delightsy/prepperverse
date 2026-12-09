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

  // AHS Witchcraft: a mansão de Robichaux, lua crescente, velas flutuando e o triângulo da Suprema
  M.witch = (c, R, id) => {
    const [, , k] = c;
    let s = '';
    for (let i = 0; i < 70; i++) s += `<circle cx="${n1(R() * 1600)}" cy="${n1(R() * 520)}" r="${n1(R() * 1.6)}" fill="#fff" opacity="${n1(0.15 + R() * 0.5)}"/>`;
    s += `<circle cx="1340" cy="150" r="200" fill="url(#${id}-moon)"/>`;
    s += `<path d="M1340 82 A68 68 0 1 0 1340 218 A86 86 0 0 1 1340 82 Z" fill="#efe9ff" opacity=".9"/>`;
    // triângulo da Suprema
    const T = (r) => [-90, 30, 150].map(a => `${n1(CX + Math.cos(a * Math.PI / 180) * r)},${n1(250 + Math.sin(a * Math.PI / 180) * r)}`).join(' ');
    s += `<circle cx="${CX}" cy="250" r="190" fill="url(#${id}-glow)"/>`;
    s += `<g class="a-spin" style="--t:80s"><polygon points="${T(120)}" fill="none" stroke="${k}" stroke-width="2.5" opacity=".75"/><circle cx="${CX}" cy="250" r="120" fill="none" stroke="${k}" stroke-width="1.2" opacity=".45"/></g>`;
    s += `<g class="a-spin a-rev" style="--t:60s"><polygon points="${T(60)}" fill="none" stroke="${k}" stroke-width="1.6" opacity=".6"/></g>`;
    s += `<circle class="a-breathe" style="--t:4s" cx="${CX}" cy="250" r="16" fill="${k}" filter="url(#${id}-g)"/><circle cx="${CX}" cy="250" r="6" fill="#fff"/>`;
    // mansão com colunas
    let house = `<polygon points="560,520 1020,400 1480,520" /><rect x="600" y="518" width="840" height="400"/>`;
    house += `<rect x="440" y="600" width="180" height="320"/><rect x="1420" y="600" width="180" height="320"/>`;
    s += `<g fill="#06050b">${house}</g>`;
    let cols = '';
    for (let i = 0; i < 8; i++) cols += `<rect x="${640 + i * 110}" y="540" width="14" height="380" fill="${k}" opacity=".13"/>`;
    s += cols + `<line x1="600" y1="660" x2="1440" y2="660" stroke="${k}" stroke-width="3" opacity=".18"/>`;
    for (let i = 0; i < 7; i++) {
      const x = 670 + i * 110, lit = R() > 0.35;
      s += `<rect ${lit ? `class="a-flicker" style="--t:${n1(3 + R() * 4)}s"` : ''} x="${x}" y="${R() > 0.5 ? 580 : 700}" width="34" height="56" rx="17" fill="${lit ? '#ffcf86' : '#15111f'}" opacity="${lit ? 0.85 : 1}"/>`;
    }
    // velas flutuando
    for (let i = 0; i < 9; i++) {
      const x = n1(120 + R() * 1360), y = n1(140 + R() * 300), h = n1(26 + R() * 22);
      s += `<g class="a-bob" style="--t:${n1(4 + R() * 4)}s;--d:${n1(-R() * 4)}s"><rect x="${x - 6}" y="${y}" width="12" height="${h}" rx="2" fill="#efe6d6" opacity=".9"/><ellipse class="a-flame" style="--t:${n1(0.8 + R())}s" cx="${x}" cy="${y - 9}" rx="5" ry="10" fill="#ffd27a"/><circle cx="${x}" cy="${y - 8}" r="16" fill="#ffb347" opacity=".18"/></g>`;
    }
    s += `<g class="a-drift" style="--t:36s">${[0, 1, 2].map(i => `<ellipse cx="${300 + i * 520}" cy="${840 + (i % 2) * 20}" rx="520" ry="60" fill="${k}" opacity=".1" filter="url(#${id}-b)"/>`).join('')}</g>`;
    s += particles(R, 22, 'ember', k, { y0: 300, y1: 900 });
    return s;
  };

  // Cursed Fate: três arcanos em leque (A Morte, A Torre, O Diabo), o do meio com um olho que pisca
  M.tarot = (c, R, id) => {
    const [, , k] = c;
    let s = '';
    for (let i = 0; i < 50; i++) s += `<circle cx="${n1(R() * 1600)}" cy="${n1(R() * 900)}" r="${n1(R() * 1.6)}" fill="${k}" opacity="${n1(R() * 0.5)}"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="420" fill="url(#${id}-glow)"/>`;
    const W = 230, H = 380, X = CX - W / 2, Y = CY - H / 2 - 10;
    const card = (num, name, glyph, extra = '') => `
      <rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="16" fill="#0f0a16" stroke="${k}" stroke-width="3"/>
      <rect x="${X + 14}" y="${Y + 14}" width="${W - 28}" height="${H - 28}" rx="9" fill="none" stroke="${k}" stroke-width="1.2" opacity=".6"/>
      <text x="${CX}" y="${Y + 56}" text-anchor="middle" font-family="'Cinzel', serif" font-weight="700" font-size="30" fill="${k}">${num}</text>
      ${glyph}${extra}
      <text x="${CX}" y="${Y + H - 32}" text-anchor="middle" font-family="'Cinzel', serif" font-size="17" letter-spacing="4" fill="${k}">${name}</text>`;
    const death = `<path d="M${CX - 50} ${CY - 40} A60 60 0 1 1 ${CX + 40} ${CY + 30} A44 44 0 1 0 ${CX - 50} ${CY - 40} Z" fill="${k}" opacity=".8"/><line x1="${CX + 30}" y1="${CY - 70}" x2="${CX - 20}" y2="${CY + 90}" stroke="${k}" stroke-width="5"/>`;
    const devil = `<path d="M${CX - 60} ${CY - 70} Q ${CX - 50} ${CY - 10} ${CX - 12} ${CY} M${CX + 60} ${CY - 70} Q ${CX + 50} ${CY - 10} ${CX + 12} ${CY}" fill="none" stroke="${k}" stroke-width="7" stroke-linecap="round"/><circle cx="${CX}" cy="${CY + 34}" r="34" fill="none" stroke="${k}" stroke-width="4"/>`;
    const tower = `<path d="M${CX - 34} ${CY + 100} V${CY - 40} H${CX + 34} V${CY + 100} Z" fill="${k}" opacity=".25" stroke="${k}" stroke-width="3"/><path d="M${CX - 44} ${CY - 40} L${CX - 30} ${CY - 70} L${CX - 10} ${CY - 50} L${CX + 10} ${CY - 74} L${CX + 30} ${CY - 50} L${CX + 46} ${CY - 66} L${CX + 44} ${CY - 40} Z" fill="${k}"/><path d="M${CX + 120} ${CY - 150} L${CX + 50} ${CY - 70} L${CX + 76} ${CY - 66} L${CX + 20} ${CY - 6}" fill="none" stroke="#fff3d6" stroke-width="4"/>`;
    const eye = `<g class="a-blink" style="--t:6s;transform-origin:${CX}px ${CY + 30}px"><ellipse cx="${CX}" cy="${CY + 30}" rx="40" ry="18" fill="#f3e9d2"/><circle cx="${CX}" cy="${CY + 30}" r="12" fill="#9a1830"/><circle cx="${CX}" cy="${CY + 30}" r="5" fill="#0b0508"/></g>`;
    const cracks = `<path d="M${X + 30} ${Y + 90} l40 60 l-18 40 l50 70 M${X + W - 20} ${Y + 120} l-46 50 l20 46" fill="none" stroke="#c22a45" stroke-width="2.2" opacity=".85"/>`;
    const pivot = `transform-origin:${CX}px ${Y + H + 140}px`;
    s += `<g style="${pivot};transform:rotate(-17deg)"><g class="a-sway" style="--t:7s;${pivot}">${card('XIII', 'A MORTE', death)}</g></g>`;
    s += `<g style="${pivot};transform:rotate(17deg)"><g class="a-sway" style="--t:8s;${pivot}">${card('XV', 'O DIABO', devil)}</g></g>`;
    s += `<rect x="${X - 30}" y="${Y - 30}" width="${W + 60}" height="${H + 60}" rx="26" fill="${k}" opacity=".18" filter="url(#${id}-g)"/>`;
    s += card('XVI', 'A TORRE', tower, eye + cracks);
    // velas
    for (const [x, h] of [[300, 120], [380, 80], [1700 - 300, 110]]) {
      s += `<rect x="${x - 14}" y="${900 - h - 40}" width="28" height="${h + 40}" rx="4" fill="#e9dfcc" opacity=".85"/><ellipse class="a-flame" style="--t:1.1s" cx="${x}" cy="${900 - h - 58}" rx="9" ry="20" fill="#ffcd6b"/><circle cx="${x}" cy="${900 - h - 56}" r="60" fill="#ffad42" opacity=".12"/>`;
    }
    s += particles(R, 24, 'ember', k);
    return s;
  };

  // Elite: colégio de vidro, piscina iluminada em neon, reflexos e um brasão aceso
  M.school = (c, R, id) => {
    const [, , k] = c;
    let s = '';
    s += `<rect x="560" y="120" width="1000" height="420" fill="#050b16"/>`;
    let grid = '';
    for (let x = 580; x < 1560; x += 70) grid += `<line x1="${x}" y1="130" x2="${x}" y2="540"/>`;
    for (let y = 150; y < 540; y += 60) grid += `<line x1="560" y1="${y}" x2="1560" y2="${y}"/>`;
    s += `<g stroke="#8fd0ff" stroke-width="1" opacity=".18">${grid}</g>`;
    for (let i = 0; i < 14; i++) {
      const x = 580 + Math.floor(R() * 14) * 70, y = 150 + Math.floor(R() * 6) * 60;
      s += `<rect ${R() > 0.7 ? `class="a-flicker" style="--t:${n1(4 + R() * 4)}s"` : ''} x="${x + 4}" y="${y + 4}" width="62" height="52" fill="${R() > 0.75 ? k : '#bfe3ff'}" opacity="${n1(0.12 + R() * 0.25)}"/>`;
    }
    // brasão em neon
    const shield = `M${CX} 200 L${CX + 90} 230 V320 Q${CX + 90} 400 ${CX} 440 Q${CX - 90} 400 ${CX - 90} 320 V230 Z`;
    s += `<path d="${shield}" fill="none" stroke="${k}" stroke-width="8" opacity=".55" filter="url(#${id}-g)"/><path class="a-flicker" style="--t:6s" d="${shield}" fill="#060b16" stroke="${k}" stroke-width="3.5"/>`;
    s += `<text x="${CX}" y="352" text-anchor="middle" font-family="'Poiret One', sans-serif" font-size="92" fill="${k}">E</text>`;
    // piscina
    s += `<polygon points="0,600 1600,600 1600,900 0,900" fill="#062337"/>`;
    s += `<line x1="0" y1="600" x2="1600" y2="600" stroke="${k}" stroke-width="10" opacity=".45" filter="url(#${id}-g)"/><line x1="0" y1="600" x2="1600" y2="600" stroke="${k}" stroke-width="3"/>`;
    for (let i = 0; i < 6; i++) s += `<path class="a-flow" style="--t:${8 + i * 2}s" d="${sine(640 + i * 44, 6 + i * 2, 0.008 + i * 0.001, i)}" fill="none" stroke="${i % 2 ? '#6fd3ff' : k}" stroke-width="2" stroke-dasharray="40 30" opacity="${n1(0.5 - i * 0.05)}"/>`;
    s += `<rect class="a-shimmer" style="--t:3s;transform-origin:${CX}px 720px" x="${CX - 60}" y="610" width="120" height="260" fill="${k}" opacity=".16"/>`;
    s += particles(R, 16, 'ember', '#bfe8ff', { y0: 620, y1: 900 });
    return s;
  };

  // Supernatural: lua de sangue, floresta, morcegos e olhos de lobo na escuridão
  M.moonwood = (c, R, id) => {
    const [a, , k] = c;
    let s = '';
    for (let i = 0; i < 60; i++) s += `<circle cx="${n1(R() * 1600)}" cy="${n1(R() * 500)}" r="${n1(R() * 1.6)}" fill="#fff" opacity="${n1(R() * 0.5)}"/>`;
    s += `<circle cx="${CX}" cy="300" r="330" fill="url(#${id}-moon)"/><circle cx="${CX}" cy="300" r="170" fill="#efe4d8"/><circle cx="${CX}" cy="300" r="170" fill="${k}" opacity=".32"/>`;
    s += `<circle cx="${CX - 50}" cy="260" r="26" fill="#000" opacity=".06"/><circle cx="${CX + 60}" cy="340" r="38" fill="#000" opacity=".05"/>`;
    const bat = (x, y, sc) => `<path transform="translate(${x} ${y}) scale(${sc})" d="M0 0 q12 -14 24 -2 q6 -10 12 0 q6 -10 12 0 q12 -12 24 2 q-18 2 -24 14 q-6 -8 -12 -4 q-6 -4 -12 4 q-6 -12 -24 -14z" fill="#0a0a0f"/>`;
    for (let i = 0; i < 6; i++) s += `<g class="a-move" style="--t:${n1(12 + R() * 8)}s;--d:${n1(-R() * 12)}s;--dx:${n1(-600 - R() * 600)}px;--dy:${n1(-60 + R() * 120)}px">${bat(n1(1300 + R() * 300), n1(120 + R() * 260), n1(0.8 + R() * 0.9))}</g>`;
    let trees = '';
    for (let i = 0; i < 30; i++) {
      const x = n1(i * 56 + R() * 30 - 20), h = n1(220 + R() * 260), w = n1(40 + R() * 40);
      trees += `<polygon points="${n1(x - w)},900 ${x},${n1(900 - h - 300)} ${n1(x + w)},900"/>`;
    }
    s += `<g fill="${a}">${trees}</g>`;
    for (const [x, y, t] of [[340, 720, 5], [1260, 760, 7], [780, 800, 6]]) {
      s += `<g class="a-blink" style="--t:${t}s;transform-origin:${x}px ${y}px"><ellipse cx="${x - 16}" cy="${y}" rx="9" ry="5" fill="#ffd34d"/><ellipse cx="${x + 16}" cy="${y}" rx="9" ry="5" fill="#ffd34d"/><circle cx="${x}" cy="${y}" r="40" fill="#ffd34d" opacity=".1"/></g>`;
    }
    s += `<g class="a-drift" style="--t:30s">${[0, 1, 2, 3].map(i => `<ellipse cx="${200 + i * 420}" cy="${820 + (i % 2) * 30}" rx="460" ry="56" fill="#c9d3dd" opacity=".08" filter="url(#${id}-b)"/>`).join('')}</g>`;
    return s;
  };

  // Dungeons & Dragons: metrópole à noite, rachadura em brasa e um olho de dragão sobre os prédios
  M.city = (c, R, id) => {
    const [, , k] = c;
    let s = '';
    s += `<circle cx="${CX}" cy="250" r="380" fill="url(#${id}-glow)"/>`;
    s += `<g class="a-blink" style="--t:7s;transform-origin:${CX}px 250px"><path d="M${CX - 240} 250 Q${CX} 120 ${CX + 240} 250 Q${CX} 380 ${CX - 240} 250 Z" fill="url(#${id}-fire)" opacity=".95"/><path d="M${CX - 240} 250 Q${CX} 120 ${CX + 240} 250 Q${CX} 380 ${CX - 240} 250 Z" fill="none" stroke="#ffe3b0" stroke-width="2" opacity=".6"/><circle cx="${CX}" cy="250" r="64" fill="#ff3d1a" opacity=".45"/><ellipse class="a-breathe" style="--t:3s" cx="${CX}" cy="250" rx="16" ry="84" fill="#0a0503"/></g>`;
    let city = '';
    let x = -20;
    while (x < 1620) {
      const w = n1(50 + R() * 90), h = n1(140 + R() * 320);
      city += `<rect x="${x}" y="${n1(900 - h)}" width="${w}" height="${h}"/>`;
      if (R() > 0.7) city += `<rect x="${n1(x + w / 2 - 2)}" y="${n1(900 - h - 40)}" width="4" height="40"/>`;
      x += w + n1(R() * 8);
    }
    s += `<g fill="#05070b">${city}</g>`;
    let win = '';
    for (let i = 0; i < 90; i++) win += `<rect x="${n1(R() * 1600)}" y="${n1(560 + R() * 320)}" width="6" height="9" fill="${R() > 0.85 ? k : '#ffd9a0'}" opacity="${n1(0.25 + R() * 0.5)}"/>`;
    s += win;
    s += `<path class="a-breathe" style="--t:2.6s" d="M0 880 L240 862 L360 884 L560 858 L700 886 L900 860 L1060 888 L1260 862 L1420 884 L1600 866" fill="none" stroke="${k}" stroke-width="6" filter="url(#${id}-g)"/>`;
    s += `<g class="a-drift" style="--t:26s">${[0, 1, 2].map(i => `<ellipse cx="${300 + i * 560}" cy="${520 + i * 30}" rx="520" ry="70" fill="#2a2a32" opacity=".35" filter="url(#${id}-b)"/>`).join('')}</g>`;
    s += particles(R, 34, 'ember', k);
    return s;
  };

  // Estúdios: um emblema animado para cada casa
  M.studio = (c, R, id, v) => {
    const [, , k] = c;
    const X = 820, Y = 420;
    let s = '';
    for (let i = 0; i < 50; i++) s += `<circle cx="${n1(R() * 1600)}" cy="${n1(R() * 900)}" r="${n1(R() * 1.5)}" fill="#fff" opacity="${n1(R() * 0.35)}"/>`;
    s += `<circle cx="${X}" cy="${Y}" r="420" fill="url(#${id}-glow)"/>`;
    if (v === 'kendall') {
      for (const [x, r, t] of [[520, -18, 7], [1120, 18, 8]]) s += `<g style="transform-origin:${x}px 900px;transform:rotate(${r}deg)"><polygon class="a-sway" style="--t:${t}s;transform-origin:${x}px 900px" points="${x - 30},900 ${x + 30},900 ${x + 180},-40 ${x - 180},-40" fill="${k}" opacity=".12"/></g>`;
      s += `<circle cx="${X}" cy="${Y}" r="190" fill="none" stroke="${k}" stroke-width="4"/><circle cx="${X}" cy="${Y}" r="168" fill="none" stroke="${k}" stroke-width="1.5" opacity=".6"/>`;
      s += `<g class="a-spin" style="--t:70s;transform-origin:${X}px ${Y}px">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${n1(X + Math.cos(a) * 214)}" cy="${n1(Y + Math.sin(a) * 214)}" r="4" fill="${k}"/>`; }).join('')}</g>`;
      s += `<text x="${X}" y="${Y + 62}" text-anchor="middle" font-family="'Cinzel', serif" font-weight="900" font-size="180" fill="url(#${id}-metal)">K</text>`;
    } else if (v === 'meli') {
      for (let i = 0; i < 3; i++) s += `<circle class="a-ping" style="--t:4.5s;--d:${-i * 1.5}s;transform-origin:${X}px ${Y}px" cx="${X}" cy="${Y}" r="60" fill="none" stroke="${k}" stroke-width="2"/>`;
      const plus = `M${X - 40} ${Y - 150} h80 v110 h110 v80 h-110 v110 h-80 v-110 h-110 v-80 h110 z`;
      s += `<path d="${plus}" fill="${k}" opacity=".5" filter="url(#${id}-g)"/><path class="a-breathe" style="--t:3.4s" d="${plus}" fill="${k}" stroke="#fff" stroke-width="3" stroke-opacity=".6"/>`;
    } else if (v === 'excalibur') {
      s += `<polygon class="a-breathe" style="--t:5s;transform-origin:${X}px 900px" points="${X - 40},-20 ${X + 40},-20 ${X + 220},900 ${X - 220},900" fill="${k}" opacity=".12"/>`;
      s += `<path d="M${X - 260} 900 Q${X - 230} 650 ${X - 90} 610 L${X + 110} 600 Q${X + 250} 640 ${X + 280} 900 Z" fill="#0b1220" stroke="${k}" stroke-width="2" stroke-opacity=".35"/>`;
      // a lâmina desce até a pedra; guarda, cabo e pomo para cima
      s += `<rect x="${X - 14}" y="330" width="28" height="300" fill="url(#${id}-steel)"/>`;
      s += `<path d="M${X - 120} 330 Q${X} 300 ${X + 120} 330 L${X + 120} 346 Q${X} 318 ${X - 120} 346 Z" fill="${k}"/>`;
      s += `<rect x="${X - 11}" y="236" width="22" height="88" rx="4" fill="#3a2a1c"/><circle cx="${X}" cy="226" r="20" fill="${k}"/>`;
      s += `<circle class="a-breathe" style="--t:3s" cx="${X}" cy="226" r="40" fill="${k}" opacity=".25"/>`;
      s += particles(R, 24, 'ember', k, { y0: 200, y1: 900 });
    } else if (v === 'pamazon') {
      s += `<circle class="a-breathe" style="--t:6s" cx="${X}" cy="${Y - 20}" r="150" fill="${k}" opacity=".85"/>`;
      const leaf = (x, y, r, sc) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sc})"><path d="M0 0 Q120 -120 300 -40 Q160 20 0 0 Z" fill="#04120b"/><path d="M0 0 Q150 -60 300 -40" fill="none" stroke="#0d3524" stroke-width="3"/></g>`;
      s += `<g class="a-sway" style="--t:6s">${leaf(-40, 200, -20, 1.6)}${leaf(-60, 520, 10, 1.4)}</g><g class="a-sway" style="--t:7s">${leaf(1640, 180, 200, 1.6)}${leaf(1660, 560, 170, 1.4)}</g>`;
      s += `<g class="a-bob" style="--t:5s"><polygon points="${X},${Y - 150} ${X + 90},${Y - 20} ${X},${Y + 110} ${X - 90},${Y - 20}" fill="#06140d" stroke="#fff3d9" stroke-width="5"/><text x="${X}" y="${Y + 12}" text-anchor="middle" font-family="'Poiret One', sans-serif" font-size="88" fill="#fff3d9">P</text></g>`;
    } else if (v === 'a25') {
      s = `<rect width="1600" height="900" fill="#070707"/>`;
      for (let i = 0; i < 400; i++) s += `<rect x="${n1(R() * 1600)}" y="${n1(R() * 900)}" width="2" height="2" fill="#fff" opacity="${n1(R() * 0.12)}"/>`;
      s += `<text x="${X}" y="${Y + 90}" text-anchor="middle" font-family="'Bebas Neue', sans-serif" font-size="300" letter-spacing="6" fill="${k}">A25</text>`;
      s += `<rect class="a-scan" style="--t:6s" x="0" y="0" width="1600" height="3" fill="#fff" opacity=".25"/>`;
    } else {
      s += `<g class="a-spin" style="--t:40s;transform-origin:${X - 70}px ${Y}px"><circle cx="${X - 70}" cy="${Y}" r="140" fill="none" stroke="${k}" stroke-width="5" stroke-dasharray="560 320"/></g>`;
      s += `<g class="a-spin a-rev" style="--t:46s;transform-origin:${X + 70}px ${Y}px"><circle cx="${X + 70}" cy="${Y}" r="140" fill="none" stroke="${k}" stroke-width="5" stroke-dasharray="560 320"/></g>`;
      s += `<text x="${X}" y="${Y + 26}" text-anchor="middle" font-family="'Cinzel', serif" font-size="80" fill="#fff">×</text>`;
    }
    return s;
  };

  // Sons of the Prophecy: terror folclórico — campo seco, círculo de pedras, árvore com amuletos e o olho da profecia
  M.folk = (c, R, id) => {
    const [a, , k] = c;
    let s = '';
    s += `<circle cx="${CX}" cy="250" r="360" fill="url(#${id}-glow)"/>`;
    s += `<g class="a-blink" style="--t:8s;transform-origin:${CX}px 230px"><path d="M${CX - 150} 230 Q${CX} 140 ${CX + 150} 230 Q${CX} 320 ${CX - 150} 230 Z" fill="none" stroke="${k}" stroke-width="3" opacity=".8"/><circle cx="${CX}" cy="230" r="34" fill="${k}" opacity=".85"/><circle cx="${CX}" cy="230" r="12" fill="#0b0a07"/></g>`;
    for (let i = 0; i < 12; i++) { const ang = (i / 12) * Math.PI * 2; s += `<line x1="${n1(CX + Math.cos(ang) * 175)}" y1="${n1(230 + Math.sin(ang) * 105)}" x2="${n1(CX + Math.cos(ang) * 215)}" y2="${n1(230 + Math.sin(ang) * 130)}" stroke="${k}" stroke-width="2" opacity=".5"/>`; }
    s += `<polygon points="-20,900 -20,600 1620,600 1620,900" fill="${a}"/>`;
    let grass = '';
    for (let i = 0; i < 160; i++) { const x = n1(R() * 1600), h = n1(20 + R() * 60); grass += `<line x1="${x}" y1="900" x2="${n1(x + (R() - 0.5) * 30)}" y2="${n1(900 - h)}"/>`; }
    s += `<g class="a-sway" style="--t:5s" stroke="#5a5233" stroke-width="2" opacity=".55">${grass}</g>`;
    let stones = '';
    for (let i = 0; i < 9; i++) {
      const ang = Math.PI + (i / 8) * Math.PI, x = n1(CX + Math.cos(ang) * 420), y = n1(690 - Math.sin(ang) * 60), h = n1(90 + R() * 70);
      stones += `<path d="M${n1(x - 26)} ${y} L${n1(x - 20)} ${n1(y - h)} Q${x} ${n1(y - h - 18)} ${n1(x + 20)} ${n1(y - h)} L${n1(x + 26)} ${y} Z"/>`;
    }
    s += `<g fill="#090805">${stones}</g>`;
    // árvore seca com amuletos pendurados
    s += `<path d="M330 900 L350 560 Q300 470 220 430 M350 600 Q420 500 520 470 M345 520 Q330 440 360 360 M352 640 Q260 610 180 620" fill="none" stroke="#070604" stroke-width="22" stroke-linecap="round"/>`;
    for (const [x, y, l] of [[240, 440, 90], [470, 480, 70], [200, 625, 60], [360, 380, 110]]) {
      s += `<g class="a-sway" style="--t:${n1(4 + R() * 3)}s;transform-origin:${x}px ${y}px"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + l}" stroke="#2a2618" stroke-width="2"/><path d="M${x - 12} ${y + l} L${x} ${y + l + 26} L${x + 12} ${y + l} L${x} ${y + l - 10} Z" fill="none" stroke="${k}" stroke-width="2" opacity=".8"/></g>`;
    }
    s += `<g class="a-drift" style="--t:34s">${[0, 1, 2].map(i => `<ellipse cx="${300 + i * 540}" cy="${760 + i * 20}" rx="520" ry="50" fill="#bfb38a" opacity=".07" filter="url(#${id}-b)"/>`).join('')}</g>`;
    s += particles(R, 18, 'ember', k);
    return s;
  };

  // Moonchildrens: lua imensa sobre o mar, o coven em círculo na areia e o reflexo da deusa na água
  M.mooncult = (c, R, id) => {
    const [, , k] = c;
    let s = '';
    for (let i = 0; i < 80; i++) s += `<circle cx="${n1(R() * 1600)}" cy="${n1(R() * 480)}" r="${n1(R() * 1.6)}" fill="#fff" opacity="${n1(0.1 + R() * 0.55)}"/>`;
    s += `<circle cx="${CX}" cy="280" r="380" fill="url(#${id}-moon)"/><circle class="a-breathe" style="--t:7s" cx="${CX}" cy="280" r="210" fill="#e9eeff"/>`;
    s += `<circle cx="${CX - 60}" cy="240" r="34" fill="#c9d1ee" opacity=".5"/><circle cx="${CX + 70}" cy="320" r="46" fill="#c9d1ee" opacity=".4"/><circle cx="${CX + 30}" cy="200" r="18" fill="#c9d1ee" opacity=".5"/>`;
    // fases da lua em arco
    for (let i = 0; i < 7; i++) {
      const x = 260 + i * 70, y = n1(120 + Math.abs(3 - i) * 22);
      s += `<circle cx="${x}" cy="${y}" r="16" fill="none" stroke="${k}" stroke-width="1.5" opacity=".55"/><circle cx="${x + (i - 3) * 4}" cy="${y}" r="16" fill="${k}" opacity="${n1(0.12 + (3 - Math.abs(3 - i)) * 0.18)}"/>`;
    }
    // mar e reflexo
    s += `<rect x="0" y="520" width="1600" height="180" fill="#070b1a"/>`;
    for (let i = 0; i < 9; i++) s += `<rect class="a-shimmer" style="--t:${n1(2 + R() * 2)}s;--d:${n1(-R() * 2)}s;transform-origin:${CX}px ${540 + i * 18}px" x="${n1(CX - 140 + i * 6)}" y="${540 + i * 18}" width="${n1(280 - i * 14)}" height="4" rx="2" fill="#e9eeff" opacity="${n1(0.55 - i * 0.05)}"/>`;
    for (let i = 0; i < 4; i++) s += `<path class="a-flow" style="--t:${9 + i * 3}s" d="${sine(560 + i * 34, 5, 0.01 + i * 0.002, i)}" fill="none" stroke="${k}" stroke-width="1.4" stroke-dasharray="30 26" opacity=".35"/>`;
    // areia e o coven em círculo
    s += `<path d="M-20 700 Q800 650 1620 700 L1620 920 L-20 920 Z" fill="#0e1020"/>`;
    s += `<ellipse cx="${CX}" cy="790" rx="300" ry="50" fill="none" stroke="${k}" stroke-width="2" stroke-dasharray="8 10" opacity=".55"/>`;
    const fig = (x, y, sc) => `<path transform="translate(${x} ${y}) scale(${sc})" d="M0 -78 Q-16 -78 -18 -56 Q-30 -40 -32 0 L32 0 Q30 -40 18 -56 Q16 -78 0 -78 Z" fill="#05060c"/>`;
    let figs = '';
    for (let i = 0; i < 7; i++) { const ang = Math.PI + (i / 6) * Math.PI, x = n1(CX + Math.cos(ang) * 300), y = n1(790 - Math.sin(ang) * 50); figs += fig(x, y, n1(0.9 + (Math.sin(ang) < -0.5 ? 0.2 : 0))); }
    s += `<g class="a-bob" style="--t:6s">${figs}</g>`;
    s += `<circle class="a-breathe" style="--t:3s" cx="${CX}" cy="790" r="18" fill="${k}" filter="url(#${id}-g)"/>`;
    s += particles(R, 18, 'ember', '#e9eeff', { y0: 600, y1: 900 });
    return s;
  };

  // silhueta de super (pés em y=0, ~300 de altura). pose: hips | fist | cross | wave | point
  const supe = (x, y, sc, { pose = 'hips', cape = false, hair = 'short', fill = '#04050a', fem = false } = {}) => {
    const arm = {
      hips: ['-42,-226 -82,-176 -36,-136', '42,-226 82,-176 36,-136'],
      fist: ['-42,-226 -82,-176 -36,-136', '42,-226 72,-282 80,-346'],
      cross: ['-42,-226 -54,-170 28,-182', '42,-226 54,-170 -28,-182'],
      wave: ['-42,-226 -56,-160 -50,-100', '42,-226 96,-262 108,-326'],
      point: ['-42,-226 -56,-160 -50,-100', '42,-226 112,-214 168,-222'],
    }[pose];
    const sh = fem ? 36 : 48, wa = fem ? 22 : 30, hp = fem ? 38 : 32;
    let g = '';
    if (cape) g += `<path class="a-sway" style="--t:4.5s;transform-origin:0px -236px" d="M${-sh + 4} -236 Q-90 -120 -120 -6 L120 -6 Q90 -120 ${sh - 4} -236 Z" opacity=".92"/>`;
    if (hair === 'long') g += `<path d="M-30 -270 Q-40 -200 -28 -180 L28 -180 Q40 -200 30 -270 Z"/>`;
    g += `<circle cx="0" cy="-268" r="${fem ? 21 : 23}"/><rect x="-9" y="-252" width="18" height="18"/>`;
    g += `<polygon points="${-sh},-238 ${sh},-238 ${wa},-138 ${-wa},-138"/>`;
    g += `<polygon points="${-hp},-140 ${hp},-140 40,0 15,0 0,-96 -15,0 -40,0"/>`;
    g += `<g fill="none" stroke="${fill}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"><polyline points="${arm[0]}"/><polyline points="${arm[1]}"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${sc})" fill="${fill}">${g}</g>`;
  };

  // Gen V, T1: cinco superes posando, a torre da Vought atrás e a multidão de celulares na frente
  M.supes = (c, R, id) => {
    const [, , k] = c;
    let s = '';
    const TX = CX + 60;
    s += `<circle cx="${TX}" cy="170" r="420" fill="url(#${id}-glow)"/>`;
    // prédios ao fundo
    let city = '';
    for (let x = -20; x < 1620;) { const w = n1(60 + R() * 90), h = n1(180 + R() * 260); if (Math.abs(x + w / 2 - TX) > 200) city += `<rect x="${x}" y="${n1(720 - h)}" width="${w}" height="${h + 40}"/>`; x += w + 6; }
    s += `<g fill="#0a1020" opacity=".9">${city}</g>`;
    // torre da Vought
    s += `<path d="M${TX - 130} 760 L${TX - 104} 120 L${TX} 40 L${TX + 104} 120 L${TX + 130} 760 Z" fill="#0b1427"/>`;
    s += `<path d="M${TX} 40 L${TX + 104} 120 L${TX + 130} 760 L${TX} 760 Z" fill="#101c35"/>`;
    let win = '';
    for (let r = 0; r < 26; r++) for (let q = -3; q <= 3; q++) if (R() > 0.45) win += `<rect x="${TX + q * 28 - 6}" y="${190 + r * 21}" width="12" height="8" opacity="${n1(0.15 + R() * 0.45)}"/>`;
    s += `<g fill="#ffe2a0">${win}</g>`;
    s += `<g class="a-breathe" style="--t:4s"><circle cx="${TX}" cy="128" r="46" fill="${k}" opacity=".22"/><circle cx="${TX}" cy="128" r="34" fill="none" stroke="${k}" stroke-width="5"/><path d="M${TX - 20} 110 L${TX} 150 L${TX + 20} 110" fill="none" stroke="${k}" stroke-width="9" stroke-linejoin="round"/></g>`;
    // holofotes
    s += `<g opacity=".16" fill="${k}">${[-1, 1].map(d => `<polygon class="a-sway" style="--t:${d > 0 ? 7 : 6}s;transform-origin:${TX + d * 360}px 900px" points="${TX + d * 360},900 ${TX + d * 160},40 ${TX + d * 60},40"/>`).join('')}</g>`;
    // palco
    s += `<rect x="${TX - 420}" y="716" width="840" height="40" rx="6" fill="#070b16"/><rect x="${TX - 420}" y="712" width="840" height="5" fill="${k}" opacity=".7"/>`;
    // os cinco
    s += `<circle cx="${TX}" cy="600" r="300" fill="url(#${id}-glow)"/>`;
    s += supe(TX - 300, 714, 0.92, { pose: 'cross', fem: true, hair: 'long' });
    s += supe(TX - 150, 714, 1.0, { pose: 'wave' });
    s += supe(TX, 716, 1.12, { pose: 'fist', cape: true });
    s += supe(TX + 150, 714, 1.0, { pose: 'hips', fem: true, hair: 'long', cape: true });
    s += supe(TX + 300, 714, 0.94, { pose: 'point' });
    // multidão com celulares
    let crowd = '', phones = '', flashes = '';
    for (let i = 0; i < 26; i++) {
      const x = n1(-30 + i * 64 + R() * 24), y = n1(842 + R() * 26), sc = n1(0.9 + R() * 0.3);
      crowd += `<g transform="translate(${x} ${y}) scale(${sc})"><circle cx="0" cy="-30" r="26"/><rect x="-46" y="-6" width="92" height="90" rx="30"/></g>`;
      if (R() > 0.4) {
        const px = n1(x + (R() - 0.5) * 30), py = n1(y - 96 - R() * 30);
        crowd += `<line x1="${n1(x + 24)}" y1="${n1(y + 4)}" x2="${px}" y2="${n1(py + 18)}" stroke="#020307" stroke-width="13" stroke-linecap="round"/>`;
        phones += `<rect x="${n1(px - 11)}" y="${py}" width="22" height="36" rx="4"/>`;
        if (R() > 0.45) flashes += `<circle class="a-ping" style="--t:${n1(2.4 + R() * 3)}s;--d:${n1(-R() * 5)}s" cx="${px}" cy="${n1(py + 6)}" r="7" fill="#fff"/>`;
      }
    }
    s += `<g fill="#020307">${crowd}</g><g fill="#d9e6ff" opacity=".85">${phones}</g>${flashes}`;
    return s;
  };

  // Gen V, T2: duas silhuetas novas — ela, psicodélica, entre cogumelos; ele, loiro, dentro de um campo de força azul
  M.supes2 = (c, R, id) => {
    const [, , k] = c;
    const PSY = ['#ff4fd8', '#ff9a3c', '#ffe14d', '#3dffb0', '#7a5cff'];
    let s = '';
    const WX = CX - 290, MX = CX + 190;
    // aura psicodélica atrás dela
    s += `<circle cx="${WX}" cy="330" r="420" fill="url(#${id}-psy)"/>`;
    s += `<g class="a-spin" style="--t:60s">${PSY.map((col, i) => `<circle cx="${WX}" cy="330" r="${150 + i * 46}" fill="none" stroke="${col}" stroke-width="10" stroke-dasharray="${40 + i * 8} ${26 + i * 6}" opacity="${n1(0.55 - i * 0.06)}"/>`).join('')}</g>`;
    // campo de força dele
    s += `<circle cx="${MX}" cy="420" r="430" fill="url(#${id}-glow)"/>`;
    let hex = '';
    for (let r = -4; r <= 4; r++) for (let q = -5; q <= 5; q++) {
      const hx = MX + q * 62 + (r % 2 ? 31 : 0), hy = 430 + r * 54;
      if (Math.hypot(hx - MX, (hy - 430) * 1.05) > 270) continue;
      hex += `<path d="M${hx} ${hy - 34} L${hx + 30} ${hy - 17} L${hx + 30} ${hy + 17} L${hx} ${hy + 34} L${hx - 30} ${hy + 17} L${hx - 30} ${hy - 17} Z"/>`;
    }
    s += `<g class="a-breathe" style="--t:3.4s"><circle cx="${MX}" cy="430" r="290" fill="${k}" opacity=".1"/><g fill="none" stroke="${k}" stroke-width="2.4" opacity=".55">${hex}</g><circle cx="${MX}" cy="430" r="292" fill="none" stroke="#bfe6ff" stroke-width="5" opacity=".8"/></g>`;
    s += `<circle class="a-breathe" style="--t:2.2s" cx="${MX}" cy="430" r="120" fill="${k}" opacity=".35" filter="url(#${id}-g)"/>`;
    // chão
    s += `<path d="M-20 820 Q800 770 1620 820 L1620 920 L-20 920 Z" fill="#05030a"/>`;
    // cogumelos ao redor dela
    let shrooms = '';
    for (let i = 0; i < 9; i++) {
      const x = n1(WX - 400 + i * 96 + R() * 30), h = n1(60 + R() * 110), w = n1(40 + R() * 46), col = PSY[i % PSY.length], y = n1(826 + R() * 30);
      shrooms += `<g class="a-bob" style="--t:${n1(3 + R() * 2)}s;--d:${n1(-R() * 3)}s"><rect x="${n1(x - 7)}" y="${n1(y - h)}" width="14" height="${h}" rx="6" fill="#0a0612"/><path d="M${n1(x - w)} ${n1(y - h + 6)} Q${x} ${n1(y - h - w * 1.1)} ${n1(x + w)} ${n1(y - h + 6)} Z" fill="${col}" fill-opacity=".28" stroke="${col}" stroke-width="4"/><circle cx="${n1(x - w * 0.35)}" cy="${n1(y - h - w * 0.25)}" r="5" fill="${col}"/><circle cx="${n1(x + w * 0.3)}" cy="${n1(y - h - w * 0.4)}" r="4" fill="${col}"/></g>`;
    }
    // ela: silhueta com cabelo volumoso em contorno colorido
    let hair = '';
    for (let i = 0; i < 12; i++) { const a = Math.PI * 0.8 + (i / 11) * Math.PI * 1.4; hair += `<circle cx="${n1(Math.cos(a) * 24)}" cy="${n1(-274 + Math.sin(a) * 24)}" r="${n1(15 + R() * 6)}"/>`; }
    hair += `<path d="M-38 -268 Q-50 -200 -40 -168 L-18 -200 Z M38 -268 Q50 -200 40 -168 L18 -200 Z"/>`;
    s += `<g transform="translate(${WX} 900) scale(2.05)"><g fill="none" stroke="url(#${id}-rainbow)" stroke-width="5" opacity=".95">${hair}</g><g fill="#05030a">${hair}</g></g>`;
    s += supe(WX, 900, 2.05, { pose: 'hips', fem: true, fill: '#05030a' });
    // ele: largo, de braço estendido, mecha loira acesa pela luz
    s += supe(MX, 920, 2.25, { pose: 'point', fill: '#03050c' });
    { const hy = n1(920 - 2.25 * 268), hr = n1(2.25 * 23 + 1); s += `<path d="M${n1(MX - hr * 0.94)} ${n1(hy - hr * 0.34)} A${hr} ${hr} 0 0 1 ${n1(MX + hr * 0.94)} ${n1(hy - hr * 0.34)}" fill="none" stroke="#ffd56b" stroke-width="8" stroke-linecap="round" opacity=".9"/><path d="M${n1(MX - 30)} ${n1(hy - hr + 4)} q14 -16 30 -10 q12 -14 28 -4" fill="none" stroke="#ffd56b" stroke-width="5" stroke-linecap="round" opacity=".75"/>`; }
    s += `<circle class="a-breathe" style="--t:1.8s" cx="${n1(MX + 2.25 * 170)}" cy="${n1(920 - 2.25 * 222)}" r="30" fill="#bfe6ff" filter="url(#${id}-g)"/>`;
    s += shrooms;
    s += particles(R, 16, 'ember', '#ff9ef0', { x0: WX - 400, x1: WX + 300 });
    s += particles(R, 14, 'ember', '#bfe6ff', { x0: MX - 300, x1: MX + 400 });
    return s;
  };

  /* ---------- montagem ---------- */
  function svg(art, key = 'x') {
    const id = `pv${++uid}`;
    const R = seeded(key + (art.variant || ''));
    const [a, b, k] = art.c;
    const body = (M[art.motif] || M.olympus)(art.c, R, id, art.variant);
    return `<svg xmlns="http://www.w3.org/2000/svg" class="art__svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="${id}-bg" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>
        <radialGradient id="${id}-glow"><stop offset="0" stop-color="${k}" stop-opacity=".45"/><stop offset=".5" stop-color="${k}" stop-opacity=".12"/><stop offset="1" stop-color="${k}" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}-moon"><stop offset="0" stop-color="#fff6e0" stop-opacity=".5"/><stop offset=".4" stop-color="#fff6e0" stop-opacity=".12"/><stop offset="1" stop-color="#fff6e0" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8e1"/><stop offset=".35" stop-color="${k}"/><stop offset="1" stop-color="${a}"/></linearGradient>
        <linearGradient id="${id}-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b7078"/><stop offset=".5" stop-color="#d6dbe2"/><stop offset="1" stop-color="#4a4e55"/></linearGradient>
        <linearGradient id="${id}-fire" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${k}"/><stop offset=".6" stop-color="#ffb347"/><stop offset="1" stop-color="#fff3c4"/></linearGradient>
        <radialGradient id="${id}-vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
        <radialGradient id="${id}-psy"><stop offset="0" stop-color="#ff4fd8" stop-opacity=".45"/><stop offset=".45" stop-color="#7a5cff" stop-opacity=".2"/><stop offset="1" stop-color="#7a5cff" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}-rainbow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4fd8"/><stop offset=".3" stop-color="#ff9a3c"/><stop offset=".55" stop-color="#ffe14d"/><stop offset=".8" stop-color="#3dffb0"/><stop offset="1" stop-color="#7a5cff"/></linearGradient>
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
    witch: 'fell', tarot: 'cinzel', school: 'poiret', moonwood: 'cormorant', city: 'cinzel', studio: 'cinzel', folk: 'fell', mooncult: 'cormorant', supes: 'bebas', supes2: 'bebas',
  };

  const esc = (s) => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  // logo padrão: o mesmo tratamento em todo o catálogo (cards, Top 10, destaque)
  function logo(t, extra = '') {
    const [k, m, s] = t.logo || ['', t.title, ''];
    return `<div class="tlogo tlogo--std ${extra}" style="--k:${t.art.c[2]}">
      ${k ? `<span class="tlogo__k">${esc(k)}</span>` : ''}
      <span class="tlogo__m">${esc(m)}</span>
      ${s ? `<span class="tlogo__s">${esc(s)}</span>` : ''}
    </div>`;
  }

  // logo individual (página do título e player): cada obra com a própria tipografia e ornamentos
  const XL = {
    chb: { o: '❦' }, chb2: { o: '❦' }, chbxmas: { o: '❄' },
    melicut: { o: '♈' }, hh: {}, hhwinter: { o: '❄' }, crimson: { o: '✠' }, godsmonsters: { o: '✶' },
    got5: { o: '⚔' }, targaryen: { o: '♛' }, odessa: { stamp: 'Confidencial · 13' }, hotel: {},
    possession: { o: '✝' }, melody: { o: 'ᛟ ᚱ ᛉ ᚨ ᛞ' }, scream: {}, scream2: {}, runeterra: { o: '◆' },
    cassino: { o: '♠ ♥ ♣ ♦' }, exit51: {}, ahs: { o: '✧' }, moonchildrens: { o: '☾' }, cursedfate: { o: '✦' },
    elite: { o: '✦' }, genv: { o: '★' }, hungergames: { o: '✶' }, dnd: { o: '⚔' }, supernatural: { o: '✠' },
  };
  function xlogo(t, extra = '') {
    const [k, m, s] = t.logo || ['', t.title, ''];
    const x = XL[t.id];
    if (!x) return logo(t, extra);
    return `<div class="xlogo xlogo--${t.id} ${extra}" style="--k:${t.art.c[2]}" role="img" aria-label="${esc(t.title)}">
      ${x.stamp ? `<span class="xl__stamp">${esc(x.stamp)}</span>` : ''}
      ${k ? `<span class="xl__k">${esc(k)}</span>` : ''}
      <span class="xl__m" data-t="${esc(m)}">${esc(m)}</span>
      ${s ? `<span class="xl__s">${esc(s)}</span>` : ''}
      ${x.o ? `<span class="xl__o" aria-hidden="true"><i></i><b>${x.o}</b><i></i></span>` : ''}
    </div>`;
  }

  return Object.assign(api, { svg: svgOut, logo, xlogo, esc });
})();
