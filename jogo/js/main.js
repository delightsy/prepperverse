// Jogo: rounds, câmera, golpes que acertam, efeitos, menus e HUD.
{
  const { W, H, WW, GROUND } = STAGE;
  const { CHARS, Fighter } = FIGHT;
  const cv = document.getElementById('cv'), g = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const coarse = matchMedia('(pointer: coarse)').matches;

  // ---------- estado ----------
  const S = { mode: 'cpu', diff: 1, picks: ['benjamin', 'chloe'], ready: [0, 0], wins: [0, 0], round: 1 };
  const G = {
    phase: 'menu', pt: 0, clock: 99, F: [], brains: [], proj: [], parts: [], rings: [], texts: [], calls: [], fx: [],
    cam: WW / 2, zoom: 1, zoomT: 1, shakeA: 0, stopT: 0, slow: 1, stormT: 0, dimT: 0, ann: null, winnerF: null, loserF: null, finishName: '', paused: false, flashA: 0,
    fighting() { return this.phase === 'fight'; },
  };

  // ---------- efeitos ----------
  G.shake = n => { G.shakeA = Math.max(G.shakeA, n); };
  G.spark = (x, y, kind = 'hit', s = 1) => {
    const col = kind === 'elec' ? ['#ffffff', '#8fe3ff', '#4aa8ff'] : kind === 'block' ? ['#ffffff', '#9fd0ff'] : kind === 'gold' ? ['#fff3b0', '#ffcf4a'] : ['#ffffff', '#ffe27a', '#ff9a3a'];
    for (let i = 0; i < 14 * s; i++) {
      const a = Math.random() * 7, v = (150 + Math.random() * 550) * s;
      G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .25 + Math.random() * .3, max: .5, col: col[i % col.length], r: 2 + Math.random() * 3 * s });
    }
    G.rings.push({ x, y, r: 6, max: 70 * s, col: col[1], life: .22, w: 5 });
    if (kind === 'elec') G.fx.push({ type: 'zapStar', x, y, life: .18, s });
  };
  G.ring = (x, y, col, max = 160) => G.rings.push({ x, y, r: 10, max, col, life: .45, w: 6 });
  G.burst = (x, y, r, col) => { G.fx.push({ type: 'burst', x, y, r, col, life: .5, max: .5 }); G.rings.push({ x, y, r: 20, max: r * 1.3, col, life: .4, w: 14 }); G.spark(x, y, 'elec', 1.8); STAGE.flashNow(); };
  G.dust = x => { for (let i = 0; i < 16; i++) G.parts.push({ x: x + (Math.random() - .5) * 80, y: GROUND - 4, vx: (Math.random() - .5) * 300, vy: -Math.random() * 200, life: .5, max: .5, col: 'rgba(180,170,200,.6)', r: 5 + Math.random() * 6, grav: 1 }); };
  G.text = (x, y, txt, col = '#fff', big) => G.texts.push({ x, y, txt, col, life: 1, big });
  G.callout = (f, txt, big) => { G.calls = G.calls.filter(c => c.f !== f); G.calls.push({ f, txt, life: big ? 1.6 : 1.1, big }); };
  G.announce = (txt, sub, dur = 1.2, col = '#ffcf4a') => { G.ann = { txt, sub, t: 0, dur, col }; };
  G.superFlash = f => { G.zoomT = 1.12; G.zoomHold = .9; G.stopT = .4; G.dimT = .9; SFX.play('thunder'); G.ring(f.x, f.y - 170, '#ffffff', 260); };
  G.clearProj = (owner, x, y, r) => { G.proj = G.proj.filter(p => p.owner === owner || Math.hypot(p.x - x, p.y - y) > r); };
  G.shoot = (f, o) => {
    const p = Object.assign({ owner: f, w: 50, h: 30, dmg: 8, stun: .35, type: 'mid', life: 2.2, t: 0, vy: 0 }, o);
    p.vx = o.vx * f.dir * (f.buffT > 0 ? 1.15 : 1); p.dmg *= f.dmgMul;
    if (f.buffT > 0 && (p.kind === 'bolt' || p.kind === 'blast')) { p.w *= 1.3; p.h *= 1.3; }
    G.proj.push(p);
  };
  // Tempestade do Benjamin: raios caem onde o oponente está
  G.storm = f => {
    G.stormT = 3.6; SFX.play('thunder');
    const opp = G.F[f.side ? 0 : 1];
    for (let i = 0; i < 6; i++) G.fx.push({ type: 'strike', owner: f, target: opp, wait: .35 + i * .42, warn: .38, x: opp.x, life: 9, n: i });
  };
  // Choque catastrófico da Chloe: rajada que atravessa a arena
  G.beam = f => {
    SFX.play('clang'); SFX.play('thunder'); G.shake(18); STAGE.flashNow();
    G.fx.push({ type: 'beam', owner: f, x: f.x + f.dir * 40, y: f.y - 175, dir: f.dir, life: .7, max: .7, hit: false });
  };

  // ---------- acerto ----------
  G.hit = (a, d, h, pt, kdir) => {
    kdir = kdir || a.dir;
    pt = pt || { x: d.x - kdir * 20, y: d.y - 170 };
    if (d.state === 'shield') {
      SFX.play('block'); G.spark(pt.x, pt.y, 'gold', .8); d.x += kdir * 6; G.stopT = .04;
      if (Math.random() < .5) G.text(d.x, d.y - 300, 'Penas!', '#4fe0c4');
      return 'shield';
    }
    const crouching = d.state === 'crouch' || d.state === 'cblock' || (d.holdDown && d.onGround);
    const canBlock = d.onGround && ['idle', 'walk', 'crouch', 'block', 'cblock', 'blockstun'].includes(d.state) && (d.holdDef || d.holdBack);
    let blocked = canBlock && !h.unblock && !(h.type === 'low' && !crouching) && !(h.type === 'air' && crouching);
    let dmg = h.dmg * (h.proj ? 1 : a.dmgMul);
    if (h.elec && d.def.id === 'benjamin') { dmg *= .7; if (Math.random() < .4) G.text(d.x, d.y - 310, 'Resiste a raios', '#8fe3ff'); }
    if (blocked) {
      const chip = h.chip !== undefined ? h.chip : (h.proj || (a.move && (a.move.special || a.move.super)) ? .12 : 0);
      dmg *= chip; d.hp -= dmg; d.state = 'blockstun'; d.stun = .18 + h.stun * .3; d.vx = kdir * (h.kb[0] * .5 + 140);
      SFX.play('block'); G.spark(pt.x, pt.y, 'block', .7); G.stopT = .04; a.meter = Math.min(100, a.meter + 3); d.meter = Math.min(100, d.meter + 4);
      if (d.hp <= 0) { d.hp = 0; G.ko(a, d); }
      return 'block';
    }
    // combo com dano decrescente
    const comboing = ['hit', 'airhit'].includes(d.state);
    a.combo = comboing ? a.combo + 1 : 1;
    dmg *= Math.pow(.88, Math.max(0, a.combo - 2));
    let hyper = false;
    if (d.armor > 0) {
      dmg *= .75; const ab = Math.min(d.armor, dmg * .5); d.armor -= ab; dmg -= ab;
      hyper = h.dmg < 10 && !h.launch && !h.knock;
      if (d.armor <= 0) { d.armor = 0; G.callout(d, 'A armadura quebrou!'); SFX.play('clang'); G.spark(d.x, d.y - 200, 'gold', 1.6); }
    }
    d.hp -= dmg; d.flash = .09; d.flip = false; d.kick('lean', -9 - dmg * .4); d.kick('head', -12);
    a.meter = Math.min(100, a.meter + dmg * 1.1); d.meter = Math.min(100, d.meter + dmg * .6);
    G.spark(pt.x, pt.y, h.elec ? 'elec' : 'hit', .8 + dmg / 14);
    SFX.play(h.elec ? 'zap' : dmg > 10 ? 'kick' : 'punch');
    G.stopT = h.knock || h.launch ? .1 : .06; G.shake(3 + dmg * .5);
    if (a.combo >= 2) G.callout(a, a.combo + ' golpes', a.combo >= 4);
    if (d.hp <= 0) { d.hp = 0; G.ko(a, d, h, kdir); return 'ko'; }
    if (hyper) { G.text(d.x, d.y - 300, 'Armadura!', '#ffcf4a'); return 'hit'; }
    if (d.state === 'attack' && d.move && d.move.super) return 'hit'; // super não é interrompido
    d.move = null; d.swordTrail = null; d.flyT = 0;
    if (!d.onGround || h.launch || h.knock) {
      d.state = 'airhit'; d.onGround = false; d.y = Math.min(d.y, GROUND - 2);
      d.vx = kdir * Math.max(120, h.kb[0] * .6); d.vy = h.kb[1] || (h.knock ? -480 : -380);
    } else { d.state = 'hit'; d.stun = h.stun; d.vx = kdir * h.kb[0]; }
    return 'hit';
  };

  G.ko = (a, d, h, kdir) => {
    if (G.phase !== 'fight') return;
    const matchPoint = S.wins[a.side] === 1;
    G.winnerF = a; G.loserF = d; a.combo = 0;
    if (matchPoint) {
      // último round: o perdedor fica tonto para o golpe final
      d.hp = 0; d.state = 'dizzy'; d.move = null; d.vx = 0; d.flyT = 0;
      if (!d.onGround) { d.state = 'airhit'; d.vy = -200; d.pendingDizzy = 1; }
      G.zoomT = 1.1; G.phase = 'finish'; G.pt = 0; G.proj = [];
      SFX.play('ko'); G.slow = .3;
      setTimeout(() => { G.slow = 1; }, 700);
      G.announce('FINALIZE!', a.isCpu ? '' : 'Aperte SUPER', 2.2, '#ff5a6a');
      G.brains[d.side] = null;
      return;
    }
    d.state = 'airhit'; d.onGround = false; d.vy = -650; d.vx = (kdir || a.dir) * 380; d.y = Math.min(d.y, GROUND - 2);
    G.zoomT = 1.15; G.phase = 'ko'; G.pt = 0; G.slow = .3; SFX.play('ko'); G.announce('K.O.', '', 1.6, '#ff5a6a'); G.shake(14);
  };

  // ---------- golpes finais ----------
  const FINALS = { benjamin: 'Fúria de Zeus', chloe: 'Juízo dos Braceletes' };
  function startFinal() {
    const w = G.winnerF, l = G.loserF;
    S.wins[w.side]++;
    G.phase = 'fatal'; G.pt = 0; G.finishName = FINALS[w.def.id]; G.dimT = 0; G.proj = [];
    w.move = null; w.state = 'fly'; w.flyT = 99; w.onGround = false; w.vx = 0; w.vy = -380; w.dir = l.x > w.x ? 1 : -1;
    G.zoomT = 1.08; G.stopT = .3; G.stormT = 5; SFX.play('thunder');
    G.announce(G.finishName, '', 1.6, '#ffffff');
  }
  function updateFinal(dt) {
    const w = G.winnerF, l = G.loserF, t = G.pt;
    if (t < 3) { w.vy = 0; w.vx = 0; w.y += (GROUND - 190 - w.y) * Math.min(1, dt * 4); }
    if (w.def.id === 'benjamin') {
      if (t > .8 && t < 2.6) {
        l.xray = Math.floor(t * 16) % 2 === 0; G.shake(8);
        if (Math.random() < dt * 8) { SFX.play('zap'); G.spark(l.x, l.y - 150 - Math.random() * 100, 'elec', 1.2); }
        if (!G.didThunder) { G.didThunder = 1; SFX.play('thunder'); STAGE.flashNow(); }
      }
      if (t > 2.6 && !G.didFall) { G.didFall = 1; l.xray = false; l.burnt = 1; l.state = 'airhit'; l.onGround = false; l.vy = -200; l.vx = -l.dir * 120; G.burst(l.x, l.y - 150, 160, '#8fe3ff'); SFX.play('thunder'); }
      if (l.burnt && Math.random() < dt * 20) G.parts.push({ x: l.x + (Math.random() - .5) * 60, y: l.y - 30 - Math.random() * 40, vx: (Math.random() - .5) * 30, vy: -60 - Math.random() * 60, life: 1.4, max: 1.4, col: 'rgba(90,90,110,.5)', r: 8 + Math.random() * 10, smoke: 1 });
    } else {
      if (t > .8 && !G.didClash) { G.didClash = 1; G.burst(w.hand().x, w.hand().y, 220, '#ffe27a'); SFX.play('clang'); SFX.play('thunder'); G.shake(20); l.state = 'airhit'; l.onGround = false; l.vy = -2600; l.vx = 0; l.noGravT = 1.4; }
      if (l.noGravT > 0) { l.noGravT -= dt; if (l.y < -400) { l.vy = 0; l.y = -400; } if (l.noGravT <= 0) { l.vy = 1800; l.x = w.x + w.dir * 260; } }
      if (t > 1.3 && t < 2 && Math.random() < dt * 8) { STAGE.flashNow(); SFX.play('zap'); }
      if (l.onGround && G.didClash && !G.didFall && t > 1.5) { G.didFall = 1; l.burnt = 1; l.state = 'dead'; G.shake(26); G.dust(l.x); G.dust(l.x + 30); SFX.play('stomp'); G.fx.push({ type: 'crater', x: l.x, life: 99 }); }
    }
    if (t > 3 && w.state === 'fly') { w.flyT = 0; w.state = 'jump'; }
    if (t > 3.6 && w.onGround && w.state !== 'win') { w.state = 'win'; G.announce(w.def.name + ' vence', 'Golpe final: ' + G.finishName, 2.4); }
    if (t > 6.2) endMatch(true);
  }

  // ---------- rounds ----------
  function startMatch() {
    S.wins = [0, 0]; S.round = 1;
    G.F = [0, 1].map(i => new Fighter(CHARS[S.picks[i]], i, S.mode === 'cpu' && i === 1 ? 'cpu' : 'human'));
    G.F[1].alt = S.picks[0] === S.picks[1];
    G.F.forEach(f => f.meter = 0);
    startRound();
  }
  function startRound() {
    G.F.forEach((f, i) => { const m = f.meter; f.reset(i ? WW / 2 + 260 : WW / 2 - 260); f.meter = m; f.xray = f.burnt = false; f.pendingDizzy = 0; f.noGravT = 0; });
    G.brains = G.F.map(f => f.isCpu ? new AI.Brain(S.diff) : null);
    G.proj = []; G.fx = []; G.parts = []; G.rings = []; G.texts = []; G.calls = [];
    G.cam = WW / 2; G.clock = 99; G.stormT = 0; G.slow = 1; G.winnerF = G.loserF = null; G.didThunder = G.didFall = G.didClash = 0;
    G.phase = 'intro'; G.pt = 0; G.ann = null; G.zoomT = 1; G.zoomHold = 0;
    showPanel(null); $('hud').hidden = false; $('touch').hidden = !coarse; buildHud();
  }
  function endRound(winner) {
    G.phase = 'roundEnd'; G.pt = 0;
    if (winner) { S.wins[winner.side]++; winner.state = 'win'; winner.move = null; G.announce(winner.def.name + ' vence', '', 2); }
    else G.announce('Empate', 'Ninguém marca ponto', 2);
    G.roundWinner = winner;
  }
  function endMatch(fatal) {
    G.phase = 'over';
    const w = G.winnerF || G.roundWinner;
    $('winFace').src = w.def.face;
    $('winText').textContent = (S.mode === 'cpu' && w.isCpu ? 'A CPU venceu com ' : '') + w.def.name + (S.mode === 'cpu' && w.isCpu ? '' : ' venceu!');
    $('winSub').textContent = (fatal ? 'Golpe final: ' + G.finishName + ' · ' : '') + `Placar ${S.wins[0]} × ${S.wins[1]}`;
    showPanel('over'); $('touch').hidden = true;
  }

  function updatePhase(dt) {
    G.pt += dt;
    if (G.phase === 'intro') {
      if (G.pt > .2 && !G.annR) { G.annR = 1; G.announce('Round ' + S.round, '', 1.1, '#ffffff'); SFX.play('round'); }
      if (G.pt > 1.5 && G.annR === 1) { G.annR = 2; G.announce('Lutem!', '', .8); SFX.play('fight'); }
      if (G.pt > 1.9) { G.phase = 'fight'; G.annR = 0; G.F.forEach(f => { f.state = 'idle'; }); }
    } else if (G.phase === 'fight') {
      G.clock -= dt;
      if (G.clock <= 0) {
        G.clock = 0;
        const [a, b] = G.F, ra = a.hp / a.def.hp, rb = b.hp / b.def.hp;
        G.announce('Tempo!', '', 1.2);
        const w = Math.abs(ra - rb) < .001 ? null : ra > rb ? a : b;
        if (w && S.wins[w.side] === 1) { G.winnerF = w; G.loserF = G.F[1 - w.side]; S.wins[w.side]++; G.phase = 'roundEnd'; G.pt = 0; w.state = 'win'; G.F[1 - w.side].state = 'dizzy'; G.roundWinner = w; G.announce(w.def.name + ' vence', 'por tempo', 2); }
        else endRound(w);
      }
    } else if (G.phase === 'ko') {
      if (G.pt > 1) G.slow = 1;
      if (G.pt > 2.4) endRound(G.winnerF);
    } else if (G.phase === 'finish') {
      const w = G.winnerF, l = G.loserF;
      if (l.pendingDizzy && l.onGround) { l.pendingDizzy = 0; l.state = 'dizzy'; }
      if (l.state === 'down' || l.state === 'getup') l.state = 'dizzy';
      if (G.pt > .6 && w.prev && w.prev.sup && w.actionable()) startFinal();
      else if (G.pt > 5) { G.F.forEach(f => f.state = f === w ? 'win' : 'airhit'); l.vy = -300; l.onGround = false; S.wins[w.side]++; G.phase = 'roundEnd'; G.pt = 0; G.roundWinner = w; G.announce(w.def.name + ' vence', '', 2); SFX.play('ko'); }
    } else if (G.phase === 'fatal') {
      updateFinal(dt);
    } else if (G.phase === 'roundEnd') {
      if (G.pt > 2.6) {
        if (S.wins.some(n => n >= 2)) endMatch(false);
        else { S.round++; startRound(); }
      }
    }
  }

  // ---------- projéteis e efeitos com dano ----------
  function updateProj(dt) {
    for (const p of G.proj) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.kind === 'wave' && Math.random() < .5) G.parts.push({ x: p.x, y: GROUND - 4, vx: (Math.random() - .5) * 120, vy: -Math.random() * 160, life: .35, max: .35, col: 'rgba(190,180,220,.6)', r: 4 + Math.random() * 5, grav: 1 });
      const d = G.F[p.owner.side ? 0 : 1];
      const hb = d.hurtbox();
      if (hb && !p.dead && p.x + p.w / 2 > hb.x && p.x - p.w / 2 < hb.x + hb.w && p.y + p.h / 2 > hb.y && p.y - p.h / 2 < hb.y + hb.h) {
        // Chloe rebate raios com os braceletes se defender na hora certa
        if (d.def.id === 'chloe' && d.holdDef && d.t - d.blockStart < .3 && (p.kind === 'bolt' || p.kind === 'blast') && d.actionable()) {
          p.owner = d; p.vx = -p.vx * 1.15; p.t = 0; p.life = 2;
          G.spark(p.x, p.y, 'gold', 1.2); SFX.play('clang'); G.callout(d, 'Rebatido!', true); d.charge = .3; d.meter = Math.min(100, d.meter + 10);
          continue;
        }
        if (p.kind === 'wind') {
          if (d.state !== 'shield') { d.vx = Math.sign(p.vx) * p.push; if (!d.onGround) d.vy = Math.min(d.vy, -200); }
          G.hit(p.owner, d, { dmg: p.dmg, stun: p.stun, kb: [p.push * .5, 0], type: 'mid', proj: 1, chip: 0 }, { x: p.x, y: p.y }, Math.sign(p.vx));
          p.dead = 1; continue;
        }
        G.hit(p.owner, d, { dmg: p.dmg, stun: p.stun, kb: [p.kind === 'blast' ? 320 : 220, 0], type: p.type, elec: p.elec, knock: p.knock, proj: 1 }, { x: p.x, y: p.y }, Math.sign(p.vx));
        p.dead = 1;
      }
    }
    // projétil contra projétil
    for (const a of G.proj) for (const b of G.proj) {
      if (a === b || a.dead || b.dead || a.owner === b.owner) continue;
      if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2) {
        if (a.eats && !b.eats) { b.dead = 1; G.spark(b.x, b.y, 'block', .6); }
        else if (!a.eats && !b.eats) { a.dead = b.dead = 1; G.spark((a.x + b.x) / 2, (a.y + b.y) / 2, 'elec', 1.3); SFX.play('zap'); }
      }
    }
    G.proj = G.proj.filter(p => !p.dead && p.life > 0 && p.x > G.cam - W && p.x < G.cam + W);

    for (const e of G.fx) {
      e.life -= dt;
      if (e.type === 'strike') {
        e.wait -= dt;
        if (e.wait > 0) { e.x += (e.target.x + e.target.vx * .2 - e.x) * Math.min(1, dt * 5); }
        else if (!e.done) {
          e.done = 1; e.life = .3; SFX.play('thunder'); STAGE.flashNow(); G.shake(10);
          const hb = e.target.hurtbox();
          if (hb && Math.abs(e.target.x - e.x) < 70 && G.phase === 'fight') G.hit(e.owner, e.target, { dmg: 7, stun: .5, kb: [80, e.n === 5 ? -700 : -300], type: 'mid', elec: 1, unblock: 1, knock: e.n === 5 }, { x: e.target.x, y: e.target.y - 200 }, e.target.x > e.owner.x ? 1 : -1);
          G.spark(e.x, GROUND - 10, 'elec', 1.4);
        }
      }
      if (e.type === 'beam' && !e.hit && e.life < e.max - .05 && G.phase === 'fight') {
        const d = G.F[e.owner.side ? 0 : 1], hb = d.hurtbox();
        G.proj = G.proj.filter(p => p.owner === e.owner || Math.abs(p.y - e.y) > 80 || Math.sign(p.x - e.x) !== e.dir);
        if (hb && Math.sign(d.x - e.x) === e.dir && hb.y < e.y + 45 && hb.y + hb.h > e.y - 45) { e.hit = true; G.hit(e.owner, d, { dmg: 26, stun: .7, kb: [760, -420], type: 'mid', elec: 1, knock: 1, chip: .3 }, { x: d.x, y: e.y }, e.dir); }
      }
    }
    G.fx = G.fx.filter(e => e.life > 0);
  }

  // ---------- laço principal ----------
  let last = performance.now();
  let acc = 0; const STEP = 1 / 120;
  function frame(now) {
    let dt = Math.min(.05, (now - last) / 1000); last = now;
    pollPadPause();
    if (!G.paused && !['menu', 'pick', 'over'].includes(G.phase)) {
      autoQuality(dt);
      acc += dt; let n = 0;
      while (acc >= STEP && n < 8) { step(STEP); acc -= STEP; n++; }
      updateHud();
    }
    else if (G.phase === 'menu' || G.phase === 'pick') { STAGE.update(dt, 0); G.cam = WW / 2 + Math.sin(now / 4000) * 250; }
    render();
    requestAnimationFrame(frame);
  }
  function step(dt) {
    if (G.stopT > 0) { G.stopT -= dt; dt = 0; }
    dt *= G.slow;
    updatePhase(dt);
    if (G.phase === 'menu' || G.phase === 'over' || G.phase === 'pick') return;
    const [a, b] = G.F;
    const human = G.phase === 'fight' || G.phase === 'finish' || G.phase === 'ko' || G.phase === 'roundEnd';
    const inputs = G.F.map((f, i) => {
      if (!human) return {};
      if (G.phase === 'finish' && f === G.loserF) return {};
      if (G.brains[i]) return G.brains[i].read(dt, f, G.F[1 - i], G);
      return INPUT.read(i, i === 0 && coarse);
    });
    if (G.phase !== 'fatal' && G.phase !== 'roundEnd') { a.update(dt, inputs[0], b, G); b.update(dt, inputs[1], a, G); }
    else {
      G.F.forEach((f, i) => f.update(dt, G.phase === 'fatal' && f === G.winnerF ? { r: 0 } : {}, G.F[1 - i], G));
    }
    // em "finish", aperto do super é lido em updatePhase via f.prev
    if (G.phase === 'finish') { const w = G.winnerF; const l = G.loserF; if (l.state === 'jump' || l.state === 'idle') l.state = 'dizzy'; }

    // não se atravessam
    if (a.hurtbox() && b.hurtbox() && Math.abs(a.y - b.y) < 200) {
      const dx = b.x - a.x, min = 58;
      if (Math.abs(dx) < min) { const push = (min - Math.abs(dx)) / 2 * (dx >= 0 ? 1 : -1); a.x -= push; b.x += push; }
    }
    // câmera
    const mid = (a.x + b.x) / 2;
    G.cam += (Math.max(W / 2, Math.min(WW - W / 2, mid)) - G.cam) * Math.min(1, dt * 6);
    G.F.forEach(f => { f.x = Math.max(G.cam - W / 2 + 40, Math.min(G.cam + W / 2 - 40, Math.max(40, Math.min(WW - 40, f.x)))); });

    updateProj(dt);
    STAGE.update(dt, G.stormT > 0 ? 1 : 0);
    G.stormT -= dt; G.dimT -= dt; G.shakeA *= Math.pow(.004, dt);
    for (const p of G.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.grav) p.vy += 900 * dt; else if (!p.smoke) { p.vx *= .9; p.vy *= .9; } }
    G.parts = G.parts.filter(p => p.life > 0);
    for (const r of G.rings) { r.life -= dt; r.r += (r.max - r.r) * Math.min(1, dt * 14); }
    G.rings = G.rings.filter(r => r.life > 0);
    for (const t of G.texts) { t.life -= dt; t.y -= 50 * dt; }
    G.texts = G.texts.filter(t => t.life > 0);
    for (const c of G.calls) c.life -= dt;
    G.calls = G.calls.filter(c => c.life > 0);
    if (G.ann) { G.ann.t += dt; if (G.ann.t > G.ann.dur) G.ann = null; }
    if (G.zoomHold > 0) { G.zoomHold -= dt; if (G.zoomHold <= 0 && G.phase === 'fight') G.zoomT = 1; }
    G.zoom += ((G.zoomT || 1) - G.zoom) * Math.min(1, dt * 5);
  }

  // ---------- qualidade gráfica ----------
  const QUAL = {
    alta: { bloom: 1, outline: 1, reflect: 1, ghosts: 2, res: 2, light: 1 },
    media: { bloom: 1, outline: 1, reflect: 0, ghosts: 3, res: 1.5, light: 1 },
    baixa: { bloom: 0, outline: 0, reflect: 0, ghosts: 4, res: 1, light: 0 },
  };
  let qName = 'alta';
  try { qName = localStorage.getItem('furia.qual') || (coarse ? 'media' : 'alta'); } catch (e) {}
  let Q = QUAL[qName] || QUAL.alta;
  let qManual = false;
  try { qManual = !!localStorage.getItem('furia.qual'); } catch (e) {}
  G.setQuality = (n, manual) => {
    qName = n; Q = QUAL[n]; DRAW.env.noLight = !Q.light; STAGE.setLite(n === 'baixa'); resize();
    if (manual) { qManual = true; try { localStorage.setItem('furia.qual', n); } catch (e) {} }
    document.querySelectorAll('.qual button').forEach(b => b.classList.toggle('on', b.dataset.q === n));
  };
  G.quality = () => qName;
  // se o aparelho não aguenta, baixa a qualidade sozinho
  let perfN = 0, perfT = 0;
  function autoQuality(dt) {
    if (qManual || qName === 'baixa' || G.phase !== 'fight') return;
    perfN++; perfT += dt;
    if (perfN >= 120) {
      if (perfT / perfN > 1 / 40) { G.setQuality(qName === 'alta' ? 'media' : 'baixa'); G.text(G.cam, 140, 'Qualidade ajustada para este aparelho', '#a9a6c9'); }
      perfN = 0; perfT = 0;
    }
  }

  // ---------- desenho ----------
  let dpr = 1;
  function resize() { const r = cv.getBoundingClientRect(); dpr = Math.min(Q.res, window.devicePixelRatio || 1); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
  const ro = new ResizeObserver(resize); ro.observe(cv);
  G.setQuality(qName);
  document.querySelectorAll('.qual button').forEach(b => b.onclick = () => G.setQuality(b.dataset.q, true));

  function render() {
    const sc = cv.width / W, z = G.zoom || 1;
    g.setTransform(sc, 0, 0, sc, 0, 0);
    const sx = (Math.random() - .5) * G.shakeA, sy = (Math.random() - .5) * G.shakeA;
    g.save(); g.translate(sx, sy);
    // zoom da câmera em momentos fortes, ancorado no chão
    if (z !== 1) { g.translate(W / 2, H * .78); g.scale(z, z); g.translate(-W / 2, -H * .78); }
    DRAW.setScale(sc * z);
    DRAW.env.flash = STAGE.flash; DRAW.env.ground = GROUND;
    DRAW.env.torches = STAGE.torches;
    DRAW.env.lights = G.proj.filter(p => p.kind !== 'wind').map(p => ({ x: p.x, y: p.y, r: 300, c: p.kind === 'blast' ? '255,220,140' : '140,200,255', a: .5 }))
      .concat(G.F.filter(f => f.buffT > 0 && f.hp > 0).map(f => ({ x: f.x, y: f.y - 335, r: 380, c: '255,210,110', a: .45 })))
      .concat(G.fx.filter(e => (e.type === 'strike' && e.done) || e.type === 'beam' || e.type === 'burst').map(e => ({ x: e.x, y: e.y || GROUND - 200, r: 600, c: '200,225,255', a: .6 })));
    const storm = Math.max(0, Math.min(1, G.stormT));
    STAGE.drawBack(g, G.cam, storm);
    const off = G.cam - W / 2;
    g.save(); g.translate(-off, 0);
    if (G.dimT > 0) { g.fillStyle = `rgba(0,0,10,${Math.min(.55, G.dimT)})`; g.fillRect(off, 0, W, H); }
    G.fx.filter(e => e.type === 'crater').forEach(drawFx);
    if (G.F.length && !['menu', 'pick'].includes(G.phase)) {
      // sombras
      G.F.forEach(f => { const s = Math.max(.3, 1 - (GROUND - f.y) / 500); g.fillStyle = `rgba(0,0,0,${.35 * s})`; g.beginPath(); g.ellipse(f.x, GROUND + 2, 55 * s, 10 * s, 0, 0, 7); g.fill(); });
      // quem está atacando fica na frente
      const order = [...G.F].sort((p, q) => (p.state === 'attack') - (q.state === 'attack'));
      order.forEach(drawFighter);
    } else drawMenuPair();
    G.proj.forEach(drawProj);
    G.fx.filter(e => e.type !== 'crater').forEach(drawFx);
    G.rings.forEach(r => { g.globalAlpha = Math.max(0, r.life * 3); g.strokeStyle = r.col; g.lineWidth = r.w * r.life * 4; g.beginPath(); g.arc(r.x, r.y, r.r, 0, 7); g.stroke(); });
    g.globalAlpha = 1;
    G.parts.forEach(p => { g.globalAlpha = Math.max(0, p.life / p.max); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r * (p.smoke ? 2 - p.life / p.max : 1), 0, 7); g.fill(); });
    g.globalAlpha = 1;
    g.textAlign = 'center';
    G.texts.forEach(t => { g.globalAlpha = Math.min(1, t.life * 2); g.font = `800 ${t.big ? 30 : 20}px Inter, sans-serif`; g.lineWidth = 4; g.strokeStyle = '#000'; g.strokeText(t.txt, t.x, t.y); g.fillStyle = t.col; g.fillText(t.txt, t.x, t.y); });
    G.calls.forEach(c => {
      const f = c.f; g.globalAlpha = Math.min(1, c.life * 3);
      g.font = `900 ${c.big ? 30 : 22}px Cinzel, serif`; const y = f.y - 330 - (f.buffT > 0 ? 60 : 0) - (f.side ? 40 : 0);
      g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(c.txt, f.x, y); g.fillStyle = c.big ? '#ffcf4a' : '#ffffff'; g.fillText(c.txt, f.x, y);
    });
    g.globalAlpha = 1;
    g.restore();
    STAGE.drawFront(g, storm, G.cam);
    g.restore();
    bloom(sc);
    // anúncio central
    if (G.ann) {
      const a = G.ann, u = a.t / a.dur, s = u < .15 ? .6 + u / .15 * .4 : 1, al = u > .8 ? (1 - u) / .2 : 1;
      g.save(); g.globalAlpha = Math.max(0, al); g.translate(W / 2, H * .42); g.scale(s, s); g.textAlign = 'center';
      g.font = '900 96px Cinzel, serif'; g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.8)'; g.strokeText(a.txt, 0, 0);
      const gr = g.createLinearGradient(0, -80, 0, 10); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, a.col);
      g.fillStyle = gr; g.fillText(a.txt, 0, 0);
      if (a.sub) { g.font = '700 30px Inter, sans-serif'; g.lineWidth = 6; g.strokeText(a.sub, 0, 52); g.fillStyle = '#fff'; g.fillText(a.sub, 0, 52); }
      g.restore();
    }
  }

  // brilho (bloom): pega as partes claras da imagem, desfoca e soma por cima
  const bl = document.createElement('canvas'), blc = bl.getContext('2d', { willReadFrequently: true });
  const bl2 = document.createElement('canvas'), bl2c = bl2.getContext('2d');
  bl.width = 160; bl.height = 90; bl2.width = 320; bl2.height = 180;
  function bloom() {
    if (!Q.bloom) return;
    try {
      blc.clearRect(0, 0, 160, 90); blc.drawImage(cv, 0, 0, 160, 90);
      const im = blc.getImageData(0, 0, 160, 90), d = im.data;
      for (let i = 0; i < d.length; i += 4) {
        const l = d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15, k = Math.max(0, l - 150) / 105;
        d[i] *= k; d[i + 1] *= k; d[i + 2] *= k;
      }
      blc.putImageData(im, 0, 0);
      bl2c.clearRect(0, 0, 320, 180); bl2c.drawImage(bl, 0, 0, 320, 180);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55;
      g.drawImage(bl2, 0, 0, cv.width, cv.height);
      g.globalAlpha = .35; g.drawImage(bl, 0, 0, cv.width, cv.height);
      g.restore();
    } catch (e) { /* sem bloom */ }
  }

  function drawFighter(f) {
    // aura da bênção / fantasmas
    f.ghosts.forEach((gh, i) => { if (i % (Q.ghosts || 99)) return; g.globalAlpha = gh.a * .55; DRAW.fighter(g, Object.assign(Object.create(Object.getPrototypeOf(f)), f, { x: gh.x, y: gh.y, pose: gh.pose, dir: gh.dir, flash: 0, hair: null }), { noLight: 1, noOutline: 1, noSim: 1, tint: 'rgba(120,200,255,.85)' }); });
    g.globalAlpha = 1;
    if (f.buffT > 0) {
      const gl = g.createRadialGradient(f.x, f.y - 150, 20, f.x, f.y - 150, 210);
      gl.addColorStop(0, 'rgba(255,214,90,.35)'); gl.addColorStop(1, 'rgba(255,214,90,0)');
      g.fillStyle = gl; g.fillRect(f.x - 220, f.y - 380, 440, 400);
    }
    if (f.state === 'fly' || (f.def.id === 'benjamin' && f.state === 'attack' && f.moveName === 'dash')) {
      g.strokeStyle = 'rgba(200,230,255,.35)'; g.lineWidth = 3;
      for (let i = 0; i < 4; i++) { const y = f.y - 60 - i * 55 - Math.random() * 20, x = f.x - f.dir * (40 + Math.random() * 30); g.beginPath(); g.moveTo(x, y); g.lineTo(x - f.dir * (60 + Math.random() * 60), y); g.stroke(); }
    }
    const mode = f.xray ? 'xray' : f.burnt ? 'shadow' : '';
    DRAW.fighter(g, f, mode ? { mode, reflect: Q.reflect && .12 } : { reflect: Q.reflect && .16, noOutline: !Q.outline, fastOutline: Q.res < 2 });
    if (f.charge > 0) { const k = DRAW.skel(f.pose); [k.fa.h, k.ba.h].forEach(h => { const x = f.x + h.x * f.dir, y = f.y + h.y; const gl = g.createRadialGradient(x, y, 2, x, y, 40); gl.addColorStop(0, 'rgba(255,255,220,.95)'); gl.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gl; g.fillRect(x - 40, y - 40, 80, 80); }); }
    if (f.buffT > 0 && f.hp > 0) drawSun(f.x, f.y - 335, f.t);
    if (f.state === 'shield') drawShield(f);
    if (f.state === 'dizzy') { g.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { const a = f.t * 4 + i * 2.1; g.beginPath(); g.arc(f.x + Math.cos(a) * 36, f.y - 305 + Math.sin(a) * 8, 6, 0, 7); g.fill(); } }
    if (f.def.id === 'benjamin' && f.buffT > 0 && Math.random() < .25) { const x = f.x + (Math.random() - .5) * 80, y = f.y - 60 - Math.random() * 200; DRAW.zig(g, x, y, x + (Math.random() - .5) * 50, y + 30, 14, 2, '#ffe27a'); }
    // marcador de jogador
    if (S.mode === '2p' || !f.isCpu) { g.fillStyle = f.side ? '#ff5a6a' : '#45b8ff'; g.beginPath(); const y = f.y - 300; g.moveTo(f.x - 8, y - 12); g.lineTo(f.x + 8, y - 12); g.lineTo(f.x, y); g.fill(); }
  }

  function drawSun(x, y, t) {
    const gl = g.createRadialGradient(x, y, 4, x, y, 70);
    gl.addColorStop(0, 'rgba(255,255,230,1)'); gl.addColorStop(.35, 'rgba(255,214,90,.9)'); gl.addColorStop(1, 'rgba(255,170,40,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(x, y, 70, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,220,110,.85)'; g.lineWidth = 4;
    for (let i = 0; i < 12; i++) { const a = t * .8 + i * Math.PI / 6, r1 = 30, r2 = 48 + (i % 2) * 12; g.beginPath(); g.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); g.stroke(); }
    DRAW.dot(g, x, y, 22, '#fff6cf');
  }

  function drawShield(f) {
    const cx = f.x + f.dir * 48, cy = f.y - 175, open = Math.min(1, f.st * 5 || 1);
    g.save(); g.translate(cx, cy); g.scale(f.dir, 1);
    for (let i = 0; i < 11; i++) {
      const a = (-1.35 + i * 2.7 / 10) * open, len = (125 + Math.sin(f.t * 6 + i) * 4) * (i % 2 ? .9 : 1);
      g.save(); g.rotate(a);
      g.strokeStyle = '#c9b77a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(len, 0); g.stroke();
      const gr = g.createLinearGradient(20, 0, len, 0); gr.addColorStop(0, 'rgba(25,110,100,.85)'); gr.addColorStop(1, 'rgba(70,200,160,.95)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(len * .62, 0, len * .42, 17, 0, 0, 7); g.fill();
      g.fillStyle = '#d9c24a'; g.beginPath(); g.ellipse(len * .82, 0, 13, 10, 0, 0, 7); g.fill();
      g.fillStyle = '#1aa0a0'; g.beginPath(); g.ellipse(len * .82, 0, 9, 7, 0, 0, 7); g.fill();
      g.fillStyle = '#122a6b'; g.beginPath(); g.ellipse(len * .83, 0, 5, 4, 0, 0, 7); g.fill();
      g.restore();
    }
    g.restore();
    g.globalAlpha = .25 + Math.sin(f.t * 8) * .1; g.fillStyle = '#4fe0c4'; g.beginPath(); g.arc(cx, cy, 120, 0, 7); g.fill(); g.globalAlpha = 1;
  }

  function drawProj(p) {
    const d = Math.sign(p.vx) || 1;
    if (p.kind === 'bolt') {
      const gl = g.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.w * .8); gl.addColorStop(0, 'rgba(160,230,255,.6)'); gl.addColorStop(1, 'rgba(80,160,255,0)');
      g.fillStyle = gl; g.fillRect(p.x - p.w, p.y - p.w, p.w * 2, p.w * 2);
      DRAW.zig(g, p.x - d * p.w * .6, p.y, p.x + d * p.w * .5, p.y, p.h * .8, 4, '#8fe3ff', 'rgba(80,170,255,.35)');
      DRAW.zig(g, p.x - d * p.w * .9, p.y + 4, p.x, p.y - 2, p.h * .6, 2, '#bff0ff');
    } else if (p.kind === 'blast') {
      const r = p.w / 2 * (1 + Math.sin(p.t * 40) * .08);
      const gl = g.createRadialGradient(p.x, p.y, 2, p.x, p.y, r * 1.8); gl.addColorStop(0, '#ffffff'); gl.addColorStop(.35, 'rgba(255,230,130,.95)'); gl.addColorStop(1, 'rgba(255,170,60,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(p.x, p.y, r * 1.8, 0, 7); g.fill();
      for (let i = 0; i < 3; i++) { const a = Math.random() * 7; DRAW.zig(g, p.x, p.y, p.x + Math.cos(a) * r * 1.6, p.y + Math.sin(a) * r * 1.6, 10, 2, '#fff3b0'); }
    } else if (p.kind === 'wave') {
      g.save(); g.globalAlpha = .9;
      const gl = g.createRadialGradient(p.x, GROUND, 4, p.x, GROUND, 80); gl.addColorStop(0, 'rgba(180,240,255,.8)'); gl.addColorStop(1, 'rgba(80,160,255,0)');
      g.fillStyle = gl; g.beginPath(); g.ellipse(p.x, GROUND, 80, 55, 0, Math.PI, 0); g.fill();
      for (let i = 0; i < 3; i++) DRAW.zig(g, p.x - 40, GROUND - 4, p.x + (Math.random() - .3) * 50 * d, GROUND - 40 - Math.random() * 40, 12, 2.5, '#8fe3ff');
      g.restore();
    } else if (p.kind === 'wind') {
      g.save(); g.strokeStyle = 'rgba(230,245,255,.55)'; g.lineCap = 'round';
      for (let i = 0; i < 5; i++) { g.lineWidth = 6 - i; const yy = p.y - 80 + i * 40, r = 60 + i * 6; g.beginPath(); g.arc(p.x - d * 30, yy, r, d > 0 ? -.8 : Math.PI - .8 + 1.6 - 1.6, d > 0 ? .8 : Math.PI + .8); g.stroke(); }
      g.restore();
    }
  }

  function drawFx(e) {
    if (e.type === 'burst') {
      const u = 1 - e.life / e.max;
      const gl = g.createRadialGradient(e.x, e.y, 4, e.x, e.y, e.r * (0.5 + u));
      gl.addColorStop(0, `rgba(255,255,255,${1 - u})`); gl.addColorStop(.4, `rgba(255,230,140,${.8 * (1 - u)})`); gl.addColorStop(1, 'rgba(255,200,80,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(e.x, e.y, e.r * (0.5 + u), 0, 7); g.fill();
      if (u < .6) for (let i = 0; i < 8; i++) { const a = i * .785 + Math.random() * .3; DRAW.zig(g, e.x, e.y, e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r, 20, 3, '#fff3b0', 'rgba(255,220,120,.25)'); }
    } else if (e.type === 'zapStar') {
      for (let i = 0; i < 4; i++) { const a = Math.random() * 7, r = 40 * e.s; DRAW.zig(g, e.x, e.y, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, 10, 2, '#bff0ff'); }
    } else if (e.type === 'strike') {
      if (e.wait > 0 && e.wait < e.warn) {
        g.fillStyle = `rgba(143,227,255,${.25 + Math.sin(e.wait * 40) * .15})`; g.beginPath(); g.ellipse(e.x, GROUND, 70, 14, 0, 0, 7); g.fill();
      } else if (e.done) {
        DRAW.zig(g, e.x + (Math.random() - .5) * 60, -20, e.x, GROUND, 60, 10, '#8fe3ff', 'rgba(120,200,255,.35)');
        DRAW.zig(g, e.x + (Math.random() - .5) * 80, 0, e.x + (Math.random() - .5) * 20, GROUND, 40, 4, '#ffffff');
      }
    } else if (e.type === 'beam') {
      const u = 1 - e.life / e.max, hh = 80 * (u < .2 ? u / .2 : 1 - (u - .2) * .9), x2 = e.x + e.dir * 1500;
      const gr = g.createLinearGradient(0, e.y - hh, 0, e.y + hh); gr.addColorStop(0, 'rgba(255,220,120,0)'); gr.addColorStop(.5, 'rgba(255,255,240,.95)'); gr.addColorStop(1, 'rgba(255,220,120,0)');
      g.fillStyle = gr; g.fillRect(Math.min(e.x, x2), e.y - hh, 1500, hh * 2);
      for (let i = 0; i < 4; i++) DRAW.zig(g, e.x, e.y + (Math.random() - .5) * hh, x2, e.y + (Math.random() - .5) * hh * 1.5, 50, 3, '#fff3b0', 'rgba(255,200,90,.3)');
    } else if (e.type === 'crater') {
      g.fillStyle = 'rgba(10,8,20,.75)'; g.beginPath(); g.ellipse(e.x, GROUND + 6, 110, 18, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,170,80,.5)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(e.x + (i - 2.5) * 30, GROUND + 6); g.lineTo(e.x + (i - 2.5) * 50, GROUND + 18 + (i % 2) * 10); g.stroke(); }
    }
  }

  // personagens parados no menu, de fundo
  const menuF = [new Fighter(CHARS.benjamin, 0, 'human'), new Fighter(CHARS.chloe, 1, 'human')];
  function drawMenuPair() {
    menuF[0].x = G.cam - 330; menuF[1].x = G.cam + 330;
    menuF.forEach((f, i) => { f.state = 'intro'; f.dir = i ? -1 : 1; f.updatePose(1 / 60); f.t += 1 / 60; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(f.x, GROUND + 2, 55, 10, 0, 0, 7); g.fill(); DRAW.fighter(g, f, { reflect: .16 }); });
  }

  // ---------- HUD ----------
  function buildHud() {
    G.F.forEach((f, i) => {
      const el = $('h' + i);
      el.querySelector('.face').src = f.def.face;
      el.querySelector('.name b').textContent = f.def.name + (S.mode === 'cpu' && f.isCpu ? ' · CPU' : '');
      el.querySelector('.wins').innerHTML = '<i></i><i></i>';
    });
    updateHud();
  }
  function updateHud() {
    G.F.forEach((f, i) => {
      const el = $('h' + i);
      const pc = Math.max(0, f.hp / f.def.hp * 100);
      const cur = el.querySelector('.cur'); cur.style.width = pc + '%'; cur.classList.toggle('low', pc < 30);
      el.querySelector('.lag').style.width = Math.max(0, f.lagHp / f.def.hp * 100) + '%';
      el.querySelector('.arm').style.width = (f.armor / 35 * 100) + '%';
      const m = el.querySelector('.meter'); m.querySelector('i').style.width = f.meter + '%'; m.classList.toggle('full', f.meter >= 100);
      el.querySelectorAll('.wins i').forEach((w, k) => w.classList.toggle('on', S.wins[i] > k));
      let ex = '';
      if (f.def.id === 'benjamin') ex = `Penas <span class="gauge"><i style="width:${f.shieldG}%"></i></span>` + (f.buffT > 0 ? ` · Bênção de Eloise ${Math.ceil(f.buffT)}s` : '');
      else ex = f.armor > 0 ? 'Armadura do Oliver' : f.buffUsed ? '' : '';
      const ext = el.querySelector('.extra'); if (ext.innerHTML !== ex) ext.innerHTML = ex;
    });
    $('clock').textContent = Math.ceil(G.clock);
  }

  // ---------- menus ----------
  function showPanel(id) {
    ['menu', 'pick', 'pause', 'over', 'help'].forEach(p => $(p).hidden = p !== id);
    document.body.classList.toggle('inmenu', !!id);
    const first = id && $(id).querySelector('button.big, button');
    if (first && !coarse) first.focus({ preventScroll: true });
  }
  function toMenu() { G.phase = 'menu'; G.paused = false; G.F = []; $('hud').hidden = true; $('touch').hidden = true; showPanel('menu'); }
  function toPick() {
    G.phase = 'pick'; G.paused = false; S.ready = [0, 0]; $('hud').hidden = true; $('touch').hidden = true;
    document.querySelectorAll('.pcol').forEach(col => {
      const s = +col.dataset.s;
      col.querySelector('.who').textContent = s === 0 ? 'Jogador 1' : S.mode === 'cpu' ? 'CPU' : 'Jogador 2';
      col.querySelector('.cards').innerHTML = Object.values(CHARS).map(c => `<button class="card" data-c="${c.id}"><img src="${c.photo}" alt=""><b>${c.name}<small>${c.title}</small></b></button>`).join('');
    });
    $('pickHint').textContent = coarse ? 'Toque no personagem de cada lado e depois em Lutar.' : S.mode === 'cpu' ? 'A / D para escolher, F para confirmar. Clique no lado da CPU para escolher o oponente.' : 'J1: A / D e F para confirmar · J2: ← / → e J para confirmar';
    refreshPick(); showPanel('pick');
  }
  function refreshPick() {
    document.querySelectorAll('.pcol').forEach(col => {
      const s = +col.dataset.s;
      col.querySelectorAll('.card').forEach(c => c.classList.toggle('sel', c.dataset.c === S.picks[s]));
      col.querySelector('.st').textContent = S.ready[s] || (S.mode === 'cpu' && s === 1) ? (S.mode === 'cpu' && s === 1 ? 'Oponente: ' + CHARS[S.picks[1]].name : 'Pronto!') : '';
    });
  }
  document.getElementById('pick').addEventListener('click', e => {
    const c = e.target.closest('.card'); if (!c) return;
    const s = +c.closest('.pcol').dataset.s; S.picks[s] = c.dataset.c; SFX.play('select'); refreshPick();
  });
  function cycle(s, d) { const ids = Object.keys(CHARS); S.picks[s] = ids[(ids.indexOf(S.picks[s]) + d + ids.length) % ids.length]; S.ready[s] = 0; SFX.play('select'); refreshPick(); }

  addEventListener('keydown', e => {
    SFX.init();
    if (G.phase === 'pick') {
      const k = e.code;
      if (k === 'KeyA') cycle(0, -1); if (k === 'KeyD') cycle(0, 1); if (k === 'KeyF') { S.ready[0] = 1; SFX.play('select'); refreshPick(); }
      if (S.mode === '2p') { if (k === 'ArrowLeft') cycle(1, -1); if (k === 'ArrowRight') cycle(1, 1); if (k === 'KeyJ') { S.ready[1] = 1; SFX.play('select'); refreshPick(); } }
      if ((S.ready[0] && (S.ready[1] || S.mode === 'cpu')) || (k === 'Enter' && document.activeElement === document.body)) startMatch();
      if (k === 'Escape') toMenu();
      return;
    }
    if ((e.code === 'Escape' || e.code === 'KeyP') && !['menu', 'pick', 'over'].includes(G.phase)) togglePause();
    if (e.code === 'KeyM') SFX.toggle();
  });
  let padStart = false;
  function pollPadPause() {
    const p = INPUT.pad(0); const st = !!(p && p.start);
    if (st && !padStart && !['menu', 'pick', 'over'].includes(G.phase)) togglePause();
    padStart = st;
  }
  function togglePause() {
    if ($('help').hidden === false) { $('help').hidden = true; }
    G.paused = !G.paused; showPanel(G.paused ? 'pause' : null);
    if (!G.paused) { $('hud').hidden = false; }
  }
  INPUT.setBlock(() => !['menu', 'pick', 'over'].includes(G.phase));
  INPUT.bindTouch();
  addEventListener('pointerdown', () => SFX.init());

  $('bCpu').onclick = () => { S.mode = 'cpu'; toPick(); };
  $('b2p').onclick = () => { S.mode = '2p'; toPick(); };
  document.querySelectorAll('.diff button').forEach(b => b.onclick = () => { S.diff = +b.dataset.d; document.querySelectorAll('.diff button').forEach(x => x.classList.toggle('on', x === b)); });
  let helpFrom = 'menu';
  $('bHelp').onclick = () => { helpFrom = 'menu'; showPanel('help'); };
  $('bHelp2').onclick = () => { helpFrom = 'pause'; showPanel('help'); };
  $('bHelpClose').onclick = () => showPanel(helpFrom);
  $('bBack').onclick = toMenu;
  $('bFight').onclick = startMatch;
  $('bResume').onclick = togglePause;
  $('bRestart').onclick = () => { G.paused = false; startMatch(); };
  $('bMenu').onclick = toMenu; $('bMenu2').onclick = toMenu;
  $('bAgain').onclick = startMatch; $('bPick').onclick = toPick;
  $('tPause').onclick = () => { if (!['menu', 'pick', 'over'].includes(G.phase)) togglePause(); };

  // recarregar a página não perde as escolhas
  const hot = window.claude && window.claude.hot;
  hot && hot.snapshot && hot.snapshot(() => ({ mode: S.mode, diff: S.diff, picks: S.picks }));
  const boot = d => {
    if (d && d.picks) { S.mode = d.mode || 'cpu'; S.diff = d.diff ?? 1; S.picks = d.picks; document.querySelectorAll('.diff button').forEach(x => x.classList.toggle('on', +x.dataset.d === S.diff)); }
    toMenu(); requestAnimationFrame(frame);
  };
  hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
  window.__G = G; window.__S = S;
}
