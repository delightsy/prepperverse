// CPU: lê a distância, os golpes e os projéteis do oponente e decide.
window.AI = (() => {
  const LV = [
    { react: .42, block: .25, aggr: .45, special: .25, combo: .3, jump: .25 },
    { react: .24, block: .55, aggr: .65, special: .4, combo: .6, jump: .5 },
    { react: .12, block: .82, aggr: .85, special: .55, combo: .9, jump: .75 },
  ];
  class Brain {
    constructor(level) { this.lv = LV[level] || LV[1]; this.timer = 0; this.hold = {}; this.taps = []; this.seen = null; this.blockT = 0; this.walk = 0; this.walkDir = ''; }
    tap(k, delay = 0) { this.taps.push({ k, t: delay, on: 0 }); }
    read(dt, me, opp, G) {
      const lv = this.lv, inp = { l: 0, r: 0, u: 0, d: 0, pun: 0, kic: 0, pow: 0, def: 0, sup: 0 };
      const fwd = me.dir > 0 ? 'r' : 'l', back = me.dir > 0 ? 'l' : 'r';
      const dist = Math.abs(opp.x - me.x);
      const R = Math.random;

      // golpe final
      if (G.phase === 'finish' && G.winnerF === me) {
        this.timer -= dt;
        if (this.timer <= 0) { this.timer = .8 + R() * .6; if (R() < .4 + lv.aggr * .5) this.tap('sup'); }
      } else if (G.fighting()) {
        // ameaças
        const oppAtk = opp.state === 'attack' && opp.move && opp.move.hits.length && opp.mt < (opp.move.hits[0].t[1]);
        if (oppAtk && dist < 330 && this.seen !== opp.move) {
          this.seen = opp.move;
          if (R() < lv.block) { this.blockT = .45; this.blockLow = opp.move.hits[0].type === 'low'; }
        }
        const near = me.def.id === 'chloe' ? 190 : 420;
        const incoming = G.proj.find(p => p.owner !== me && Math.sign(p.vx) === Math.sign(me.x - p.x) && Math.abs(p.x - me.x) < (p.kind === 'wave' ? 420 : near));
        if (incoming && this.seen !== incoming) {
          this.seen = incoming;
          const r = R();
          if (incoming.kind === 'wave' && r < lv.jump) this.hold.u = .12;
          else if (me.def.id === 'chloe' && incoming.kind !== 'wind' && r < lv.block * .8) { this.blockT = .3; this.blockLow = false; }
          else if (r < lv.block) { this.blockT = .4; this.blockLow = incoming.kind === 'wave'; }
          else if (r < lv.block + lv.jump * .3) this.hold.u = .1;
        }
        if (this.blockT > 0) {
          this.blockT -= dt;
          inp.def = 1;
          if (this.blockLow) inp.d = 1;
        }
        // decidir
        this.timer -= dt;
        if (this.timer <= 0 && this.blockT <= 0 && me.actionable()) {
          this.timer = lv.react * (.6 + R() * .8);
          const r = R();
          const hpLow = me.hp < me.def.hp * .45;
          if (me.meter >= 100 && r < lv.special + .2) this.tap('sup');
          else if (me.def.id === 'benjamin' && hpLow && me.shieldG > 70 && dist > 380 && r < .35) { this.hold.def = 1.2; this.tap('pow', .02); }
          else if (me.state === 'fly') {
            if (r < .5) this.tap('pow'); else if (r < .7) { this.hold[fwd] = .2; this.tap('pun', .1); } else { this.hold.d = .5; }
          } else if (dist > 520) {
            if (r < lv.special) this.tap('pow');
            else if (r < lv.special + .12 && (me.cd.fly || 0) <= 0) { this.hold.u = .05; this.tap('pow'); }
            else { this.walk = .5 + R() * .5; this.walkDir = fwd; }
          } else if (dist > 230) {
            if (r < lv.special * .9) { this.hold[fwd] = .06; this.tap('pow'); }
            else if (r < lv.special * 1.4) { this.hold.d = .06; this.tap('pow'); }
            else if (r < lv.special * 1.4 + .15) this.tap('pow');
            else if (r < .8) { this.walk = .3 + R() * .4; this.walkDir = fwd; }
            else { this.hold.u = .1; this.hold[fwd] = .3; this.tap('kic', .25); }
          } else {
            if (r < lv.aggr) {
              const c = R();
              if (c < .45) { this.tap('pun'); if (R() < lv.combo) { this.tap('pun', .16); if (R() < lv.combo) this.tap('pun', .34); } }
              else if (c < .62) { this.tap('kic'); if (R() < lv.combo) this.tap('kic', .22); }
              else if (c < .74) { this.hold.d = .12; this.tap('kic', .03); }
              else if (c < .84) { this.hold.d = .12; this.tap('pun', .03); }
              else if (me.def.id === 'chloe') { this.hold.d = .06; this.tap('pow'); }
              else { this.hold[back] = .06; this.tap('pow'); }
            } else { this.walk = .25; this.walkDir = R() < .6 ? back : fwd; }
          }
        }
        if (this.walk > 0) { this.walk -= dt; if (this.blockT <= 0) inp[this.walkDir] = 1; }
      }
      // teclas seguradas e toques
      for (const k in this.hold) { if (this.hold[k] > 0) { inp[k] = 1; this.hold[k] -= dt; } }
      for (const t of this.taps) { t.t -= dt; if (t.t <= 0) { if (t.on === 0) { inp[t.k] = 1; t.on = 1; } else t.on = 2; } }
      this.taps = this.taps.filter(t => t.on < 2);
      return inp;
    }
  }
  return { Brain };
})();
