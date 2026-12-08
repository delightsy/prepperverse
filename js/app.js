/* =========================================================
   PREPPERVERSE — app
   Intro "Prepperverse Original" → "Quem está assistindo?" → boas-vindas
   ========================================================= */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BRAND_BLUE = '#2aa8ff';

  /* ---------------------------------------------------------
     Ícones (personagens recortados que "vazam" do círculo)
     src  → figura já posicionada (canvas 140% × 150% do círculo)
     mask → onde a figura pode aparecer (círculo + o que vaza)
     mood → animação contínua da figura
     --------------------------------------------------------- */
  const AVATARS = {
    amber:  { label: 'Amber',  src: 'assets/avatars/amber.png',  mask: 'assets/avatars/amber-mask.png',  mood: 'sway' },
    pam:    { label: 'Pam',    src: 'assets/avatars/pam.png',    mask: 'assets/avatars/pam-mask.png',    mood: 'reach' },
    cheuro: { label: 'Cheuro', src: 'assets/avatars/cheuro.png', mask: 'assets/avatars/cheuro-mask.png', mood: 'turn' },
  };
  Object.values(AVATARS).forEach(a => { new Image().src = a.src; });

  /* ---------------------------------------------------------
     Perfis
     --------------------------------------------------------- */
  const DEFAULT_PROFILES = [
    { id: 'amber',  name: 'Amber',  color: '#ffb547', avatar: 'amber' },
    { id: 'zee',    name: 'Zee',    color: '#4cc9ff', avatar: null },
    { id: 'cheuro', name: 'Cheuro', color: '#a78bfa', avatar: 'cheuro' },
    { id: 'merlin', name: 'Merlin', color: '#3ee0a8', avatar: null },
    { id: 'pam',    name: 'Pam',    color: '#ff7ab6', avatar: 'pam' },
    { id: 'meli',   name: 'Meli',   color: '#ff8a5b', avatar: null },
  ];
  const PALETTE = ['#ffb547', '#4cc9ff', '#a78bfa', '#3ee0a8', '#ff7ab6', '#ff8a5b', '#f5e05a', '#7aa2ff'];
  const STORE_KEY = 'prepperverse.profiles.v2';
  const OLD_KEY = 'prepperverse.profiles.v1';

  const valid = raw => Array.isArray(raw) && raw.every(p => p && typeof p.name === 'string');
  // o segundo "Zee" da lista original passou a ser Meli
  const fixMeli = p => (p.id === 'zee-2' && p.name === 'Zee' ? { ...p, id: 'meli', name: 'Meli' } : p);
  const store = {
    load() {
      try {
        const raw = JSON.parse(localStorage.getItem(STORE_KEY));
        if (valid(raw)) return raw.map(fixMeli).map(p => ({ ...p, avatar: AVATARS[p.avatar] ? p.avatar : null }));
        // migra a versão anterior: mantém edições e aplica os novos ícones padrão
        const old = JSON.parse(localStorage.getItem(OLD_KEY));
        if (valid(old)) {
          const list = old.map(fixMeli).map(p => {
            const def = DEFAULT_PROFILES.find(d => d.id === p.id);
            return { ...p, avatar: def ? def.avatar : null };
          });
          this.save(list);
          return list;
        }
      } catch (_) { /* ignora */ }
      return DEFAULT_PROFILES.map(p => ({ ...p }));
    },
    save(list) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (_) { /* ignora */ }
    },
  };

  /* ---------------------------------------------------------
     Campo de estrelas (canvas) — compartilhado por todas as telas
     --------------------------------------------------------- */
  const stars = (() => {
    const canvas = $('#stars');
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, list = [];
    let speed = 0.07, target = 0.07;
    let mx = 0, my = 0, smx = 0, smy = 0;
    const tint = [42, 168, 255], tintTarget = [42, 168, 255];
    const rnd = (a, b) => a + Math.random() * (b - a);

    function spawn(s, far) {
      s.x = rnd(-1.3, 1.3);
      s.y = rnd(-1.3, 1.3);
      s.z = far ? 1 : rnd(0.08, 1);
      s.r = rnd(0.35, 1.35);
      s.tinted = Math.random() < 0.28;
      s.tw = rnd(0, Math.PI * 2);
      return s;
    }

    function resize() {
      // no celular a barra de endereço muda a altura ao rolar: só recria o canvas se a mudança for real
      if (w && innerWidth === w && Math.abs(innerHeight - h) < 140) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(460, (w * h) / 3800));
      while (list.length < n) list.push(spawn({}, false));
      list.length = n;
    }

    let last = performance.now(), paused = false, running = true;
    function frame(now) {
      if (paused) { running = false; return; }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      speed += (target - speed) * Math.min(1, dt * 2.4);
      smx += (mx - smx) * Math.min(1, dt * 2.5);
      smy += (my - smy) * Math.min(1, dt * 2.5);
      for (let i = 0; i < 3; i++) tint[i] += (tintTarget[i] - tint[i]) * Math.min(1, dt * 2);

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, f = Math.max(w, h) * 0.5;
      const streak = speed > 0.3;
      const tintStr = `${tint[0] | 0},${tint[1] | 0},${tint[2] | 0}`;

      for (const s of list) {
        s.z -= speed * dt;
        if (s.z <= 0.04) { spawn(s, true); continue; }
        const k = f / s.z;
        const par = 5 / s.z;
        const sx = cx + s.x * k - smx * par;
        const sy = cy + s.y * k - smy * par;
        if (sx < -60 || sx > w + 60 || sy < -60 || sy > h + 60) { spawn(s, true); continue; }

        const depth = 1 - s.z;
        const twinkle = 0.65 + 0.35 * Math.sin(now * 0.0017 + s.tw);
        const alpha = Math.min(1, depth * 1.5) * twinkle;
        const size = s.r * (0.35 + depth * 1.7);
        const col = s.tinted ? tintStr : '215,232,255';

        if (streak) {
          const pz = s.z + speed * 0.05;
          const pk = f / pz, ppar = 5 / pz;
          ctx.strokeStyle = `rgba(${col},${alpha})`;
          ctx.lineWidth = size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx + s.x * pk - smx * ppar, cy + s.y * pk - smy * ppar);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(${col},${alpha})`;
          ctx.beginPath();
          ctx.arc(sx, sy, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(frame);
    }

    resize();
    addEventListener('resize', resize);
    requestAnimationFrame(frame);

    return {
      setSpeed(v) { target = v; },
      // pausa o céu quando ele está coberto (catálogo no celular): libera a GPU para o resto
      pause(p) {
        paused = !!p;
        if (!paused && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
      },
      burst(peak = 2.4, settle = 0.018, hold = 450) {
        if (reduceMotion) return;
        target = peak;
        setTimeout(() => { target = settle; }, hold);
      },
      pointer(nx, ny) { mx = nx; my = ny; },
      setTint(hex) {
        const n = parseInt(hex.slice(1), 16);
        tintTarget[0] = (n >> 16) & 255; tintTarget[1] = (n >> 8) & 255; tintTarget[2] = n & 255;
      },
    };
  })();

  /* ponteiro → paralaxe das estrelas + spotlight */
  addEventListener('pointermove', (e) => {
    stars.pointer((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * 2);
    document.body.style.setProperty('--mx', `${e.clientX}px`);
    document.body.style.setProperty('--my', `${e.clientY}px`);
  }, { passive: true });

  function setAccent(hex) {
    document.body.style.setProperty('--accent', hex);
    stars.setTint(hex);
  }

  function fireSweep() {
    const el = $('.sweep');
    el.classList.remove('is-firing');
    void el.offsetWidth;
    el.classList.add('is-firing');
  }

  /* ---------------------------------------------------------
     Intro
     --------------------------------------------------------- */
  const intro = (() => {
    const el = $('#intro');
    const word = $('.logo__word', el);
    const shine = $('.logo__shine', el);
    const TEXT = 'PREPPERVERSE';
    const mid = (TEXT.length - 1) / 2;
    let ended = false;
    let onDone = () => {};

    [...TEXT].forEach((ch, i) => {
      const a = document.createElement('span');
      a.textContent = ch;
      a.style.setProperty('--d', `${850 + Math.abs(i - mid) * 80}ms`);
      a.setAttribute('aria-hidden', 'true');
      word.append(a);
      const b = document.createElement('span');
      b.textContent = ch;
      shine.append(b);
    });

    function end() {
      if (ended) return;
      ended = true;
      el.classList.add('is-out');
      stars.burst(2.6, 0.018, 500);
      setTimeout(() => { el.classList.add('is-done'); onDone(); }, 850);
      setTimeout(() => { el.hidden = true; }, 1700);
    }

    function start(cb) {
      onDone = cb;
      if (reduceMotion || location.hash === '#perfis' || location.hash === '#catalogo') {
        el.hidden = true; ended = true; cb();
        return;
      }
      stars.setSpeed(0.07);
      setTimeout(end, 5300);
      $('.skip', el).addEventListener('click', end);
      addEventListener('keydown', function skipKey(e) {
        if (ended) { removeEventListener('keydown', skipKey); return; }
        if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); end(); }
      });
    }

    return { start };
  })();

  /* ---------------------------------------------------------
     Tela de perfis
     --------------------------------------------------------- */
  const profilesView = (() => {
    const el = $('#profiles');
    const grid = $('.grid', el);
    const manageBtn = $('.manage', el);
    const title = $('.profiles__title', el);
    let profiles = store.load();
    let managing = false;
    let busy = false;
    let onSelect = () => {};

    // título palavra por palavra (mesmo "desfoque → nitidez" do letreiro da intro)
    const words = title.textContent.trim().split(/\s+/);
    title.setAttribute('aria-label', title.textContent.trim());
    title.textContent = '';
    words.forEach((wd, i) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = wd;
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--d', `${300 + i * 120}ms`);
      title.append(s, document.createTextNode(' '));
    });

    function avatarMarkup(p) {
      const wrap = document.createElement('span');
      wrap.className = 'profile__avatar';
      const disc = document.createElement('span');
      disc.className = 'profile__disc';
      wrap.append(disc);

      const a = AVATARS[p.avatar];
      if (a) {
        wrap.classList.add('has-fig');
        wrap.dataset.mood = a.mood;
        const fig = document.createElement('span');
        fig.className = 'profile__fig';
        fig.style.webkitMaskImage = fig.style.maskImage = `url("${a.mask}")`;
        const pose = document.createElement('span');
        pose.className = 'profile__pose';
        const img = document.createElement('img');
        img.src = a.src; img.alt = ''; img.draggable = false; img.decoding = 'async';
        pose.append(img);
        fig.append(pose);
        wrap.append(fig);
      } else {
        const ini = document.createElement('span');
        ini.className = 'profile__initial';
        ini.textContent = (p.name.trim().charAt(0) || '?').toUpperCase();
        disc.append(ini);
      }

      const rim = document.createElement('span');
      rim.className = 'profile__rim';
      wrap.append(rim);

      // partículas que sobem do círculo + onda do toque
      const sparks = document.createElement('span');
      sparks.className = 'profile__sparks';
      for (let i = 0; i < 6; i++) {
        const s = document.createElement('i');
        s.style.setProperty('--x', `${12 + Math.random() * 76}%`);
        s.style.setProperty('--d', `${(-Math.random() * 6).toFixed(2)}s`);
        s.style.setProperty('--t', `${(4.5 + Math.random() * 3).toFixed(2)}s`);
        s.style.setProperty('--z', (0.6 + Math.random() * 0.8).toFixed(2));
        sparks.append(s);
      }
      const ripple = document.createElement('span');
      ripple.className = 'profile__ripple';
      wrap.append(sparks, ripple);
      return wrap;
    }

    // reação ao toque/clique: a figura salta e uma onda de luz sai do círculo
    function bindPress(btn) {
      btn.addEventListener('pointerdown', () => {
        btn.classList.remove('is-pressed');
        void btn.offsetWidth;
        btn.classList.add('is-pressed');
        clearTimeout(btn._pt);
        btn._pt = setTimeout(() => btn.classList.remove('is-pressed'), 900);
      });
    }

    function decorate(btn) {
      const halo = document.createElement('span'); halo.className = 'profile__halo';
      const ring = document.createElement('span'); ring.className = 'profile__ring';
      btn.prepend(halo, ring);
    }

    function card(p, i) {
      const li = document.createElement('li');
      li.className = 'profile';
      li.style.setProperty('--c', p.color);
      li.style.setProperty('--i', i);

      const move = document.createElement('div');
      move.className = 'profile__move';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'profile__btn';
      btn.setAttribute('aria-label', p.name);
      decorate(btn);
      btn.append(avatarMarkup(p));

      const edit = document.createElement('span');
      edit.className = 'profile__edit';
      edit.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z M14 6l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
      btn.append(edit);

      const name = document.createElement('span');
      name.className = 'profile__name';
      name.textContent = p.name;

      move.append(btn, name);
      li.append(move);

      bindTilt(btn);
      bindPress(btn);
      btn.addEventListener('pointerenter', () => !busy && setAccent(p.color));
      btn.addEventListener('focus', () => !busy && setAccent(p.color));
      btn.addEventListener('click', () => (managing ? editor.open(p) : select(p, li)));
      return li;
    }

    function addCard(i) {
      const li = document.createElement('li');
      li.className = 'profile profile--add';
      li.style.setProperty('--i', i);
      li.innerHTML = `
        <div class="profile__move">
          <button type="button" class="profile__btn" aria-label="Adicionar perfil">
            <span class="profile__avatar"><span class="profile__disc"></span>
              <svg class="plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            </span>
          </button>
          <span class="profile__name">Adicionar perfil</span>
        </div>`;
      const btn = $('.profile__btn', li);
      decorate(btn);
      bindTilt(btn);
      btn.addEventListener('pointerenter', () => !busy && setAccent(BRAND_BLUE));
      btn.addEventListener('click', () => editor.open(null));
      return li;
    }

    function bindTilt(btn) {
      if (reduceMotion) return;
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        btn.style.setProperty('--rx', `${(-y * 16).toFixed(2)}deg`);
        btn.style.setProperty('--ry', `${(x * 16).toFixed(2)}deg`);
        btn.style.setProperty('--tx', `${(x * 10).toFixed(1)}px`);
        btn.style.setProperty('--ty', `${(y * 10).toFixed(1)}px`);
      });
      btn.addEventListener('pointerleave', () => {
        ['--rx', '--ry', '--tx', '--ty'].forEach(v => btn.style.removeProperty(v));
      });
    }

    function render() {
      grid.replaceChildren(...profiles.map(card), addCard(profiles.length));
    }

    grid.addEventListener('pointerleave', () => !busy && setAccent(BRAND_BLUE));

    // navegação por setas
    grid.addEventListener('keydown', (e) => {
      const btns = [...grid.querySelectorAll('.profile__btn')];
      const idx = btns.indexOf(document.activeElement);
      if (idx < 0) return;
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = btns[(idx + 1) % btns.length];
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = btns[(idx - 1 + btns.length) % btns.length];
      if (e.key === 'Home') next = btns[0];
      if (e.key === 'End') next = btns[btns.length - 1];
      if (next) { e.preventDefault(); next.focus(); }
    });

    function setManaging(on) {
      managing = on;
      el.classList.toggle('is-managing', on);
      manageBtn.setAttribute('aria-pressed', String(on));
      $('span', manageBtn).textContent = on ? 'Concluído' : 'Gerenciar perfis';
    }
    manageBtn.addEventListener('click', () => setManaging(!managing));
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && managing && !editor.isOpen()) setManaging(false);
    });

    function select(p, li) {
      if (busy) return;
      busy = true;
      const move = $('.profile__move', li);
      const r = $('.profile__btn', li).getBoundingClientRect();
      move.style.setProperty('--dx', `${innerWidth / 2 - (r.left + r.width / 2)}px`);
      move.style.setProperty('--dy', `${innerHeight / 2 - (r.top + r.height / 2) - 40}px`);
      li.classList.add('is-chosen');
      el.classList.add('is-leaving');
      setAccent(p.color);

      setTimeout(() => { fireSweep(); stars.burst(1.6, 0.02, 380); }, 950);
      setTimeout(() => el.classList.add('is-gone'), 1250);
      setTimeout(() => {
        el.hidden = true;
        el.classList.remove('is-leaving', 'is-gone');
        busy = false;
        onSelect(p);
      }, 1750);
    }

    function show(manage = false) {
      document.body.className = 'on-profiles';
      setAccent(BRAND_BLUE);
      setManaging(!!manage);
      render();
      el.hidden = false;
      el.classList.remove('is-entering');
      void el.offsetWidth;
      el.classList.add('is-entering');
      // mantém a classe só durante a entrada, para não reanimar a cada re-render
      clearTimeout(show.t);
      show.t = setTimeout(() => el.classList.remove('is-entering'), 800 + (profiles.length + 1) * 110 + 1300);
    }

    return {
      show,
      onSelect(cb) { onSelect = cb; },
      get list() { return profiles; },
      save(p) {
        const i = profiles.findIndex(x => x.id === p.id);
        if (i >= 0) profiles[i] = p; else profiles.push(p);
        store.save(profiles); render();
      },
      remove(id) {
        profiles = profiles.filter(x => x.id !== id);
        store.save(profiles); render();
      },
      avatarMarkup, decorate,
    };
  })();

  /* ---------------------------------------------------------
     Editor de perfil (dialog)
     --------------------------------------------------------- */
  const editor = (() => {
    const dlg = $('#editor');
    const form = $('form', dlg);
    const input = form.elements.name;
    const preview = $('.editor__preview', dlg);
    const list = $('.swatches__list', dlg);
    const icons = $('.icons__list', dlg);
    const del = $('[data-action="delete"]', dlg);
    let current = null;

    PALETTE.forEach((c, i) => {
      const label = document.createElement('label');
      label.className = 'swatch';
      label.style.setProperty('--sw', c);
      label.innerHTML = `<input type="radio" name="color" value="${c}" aria-label="Cor ${i + 1}"><span></span>`;
      list.append(label);
    });

    // opções de ícone: inicial do nome + personagens disponíveis
    [['', 'Inicial'], ...Object.entries(AVATARS).map(([k, a]) => [k, a.label])].forEach(([key, label]) => {
      const opt = document.createElement('label');
      opt.className = 'icon-opt';
      const r = document.createElement('input');
      r.type = 'radio'; r.name = 'avatar'; r.value = key;
      const thumb = document.createElement('span');
      thumb.className = 'icon-opt__thumb';
      const cap = document.createElement('span');
      cap.className = 'icon-opt__label';
      cap.textContent = label;
      opt.append(r, thumb, cap);
      icons.append(opt);
    });

    function draft() {
      return {
        name: input.value.trim() || '+',
        color: form.elements.color.value || PALETTE[0],
        avatar: form.elements.avatar.value || null,
      };
    }

    let lastPreviewKey = '';
    function sync() {
      const d = draft();
      form.style.setProperty('--c', d.color);
      // a prévia só é refeita quando muda o ícone ou a inicial (evita reiniciar a animação)
      const key = `${d.avatar}|${d.avatar ? '' : d.name.charAt(0).toUpperCase()}`;
      if (key !== lastPreviewKey) {
        lastPreviewKey = key;
        preview.replaceChildren(profilesView.avatarMarkup(d));
      }
      [...icons.children].forEach(opt => {
        const v = $('input', opt).value || null;
        const t = $('.icon-opt__thumb', opt);
        const k = `${v}|${v ? '' : d.name.charAt(0).toUpperCase()}`;
        if (t.dataset.k !== k) { t.dataset.k = k; t.replaceChildren(profilesView.avatarMarkup({ ...d, avatar: v })); }
      });
    }
    form.addEventListener('input', () => { input.classList.remove('is-invalid'); sync(); });

    function open(p) {
      current = p;
      $('.editor__title', dlg).textContent = p ? 'Editar perfil' : 'Novo perfil';
      input.value = p ? p.name : '';
      const used = new Set(profilesView.list.map(x => x.color));
      const color = p ? p.color : (PALETTE.find(c => !used.has(c)) || PALETTE[0]);
      [...form.elements.color].forEach(r => { r.checked = r.value === color; });
      const av = p && p.avatar ? p.avatar : '';
      [...form.elements.avatar].forEach(r => { r.checked = r.value === av; });
      del.hidden = !p;
      lastPreviewKey = '';
      sync();
      dlg.showModal();
      requestAnimationFrame(() => input.focus());
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = input.value.trim();
      if (!name) { input.classList.add('is-invalid'); input.focus(); return; }
      const { color, avatar } = draft();
      profilesView.save(current
        ? { ...current, name, color, avatar }
        : { id: `p-${Date.now().toString(36)}`, name, color, avatar });
      dlg.close();
    });
    $('[data-action="cancel"]', dlg).addEventListener('click', () => dlg.close());
    // exclusão em dois toques (confirm() é bloqueado em alguns visualizadores)
    let armed = false;
    function disarm() { armed = false; del.textContent = 'Excluir'; }
    del.addEventListener('click', () => {
      if (!current) return;
      if (!armed) { armed = true; del.textContent = 'Confirmar exclusão'; return; }
      profilesView.remove(current.id);
      dlg.close();
    });
    dlg.addEventListener('close', disarm);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

    return { open, isOpen: () => dlg.open };
  })();

  /* ---------------------------------------------------------
     Boas-vindas
     --------------------------------------------------------- */
  const welcome = (() => {
    const el = $('#welcome');
    const avatar = $('.welcome__avatar', el);

    function show(p) {
      document.body.className = 'on-welcome';
      setAccent(p.color);
      avatar.style.setProperty('--c', p.color);
      avatar.replaceChildren(profilesView.avatarMarkup(p));
      profilesView.decorate(avatar);
      $('.welcome__name', el).textContent = p.name;
      el.hidden = false;
      // reinicia as animações de entrada
      [...el.children].forEach(c => { c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; });
      // depois da saudação, o universo abre: catálogo
      clearTimeout(show.t);
      show.t = setTimeout(() => {
        if (el.hidden) return;
        fireSweep();
        stars.burst(1.4, 0.018, 380);
        el.classList.add('is-out');
        setTimeout(() => { el.hidden = true; el.classList.remove('is-out'); window.PV.catalog.open(p); }, 420);
      }, 2600);
    }

    $('.welcome__back', el).addEventListener('click', () => {
      clearTimeout(show.t);
      el.hidden = true;
      fireSweep();
      profilesView.show();
    });

    return { show };
  })();

  /* ---------------------------------------------------------
     Fluxo
     --------------------------------------------------------- */
  profilesView.onSelect(p => welcome.show(p));

  // API compartilhada com o catálogo (js/catalog.js)
  window.PV = {
    stars, setAccent, fireSweep,
    avatarMarkup: profilesView.avatarMarkup,
    profiles: () => profilesView.list,
    showProfiles: (manage) => profilesView.show(manage),
  };

  // #catalogo abre direto no catálogo com o primeiro perfil (útil para testes)
  if (location.hash === '#catalogo') intro.start(() => { const go = () => window.PV.catalog.open(profilesView.list[0]); window.PV.catalog ? go() : window.addEventListener('DOMContentLoaded', go, { once: true }); });
  else intro.start(() => profilesView.show());
})();
