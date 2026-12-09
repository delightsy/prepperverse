/* =========================================================
   PREPPERVERSE — catálogo
   Início (destaques + linhas), Filmes, Séries, Em breve, Minha lista,
   universos, detalhes, player, busca e menu de perfil.
   ========================================================= */
(() => {
  'use strict';

  const D = window.PV_DATA;
  const A = window.PV_ART;
  const esc = A.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ALL = [...D.TITLES, ...D.SOON.map(s => ({ ...s, soon: true }))];
  const BY = Object.fromEntries(ALL.map(t => [t.id, t]));
  const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

  /* ---------------- utilidades ---------------- */
  const hash = (s) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const fmtRun = (min) => (min >= 60 ? `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}min` : `${min}min`);
  const fmtClock = (sec) => {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
  };
  const parseDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const daysUntil = (iso) => {
    const now = new Date(); const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((parseDate(iso) - t0) / 86400000);
  };
  const inDays = (n) => (n <= 0 ? 'Hoje' : n === 1 ? 'Amanhã' : `Em ${n} dias`);
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const ICON = {
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6.5 4h4v16h-4zM13.5 4h4v16h-4z" fill="currentColor"/></svg>',
    resume: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trailer: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 9v6l5-3z" fill="currentColor"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path class="i-plus" d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/><path class="i-check" d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" fill="currentColor"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    rw: '<svg viewBox="0 0 24 24"><path d="M11 6L5 12l6 6M19 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ff: '<svg viewBox="0 0 24 24"><path d="M13 6l6 6-6 6M5 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cc: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.5 10.2a2.3 2.3 0 1 0 0 3.6M17 10.2a2.3 2.3 0 1 0 0 3.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    vol: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M5 5v14l10-7zM17 5h2.5v14H17z" fill="currentColor"/></svg>',
  };

  /* ---------------- estado por perfil ---------------- */
  let profile = null;
  let st = null;
  const SKEY = (id) => `prepperverse.catalog.${id}.v1`;

  function seedState(pid) {
    const h = hash(pid);
    const pool = ['hh', 'crimson', 'runeterra', 'melody', 'odessa', 'cassino', 'scream', 'hotel', 'got5', 'exit51'];
    const progress = {
      chb2: { p: 0.18 },
      chb: { p: 0.64 },
      possession: { e: 3, p: 0.42 },
    };
    for (let i = 0; i < 2; i++) {
      const id = pool[(h >> (i * 4)) % pool.length];
      const t = BY[id];
      progress[id] = t.type === 'series' ? { e: 1 + ((h >> (i * 3)) % 4), p: 0.2 + ((h >> i) % 50) / 100 } : { p: 0.25 + ((h >> (i * 2)) % 55) / 100 };
    }
    const list = [pool[h % pool.length], pool[(h >> 5) % pool.length], 'chb2'].filter((v, i, a) => a.indexOf(v) === i);
    return { progress, list, reminders: [], likes: {}, order: Object.keys(progress).reverse() };
  }
  function loadState(pid) {
    try {
      const raw = JSON.parse(localStorage.getItem(SKEY(pid)));
      if (raw && raw.progress && Array.isArray(raw.list)) return { reminders: [], likes: {}, order: Object.keys(raw.progress), ...raw };
    } catch (_) { /* ignora */ }
    return seedState(pid);
  }
  const saveState = () => { try { localStorage.setItem(SKEY(profile.id), JSON.stringify(st)); } catch (_) { /* ignora */ } };

  const inList = (id) => st.list.includes(id);
  const prog = (id) => st.progress[id];
  function remainingLabel(t) {
    const p = prog(t.id);
    if (!p) return '';
    if (t.type === 'series') {
      const ep = t.episodes[p.e - 1];
      return `${epTag(ep)} · ${Math.max(1, Math.round(ep.runtime * (1 - p.p)))} min restantes`;
    }
    return `${fmtRun(Math.max(1, Math.round(t.runtime * (1 - p.p))))} restantes`;
  }

  /* ---------------- pedaços de interface ---------------- */
  const ARTS = {};
  // A arte só é desenhada quando chega perto da tela (centenas de SVGs animados de uma vez travariam a abertura)
  // capas pintadas (assets/covers): quando existe, a imagem substitui o desenho vetorial
  const COVERS = new Set(D.COVERS || []);
  const coverImg = (k, big) => big
    ? `<img class="art__img" alt="" decoding="async" fetchpriority="high" src="assets/covers/${k}.webp?v=${D.COVER_V}">`
    : `<img class="art__img" alt="" decoding="async" loading="lazy" src="assets/covers/sm/${k}.webp?v=${D.COVER_V}" srcset="assets/covers/sm/${k}.webp?v=${D.COVER_V} 640w, assets/covers/${k}.webp?v=${D.COVER_V} 1600w" sizes="(max-width: 760px) 72vw, 26vw">`;
  const art = (t, live = false) => {
    const k = t.cover || t.id;
    if (COVERS.has(k)) {
      let img = coverImg(k, live);
      if (t.focus) img = img.replace('<img ', `<img style="object-position:${t.focus[0] * 100}% ${t.focus[1] * 100}%" `);
      const cv = t.liveScene ? `<canvas class="art__live" data-scene="${t.liveScene}" data-focus="${(t.focus || [0.5, 0.5]).join(',')}" aria-hidden="true"></canvas>` : '';
      return `<div class="art art--cover ${live ? 'is-live' : ''}" style="--a1:${t.art.c[0]};--a2:${t.art.c[1]}">${img}${cv}</div>`;
    }
    return live
      ? `<div class="art is-live">${A.svg(t.art, t.id)}</div>`
      : (ARTS[t.id] = t.art, `<div class="art" data-art="${t.id}" style="--a1:${t.art.c[0]};--a2:${t.art.c[1]}"></div>`);
  };
  // no destaque do topo, capas em GIF aparecem como imagem; algumas viram uma cena viva (js/hero-live.js)
  const heroArt = (t, slide) => (t.hero ? { ...t, cover: t.hero.img, focus: t.hero.focus, liveScene: slide ? t.hero.live : null } : t);
  const LITE = matchMedia('(hover: none), (pointer: coarse), (max-width: 760px)').matches;
  A.lite = LITE;
  // inline = SVG vivo (animado); senão, uma <img> que o navegador desenha uma vez só e reaproveita ao rolar
  const hydrate = (a, inline = !LITE) => {
    if (!a.dataset.art || a.firstElementChild) return;
    const svg = A.svg(ARTS[a.dataset.art], a.dataset.art);
    a.innerHTML = inline ? svg : `<img class="art__img" alt="" decoding="async" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}">`;
  };
  const liven = (a) => { hydrate(a, true); a.classList.add('is-live'); };
  const show = (a) => (LITE ? hydrate(a) : liven(a));
  // temporadas (Gen V tem duas; o resto, uma)
  const epTag = (ep) => `T${ep.s || 1}:E${ep.sn || ep.n}`;
  const seasonOf = (t, n = 1) => (t.seasonList && t.seasonList[n - 1]) || { n: 1, art: t.art, tagline: t.tagline, synopsis: t.synopsis || t.blurb, quotes: t.quotes };
  const artOf = (t, S) => ({ ...t, art: S.art, id: S.n === 1 ? t.id : `${t.id}s${S.n}`, cover: S.n === 1 ? t.id : `${t.id}${S.n}` });
  const ratingChip = (r) => `<span class="rating rating--${r}" title="${esc(D.RATING[r] || '')}">${r}</span>`;
  const metaLine = (t) => {
    const parts = [t.year, t.type === 'series' ? `${t.seasons} temporada${t.seasons > 1 ? 's' : ''}` : fmtRun(t.runtime)];
    return `<span>${parts.join('</span><i></i><span>')}</span><i></i>${ratingChip(t.rating)}`;
  };

  const STUDIO = Object.fromEntries(D.STUDIOS.map(x => [x.id, x]));
  const partnerBadge = (t) => t.partner ? `<span class="badge badge--partner">Parceria ${esc(t.partner)}</span>` : '';
  // linha "de quem é": estúdios (clicáveis), parceria ou negociação
  function studioChips(t) {
    if (t.studios && t.studios.length) return t.studios.map(sid => `<button class="studiochip" data-act="uni" data-uni="${sid}" style="--k:${STUDIO[sid].art.c[2]}">${esc(STUDIO[sid].name)}</button>`).join('');
    if (t.partner) return `<button class="studiochip studiochip--partner" data-act="uni" data-uni="partners">Independente · parceria com ${esc(t.partner)}</button>`;
    if (t.negotiating) return '<span class="studiochip studiochip--tbd">Em negociação</span>';
    return '';
  }
  const studioText = (t) => t.studios && t.studios.length ? t.studios.map(sid => STUDIO[sid].name).join(' + ')
    : t.partner ? `Independente, em parceria com ${t.partner}` : t.negotiating ? 'Ainda sem estúdio: em negociação' : '';
  // selo "<ESTÚDIO> ORIGINAL" na capa
  const SEAL_NAME = { kendall: 'KENDALL', meliplus: 'MELI+', excalibur: 'EXCALIBUR', pamazon: 'PAMAZON', a25: 'A25' };
  const seal = (t, size = '') => t.studios && t.studios.length
    ? `<span class="seal seal--${t.studios[0]} ${size}" title="${esc(t.studios.map(x => STUDIO[x].name).join(' + '))}"><b>${t.studios.map(x => SEAL_NAME[x]).join(' × ')}</b><i>Original</i></span>`
    : '';
  const inStudio = (t, sid) => sid === 'partners' ? !!(t.partner || t.negotiating) : (t.studios || []).includes(sid);

  function badges(t) {
    let b = '';
    b += partnerBadge(t);
    if (t.isNew) b += `<span class="badge badge--new">${t.newSeason ? 'Nova temporada' : 'Novo'}</span>`;
    if (t.leaving) b += `<span class="badge badge--leaving">Sai ${daysUntil(t.leaving) <= 30 ? `em ${daysUntil(t.leaving)} dias` : 'em breve'}</span>`;
    if (t.soon) b += `<span class="badge badge--soon">${esc(inDays(daysUntil(t.date)))}</span>`;
    if (t.soon) b += seal(t);
    return b ? `<div class="card__badges">${b}</div>` : '';
  }

  function card(t, opts = {}) {
    const p = prog(t.id);
    const showProg = opts.progress && p;
    const k = t.art.c[2];
    if (t.soon) {
      const d = parseDate(t.date);
      return `<article class="card card--soon" data-id="${t.id}" tabindex="0" style="--k:${k}">
        <div class="card__frame">${art(t)}<div class="card__logo">${A.logo(t)}</div>${badges(t)}
          <div class="card__date"><b>${d.getDate()}</b><span>${MONTHS[d.getMonth()]}</span></div>
          <div class="card__info"><div class="card__btns">
            <button class="cbtn cbtn--bell ${st.reminders.includes(t.id) ? 'is-on' : ''}" data-act="remind" aria-label="Lembrar-me">${ICON.bell}</button>
            <button class="cbtn" data-act="trailer" aria-label="Prévia">${ICON.trailer}</button>
            <button class="cbtn cbtn--more" data-act="info" aria-label="Detalhes">${ICON.down}</button>
          </div><div class="card__meta">${esc(t.genres.join(' • '))}</div></div>
        </div></article>`;
    }
    return `<article class="card" data-id="${t.id}" tabindex="0" style="--k:${k}">
      <div class="card__frame">${art(t)}<div class="card__logo">${A.logo(t)}</div>${badges(t)}
        ${t.studios && t.studios.length ? `<div class="card__seal">${seal(t)}</div>` : t.original ? '<span class="card__orig">P</span>' : ''}
        ${showProg ? `<div class="card__prog"><span style="width:${Math.round(p.p * 100)}%"></span></div>` : ''}
        ${opts.remove ? `<button class="card__x" data-act="forget" aria-label="Remover de Continuar assistindo">${ICON.close}</button>` : ''}
        <div class="card__info">
          <div class="card__btns">
            <button class="cbtn cbtn--play" data-act="play" aria-label="Assistir">${ICON.play}</button>
            <button class="cbtn cbtn--list ${inList(t.id) ? 'is-on' : ''}" data-act="list" aria-label="Minha lista">${ICON.plus}</button>
            <button class="cbtn cbtn--like ${st.likes[t.id] ? 'is-on' : ''}" data-act="like" aria-label="Gostei">${ICON.heart}</button>
            <button class="cbtn cbtn--more" data-act="info" aria-label="Detalhes">${ICON.down}</button>
          </div>
          <div class="card__meta">${showProg ? esc(remainingLabel(t)) : metaLine(t)}</div>
          <div class="card__genres">${esc(t.genres.join(' • '))}</div>
        </div>
      </div></article>`;
  }

  function row(title, inner, opts = {}) {
    return `<section class="row reveal ${opts.cls || ''}">
      <header class="row__head"><h2>${esc(title)}</h2>${opts.sub ? `<span class="row__sub">${esc(opts.sub)}</span>` : ''}</header>
      <div class="row__wrap">
        <button class="row__nav row__nav--l" data-act="scroll" data-dir="-1" aria-label="Anterior">${ICON.left}</button>
        <div class="row__track">${inner}</div>
        <button class="row__nav row__nav--r" data-act="scroll" data-dir="1" aria-label="Próximo">${ICON.right}</button>
      </div></section>`;
  }

  /* ---------------- casca ---------------- */
  const root = document.getElementById('catalog');
  let mainEl, navInk;

  function shell() {
    root.innerHTML = `
      <header class="cnav">
        <button class="cnav__brand" data-view="home" aria-label="Início">PREPPERVERSE</button>
        <nav class="cnav__links" aria-label="Navegação">
          <button data-view="home">Início</button>
          <button data-view="movies">Filmes</button>
          <button data-view="series">Séries</button>
          <button data-view="soon">Em breve</button>
          <button data-view="mylist">Minha lista</button>
          <span class="cnav__ink"></span>
        </nav>
        <div class="cnav__tools">
          <button class="cnav__icon" data-act="search" aria-label="Buscar">${ICON.search}</button>
          <div class="me">
            <button class="me__btn" data-act="menu" aria-haspopup="true" aria-expanded="false">
              <span class="me__av"></span><span class="me__name"></span><span class="me__chev">${ICON.down}</span>
            </button>
            <div class="me__menu" role="menu"></div>
          </div>
        </div>
      </header>
      <main class="cview"></main>
      <footer class="cfoot">
        <div class="cfoot__brand">PREPPERVERSE</div>
        <p>Todos os universos, um só lugar. As artes são prévias geradas enquanto as mídias oficiais não chegam.</p>
      </footer>`;
    mainEl = $('.cview', root);
    navInk = $('.cnav__ink', root);
  }

  function fillMe() {
    const av = $('.me__av', root);
    av.replaceChildren(window.PV.avatarMarkup(profile));
    av.style.setProperty('--c', profile.color);
    $('.me__name', root).textContent = profile.name;
    const menu = $('.me__menu', root);
    const others = window.PV.profiles().filter(p => p.id !== profile.id);
    menu.innerHTML = `<p class="me__label">Trocar de perfil</p>
      ${others.map(p => `<button class="me__item" data-act="switch" data-pid="${esc(p.id)}" role="menuitem"><span class="me__mini" style="--c:${esc(p.color)}"></span><span>${esc(p.name)}</span></button>`).join('')}
      <hr>
      <button class="me__item" data-act="manage" role="menuitem">Gerenciar perfis</button>
      <button class="me__item" data-act="leave" role="menuitem">Sair para "Quem está assistindo?"</button>`;
    $$('.me__mini', menu).forEach((el, i) => el.append(window.PV.avatarMarkup(others[i])));
  }

  /* ---------------- views ---------------- */
  let view = 'home';
  let heroTimer = null, heroIdx = 0;

  function setView(v, { scroll = true } = {}) {
    view = v;
    clearInterval(heroTimer);
    $$('.cnav__links button', root).forEach(b => b.classList.toggle('is-active', b.dataset.view === v));
    moveInk();
    mainEl.classList.remove('is-in');
    void mainEl.offsetWidth;
    if (v === 'home') renderHome();
    else if (v === 'movies' || v === 'series') renderGrid(v);
    else if (v === 'soon') renderSoon();
    else if (v === 'mylist') renderMyList();
    else if (v.startsWith('uni:')) renderUniverse(v.slice(4));
    mainEl.classList.add('is-in');
    if (scroll) root.scrollTop = 0;
    observe();
  }

  function moveInk() {
    const act = $('.cnav__links .is-active', root);
    if (!act) { navInk.style.opacity = 0; return; }
    const pr = act.parentElement.getBoundingClientRect(), r = act.getBoundingClientRect();
    navInk.style.opacity = 1;
    navInk.style.transform = `translateX(${r.left - pr.left}px)`;
    navInk.style.width = `${r.width}px`;
  }

  /* ---- Início ---- */
  function heroContent(t) {
    const p = prog(t.id);
    const listOn = inList(t.id);
    return `
      <div class="hero__badges">
        ${t.studios && t.studios.length ? seal(t, 'seal--lg') : t.original ? '<span class="badge badge--orig">Original Prepperverse</span>' : ''}${partnerBadge(t)}
        ${t.isNew ? `<span class="badge badge--new">${t.newSeason ? 'Nova temporada' : 'Novo'}</span><span class="badge badge--plain">Lançamento</span>` : ''}
        ${!t.isNew && t.type === 'series' ? '<span class="badge badge--plain">Série</span>' : ''}
      </div>
      <div class="hero__logo">${A.xlogo(t, 'xlogo--hero')}</div>
      <p class="hero__tag">${esc(t.tagline)}</p>
      <div class="hero__meta">${metaLine(t)}<i></i><span>${esc(t.genres.join(', '))}</span><span class="q">4K</span><span class="q">Dolby Atmos</span></div>
      <p class="hero__syn">${esc(t.synopsis)}</p>
      <div class="hero__actions">
        ${p ? `<button class="hbtn hbtn--primary" data-act="resume"><span class="hbtn__ico">${ICON.play}</span><span class="hbtn__txt">Continuar<small>${esc(remainingLabel(t))}</small></span><span class="hbtn__bar"><span style="width:${Math.round(p.p * 100)}%"></span></span></button>
               <button class="hbtn hbtn--glass" data-act="restart"><span class="hbtn__ico">${ICON.resume}</span><span class="hbtn__txt">Do início</span></button>`
            : `<button class="hbtn hbtn--primary" data-act="play"><span class="hbtn__ico">${ICON.play}</span><span class="hbtn__txt">Assistir</span></button>`}
        <button class="hbtn hbtn--glass" data-act="trailer"><span class="hbtn__ico">${ICON.trailer}</span><span class="hbtn__txt">Trailer</span></button>
        <button class="hround cbtn--list ${listOn ? 'is-on' : ''}" data-act="list" aria-label="Minha lista" data-tip="${listOn ? 'Na sua lista' : 'Minha lista'}">${ICON.plus}</button>
        <button class="hround cbtn--like ${st.likes[t.id] ? 'is-on' : ''}" data-act="like" aria-label="Gostei" data-tip="Gostei">${ICON.heart}</button>
        <button class="hround" data-act="info" aria-label="Detalhes" data-tip="Detalhes">${ICON.info}</button>
      </div>
      <p class="hero__cast"><b>Com</b> ${esc(t.cast.join(', '))}</p>`;
  }

  function renderHome() {
    const heroIds = D.HERO;
    const continueIds = st.order.filter(id => st.progress[id] && BY[id]);
    const movies = D.TITLES.filter(t => t.type === 'movie');
    const series = D.TITLES.filter(t => t.type === 'series');
    const h = hash(profile.id);
    const picks = [...D.TITLES].sort((a, b) => (hash(a.id + h) % 97) - (hash(b.id + h) % 97)).slice(0, 8);
    const rowsHTML = [
      continueIds.length ? row(`Continuar assistindo como ${profile.name}`, continueIds.map(id => card(BY[id], { progress: true, remove: true })).join(''), { cls: 'row--continue' }) : '',
      row('Lançamentos e novidades', ['genv', 'chb2', 'cursedfate', 'moonchildrens', 'ahs', 'elite', 'melicut', 'odessa', 'hotel', 'runeterra', 'exit51'].map(id => card(BY[id])).join('')),
      `<section class="row reveal row--uni"><header class="row__head"><h2>Estúdios</h2><span class="row__sub">As casas por trás das histórias</span></header>
        <div class="unis">${D.STUDIOS.map((u, i) => `<button class="uni uni--${u.id}" data-act="uni" data-uni="${u.id}" style="--k:${u.art.c[2]};--i:${i}">${art({ art: u.art, id: 'u' + u.id, cover: 'u_' + u.id })}<span class="uni__name">${esc(u.name)}</span><span class="uni__line">${ALL.filter(t => inStudio(t, u.id)).length} títulos · ${esc(u.line)}</span></button>`).join('')}</div></section>`,
      row('Top 10 hoje no Prepperverse', D.TOP10.map((id, i) => `<article class="top" data-id="${id}" tabindex="0" style="--k:${BY[id].art.c[2]};--i:${i}"><span class="top__n">${i + 1}</span><div class="top__poster">${art(BY[id])}<div class="card__seal">${seal(BY[id])}</div><div class="card__logo">${A.logo(BY[id])}</div></div></article>`).join(''), { cls: 'row--top' }),
      row(`Escolhas para ${profile.name}`, picks.map(t => card(t)).join(''), { sub: 'Com base no que você assiste' }),
      row('Filmes', movies.map(t => card(t)).join('')),
      row('Séries', series.map(t => card(t)).join('')),
      row('Semideuses', ['chb', 'chb2', 'melicut', 'chbxmas'].map(id => card(BY[id])).join(''), { sub: 'Do acampamento às profecias que ninguém quer cumprir' }),
      row('Para não dormir', ['cursedfate', 'hh', 'ahs', 'moonchildrens', 'possession', 'scream', 'melody', 'crimson', 'scream2'].map(id => card(BY[id])).join('')),
      row('Parcerias Prepperverse', ['genv', 'crimson', 'moonchildrens', 'elite', 'godsmonsters'].map(id => card(BY[id])).join(''), { sub: 'Coproduções e independentes que chegam primeiro aqui' }),
      row('Em breve', D.SOON.map(s => card(BY[s.id])).join(''), { cls: 'row--soon', sub: 'Ative o lembrete e avisamos você' }),
    ].join('');

    mainEl.innerHTML = `
      <section class="hero" data-hero>
        <div class="hero__slides">${heroIds.map((id, i) => `<div class="hero__slide ${i === 0 ? 'is-active' : ''}" data-i="${i}">${art(heroArt(BY[id], true), i === 0)}</div>`).join('')}</div>
        <div class="hero__shade"></div>
        <div class="hero__content" data-id="${heroIds[0]}"></div>
        <div class="hero__thumbs" role="tablist" aria-label="Destaques">
          ${heroIds.map((id, i) => `<button class="hthumb ${i === 0 ? 'is-active' : ''}" data-act="hero" data-i="${i}" role="tab" aria-label="${esc(BY[id].title)}">${art(heroArt(BY[id]))}<span class="hthumb__bar"><span></span></span></button>`).join('')}
        </div>
      </section>
      <div class="rows">${rowsHTML}</div>`;
    heroIdx = 0;
    showHero(0, true);
    startHero();
  }

  function showHero(i, first = false) {
    const hero = $('[data-hero]', mainEl);
    if (!hero) return;
    heroIdx = (i + D.HERO.length) % D.HERO.length;
    const t = BY[D.HERO[heroIdx]];
    $$('.hero__slide', hero).forEach(s => {
      const on = +s.dataset.i === heroIdx, a = $('.art', s);
      s.classList.toggle('is-active', on);
      if (on) liven(a);
      else setTimeout(() => { if (!s.classList.contains('is-active')) a.classList.remove('is-live'); }, 1400);
    });
    $$('.hthumb', hero).forEach(b => { b.classList.remove('is-active'); });
    const th = $(`.hthumb[data-i="${heroIdx}"]`, hero);
    void th.offsetWidth;
    th.classList.add('is-active');
    const c = $('.hero__content', hero);
    c.dataset.id = t.id;
    c.style.setProperty('--k', t.art.c[2]);
    c.innerHTML = heroContent(t);
    c.classList.remove('is-in'); void c.offsetWidth; c.classList.add('is-in');
    if (window.PV.live) window.PV.live.sync(hero);
    if (!first) window.PV.stars.burst(0.5, 0.02, 250);
  }

  function startHero() {
    clearInterval(heroTimer);
    if (reduceMotion) return;
    heroTimer = setInterval(() => {
      const hero = $('[data-hero]', mainEl);
      if (!hero || hero.matches(':hover') || document.hidden || modalOpen() || player.open) return;
      showHero(heroIdx + 1);
    }, 9000);
  }
  const modalOpen = () => !$('#cmodal').hidden;

  /* ---- grades ---- */
  function renderGrid(kind) {
    const list = D.TITLES.filter(t => t.type === (kind === 'movies' ? 'movie' : 'series'));
    const genres = [...new Set(list.flatMap(t => t.genres))];
    mainEl.innerHTML = `
      <section class="page">
        <header class="page__head reveal"><h1>${kind === 'movies' ? 'Filmes' : 'Séries'}</h1>
          <div class="chips" role="group" aria-label="Filtrar por gênero"><button class="chip is-on" data-act="filter" data-g="">Todos</button>${genres.map(g => `<button class="chip" data-act="filter" data-g="${esc(g)}">${esc(g)}</button>`).join('')}</div>
        </header>
        <div class="grid">${list.map((t, i) => `<div class="grid__cell reveal" style="--i:${i}" data-genres="${esc(t.genres.join('|'))}">${card(t, { progress: true })}</div>`).join('')}</div>
      </section>`;
  }

  function renderSoon() {
    const items = [...D.SOON].sort((a, b) => parseDate(a.date) - parseDate(b.date));
    mainEl.innerHTML = `
      <section class="page">
        <header class="page__head reveal"><h1>Em breve</h1><p class="page__lead">O que está chegando aos universos do Prepperverse. Ative o lembrete para ser avisado na estreia.</p></header>
        <div class="soon">${items.map((s, i) => {
          const t = BY[s.id], d = parseDate(s.date), n = daysUntil(s.date), on = st.reminders.includes(s.id);
          return `<article class="soonitem reveal" data-id="${s.id}" style="--k:${s.art.c[2]};--i:${i}">
            <div class="soonitem__date"><b>${d.getDate()}</b><span>${MONTHS[d.getMonth()]} ${d.getFullYear()}</span><em>${esc(inDays(n))}</em></div>
            <div class="soonitem__art" data-act="trailer">${art(t)}<div class="card__logo">${A.logo(t)}</div><span class="soonitem__play">${ICON.play} Prévia</span></div>
            <div class="soonitem__body">
              <p class="soonitem__kind">${t.type === 'series' ? 'Série' : 'Filme'} · ${esc(t.genres.join(', '))}</p>
              <h3>${esc(t.title)}</h3>
              <p>${esc(s.blurb)}</p>
              <div class="soonitem__acts">
                <button class="hbtn hbtn--glass cbtn--bell ${on ? 'is-on' : ''}" data-act="remind"><span class="hbtn__ico">${ICON.bell}</span><span class="hbtn__txt">${on ? 'Lembrete ativo' : 'Lembrar-me'}</span></button>
                <button class="hbtn hbtn--ghost" data-act="trailer"><span class="hbtn__ico">${ICON.trailer}</span><span class="hbtn__txt">Prévia</span></button>
              </div>
            </div></article>`;
        }).join('')}</div>
      </section>`;
  }

  function renderMyList() {
    const ids = st.list.filter(id => BY[id]);
    mainEl.innerHTML = `
      <section class="page">
        <header class="page__head reveal"><h1>Minha lista</h1><p class="page__lead">${ids.length ? `${ids.length} ${ids.length === 1 ? 'título salvo' : 'títulos salvos'} por ${esc(profile.name)}.` : ''}</p></header>
        ${ids.length ? `<div class="grid">${ids.map((id, i) => `<div class="grid__cell reveal" style="--i:${i}">${card(BY[id], { progress: true })}</div>`).join('')}</div>`
          : `<div class="empty reveal"><div class="empty__orb"><span></span><span></span><span></span>${ICON.plus}</div><h3>Sua lista está vazia</h3><p>Toque em + em qualquer título para guardá-lo aqui.</p><button class="hbtn hbtn--primary" data-view="home"><span class="hbtn__txt">Explorar o catálogo</span></button></div>`}
      </section>`;
  }

  function renderUniverse(uid) {
    const u = STUDIO[uid] || D.STUDIOS[0];
    const uniq = ALL.filter(t => inStudio(t, u.id));
    mainEl.innerHTML = `
      <section class="ubanner" style="--k:${u.art.c[2]}">${art({ art: u.art, id: 'ub' + uid, cover: 'u_' + uid }, true)}<div class="ubanner__shade"></div>
        <div class="ubanner__txt"><p class="ubanner__kick">${u.id === 'partners' ? 'Coproduções' : 'Estúdio'}</p><h1>${esc(u.name)}</h1><p>${esc(u.line)} · ${uniq.length} títulos</p></div></section>
      <section class="page page--tight"><div class="grid">${uniq.map((t, i) => `<div class="grid__cell reveal" style="--i:${i}">${card(t, { progress: true })}</div>`).join('')}</div></section>`;
  }

  /* ---------------- observadores (reveal + arte viva) ---------------- */
  let io, artIO;
  function observe() {
    if (io) io.disconnect();
    if (artIO) artIO.disconnect();
    io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target.classList.contains('art')) e.target.classList.toggle('is-live', e.isIntersecting);
        else if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }
    }, { root, rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    // desenha um pouco antes de entrar na tela, para não "piscar" ao rolar
    artIO = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { hydrate(e.target); artIO.unobserve(e.target); }
    }, { root, rootMargin: '400px 0px 400px 0px', threshold: 0 });
    $$('.reveal', mainEl).forEach(el => io.observe(el));
    $$('.art:not(.is-live)', mainEl).forEach(el => {
      if (el.closest('.hero__slide')) return;
      artIO.observe(el);
      if (!LITE) io.observe(el);
    });
  }

  /* ---------------- ações ---------------- */
  function toast(msg, k) {
    const box = $('.toasts');
    const el = document.createElement('div');
    el.className = 'toast';
    if (k) el.style.setProperty('--k', k);
    el.textContent = msg;
    box.append(el);
    setTimeout(() => el.classList.add('is-out'), 2600);
    setTimeout(() => el.remove(), 3200);
  }

  function burst(btn, color) {
    if (reduceMotion) return;
    const r = btn.getBoundingClientRect();
    for (let i = 0; i < 10; i++) {
      const p = document.createElement('span');
      p.className = 'spark';
      const a = (i / 10) * Math.PI * 2;
      p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--dx:${Math.cos(a) * 34}px;--dy:${Math.sin(a) * 34}px;--c:${color}`;
      document.body.append(p);
      setTimeout(() => p.remove(), 700);
    }
  }

  function syncButtons(id) {
    $$(`[data-id="${id}"] .cbtn--list, .hero__content[data-id="${id}"] .cbtn--list, .cmodal[data-id="${id}"] .cbtn--list`).forEach(b => b.classList.toggle('is-on', inList(id)));
    $$(`[data-id="${id}"] .cbtn--like, .hero__content[data-id="${id}"] .cbtn--like, .cmodal[data-id="${id}"] .cbtn--like`).forEach(b => b.classList.toggle('is-on', !!st.likes[id]));
    $$(`[data-id="${id}"] .cbtn--bell, .cmodal[data-id="${id}"] .cbtn--bell`).forEach(b => {
      b.classList.toggle('is-on', st.reminders.includes(id));
      const txt = $('.hbtn__txt', b);
      if (txt) txt.textContent = st.reminders.includes(id) ? 'Lembrete ativo' : 'Lembrar-me';
    });
  }

  function toggleList(id, btn) {
    const t = BY[id];
    if (inList(id)) { st.list = st.list.filter(x => x !== id); toast(`${t.title} saiu da sua lista`); }
    else { st.list.unshift(id); toast(`${t.title} foi para Minha lista`, t.art.c[2]); burst(btn, t.art.c[2]); }
    saveState(); syncButtons(id);
    if (view === 'mylist') setView('mylist', { scroll: false });
  }
  function toggleLike(id, btn) {
    st.likes[id] = !st.likes[id];
    if (st.likes[id]) { burst(btn, '#ff5d8f'); toast('Anotado. Vamos recomendar mais títulos assim.', '#ff5d8f'); }
    saveState(); syncButtons(id);
  }
  function toggleRemind(id, btn) {
    const t = BY[id];
    if (st.reminders.includes(id)) { st.reminders = st.reminders.filter(x => x !== id); toast('Lembrete desativado'); }
    else {
      st.reminders.push(id);
      const d = parseDate(t.date);
      toast(`Vamos avisar você, ${profile.name}: ${t.title} chega em ${d.getDate()} de ${MONTHS[d.getMonth()]}.`, t.art.c[2]);
      btn.classList.add('is-ringing'); setTimeout(() => btn.classList.remove('is-ringing'), 900);
    }
    saveState(); syncButtons(id);
  }
  function forget(id) {
    delete st.progress[id];
    st.order = st.order.filter(x => x !== id);
    saveState();
    const el = $(`.row--continue [data-id="${id}"]`, mainEl);
    if (el) { el.classList.add('is-leaving'); setTimeout(() => { el.remove(); if (!$('.row--continue .card', mainEl)) $('.row--continue', mainEl)?.remove(); }, 450); }
    toast('Removido de Continuar assistindo');
  }

  root.addEventListener('click', onAction);
  document.getElementById('cmodal').addEventListener('click', onAction);
  document.getElementById('csearch').addEventListener('click', onAction);

  function onAction(e) {
    const viewBtn = e.target.closest('[data-view]');
    if (viewBtn && root.contains(viewBtn)) { closeMenu(); setView(viewBtn.dataset.view); return; }
    const btn = e.target.closest('[data-act]');
    const holder = e.target.closest('[data-id]');
    const id = holder && holder.dataset.id;
    if (!btn) {
      // clique no cartão abre detalhes
      const cardEl = e.target.closest('.card, .top');
      if (cardEl && !cardEl.closest('#csearch')) openModal(cardEl.dataset.id, cardEl);
      return;
    }
    e.stopPropagation();
    const act = btn.dataset.act;
    switch (act) {
      case 'play': BY[id].soon ? playTrailer(id) : play(id, { from: 'start-or-resume' }); break;
      case 'resume': play(id, { from: 'resume' }); break;
      case 'restart': play(id, { from: 'start' }); break;
      case 'trailer': playTrailer(id); break;
      case 'list': toggleList(id, btn); break;
      case 'like': toggleLike(id, btn); break;
      case 'remind': toggleRemind(id, btn); break;
      case 'forget': forget(id); break;
      case 'info': openModal(id, holder); break;
      case 'hero': showHero(+btn.dataset.i); startHero(); break;
      case 'uni': if (!modal.hidden) closeModal(); setView('uni:' + btn.dataset.uni); break;
      case 'scroll': {
        const tr = $('.row__track', btn.closest('.row'));
        tr.scrollBy({ left: +btn.dataset.dir * tr.clientWidth * 0.85, behavior: 'smooth' });
        break;
      }
      case 'filter': {
        $$('.chip', mainEl).forEach(c => c.classList.toggle('is-on', c === btn));
        const g = btn.dataset.g;
        $$('.grid__cell', mainEl).forEach((cell, i) => {
          const show = !g || cell.dataset.genres.split('|').includes(g);
          cell.classList.toggle('is-hidden', !show);
          if (show) { cell.classList.remove('is-in'); void cell.offsetWidth; cell.style.setProperty('--i', i % 8); cell.classList.add('is-in'); }
        });
        break;
      }
      case 'search': openSearch(''); break;
      case 'menu': toggleMenu(); break;
      case 'switch': closeMenu(); switchProfile(btn.dataset.pid); break;
      case 'manage': closeMenu(); leave(true); break;
      case 'leave': closeMenu(); leave(false); break;
      case 'close-modal': closeModal(); break;
      case 'tab': setTab(btn.dataset.tab); break;
      case 'season': setSeason(+btn.dataset.s, e); break;
      case 'ep': play(id, { ep: +btn.dataset.ep, from: 'ep' }); break;
      case 'cast': closeModal(); openSearch(btn.dataset.q); break;
      case 'close-search': closeSearch(); break;
      case 'q': $('.csearch__input').value = btn.dataset.q; runSearch(); break;
      default: break;
    }
  }

  // toque: o elemento afunda um pouco e volta com uma mola. Usa a propriedade "scale" (composta pela GPU),
  // então não briga com transform/transition já existentes. Espera 70 ms para não reagir ao início de uma rolagem.
  const PRESS = '.card, .top, .uni, .hbtn, .hround, .cbtn, .ep:not(.ep--locked), .castchip, .studiochip, .extra, .tab, .season, .pbtn, .cnav__links button, .cmodal__close, .me__btn';
  const DEEP = '.card, .top, .uni, .ep, .extra, .season';
  let pressEl = null, pressTimer = 0;
  const scaleTo = (el, keys, opts) => { if (el._pa) el._pa.cancel(); el._pa = el.animate(keys.map(v => ({ scale: String(v) })), opts); };
  const cur = (el) => { const v = getComputedStyle(el).scale; return v === 'none' ? 1 : parseFloat(v) || 1; };
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || reduceMotion || !e.target.closest) return;
    const el = e.target.closest(PRESS);
    if (!el || !el.animate) return;
    clearTimeout(pressTimer);
    pressEl = el;
    pressTimer = setTimeout(() => { pressTimer = 0; if (pressEl === el) scaleTo(el, [1, el.matches(DEEP) ? 0.965 : 0.92], { duration: 150, easing: 'cubic-bezier(.3,0,.5,1)', fill: 'forwards' }); }, 70);
  }, { passive: true });
  const release = (tap) => {
    const el = pressEl;
    pressEl = null;
    if (!el) return;
    const d = el.matches(DEEP) ? 0.965 : 0.92;
    if (pressTimer) { clearTimeout(pressTimer); pressTimer = 0; if (tap) scaleTo(el, [1, d, 1], { duration: 420, easing: 'cubic-bezier(.25,1,.4,1)' }); return; }
    scaleTo(el, [cur(el), 1], { duration: 520, easing: 'cubic-bezier(.25,1.6,.45,1)' });
  };
  document.addEventListener('pointerup', () => release(true), { passive: true });
  document.addEventListener('pointercancel', () => release(false), { passive: true });

  // teclado: Enter abre o cartão focado
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('.card, .top')) openModal(e.target.dataset.id, e.target);
  });

  // cabeçalho sólido ao rolar + paralaxe do destaque
  let scrolled = false, para = { x: 0, y: 0, s: 0 }, paraRaf = 0;
  const applyPara = () => {
    paraRaf = 0;
    const slides = $('[data-hero] .hero__slides', mainEl);
    if (slides) slides.style.transform = `translate3d(${(para.x * -26).toFixed(1)}px, ${(para.y * -18 + para.s).toFixed(1)}px, 0)`;
  };
  const queuePara = () => { if (!paraRaf) paraRaf = requestAnimationFrame(applyPara); };
  root.addEventListener('scroll', () => {
    const s = root.scrollTop > 30;
    if (s !== scrolled) { scrolled = s; root.classList.toggle('is-scrolled', s); }
    if (root.scrollTop < 1000) { para.s = root.scrollTop * 0.35; queuePara(); }
  }, { passive: true });
  if (!LITE) root.addEventListener('pointermove', (e) => {
    const hero = e.target.closest('[data-hero]');
    if (!hero) return;
    const r = hero.getBoundingClientRect();
    para.x = (e.clientX - r.left) / r.width - 0.5;
    para.y = (e.clientY - r.top) / r.height - 0.5;
    queuePara();
  });
  // ao passar sobre um cartão, as estrelas assumem a cor dele
  root.addEventListener('pointerover', (e) => {
    const c = e.target.closest('.card, .top, .uni');
    if (c && !c.contains(e.relatedTarget)) window.PV.stars.setTint(getComputedStyle(c).getPropertyValue('--k').trim() || profile.color);
  });
  addEventListener('resize', () => { if (!root.hidden) moveInk(); });

  /* ---------------- menu de perfil ---------------- */
  function toggleMenu(force) {
    const me = $('.me', root);
    const open = force ?? !me.classList.contains('is-open');
    me.classList.toggle('is-open', open);
    $('.me__btn', root).setAttribute('aria-expanded', String(open));
  }
  const closeMenu = () => root.hidden || toggleMenu(false);
  document.addEventListener('click', (e) => { if (!e.target.closest('.me')) closeMenu(); });

  function switchProfile(pid) {
    const p = window.PV.profiles().find(x => x.id === pid);
    if (!p) return;
    window.PV.fireSweep();
    root.classList.add('is-switching');
    setTimeout(() => { root.classList.remove('is-switching'); open(p); toast(`Olá, ${p.name}`, p.color); }, 500);
  }

  function leave(manage) {
    window.PV.fireSweep();
    root.classList.add('is-leaving');
    setTimeout(() => { close(); window.PV.showProfiles(manage); }, 550);
  }

  /* ---------------- detalhes (modal) ---------------- */
  const modal = document.getElementById('cmodal');
  let modalTab = '', modalSeason = 1;

  function openModal(id, from) {
    const t = BY[id];
    if (!t) return;
    const p = prog(id);
    const isSeries = t.type === 'series';
    const r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
    const multi = isSeries && t.seasonList && t.seasonList.length > 1;
    modalSeason = multi && p ? t.episodes[p.e - 1].s : 1;
    const S = seasonOf(t, modalSeason);
    modal.dataset.id = id;
    modal.style.setProperty('--k', S.art.c[2]);
    modal.innerHTML = `
      <div class="cmodal__backdrop" data-act="close-modal"></div>
      <article class="cmodal__panel" role="dialog" aria-modal="true" aria-label="${esc(t.title)}">
        <button class="cmodal__close" data-act="close-modal" aria-label="Fechar">${ICON.close}</button>
        <header class="cmodal__hero"><div class="cmodal__layer">${art(artOf(t, S), true)}</div><div class="cmodal__shade"></div>
          <div class="cmodal__head">
            <div class="hero__badges">${t.studios && t.studios.length ? seal(t, 'seal--lg') : t.original ? '<span class="badge badge--orig">Original Prepperverse</span>' : ''}${partnerBadge(t)}${t.isNew ? `<span class="badge badge--new">${t.newSeason ? 'Nova temporada' : 'Novo'}</span>` : ''}${t.soon ? `<span class="badge badge--soon">${esc(inDays(daysUntil(t.date)))}</span>` : ''}${t.leaving ? `<span class="badge badge--leaving">Sai em ${daysUntil(t.leaving)} dias</span>` : ''}</div>
            ${A.xlogo(t, 'xlogo--modal')}
            <div class="hero__actions">
              ${t.soon
                ? `<button class="hbtn hbtn--primary cbtn--bell ${st.reminders.includes(id) ? 'is-on' : ''}" data-act="remind"><span class="hbtn__ico">${ICON.bell}</span><span class="hbtn__txt">${st.reminders.includes(id) ? 'Lembrete ativo' : 'Lembrar-me'}</span></button>`
                : p ? `<button class="hbtn hbtn--primary" data-act="resume"><span class="hbtn__ico">${ICON.play}</span><span class="hbtn__txt">Continuar<small>${esc(remainingLabel(t))}</small></span><span class="hbtn__bar"><span style="width:${Math.round(p.p * 100)}%"></span></span></button><button class="hbtn hbtn--glass" data-act="restart"><span class="hbtn__ico">${ICON.resume}</span><span class="hbtn__txt">Do início</span></button>`
                  : `<button class="hbtn hbtn--primary" data-act="play"><span class="hbtn__ico">${ICON.play}</span><span class="hbtn__txt">${isSeries ? 'Assistir T1:E1' : 'Assistir'}</span></button>`}
              <button class="hbtn hbtn--glass" data-act="trailer"><span class="hbtn__ico">${ICON.trailer}</span><span class="hbtn__txt">${t.soon ? 'Prévia' : 'Trailer'}</span></button>
              ${t.soon ? '' : `<button class="hround cbtn--list ${inList(id) ? 'is-on' : ''}" data-act="list" aria-label="Minha lista" data-tip="Minha lista">${ICON.plus}</button><button class="hround cbtn--like ${st.likes[id] ? 'is-on' : ''}" data-act="like" aria-label="Gostei" data-tip="Gostei">${ICON.heart}</button>`}
            </div>
          </div>
        </header>
        <div class="cmodal__body">
          ${multi ? `<div class="seasons" role="tablist" aria-label="Temporadas" style="--n:${t.seasonList.length};--on:${modalSeason - 1}">
            <span class="seasons__pill" aria-hidden="true"></span>
            ${t.seasonList.map(x => `<button class="season ${x.n === modalSeason ? 'is-on' : ''}" data-act="season" data-s="${x.n}" role="tab" aria-selected="${x.n === modalSeason}"><span class="season__name">Temporada ${x.n}</span><span class="season__sub">${x.n === t.seasonList.length && t.newSeason ? '<em>Nova</em>' : ''}${t.episodes.filter(ep => ep.s === x.n).length} ep.</span></button>`).join('')}
          </div>` : ''}
          <div class="cmodal__cols">
            <div class="cmodal__about">
              <div class="hero__meta">${t.soon ? `<span>${esc(fmtDate(t.date))}</span><i></i><span>${t.type === 'series' ? 'Série' : 'Filme'}</span>` : metaLine(t)}<i></i><span>${esc(t.genres.join(', '))}</span></div>
              ${S.tagline ? `<p class="cmodal__tag">${esc(S.tagline)}</p>` : ''}
              <p class="cmodal__syn">${esc(S.synopsis)}</p>
              ${t.connection ? `<p class="connection"><span aria-hidden="true">☾</span>${esc(t.connection)}</p>` : ''}
              ${t.memoriam ? Object.entries(t.memoriam).map(([n, y]) => `<p class="tribute"><span class="tribute__candle" aria-hidden="true"><i></i></span><span>Em memória de <b>${esc(n)}</b> <em>${esc(y)}</em>. Obrigado por cada história.</span></p>`).join('') : ''}
            </div>
            <aside class="cmodal__aside">
              ${studioChips(t) ? `<p class="lbl">${t.studios && t.studios.length > 1 ? 'Estúdios' : 'Estúdio'}</p><div class="castchips">${studioChips(t)}</div>` : ''}
              ${t.cast ? `<p class="lbl">Elenco</p><div class="castchips">${t.cast.map(n => {
                const rip = t.memoriam && t.memoriam[n];
                return rip
                  ? `<button class="castchip castchip--memoriam" data-act="cast" data-q="${esc(n)}" title="Em memória de ${esc(n)} (${esc(rip)})"><span class="castchip__star" aria-hidden="true">✦</span>${esc(n)}<small>Em memória · ${esc(rip)}</small></button>`
                  : `<button class="castchip" data-act="cast" data-q="${esc(n)}">${esc(n)}</button>`;
              }).join('')}</div>` : ''}
              ${t.rating ? `<p class="lbl">Classificação</p><p class="rate">${ratingChip(t.rating)} ${esc(t.ratingWhy)}</p>` : ''}
            </aside>
          </div>
          <nav class="tabs" role="tablist">
            ${isSeries ? '<button class="tab" data-act="tab" data-tab="eps">Episódios</button>' : ''}
            <button class="tab" data-act="tab" data-tab="more">Sugestões</button>
            ${t.soon ? '' : '<button class="tab" data-act="tab" data-tab="extras">Extras</button>'}
            <button class="tab" data-act="tab" data-tab="details">Detalhes</button>
            <span class="tabs__ink"></span>
          </nav>
          <div class="tabpanel"></div>
        </div>
      </article>`;
    modal.hidden = false;
    const panel = $('.cmodal__panel', modal);
    if (r) panel.style.transformOrigin = `${r.left + r.width / 2 - (innerWidth - panel.offsetWidth) / 2}px ${r.top + r.height / 2 - panel.offsetTop}px`;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    setTab(isSeries ? 'eps' : 'more');
    panel.scrollTop = 0;
    $('.cmodal__close', modal).focus({ preventScroll: true });
  }
  const fmtDate = (iso) => { const d = parseDate(iso); return `${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}`; };

  function setTab(tab, swapDir = 0) {
    modalTab = tab;
    const id = modal.dataset.id, t = BY[id];
    $$('.tab', modal).forEach(b => b.classList.toggle('is-on', b.dataset.tab === tab));
    const on = $('.tab.is-on', modal), ink = $('.tabs__ink', modal);
    if (on) { ink.style.width = `${on.offsetWidth}px`; ink.style.transform = `translateX(${on.offsetLeft}px)`; }
    const panel = $('.tabpanel', modal);
    let html = '';
    if (tab === 'eps') {
      const p = prog(id);
      const S = seasonOf(t, modalSeason), list = t.episodes.filter(ep => (ep.s || 1) === modalSeason), locked = modalSeason === 1 ? t.locked || 0 : 0;
      html = `<div class="eps ${swapDir ? 'eps--swap' : ''}" style="--dir:${swapDir || 1}"><div class="eps__head"><span>Temporada ${modalSeason}</span><span>${locked ? `${list.length + locked} episódios · ${list.length} disponível` : `${list.length} episódio${list.length > 1 ? 's' : ''}`}</span></div>${list.map((ep, i) => {
        const cur = p && p.e === ep.n, done = p && p.e > ep.n;
        return `<button class="ep ${cur ? 'is-cur' : ''}" data-act="ep" data-ep="${ep.n}" style="--i:${i}">
          <span class="ep__n">${ep.sn || ep.n}</span>
          <span class="ep__thumb">${art({ art: S.art, id: t.id + ep.n, cover: artOf(t, S).cover })}<span class="ep__play">${ICON.play}</span>${cur || done ? `<span class="ep__bar"><span style="width:${done ? 100 : Math.round(p.p * 100)}%"></span></span>` : ''}</span>
          <span class="ep__txt"><b>${esc(ep.name)}</b><span>${esc(ep.line)}</span></span>
          <span class="ep__dur">${ep.runtime} min</span></button>`;
      }).join('')}${Array.from({ length: locked }, (_, i) => {
        const n = list.length + i + 1;
        return `<div class="ep ep--locked" aria-disabled="true">
          <span class="ep__n">${n}</span>
          <span class="ep__thumb"><span class="ep__lock">${ICON.lock}</span></span>
          <span class="ep__txt"><b>Episódio ${n}</b><span>Indisponível no momento.</span></span>
          <span class="ep__dur">—</span></div>`;
      }).join('')}</div>`;
    } else if (tab === 'more') {
      const shares = (x) => (t.studios || []).some(sid => (x.studios || []).includes(sid)) || (t.partner && x.partner);
      const same = [...ALL.filter(x => x.id !== id && shares(x)), ...ALL.filter(x => x.id !== id && !shares(x) && x.genres.some(g => t.genres.includes(g)))].slice(0, 6);
      html = `<div class="grid grid--modal">${same.map(x => card(x)).join('')}</div>`;
    } else if (tab === 'extras') {
      const ex = [['Trailer oficial', '2 min'], ['Por trás das câmeras', '14 min'], [t.type === 'series' ? 'Recapitulando a temporada' : 'Cena estendida', '6 min']];
      html = `<div class="extras">${ex.map(([n, d], i) => `<button class="extra" data-act="trailer" style="--i:${i}"><span class="extra__art">${art({ art: t.art, id: t.id + 'x' + i, cover: t.id })}<span class="ep__play">${ICON.play}</span></span><b>${esc(n)}</b><span>${d}</span></button>`).join('')}</div>`;
    } else {
      html = `<dl class="details">
        <div><dt>Título</dt><dd>${esc(t.title)}</dd></div>
        <div><dt>Gêneros</dt><dd>${esc(t.genres.join(', '))}</dd></div>
        ${studioText(t) ? `<div><dt>${t.studios && t.studios.length > 1 ? 'Estúdios' : 'Estúdio'}</dt><dd>${esc(studioText(t))}</dd></div>` : ''}
        ${t.cast ? `<div><dt>Elenco</dt><dd>${esc(t.cast.map(n => t.memoriam && t.memoriam[n] ? `${n} (em memória)` : n).join(', '))}</dd></div>` : ''}
        ${t.year ? `<div><dt>Lançamento</dt><dd>${t.year}</dd></div>` : `<div><dt>Estreia</dt><dd>${esc(fmtDate(t.date))}</dd></div>`}
        <div><dt>Áudio</dt><dd>Português (Brasil) · Inglês [Original] · Espanhol · Dolby Atmos</dd></div>
        <div><dt>Legendas</dt><dd>Português · Inglês · Espanhol · Português (descritiva)</dd></div>
        ${t.rating ? `<div><dt>Classificação</dt><dd>${esc(D.RATING[t.rating])} · ${esc(t.ratingWhy)}</dd></div>` : ''}
        ${t.leaving ? `<div><dt>Disponível até</dt><dd>${esc(fmtDate(t.leaving))}</dd></div>` : ''}
      </dl>`;
    }
    panel.innerHTML = html;
    if (!swapDir) { panel.classList.remove('is-in'); void panel.offsetWidth; panel.classList.add('is-in'); }
    $$('.art', panel).forEach(show);
  }

  function setSeason(n, e) {
    const t = BY[modal.dataset.id];
    if (!t || !t.seasonList || n === modalSeason) return;
    const dir = n > modalSeason ? 1 : -1;
    modalSeason = n;
    const S = seasonOf(t, n);
    modal.style.setProperty('--k', S.art.c[2]);
    const sw = $('.seasons', modal);
    sw.style.setProperty('--on', n - 1);
    $$('.season', sw).forEach(b => { const on = +b.dataset.s === n; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
    // toque: onda de luz no botão
    const btn = e && e.target.closest('.season');
    if (btn) {
      const br = btn.getBoundingClientRect(), w = document.createElement('span');
      w.className = 'season__wave';
      w.style.cssText = `left:${(e.clientX || br.left + br.width / 2) - br.left}px;top:${(e.clientY || br.top + br.height / 2) - br.top}px`;
      btn.append(w); setTimeout(() => w.remove(), 800);
    }
    // capa: a nova arte se abre num círculo a partir do ponto tocado (ou do rodapé da capa)
    const hero = $('.cmodal__hero', modal), hr = hero.getBoundingClientRect();
    const x = Math.min(hr.width, Math.max(0, (e && e.clientX ? e.clientX : hr.left + hr.width / 2) - hr.left));
    const y = Math.min(hr.height, Math.max(0, (e && e.clientY ? e.clientY : hr.bottom) - hr.top));
    const layers = $$('.cmodal__layer', hero);
    layers.slice(0, -1).forEach(l => l.remove());
    const prev = layers[layers.length - 1];
    prev.classList.add('is-leaving');
    prev.insertAdjacentHTML('afterend', `<div class="cmodal__layer is-entering" style="--x:${x.toFixed(0)}px;--y:${y.toFixed(0)}px">${art(artOf(t, S), true)}</div><span class="cmodal__burst" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px"></span>`);
    const burst = prev.nextElementSibling.nextElementSibling;
    setTimeout(() => { prev.remove(); burst.remove(); }, reduceMotion ? 0 : 950);
    // texto da temporada
    const swap = (el, txt) => {
      if (!el) return;
      if (reduceMotion || !el.animate) { el.textContent = txt; return; }
      el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate3d(${-dir * 22}px,0,0)` }], { duration: 170, easing: 'cubic-bezier(.4,0,1,1)' }).onfinish = () => {
        el.textContent = txt;
        el.animate([{ opacity: 0, transform: `translate3d(${dir * 22}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)' });
      };
    };
    swap($('.cmodal__tag', modal), S.tagline);
    swap($('.cmodal__syn', modal), S.synopsis);
    // botão principal assiste à temporada escolhida (se ainda não começou)
    const pb = $('.cmodal__head [data-act="play"], .cmodal__head [data-act="ep"]', modal);
    if (pb && !prog(t.id)) {
      const first = t.episodes.find(ep => ep.s === n);
      pb.dataset.act = n === 1 ? 'play' : 'ep'; pb.dataset.ep = first.n;
      swap($('.hbtn__txt', pb), `Assistir ${epTag(first)}`);
    }
    if (modalTab === 'eps') setTab('eps', dir);
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.classList.remove('is-open');
    setTimeout(() => { modal.hidden = true; modal.innerHTML = ''; }, 380);
  }

  /* ---------------- player ---------------- */
  const pl = document.getElementById('player');
  const player = { open: false };

  function play(id, { from, ep } = {}) {
    const t = BY[id];
    if (!t || t.soon) return;
    let p = prog(id);
    let e = 1, start = 0;
    if (t.type === 'series') {
      if (from === 'ep') { e = ep; start = p && p.e === ep ? p.p : 0; }
      else if (p && from !== 'start') { e = p.e; start = p.p; }
    } else if (p && from !== 'start') start = p.p;
    if (from === 'start') start = 0;
    openPlayer(t, { e, start, trailer: false });
  }
  function playTrailer(id) { openPlayer(BY[id], { trailer: true, start: 0, e: 1 }); }

  function openPlayer(t, { e, start, trailer }) {
    closeModal();
    const dur = trailer ? 150 : t.type === 'series' ? t.episodes[e - 1].runtime * 60 : t.runtime * 60;
    const epObj = !trailer && t.type === 'series' && t.episodes ? t.episodes[e - 1] : null;
    const S = seasonOf(t, epObj ? epObj.s : trailer && modal.dataset.id === t.id && !modal.hidden ? modalSeason : 1);
    Object.assign(player, { open: true, t, e, dur, time: start * dur, playing: false, trailer, speed: 1, subs: true, lastMove: performance.now(), quote: -1, quotes: S.quotes, intro: !trailer && (t.original || (t.studios && t.studios.length > 0)) });
    pl.style.setProperty('--k', S.art.c[2]);
    pl.innerHTML = `
      <div class="player__stage">${art(artOf(t, S), true)}</div>
      <div class="player__grain"></div>
      ${player.intro ? `<div class="player__intro"><div class="pintro"><span class="pintro__w">${t.studios && t.studios.length ? esc(t.studios.map(x => SEAL_NAME[x]).join(' × ')) : 'PREPPERVERSE'}</span><span class="pintro__o">ORIGINAL</span></div></div>` : ''}
      <div class="player__title">${A.xlogo(t, 'xlogo--player')}</div>
      <p class="player__subs" aria-live="polite"></p>
      <div class="player__ui">
        <div class="player__top">
          <button class="pbtn" data-p="close" aria-label="Voltar">${ICON.back}</button>
          <div class="player__name"><b>${esc(t.title)}</b><span>${trailer ? 'Trailer' : epObj ? `${epTag(epObj)} · ${esc(epObj.name)}` : esc(t.tagline)}</span></div>
          <span class="player__note">Prévia do player · mídia em breve</span>
        </div>
        <div class="player__center">
          <button class="pbtn pbtn--mid" data-p="rw" aria-label="Voltar 10 segundos">${ICON.rw}<small>10</small></button>
          <button class="pbtn pbtn--big" data-p="toggle" aria-label="Reproduzir">${ICON.play}</button>
          <button class="pbtn pbtn--mid" data-p="ff" aria-label="Avançar 10 segundos">${ICON.ff}<small>10</small></button>
        </div>
        <button class="player__skip" data-p="skip">Pular abertura</button>
        ${epObj && e < t.episodes.length ? `<button class="player__next" data-p="next">${ICON.next}<span>Próximo episódio<small>${epTag(t.episodes[e])} · ${esc(t.episodes[e].name)}</small></span></button>` : ''}
        <div class="player__bottom">
          <div class="scrub" data-p="scrub"><div class="scrub__buf"></div><div class="scrub__fill"></div><div class="scrub__knob"></div><div class="scrub__tip">0:00</div></div>
          <div class="player__row">
            <button class="pbtn" data-p="toggle" aria-label="Reproduzir/pausar">${ICON.play}</button>
            <button class="pbtn" data-p="rw" aria-label="Voltar 10 segundos">${ICON.rw}</button>
            <button class="pbtn" data-p="ff" aria-label="Avançar 10 segundos">${ICON.ff}</button>
            <button class="pbtn" data-p="vol" aria-label="Volume">${ICON.vol}</button>
            <span class="player__time"><span class="t-cur">0:00</span> / ${fmtClock(dur)}</span>
            <span class="sp"></span>
            <button class="pbtn pbtn--txt" data-p="speed" aria-label="Velocidade">1×</button>
            <button class="pbtn is-on" data-p="subs" aria-label="Legendas">${ICON.cc}</button>
            <button class="pbtn" data-p="full" aria-label="Tela cheia">${ICON.full}</button>
          </div>
        </div>
      </div>`;
    pl.hidden = false;
    requestAnimationFrame(() => pl.classList.add('is-open'));
    window.PV.stars.setSpeed(0.004);
    updatePlayer();
    if (player.intro) setTimeout(() => { if (player.open) { $('.player__intro', pl)?.classList.add('is-done'); setPlaying(true); } }, 3200);
    else setTimeout(() => player.open && setPlaying(true), 600);
    lastFrame = performance.now();
    requestAnimationFrame(tick);
  }

  function setPlaying(on) {
    player.playing = on;
    pl.classList.toggle('is-playing', on);
    $$('[data-p="toggle"]', pl).forEach(b => { b.innerHTML = on ? ICON.pause : ICON.play; });
    if (!on) showUI();
  }
  function showUI() { player.lastMove = performance.now(); pl.classList.remove('ui-hidden'); }

  let lastFrame = 0;
  function tick(now) {
    if (!player.open) return;
    const dt = Math.min((now - lastFrame) / 1000, 0.1);
    lastFrame = now;
    if (player.playing) {
      player.time = Math.min(player.dur, player.time + dt * player.speed);
      if (player.time >= player.dur) { setPlaying(false); finishPlayback(); }
    }
    if (player.playing && now - player.lastMove > 2800) pl.classList.add('ui-hidden');
    updatePlayer();
    requestAnimationFrame(tick);
  }

  function updatePlayer() {
    const f = player.time / player.dur;
    $('.scrub__fill', pl).style.width = `${f * 100}%`;
    $('.scrub__knob', pl).style.left = `${f * 100}%`;
    $('.scrub__buf', pl).style.width = `${Math.min(100, f * 100 + 8)}%`;
    $('.t-cur', pl).textContent = fmtClock(player.time);
    const skip = $('.player__skip', pl);
    skip.classList.toggle('is-shown', !player.trailer && player.playing && player.time > 4 && player.time < 70);
    const nx = $('.player__next', pl);
    if (nx) nx.classList.toggle('is-shown', f > 0.92);
    const subs = $('.player__subs', pl);
    const Q = player.quotes || player.t.quotes || (player.t.blurb || '').split(/(?<=[.!?])\s+/).filter(Boolean);
    const qi = player.subs && player.playing ? Math.floor(player.time / 6) % (Q.length + 1) : -1;
    if (qi !== player.quote) {
      player.quote = qi;
      subs.classList.remove('is-in');
      if (qi >= 0 && qi < Q.length) { subs.textContent = Q[qi]; void subs.offsetWidth; subs.classList.add('is-in'); }
    }
  }

  function finishPlayback() {
    if (player.trailer) { closePlayer(); toast('Fim do trailer'); return; }
    const t = player.t;
    if (t.type === 'series' && player.e < t.episodes.length) { toast(`Próximo: ${epTag(t.episodes[player.e])}`, t.art.c[2]); nextEpisode(); }
    else closePlayer();
  }
  function nextEpisode() {
    const t = player.t;
    saveProgress(true);
    openPlayer(t, { e: player.e + 1, start: 0, trailer: false });
  }

  function saveProgress(finishedEp = false) {
    if (player.trailer || !player.t) return;
    const t = player.t, f = player.time / player.dur;
    if (f < 0.01 && !finishedEp) return;
    if (t.type === 'series') {
      if (f > 0.95 || finishedEp) {
        if (player.e < t.episodes.length) st.progress[t.id] = { e: player.e + 1, p: 0.001 };
        else delete st.progress[t.id];
      } else st.progress[t.id] = { e: player.e, p: f };
    } else if (f > 0.95) delete st.progress[t.id];
    else st.progress[t.id] = { p: f };
    st.order = [t.id, ...st.order.filter(x => x !== t.id)];
    saveState();
  }

  function closePlayer() {
    if (!player.open) return;
    saveProgress();
    player.open = false;
    pl.classList.remove('is-open');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    window.PV.stars.setSpeed(0.018);
    setTimeout(() => { pl.hidden = true; pl.innerHTML = ''; }, 420);
    if (!player.trailer && view === 'home') {
      const y = root.scrollTop;
      setView('home', { scroll: false });
      root.scrollTop = y;
    }
  }

  pl.addEventListener('pointermove', showUI);
  pl.addEventListener('click', (e) => {
    showUI();
    const b = e.target.closest('[data-p]');
    if (!b) { if (e.target.closest('.player__stage, .player__subs, .player__title') || e.target === pl) setPlaying(!player.playing); return; }
    const a = b.dataset.p;
    if (a === 'close') closePlayer();
    else if (a === 'toggle') setPlaying(!player.playing);
    else if (a === 'rw') { player.time = Math.max(0, player.time - 10); flashSeek('-10'); }
    else if (a === 'ff') { player.time = Math.min(player.dur - 1, player.time + 10); flashSeek('+10'); }
    else if (a === 'skip') { player.time = 72; b.classList.remove('is-shown'); }
    else if (a === 'next') nextEpisode();
    else if (a === 'speed') { const sp = [1, 1.25, 1.5, 2, 0.75]; player.speed = sp[(sp.indexOf(player.speed) + 1) % sp.length]; b.textContent = `${player.speed}×`; }
    else if (a === 'subs') { player.subs = !player.subs; b.classList.toggle('is-on', player.subs); player.quote = -2; toast(player.subs ? 'Legendas: Português' : 'Legendas desativadas'); }
    else if (a === 'vol') { b.classList.toggle('is-muted'); }
    else if (a === 'full') { (document.fullscreenElement ? document.exitFullscreen() : pl.requestFullscreen?.())?.catch?.(() => {}); }
  });
  function flashSeek(txt) {
    const el = document.createElement('span');
    el.className = 'seekflash'; el.textContent = txt;
    pl.append(el); setTimeout(() => el.remove(), 700);
  }
  // arrastar a barra de progresso
  pl.addEventListener('pointerdown', (e) => {
    const sc = e.target.closest('.scrub');
    if (!sc) return;
    const move = (ev) => {
      const r = sc.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
      player.time = f * player.dur;
      updatePlayer();
    };
    move(e);
    sc.setPointerCapture(e.pointerId);
    sc.addEventListener('pointermove', move);
    sc.addEventListener('pointerup', () => sc.removeEventListener('pointermove', move), { once: true });
  });
  pl.addEventListener('pointermove', (e) => {
    const sc = e.target.closest('.scrub');
    if (!sc) return;
    const r = sc.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const tip = $('.scrub__tip', sc);
    tip.style.left = `${f * 100}%`;
    tip.textContent = fmtClock(f * player.dur);
  });

  /* ---------------- busca ---------------- */
  const search = document.getElementById('csearch');
  function openSearch(q) {
    const genres = [...new Set(D.TITLES.flatMap(t => t.genres))].slice(0, 12);
    search.innerHTML = `
      <div class="csearch__bar">
        <span class="csearch__ico">${ICON.search}</span>
        <input class="csearch__input" type="search" placeholder="Títulos, pessoas, gêneros" autocomplete="off" aria-label="Buscar">
        <button class="pbtn" data-act="close-search" aria-label="Fechar busca">${ICON.close}</button>
      </div>
      <div class="csearch__chips">${genres.map(g => `<button class="chip" data-act="q" data-q="${esc(g)}">${esc(g)}</button>`).join('')}</div>
      <p class="csearch__count"></p>
      <div class="grid csearch__res"></div>`;
    search.hidden = false;
    requestAnimationFrame(() => search.classList.add('is-open'));
    const input = $('.csearch__input', search);
    input.value = q;
    input.addEventListener('input', runSearch);
    runSearch();
    setTimeout(() => input.focus(), 60);
  }
  function runSearch() {
    const q = norm($('.csearch__input', search).value.trim());
    const res = q ? ALL.filter(t => norm([t.title, ...(t.cast || []), ...t.genres, t.synopsis || t.blurb || ''].join(' ')).includes(q)) : ALL.filter(t => !t.soon).slice(0, 8);
    $('.csearch__count', search).textContent = q ? (res.length ? `${res.length} resultado${res.length > 1 ? 's' : ''}` : 'Nada encontrado. Tente um nome do elenco ou um gênero.') : 'Populares agora';
    $('.csearch__res', search).innerHTML = res.map((t, i) => `<div class="grid__cell is-in" style="--i:${i % 10}">${card(t, { progress: true })}</div>`).join('');
    $$('.csearch__res .art', search).forEach(show);
  }
  function closeSearch() {
    search.classList.remove('is-open');
    setTimeout(() => { search.hidden = true; search.innerHTML = ''; }, 300);
  }
  search.addEventListener('click', (e) => {
    const c = e.target.closest('.card');
    if (c && !e.target.closest('[data-act]')) { closeSearch(); openModal(c.dataset.id, c); }
  });

  /* ---------------- teclado global ---------------- */
  addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (player.open) {
      if (e.key === 'Escape') closePlayer();
      else if (e.key === ' ' || e.key === 'k') { e.preventDefault(); setPlaying(!player.playing); }
      else if (e.key === 'ArrowLeft') { player.time = Math.max(0, player.time - 10); flashSeek('-10'); }
      else if (e.key === 'ArrowRight') { player.time = Math.min(player.dur - 1, player.time + 10); flashSeek('+10'); }
      showUI();
      return;
    }
    if (e.key === 'Escape') { if (!search.hidden) closeSearch(); else if (!modal.hidden) closeModal(); else closeMenu(); }
    if (e.key === '/' && search.hidden && !e.target.matches('input')) { e.preventDefault(); openSearch(''); }
  });

  /* ---------------- abrir / fechar ---------------- */
  function open(p) {
    profile = p;
    st = loadState(p.id);
    document.body.className = 'on-catalog';
    window.PV.setAccent(p.color);
    root.style.setProperty('--accent-p', p.color);
    shell();
    fillMe();
    root.hidden = false;
    root.classList.remove('is-leaving');
    root.classList.remove('is-shown'); void root.offsetWidth; root.classList.add('is-shown');
    window.PV.stars.setSpeed(0.018);
    window.PV.stars.pause(LITE);
    scrolled = false; para = { x: 0, y: 0, s: 0 };
    setView('home');
    requestAnimationFrame(moveInk);
    setTimeout(moveInk, 400);
  }
  function close() {
    clearInterval(heroTimer);
    window.PV.stars.pause(false);
    if (player.open) closePlayer();
    closeModal();
    if (!search.hidden) closeSearch();
    root.hidden = true;
    root.classList.remove('is-leaving', 'is-shown');
    root.innerHTML = '';
  }

  window.PV.catalog = { open, close };
})();
