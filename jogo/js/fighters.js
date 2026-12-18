// Lutadores: poses, golpes e regras de cada personagem.
window.FIGHT = (() => {
  const GRAV = 2600, GROUND = STAGE.GROUND;
  const IDLE = { hy: 118, hx: 0, lean: .06, head: 0, fa: [.55, 2.1], ba: [.35, 2.3], ff: [24, 0], bf: [-24, 0], rot: 0, sw: .4 };
  const P = o => Object.assign({}, IDLE, o);

  // ---------- poses de estado ----------
  const POSES = {
    crouch: P({ hy: 74, lean: .35, ff: [32, 0], bf: [-30, 0], fa: [.9, 1.9], ba: [.6, 2] }),
    jump: P({ hy: 120, ff: [24, -50], bf: [-16, -32], fa: [1.1, 1.4], ba: [.4, 1.8], lean: .12 }),
    block: P({ fa: [1.05, 2.35], ba: [.85, 2.45], lean: -.05, head: .15, ff: [20, 0], bf: [-30, 0] }),
    cblock: P({ hy: 74, lean: .2, ff: [32, 0], bf: [-30, 0], fa: [1.1, 2.3], ba: [.9, 2.4], head: .15 }),
    hit: P({ lean: -.38, head: -.35, fa: [.2, .8], ba: [-.2, .5], hx: -8, ff: [30, 0], bf: [-30, 0] }),
    airhit: P({ lean: -.6, head: -.4, fa: [2.2, .5], ba: [1.8, .4], ff: [40, -60], bf: [10, -40], hy: 120 }),
    down: P({ rot: -1.5, hy: 22, ff: [12, 100], bf: [-6, 96], fa: [2.6, .3], ba: [1.9, .4], head: -.2 }),
    getup: P({ hy: 70, lean: .55, ff: [36, 0], bf: [-34, 0], fa: [.2, .3], ba: [-.1, .4] }),
    dizzy: P({ fa: [.1, .3], ba: [-.05, .3], lean: -.05, head: .25 }),
    shield: P({ fa: [1.3, .9], ba: [.9, 1.7], hy: 112, lean: .05, ff: [30, 0], bf: [-30, 0] }),
  };
  const FLY = {
    benjamin: P({ lean: .3, hy: 120, ff: [-6, -6], bf: [-26, 4], fa: [.8, 1.9], ba: [.4, 2.1], head: -.15 }),
    chloe: P({ lean: 1.05, hy: 118, ff: [-70, -70], bf: [-84, -48], fa: [2.7, .05], ba: [.3, .4], head: -.8, sw: 0 }),
  };
  const WIN = {
    benjamin: P({ fa: [2.9, .05], ba: [.3, .6], head: -.15, lean: -.05, ff: [26, 0], bf: [-30, 0] }),
    chloe: P({ fa: [3.05, .1], ba: [.9, 2.2], head: -.2, sw: 0, ff: [26, 0], bf: [-30, 0] }),
  };
  const INTRO = {
    benjamin: P({ fa: [1.3, 1.6], ba: [.9, 1.9], lean: .12, ff: [34, 0], bf: [-34, 0] }),
    chloe: P({ fa: [1.9, .6], ba: [.5, 2.2], lean: .05, sw: .2, ff: [30, 0], bf: [-32, 0] }),
  };

  // ---------- golpes ----------
  // hit: { t:[ini,fim], box:[x,y,w,h] (frente = +x, y para cima é negativo), dmg, stun, kb:[vx,vy], type, ... }
  const N = (o) => Object.assign({ chain: null, cancel: 1, hits: [], ev: [] }, o);
  const COMMON = {
    kick1: N({ dur: .38, k: [[0, P({ ff: [40, -40], lean: -.05 })], [.1, P({ ff: [100, -112], bf: [-20, 0], lean: -.22, fa: [.8, 1.8] })], [.24, P({ ff: [100, -112], bf: [-20, 0], lean: -.22, fa: [.8, 1.8] })], [.38, IDLE]],
      hits: [{ t: [.1, .2], box: [40, -150, 95, 60], dmg: 8, stun: .3, kb: [260, 0], type: 'mid' }], chain: 'kick2', key: 'kic', cancel: .18, sfx: 'whoosh' }),
    kick2: N({ dur: .5, k: [[0, P({ ff: [10, -50], lean: -.1, rot: 0 })], [.16, P({ ff: [92, -165], bf: [-14, 0], lean: -.4, fa: [1.4, 1], ba: [.3, 1.5] })], [.3, P({ ff: [92, -165], bf: [-14, 0], lean: -.4 })], [.5, IDLE]],
      hits: [{ t: [.16, .26], box: [35, -215, 100, 75], dmg: 11, stun: .45, kb: [520, -120], type: 'mid', knock: 1 }], sfx: 'whoosh' }),
    sweep: N({ dur: .55, crouch: 1, k: [[0, POSES.crouch], [.14, P({ hy: 56, lean: .55, ff: [128, -4], bf: [-30, 0], fa: [.4, .6], ba: [.2, .6] })], [.34, P({ hy: 56, lean: .55, ff: [128, -4], bf: [-30, 0] })], [.55, POSES.crouch]],
      hits: [{ t: [.14, .26], box: [20, -40, 125, 40], dmg: 9, stun: .5, kb: [200, 0], type: 'low', knock: 1 }], sfx: 'whoosh' }),
    uppercut: N({ dur: .5, crouch: 1, k: [[0, POSES.crouch], [.1, P({ hy: 128, lean: .12, fa: [2.75, .35], ba: [.4, 1.8], ff: [30, 0], bf: [-24, 0] })], [.3, P({ hy: 128, lean: .12, fa: [2.75, .35] })], [.5, IDLE]],
      hits: [{ t: [.1, .2], box: [10, -300, 80, 220], dmg: 12, stun: .6, kb: [180, -1050], type: 'mid', launch: 1 }], sfx: 'whoosh' }),
    jkick: N({ dur: .45, air: 1, k: [[0, POSES.jump], [.07, P({ hy: 120, ff: [96, -62], bf: [-10, -40], lean: -.15, fa: [1.2, 1.5] })], [.45, P({ hy: 120, ff: [96, -62], bf: [-10, -40], lean: -.15 })]],
      hits: [{ t: [.07, .35], box: [40, -100, 90, 60], dmg: 9, stun: .4, kb: [300, 0], type: 'air' }], sfx: 'whoosh' }),
  };

  const CHARS = {
    benjamin: {
      id: 'benjamin', name: 'Benjamin', title: 'Filho de Zeus · velocista dos raios', hp: 100, walk: 270, back: 230,
      face: 'img/benjamin-rosto.webp', photo: 'img/benjamin.webp', flySpeed: 330, flyK: 9, flyTime: 3.5, buff: 'Bênção de Eloise',
      moves: Object.assign({}, COMMON, {
        punch1: N({ dur: .26, k: [[0, P({ fa: [1.2, 1.3] })], [.06, P({ fa: [1.62, .05], lean: .18, ff: [34, 0] })], [.14, P({ fa: [1.62, .05], lean: .18, ff: [34, 0] })], [.26, IDLE]],
          hits: [{ t: [.06, .13], box: [40, -225, 70, 40], dmg: 6, stun: .28, kb: [160, 0], type: 'mid' }], chain: 'punch2', key: 'pun', cancel: .1, sfx: 'whoosh' }),
        punch2: N({ dur: .3, k: [[0, P({ ba: [1, 1.2] })], [.07, P({ ba: [1.62, .05], fa: [.6, 2.2], lean: .26, ff: [38, 0], hx: 6 })], [.16, P({ ba: [1.62, .05], fa: [.6, 2.2], lean: .26, ff: [38, 0], hx: 6 })], [.3, IDLE]],
          hits: [{ t: [.07, .14], box: [40, -225, 75, 40], dmg: 7, stun: .32, kb: [180, 0], type: 'mid' }], chain: 'punch3', key: 'pun', cancel: .12, sfx: 'whoosh' }),
        punch3: N({ dur: .48, k: [[0, P({ fa: [.8, 1.6], ba: [.7, 1.7], lean: -.05 })], [.12, P({ fa: [1.5, .08], ba: [1.42, .15], lean: .3, ff: [44, 0], hx: 10 })], [.3, P({ fa: [1.5, .08], ba: [1.42, .15], lean: .3, ff: [44, 0], hx: 10 })], [.48, IDLE]],
          hits: [{ t: [.12, .2], box: [40, -240, 90, 70], dmg: 10, stun: .5, kb: [560, -160], type: 'mid', elec: 1, knock: 1 }], ev: [[.12, (f, G) => G.spark(f.hand().x + f.dir * 20, f.hand().y, 'elec', 1.4)]], sfx: 'zap' }),
        jpunch: N({ dur: .4, air: 1, k: [[0, POSES.jump], [.06, P({ hy: 120, fa: [1.3, .15], lean: .25, ff: [20, -50], bf: [-16, -30] })], [.4, P({ hy: 120, fa: [1.3, .15], lean: .25, ff: [20, -50], bf: [-16, -30] })]],
          hits: [{ t: [.06, .3], box: [30, -200, 80, 60], dmg: 8, stun: .35, kb: [220, 0], type: 'air' }], sfx: 'whoosh' }),
        // Raio
        proj: N({ dur: .42, cd: .9, special: 1, k: [[0, P({ fa: [1.1, 1.4], ba: [.9, 1.6], lean: -.05 })], [.12, P({ fa: [1.57, 0], ba: [1.45, .1], lean: .15, ff: [36, 0] })], [.42, IDLE]],
          ev: [[.12, (f, G) => { const h = f.hand(); G.shoot(f, { x: h.x + f.dir * 10, y: h.y, vx: 980, w: 70, h: 26, dmg: 9, elec: 1, kind: 'bolt' }); SFX.play('bolt'); }]] }),
        // Investida veloz (supervelocidade)
        dash: N({ dur: .52, cd: 1.3, special: 1, k: [[0, P({ lean: .5, fa: [1.5, .2], ba: [.2, .6], hy: 110, ff: [40, -10], bf: [-50, -14] })], [.52, P({ lean: .5, fa: [1.5, .2], hy: 110 })]],
          hits: [{ t: [.05, .17], box: [20, -230, 80, 160], dmg: 4, stun: .3, kb: [60, 0], type: 'mid', elec: 1 }, { t: [.18, .3], box: [20, -230, 80, 160], dmg: 4, stun: .3, kb: [60, 0], type: 'mid', elec: 1 }, { t: [.31, .42], box: [20, -230, 90, 160], dmg: 6, stun: .5, kb: [520, -200], type: 'mid', elec: 1, knock: 1 }],
          ev: [[0, (f) => { f.vx = f.dir * 1150; f.ghost = .5; SFX.play('dash'); }], [.42, (f) => { f.vx = f.dir * 120; }]], slide: 1 }),
        // Onda de choque: bate o pé no chão (no ar: mergulha e bate)
        down: N({ dur: .62, cd: 1.6, special: 1, k: [[0, P({ ff: [30, -76], hy: 124, fa: [1.3, 1.4], ba: [1.1, 1.5], lean: -.05 })], [.22, P({ ff: [30, -76], hy: 124, fa: [1.3, 1.4], ba: [1.1, 1.5] })], [.27, P({ ff: [34, 0], hy: 96, lean: .25, fa: [.5, .5], ba: [.3, .5] })], [.62, IDLE]],
          ev: [[0, f => { if (!f.onGround) { f.vy = 1700; f.vx = 0; f.flyT = 0; } }], [.27, (f, G) => { if (!f.onGround) return; G.shoot(f, { x: f.x + f.dir * 50, y: GROUND - 28, vx: 640, w: 60, h: 56, dmg: 12, kind: 'wave', type: 'low', knock: 1, stun: .6, life: 1.6, elec: 1 }); G.shake(10); SFX.play('stomp'); G.ring(f.x + f.dir * 30, GROUND, '#8fe3ff'); }]] }),
        gust: N({ dur: .5, cd: 1.2, special: 1, k: [[0, P({ fa: [2.5, .3], ba: [2.2, .4], lean: -.1 })], [.16, P({ fa: [1.5, .1], ba: [1.3, .1], lean: .2, ff: [36, 0] })], [.5, IDLE]],
          ev: [[.16, (f, G) => { G.shoot(f, { x: f.x + f.dir * 70, y: f.y - 150, vx: 760, w: 90, h: 200, dmg: 4, kind: 'wind', push: 900, stun: .4, life: .7, eats: 1 }); SFX.play('wind'); }]] }),
        super: N({ dur: .9, super: 1, k: [[0, P({ fa: [1.2, 1.2], ba: [1, 1.3] })], [.3, P({ fa: [2.95, .1], ba: [2.75, .2], head: -.35, lean: -.12 })], [.9, P({ fa: [2.95, .1], ba: [2.75, .2], head: -.35 })]],
          ev: [[.3, (f, G) => G.storm(f)]] }),
      }),
    },
    chloe: {
      id: 'chloe', name: 'Chloe', title: 'Filha de Zeus · espada e braceletes', hp: 100, walk: 255, back: 225,
      face: 'img/chloe-rosto.webp', photo: 'img/chloe.webp', flySpeed: 470, flyK: 3.2, flyTime: 5.5, buff: 'Ajudinha do Oliver',
      moves: Object.assign({}, COMMON, {
        punch1: N({ dur: .32, k: [[0, P({ fa: [.9, 2.5], sw: .9, lean: -.05 })], [.08, P({ fa: [1.62, .02], sw: 0, lean: .2, ff: [34, 0] })], [.18, P({ fa: [1.62, .02], sw: 0, lean: .2, ff: [34, 0] })], [.32, IDLE]],
          hits: [{ t: [.08, .16], box: [40, -240, 150, 50], dmg: 7, stun: .3, kb: [180, 0], type: 'mid' }], chain: 'punch2', key: 'pun', cancel: .14, sfx: 'slash', trail: 1 }),
        punch2: N({ dur: .36, k: [[0, P({ fa: [.3, .2], sw: .1, lean: .15 })], [.09, P({ fa: [2.8, .1], sw: 0, lean: -.05, ff: [34, 0] })], [.2, P({ fa: [2.8, .1], sw: 0, ff: [34, 0] })], [.36, IDLE]],
          hits: [{ t: [.09, .17], box: [30, -330, 130, 200], dmg: 8, stun: .35, kb: [160, -380], type: 'mid' }], chain: 'punch3', key: 'pun', cancel: .16, sfx: 'slash', trail: 1 }),
        punch3: N({ dur: .55, k: [[0, P({ fa: [3, .4], sw: .3, lean: -.1 })], [.16, P({ fa: [1.25, .2], sw: 0, lean: .38, ff: [48, 0], hx: 12 })], [.34, P({ fa: [1.25, .2], sw: 0, lean: .38, ff: [48, 0], hx: 12 })], [.55, IDLE]],
          hits: [{ t: [.16, .24], box: [30, -300, 160, 260], dmg: 12, stun: .55, kb: [520, -200], type: 'mid', knock: 1 }], ev: [[.16, (f, G) => G.shake(6)]], sfx: 'slash', trail: 1 }),
        jpunch: N({ dur: .42, air: 1, k: [[0, P({ hy: 120, fa: [3, .3], sw: .2, ff: [24, -50], bf: [-16, -32] })], [.08, P({ hy: 120, fa: [1.2, .2], sw: 0, lean: .3, ff: [24, -50], bf: [-16, -32] })], [.42, P({ hy: 120, fa: [1.2, .2], sw: 0, lean: .3, ff: [24, -50], bf: [-16, -32] })]],
          hits: [{ t: [.08, .3], box: [20, -230, 140, 150], dmg: 9, stun: .38, kb: [220, 0], type: 'air' }], sfx: 'slash', trail: 1 }),
        // Rajada dos braceletes
        proj: N({ dur: .48, cd: 1, special: 1, k: [[0, P({ fa: [1.25, 1.75], ba: [1.3, 1.65], sw: -1.3 })], [.16, P({ fa: [1.55, .05], ba: [1.5, .1], sw: -1.3, lean: .15, ff: [36, 0] })], [.48, IDLE]],
          ev: [[0, f => { f.charge = .3; }], [.16, (f, G) => { const h = f.hand(); G.shoot(f, { x: h.x + f.dir * 20, y: h.y, vx: 720, w: 60, h: 60, dmg: 11, elec: 1, kind: 'blast' }); SFX.play('zap'); }]] }),
        // Investida aérea com a espada
        dash: N({ dur: .55, cd: 1.3, special: 1, noGrav: 1, k: [[0, P({ lean: .2, fa: [2.6, .3], sw: .2, hy: 120 })], [.1, P({ lean: 1, fa: [1.65, 0], sw: 0, hy: 120, ff: [-60, -60], bf: [-80, -40], head: -.8 })], [.55, P({ lean: 1, fa: [1.65, 0], sw: 0, hy: 120, ff: [-60, -60], bf: [-80, -40], head: -.8 })]],
          hits: [{ t: [.12, .4], box: [40, -200, 160, 70], dmg: 13, stun: .5, kb: [560, -260], type: 'mid', knock: 1 }],
          ev: [[0, (f) => { f.vy = f.onGround ? -260 : -40; f.onGround = false; f.y -= 2; }], [.1, (f) => { f.vx = f.dir * 950; f.vy = f.onGround ? 0 : 20; f.ghost = .45; SFX.play('dash'); }], [.42, f => { f.vx = f.dir * 150; }]], slide: 1, trail: 1 }),
        // Choque dos braceletes: explosão ao redor
        down: N({ dur: .7, cd: 1.6, special: 1, noGrav: 1, k: [[0, P({ fa: [1.15, 1.75], ba: [1.25, 1.65], sw: -1.4, lean: -.05 })], [.25, P({ fa: [1.15, 1.75], ba: [1.25, 1.65], sw: -1.4 })], [.3, P({ fa: [1.75, .3], ba: [1.75, .2], sw: -1.4, lean: .1 })], [.7, IDLE]],
          hits: [{ t: [.3, .4], circle: [0, -170, 190], dmg: 14, stun: .6, kb: [620, -300], type: 'mid', elec: 1, knock: 1, chip: .15 }],
          ev: [[0, f => { f.charge = .3; f.vy = 0; }], [.3, (f, G) => { G.burst(f.x, f.y - 170, 190, '#ffe27a'); G.shake(12); SFX.play('clang'); SFX.play('thunder'); G.clearProj(f, f.x, f.y - 170, 230); }]] }),
        gust: N({ dur: .5, cd: 1.2, special: 1, k: [[0, P({ fa: [2.6, .2], ba: [2.3, .4], sw: .2, lean: -.1 })], [.14, P({ fa: [1.4, .1], ba: [1.2, .1], lean: .2, sw: 0, ff: [36, 0] })], [.5, IDLE]],
          ev: [[.14, (f, G) => { G.shoot(f, { x: f.x + f.dir * 70, y: f.y - 150, vx: 900, w: 90, h: 210, dmg: 4, kind: 'wind', push: 1000, stun: .4, life: .6, eats: 1 }); SFX.play('wind'); }]] }),
        super: N({ dur: 1.1, super: 1, k: [[0, P({ fa: [2.9, -.5], ba: [2.8, .5], sw: -1.2, head: -.3 })], [.5, P({ fa: [2.9, -.5], ba: [2.8, .5], sw: -1.2, head: -.3 })], [.58, P({ fa: [1.6, 0], ba: [1.55, .05], sw: -1.4, lean: .2, ff: [40, 0] })], [1.1, IDLE]],
          ev: [[0, f => { f.charge = .6; }], [.58, (f, G) => G.beam(f)]] }),
      }),
    },
  };

  // ---------- utilidades ----------
  const lerp = (a, b, t) => a + (b - a) * t;
  function lerpPose(a, b, t) {
    const o = {};
    for (const k in b) {
      const va = a[k] === undefined ? b[k] : a[k], vb = b[k];
      o[k] = Array.isArray(vb) ? [lerp(va[0], vb[0], t), lerp(va[1], vb[1], t)] : lerp(va, vb, t);
    }
    return o;
  }
  function samplePose(frames, t) {
    if (t <= frames[0][0]) return frames[0][1];
    for (let i = 1; i < frames.length; i++) {
      if (t <= frames[i][0]) {
        const [t0, a] = frames[i - 1], [t1, b] = frames[i];
        const u = (t - t0) / Math.max(.0001, t1 - t0);
        return lerpPose(a, b, u * u * (3 - 2 * u));
      }
    }
    return frames[frames.length - 1][1];
  }

  // ---------- lutador ----------
  class Fighter {
    constructor(def, side, ctrl) {
      this.def = def; this.side = side; this.ctrl = ctrl; // ctrl: 'human' | 'cpu'
      this.alt = false;
      this.reset(side ? 1500 : 400);
    }
    reset(x) {
      Object.assign(this, {
        x, y: GROUND, vx: 0, vy: 0, dir: this.side ? -1 : 1, onGround: true,
        hp: this.def.hp, lagHp: this.def.hp, meter: this.meter || 0, state: 'intro', st: 0, t: Math.random() * 9,
        move: null, mt: 0, hitSet: new Set(), stun: 0, cd: {}, buf: {}, prev: {}, flyT: 0, flash: 0, ghost: 0, ghosts: [],
        buffUsed: false, buffT: 0, armor: 0, armorIn: 1, shield: 0, shieldG: 100, shieldIdle: 0, blockStart: -9, blocking: false,
        combo: 0, charge: 0, swordTrail: null, hairBend: 0, lastTap: { l: -9, r: -9 }, juggle: 0, dmgMul: 1, finisher: false,
      });
      this.pose = Object.assign({}, IDLE);
    }
    get isCpu() { return this.ctrl === 'cpu'; }
    hand() { const k = DRAW.skel(this.pose); return { x: this.x + k.fa.h.x * this.dir, y: this.y + k.fa.h.y }; }
    hurtbox() {
      if (['down', 'getup', 'dead', 'intro'].includes(this.state)) return null;
      const crouch = this.state === 'crouch' || this.state === 'cblock' || (this.move && this.move.crouch && this.mt < .1);
      if (this.state === 'fly' || (this.move && this.move.noGrav && !this.onGround)) return { x: this.x - 40, y: this.y - 240, w: 80, h: 200 };
      return crouch ? { x: this.x - 34, y: this.y - 175, w: 68, h: 175 } : { x: this.x - 30, y: this.y - 280, w: 60, h: 280 };
    }
    actionable() { return ['idle', 'walk', 'crouch', 'jump', 'fly', 'block', 'cblock'].includes(this.state); }
    start(name, G) {
      const m = this.def.moves[name];
      if (!m) return false;
      if (m.cd && (this.cd[name] || 0) > 0) return false;
      if (name === 'proj' && G.proj.some(p => p.owner === this && (p.kind === 'bolt' || p.kind === 'blast'))) return false;
      if (m.cd) this.cd[name] = m.cd;
      this.flip = false; this.move = m; this.moveName = name; this.mt = 0; this.hitSet = new Set(); this.evDone = 0;
      this.state = 'attack';
      if (m.sfx) SFX.play(m.sfx);
      if (m.special && this.ctrl) G.callout(this, MOVE_NAMES[this.def.id][name]);
      if (m.super) { this.meter = 0; G.superFlash(this); G.callout(this, MOVE_NAMES[this.def.id].super, true); }
      return true;
    }
    endMove() {
      this.move = null; this.swordTrail = null;
      if (!this.onGround) this.state = this.flyT > 0 ? 'fly' : 'jump';
      else this.state = 'idle';
    }

    update(dt, inp, opp, G) {
      this.t += dt; this.st += dt;
      for (const k in this.cd) this.cd[k] -= dt;
      for (const k in this.buf) this.buf[k] -= dt;
      this.flash -= dt; this.ghost -= dt; this.charge -= dt;
      if (this.buffT > 0) { this.buffT -= dt; if (this.buffT <= 0) G.callout(this, 'A bênção se apaga'); }
      if (this.armorIn < 1) this.armorIn = Math.min(1, this.armorIn + dt * 1.6);
      this.dmgMul = this.buffT > 0 ? 1.3 : 1;
      this.lagHp = this.lagHp > this.hp ? Math.max(this.hp, this.lagHp - dt * 22) : this.hp;

      // entradas: borda (aperto) e buffer curto
      const press = {};
      for (const k of ['pun', 'kic', 'pow', 'def', 'sup', 'u', 'l', 'r', 'd']) { press[k] = inp[k] && !this.prev[k]; if (press[k]) this.buf[k] = .14; }
      const fwd = this.dir > 0 ? inp.r : inp.l, back = this.dir > 0 ? inp.l : inp.r;
      // dois toques para correr (Benjamin dispara)
      let dashDir = 0;
      for (const k of ['l', 'r']) if (press[k]) { if (this.t - this.lastTap[k] < .25) dashDir = k === 'r' ? 1 : -1; this.lastTap[k] = this.t; }
      this.prev = Object.assign({}, inp);
      this.holdBack = back; this.holdDef = inp.def; this.holdDown = inp.d;
      if (press.def) this.blockStart = this.t;
      const want = k => (this.buf[k] || 0) > 0;
      const use = k => { this.buf[k] = 0; };

      // bênçãos com pouca vida
      if (!this.buffUsed && this.hp > 0 && this.hp <= this.def.hp * .4 && G.fighting()) {
        this.buffUsed = true;
        if (this.def.id === 'benjamin') { this.buffT = 15; SFX.play('buff'); G.callout(this, 'Bênção de Eloise!', true); G.ring(this.x, this.y - 330, '#ffd34a'); }
        else { this.armor = 35; this.armorIn = 0; SFX.play('armor'); G.callout(this, 'Ajudinha do Oliver!', true); }
      }

      const canAct = G.fighting();
      // escudo de penas (Benjamin)
      if (this.def.id === 'benjamin') {
        if (this.state === 'shield') {
          this.shieldG -= dt * 26; this.shieldIdle = 0;
          if (this.hp < this.def.hp) { this.hp = Math.min(this.def.hp, this.hp + dt * 7); this.lagHp = this.hp; if (Math.random() < dt * 6) G.text(this.x, this.y - 300, '+', '#7dffb0'); }
          if (!inp.def || this.shieldG <= 0 || !canAct) { this.state = 'idle'; this.shieldIdle = 0; }
        } else {
          this.shieldIdle += dt;
          if (this.shieldIdle > 1) this.shieldG = Math.min(100, this.shieldG + dt * 14);
        }
      }

      // ----- decisões -----
      if (canAct && this.actionable()) {
        const air = !this.onGround;
        const dirIn = inp.u ? 'u' : inp.d ? 'd' : fwd ? 'f' : back ? 'b' : '';
        if (want('sup') && this.meter >= 100) { use('sup'); this.start('super', G); }
        else if (want('pow')) {
          use('pow');
          if (this.def.id === 'benjamin' && inp.def && !air) {
            if (this.shieldG > 15) { this.state = 'shield'; this.vx = 0; SFX.play('shield'); G.callout(this, 'Escudo de penas!'); }
          } else if (dirIn === 'u') {
            if (this.state === 'fly') { this.flyT = 0; this.state = 'jump'; }
            else if ((this.cd.fly || 0) <= 0) { this.state = 'fly'; this.flyT = this.def.flyTime; this.onGround = false; this.vy = -200; this.y -= 4; this.cd.fly = 2.5; SFX.play('wind'); G.callout(this, 'Voo'); }
          } else if (dirIn === 'd') this.start('down', G);
          else if (dirIn === 'f') this.start('dash', G);
          else if (dirIn === 'b' && !air) this.start('gust', G);
          else this.start('proj', G);
        }
        else if (want('pun')) { use('pun'); this.start(air ? 'jpunch' : inp.d ? 'uppercut' : 'punch1', G); }
        else if (want('kic')) { use('kic'); this.start(air ? 'jkick' : inp.d ? 'sweep' : 'kick1', G); }
      } else if (this.state === 'attack' && this.move && this.move.chain && want(this.move.key) && this.mt >= this.move.cancel) {
        use(this.move.key); const n = this.move.chain; this.move = null; this.start(n, G);
      }

      // ----- movimento por estado -----
      const s = this.state;
      if (canAct && ['idle', 'walk', 'crouch', 'block', 'cblock'].includes(s) && this.onGround) {
        if (inp.u) { // pulo
          this.state = 'jump'; this.onGround = false; this.vy = -930; this.airT = 0; this.flip = fwd && Math.random() < .7;
          this.vx = fwd ? this.dir * 300 : back ? -this.dir * 260 : 0; SFX.play('whoosh');
        } else if (inp.def) { this.state = inp.d ? 'cblock' : 'block'; this.vx = 0; }
        else if (inp.d) { this.state = 'crouch'; this.vx = 0; }
        else if (dashDir) {
          const ben = this.def.id === 'benjamin';
          this.start('__run', G);
          this.vx = dashDir * (ben ? 1300 : 700); this.ghost = ben ? .35 : .15; SFX.play('dash');
        } else if (fwd || back) { this.state = 'walk'; this.vx = fwd ? this.dir * this.def.walk : -this.dir * this.def.back; }
        else { this.state = 'idle'; this.vx = 0; }
      }
      if (this.state === 'fly') {
        this.flyT -= dt;
        const sp = this.def.flySpeed * (this.buffT > 0 ? 1.15 : 1);
        const tx = canAct ? ((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * sp : 0, ty = canAct ? ((inp.d ? 1 : 0) - (inp.u ? 1 : 0)) * sp * .8 : 0;
        const k = Math.min(1, dt * this.def.flyK);
        this.vx += (tx - this.vx) * k; this.vy += (ty - this.vy) * k;
        if (this.def.id === 'chloe') this.vy += Math.sin(this.t * 4) * 18 * dt * 10;
        if (this.flyT <= 0) this.state = 'jump';
        if (this.y < 300) { this.y = 300; this.vy = Math.max(0, this.vy); }
      }

      // ----- golpe em andamento -----
      if (this.state === 'attack' && this.move) {
        const m = this.move;
        this.mt += dt;
        while (this.evDone < m.ev.length && this.mt >= m.ev[this.evDone][0]) { m.ev[this.evDone][1](this, G); this.evDone++; }
        if (m.trail) {
          const k = DRAW.skel(this.pose), a = k.fa.a2 + (this.pose.sw || 0);
          const tip = { x: k.fa.h.x + Math.sin(a) * 112, y: k.fa.h.y + Math.cos(a) * 112 };
          (this.swordTrail = this.swordTrail || []).push(tip); if (this.swordTrail.length > 5) this.swordTrail.shift();
        }
        for (let i = 0; i < m.hits.length; i++) {
          const h = m.hits[i];
          if (this.hitSet.has(i) || this.mt < h.t[0] || this.mt > h.t[1]) continue;
          const hb = opp.hurtbox(); if (!hb) continue;
          let hitIt = false;
          if (h.circle) {
            const cx = this.x + h.circle[0] * this.dir, cy = this.y + h.circle[1], r = h.circle[2];
            const nx = Math.max(hb.x, Math.min(cx, hb.x + hb.w)), ny = Math.max(hb.y, Math.min(cy, hb.y + hb.h));
            hitIt = Math.hypot(nx - cx, ny - cy) < r;
          } else {
            const bx = this.dir > 0 ? this.x + h.box[0] : this.x - h.box[0] - h.box[2];
            const by = this.y + h.box[1];
            hitIt = bx < hb.x + hb.w && bx + h.box[2] > hb.x && by < hb.y + hb.h && by + h.box[3] > hb.y;
          }
          if (hitIt) { this.hitSet.add(i); G.hit(this, opp, h, h.circle ? null : { x: this.dir > 0 ? Math.min(this.x + h.box[0] + h.box[2], hb.x + 10) : Math.max(this.x - h.box[0] - h.box[2], hb.x + hb.w - 10), y: Math.max(hb.y + 20, this.y + h.box[1] + h.box[3] / 2) }); }
        }
        if (m.slide) { /* velocidade definida pelos eventos */ } else if (this.onGround) this.vx *= Math.pow(.001, dt);
        if (this.mt >= m.dur) this.endMove();
        else if (m.air && this.onGround) this.endMove();
      }

      // ----- atordoado / caído -----
      if (this.state === 'hit' || this.state === 'blockstun') {
        this.stun -= dt; if (this.onGround) this.vx *= Math.pow(.002, dt);
        if (this.stun <= 0) this.state = this.onGround ? 'idle' : 'jump';
      }
      if (this.state === 'down') { this.vx *= Math.pow(.0005, dt); if (this.st > .8 && this.hp > 0) { this.state = 'getup'; this.st = 0; } }
      if (this.state === 'getup' && this.st > .35) this.state = 'idle';

      // ----- física -----
      const noGrav = this.noGravT > 0 || this.state === 'fly' || this.state === 'shield' || (this.state === 'attack' && this.move && this.move.noGrav);
      if (!this.onGround && !noGrav) this.vy += GRAV * dt;
      this.x += this.vx * dt; this.y += this.vy * dt;
      if (this.y >= GROUND) {
        if (!this.onGround) {
          if (this.state === 'airhit') { this.state = this.hp > 0 ? 'down' : 'dead'; this.st = 0; this.vy = 0; G.shake(6); SFX.play('land'); G.dust(this.x); }
          else if (this.state === 'jump') { this.state = 'idle'; SFX.play('land'); this.land = .2; this.flip = false; }
          else if (this.state === 'fly') { this.state = 'idle'; this.flyT = 0; this.land = .2; }
          else if (this.state === 'attack' && this.move && this.move.noGrav && this.moveName === 'dash') { this.vy = 0; }
          if (this.state === 'dead') this.vx *= .3;
        }
        this.y = GROUND; this.vy = 0; this.onGround = true;
        if (this.state === 'jump') this.state = 'idle';
      } else if (this.y < GROUND - 1) this.onGround = false;
      if (this.state === 'dead' && this.onGround) this.vx *= Math.pow(.001, dt);

      // virar para o oponente
      if (['idle', 'walk', 'crouch', 'block', 'cblock', 'fly', 'intro', 'dizzy'].includes(this.state) && Math.abs(opp.x - this.x) > 10) this.dir = opp.x > this.x ? 1 : -1;

      // fantasmas de velocidade
      this.ghostTick = (this.ghostTick || 0) - dt;
      if (this.ghost > 0 && this.ghostTick <= 0) { this.ghostTick = .035; this.ghosts.push({ x: this.x, y: this.y, pose: Object.assign({}, this.pose), dir: this.dir, a: .5 }); }
      this.ghosts.forEach(g => g.a -= dt * 2.6); this.ghosts = this.ghosts.filter(g => g.a > 0);

      // cabelo da Chloe segue o movimento
      const hbT = this.state === 'fly' ? 70 : Math.max(-10, Math.min(40, this.vx * this.dir * .05 + (this.onGround ? 0 : 15)));
      this.hairBend += (hbT - this.hairBend) * Math.min(1, dt * 6);

      this.updatePose(dt, inp);
    }

    updatePose(dt) {
      const id = this.def.id; let target, w = 20;
      const T = this.t;
      switch (this.state) {
        case 'attack':
          if (this.moveName === '__run') {
            const ph = T * 26;
            target = P({ lean: .5, fa: [.4 + Math.sin(ph) * .9, 1.7], ba: [-.3 - Math.sin(ph) * .9, 1.6], ff: [30 + Math.sin(ph) * 36, -Math.max(0, Math.cos(ph)) * 26], bf: [-30 - Math.sin(ph) * 36, -Math.max(0, -Math.cos(ph)) * 26], hy: 110, head: -.35 });
            w = 40; break;
          }
          target = samplePose(this.move.k, this.mt); w = 42; break;
        case 'walk': {
          const sgn = this.vx * this.dir > 0 ? 1 : -1, ph = T * 9 * sgn, s1 = Math.sin(ph), c1 = Math.cos(ph);
          target = P({
            ff: [20 + s1 * 24, -Math.max(0, c1) * 14], bf: [-20 - s1 * 24, -Math.max(0, -c1) * 14],
            hy: 115 + Math.abs(c1) * 4, lean: .1 + Math.abs(s1) * .02, head: -.02,
            fa: [.55 - s1 * .22, 2.05 + s1 * .1], ba: [.35 + s1 * .22, 2.25 - s1 * .1], hx: s1 * 2,
          }); w = 24; break;
        }
        case 'crouch': target = Object.assign({}, POSES.crouch, { hy: POSES.crouch.hy + Math.sin(T * 3) * 1.5 }); w = 26; break;
        case 'jump': target = this.flip ? P({ hy: 112, ff: [26, -70], bf: [6, -58], fa: [1.6, 1.8], ba: [1.3, 1.9], lean: .45, head: .3 }) : POSES.jump; w = 22; break;
        case 'block': case 'blockstun': target = POSES.block; w = 34; break;
        case 'cblock': target = POSES.cblock; w = 34; break;
        case 'hit': target = POSES.hit; w = 34; break;
        case 'airhit': target = POSES.airhit; w = 18; break;
        case 'down': case 'dead': target = POSES.down; w = 14; break;
        case 'getup': target = POSES.getup; w = 18; break;
        case 'fly': target = Object.assign({}, FLY[id], { hy: FLY[id].hy + Math.sin(T * 4) * 4, lean: FLY[id].lean + this.vx * this.dir * .0004, head: FLY[id].head + Math.sin(T * 2) * .05 }); w = id === 'chloe' ? 9 : 16; break;
        case 'shield': target = POSES.shield; w = 22; break;
        case 'dizzy': target = Object.assign({}, POSES.dizzy, { lean: Math.sin(T * 3) * .15, hx: Math.sin(T * 3) * 6, head: .25 + Math.sin(T * 2.3) * .2 }); w = 10; break;
        case 'win': target = Object.assign({}, WIN[id], { hy: WIN[id].hy + Math.sin(T * 2.5) * 2 }); w = 7; break;
        case 'intro': target = Object.assign({}, INTRO[id], { hy: INTRO[id].hy + Math.sin(T * 3) * 2 }); w = 12; break;
        default: {
          const b = Math.sin(T * 3.2), b2 = Math.sin(T * 1.3);
          target = Object.assign({}, IDLE, { hy: IDLE.hy + b * 2.5, lean: IDLE.lean + b * .015, head: -b * .02, hx: b2 * 2.5,
            fa: [IDLE.fa[0] + b * .05, IDLE.fa[1] - b * .04], ba: [IDLE.ba[0] - b * .04, IDLE.ba[1] + b * .05] });
          w = 16;
        }
      }
      if (id === 'chloe' && this.state !== 'attack' && !['fly', 'win', 'intro'].includes(this.state)) target = Object.assign({}, target, { sw: target.sw === undefined ? .4 : target.sw });
      // aterrissagem: o corpo afunda e volta
      if (this.land > 0) { this.land -= dt; target = Object.assign({}, target, { hy: target.hy - 26 * Math.sin(Math.min(1, this.land / .2) * Math.PI) }); }
      // mola amortecida em cada parâmetro: movimento contínuo, sem trancos
      const pv = this.pv || (this.pv = {}), out = {};
      const e = Math.exp(-w * dt);
      const step = (x, v, t) => { const y = x - t, nx = t + (y + (v + w * y) * dt) * e, nv = (v - (v + w * y) * w * dt) * e; return [nx, nv]; };
      for (const key in target) {
        const tv = target[key], cur = this.pose[key] === undefined ? tv : this.pose[key];
        if (Array.isArray(tv)) {
          const v = pv[key] || [0, 0], a = step(cur[0], v[0], tv[0]), b = step(cur[1], v[1], tv[1]);
          out[key] = [a[0], b[0]]; pv[key] = [a[1], b[1]];
        } else { const r = step(cur, pv[key] || 0, tv); out[key] = r[0]; pv[key] = r[1]; }
      }
      // cambalhota no pulo para frente
      if (this.state === 'jump' && this.flip) { this.airT += dt; const u = Math.min(1, this.airT / .6); out.rot = (u * u * (3 - 2 * u)) * Math.PI * 2; pv.rot = 0; }
      else if (Math.abs(out.rot || 0) > 3 && this.state !== 'down' && this.state !== 'dead') { out.rot = 0; pv.rot = 0; }
      this.pose = out;
    }
    kick(key, amt) { const pv = this.pv || (this.pv = {}); pv[key] = (pv[key] || 0) + amt; }
  }

  const MOVE_NAMES = {
    benjamin: { proj: 'Raio', dash: 'Investida veloz', down: 'Onda de choque', gust: 'Rajada de vento', super: 'Tempestade!' },
    chloe: { proj: 'Rajada dos braceletes', dash: 'Investida aérea', down: 'Choque dos braceletes', gust: 'Rajada de vento', super: 'Choque catastrófico!' },
  };
  CHARS.benjamin.moves.__run = N({ dur: .3, k: [[0, IDLE]], slide: 1 });
  CHARS.chloe.moves.__run = N({ dur: .22, k: [[0, IDLE]], slide: 1 });

  return { CHARS, Fighter, POSES, IDLE, GROUND };
})();
