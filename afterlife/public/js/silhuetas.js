// Silhuetas e logo da abertura, desenhados em canvas e entregues como texturas:
// R = forma nítida, G = forma desfocada (relevo e contraluz), B = segunda forma (o lobo).
export const FONTE = '"Cinzel Decorative"';
const tela = (l, a) => { const c = document.createElement('canvas'); c.width = l; c.height = a; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; return [c, x]; };
const f = (x, d) => x.fill(new Path2D(d));
const traco = (x, d, l) => { x.lineWidth = l; x.stroke(new Path2D(d)); };
const espelhar = (x, fn) => { fn(); x.save(); x.translate(1024, 0); x.scale(-1, 1); fn(); x.restore(); };

function bruxa(x) {
  espelhar(x, () => {
    f(x, 'M512 330C470 330 440 345 424 372C432 440 452 480 458 530C446 640 404 780 330 960C360 945 380 975 404 955C426 985 452 950 474 975C490 955 505 965 514 960V330z');
    // manga larga e braço erguido
    f(x, 'M428 366C392 352 356 330 322 296L286 226L262 236C270 280 282 316 296 344C288 420 270 470 236 540C262 526 270 540 284 516C300 530 312 500 330 504C366 470 410 440 452 448z');
    f(x, 'M268 246C258 224 252 204 252 186L262 208L258 164L271 200L274 152L283 200L296 160L292 208L308 188C306 212 300 226 292 238z');
    // cabelo ao vento
    f(x, 'M514 178C478 178 458 206 458 244C456 290 430 316 400 330C420 332 432 326 442 318C430 356 396 384 366 392C400 398 424 380 440 362C434 404 414 432 392 448C430 446 452 410 462 376L514 380z');
  });
  f(x, 'M512 176C482 176 466 204 468 240C470 276 490 306 512 312C534 306 554 276 556 240C558 204 542 176 512 176z');
}
function vampiro(x) {
  x.save(); x.translate(512 * 0.17, 0); x.scale(0.83, 1);
  espelhar(x, () => {
    // casaco longo, ombro e gola alta
    f(x, 'M514 262C492 262 470 270 452 280C420 288 390 298 378 326C366 380 366 440 372 520C378 560 390 590 396 610C390 720 366 830 340 930C376 920 420 930 452 912L514 640z');
    f(x, 'M514 340L488 300C468 284 446 262 424 222C424 262 432 296 452 318L474 340z');
    // braço e garras
    f(x, 'M380 322C356 360 346 430 340 500C334 540 326 566 322 590L312 650L326 614L322 672L336 618L340 676L348 616L358 658L358 604C366 570 384 500 402 430z');
    f(x, 'M486 640L470 958C470 968 440 976 436 984H500L510 700z');
  });
  x.restore();
  f(x, 'M512 158C486 158 474 178 476 206C477 232 490 256 512 268C534 256 547 232 548 206C550 178 538 158 512 158z');
  f(x, 'M474 236H550V340H474z');
  // cabelo até a gola, repartido de lado
  f(x, 'M504 142C472 140 456 164 458 198C460 226 452 250 446 276C462 280 476 272 484 258C478 236 480 214 486 200C504 202 524 192 534 180C542 200 544 236 540 258C548 274 562 280 578 274C570 250 566 228 566 200C568 160 542 140 504 142z');
}
function pedra(x) { f(x, 'M0 1024V800C90 790 150 770 230 742C290 716 340 716 400 700C470 676 540 676 600 668C660 662 704 668 724 684C706 700 690 706 684 730C668 760 676 790 654 830C640 880 650 940 624 1024z'); }
function homem(x) { // de pé, braços abertos, no instante da mudança
  x.save(); x.translate(8, 0);
  espelhar(x, () => {
    f(x, 'M514 388C494 390 470 394 452 404C436 424 424 456 412 486C400 508 388 528 380 548L370 572L384 560L380 584L394 562L394 586L404 560L414 566C420 540 434 516 444 492L462 456C466 486 472 512 472 540C466 590 460 640 452 676L434 690L436 702H484L490 672C496 636 504 600 512 566L514 560z');
  });
  f(x, 'M506 316C486 318 476 336 480 356C484 374 494 386 500 392V404H528V390C540 380 548 362 544 342C540 324 526 314 506 316z');
  f(x, 'M480 344C470 322 488 304 512 306L528 298L530 308L548 308L542 320L554 330L542 334L546 352C534 336 500 330 480 344z');
  x.restore();
}
function lobo(x) { // sentado, uivando
  f(x, 'M428 690C396 684 372 690 344 704C320 716 296 712 284 696C304 700 316 690 334 676C360 656 390 650 412 650C412 600 430 552 466 520C486 500 500 470 512 440C520 412 536 392 556 376C552 356 548 342 550 326L566 344C572 336 580 332 588 330C606 306 622 280 634 250C640 240 652 242 654 252C656 270 650 282 648 292L664 284C672 282 676 290 670 298C656 318 646 334 640 352C634 372 628 388 624 404C632 436 634 470 626 502C622 540 616 580 618 620C620 650 630 662 646 670C654 676 650 686 640 688H590C584 660 582 630 574 600C566 630 552 652 534 664C548 668 554 678 548 688z');
  // pelo eriçado, no dorso e na garganta
  f(x, 'M530 400L506 414L518 422L498 442L510 450L484 474L496 480L468 502L482 508L452 530L466 538L438 562L452 568L426 592L440 598L420 624L460 640L540 520z M626 440L640 456L630 460L642 480L628 482L636 504L622 506L604 460z');
}
function perfil(x) { // rosto de perfil; o shader espelha para criar a duplicata
  f(x, 'M40 1024C90 968 190 940 262 912C300 894 318 860 316 820L300 770C220 760 170 700 160 620C120 560 116 500 126 440C140 312 230 222 366 214C456 210 528 250 562 326C576 360 582 392 586 420C588 440 584 452 588 466C602 492 622 520 640 546C648 560 640 570 620 574C614 578 614 586 618 594C628 602 634 610 632 618C630 626 622 628 612 630C622 636 628 644 624 654C620 664 608 668 604 678C602 690 608 702 604 718C596 742 574 752 546 752C518 754 494 764 482 782C474 806 476 836 484 868C500 906 560 940 640 966L700 1024z');
  // coque baixo e mechas soltas
  f(x, 'M210 560C160 540 100 566 88 622C78 680 116 732 172 734C228 734 262 690 256 640C254 600 236 572 210 560z');
  traco(x, 'M470 400C474 480 452 540 462 610C468 660 450 700 458 752', 6); traco(x, 'M300 760C280 820 310 860 288 930', 7); traco(x, 'M180 720C160 790 190 830 170 890', 5);
}

// ---- logo: letras de Cinzel Decorative com o A redesenhado, sem travessa: quem a faz é o fio de sangue ----
function letraA(x, px, base, h) {
  const k = h / 700, p = (d) => { x.save(); x.translate(px, base); x.scale(k, k); f(x, d); x.restore(); };
  p('M330 -716C344 -690 352 -668 362 -640L566 -78C578 -44 600 -22 640 -14V0H420V-14C462 -20 474 -40 462 -76L296 -548C288 -520 280 -500 270 -474L150 -128C126 -60 92 -8 28 24C-40 58 -120 52 -146 4C-160 -28 -140 -62 -106 -62C-80 -62 -66 -40 -76 -18C-82 -6 -94 -4 -104 -8C-96 14 -60 22 -20 4C34 -20 72 -70 98 -140L268 -612C284 -656 300 -690 330 -716z');
  return 640 * k;
}
export const LOGO = { // âncoras do fio, em frações da largura do logo (origem no centro, y para cima)
  larga: { razao: 0.5, alvo: null }, alta: { razao: 1, alvo: null },
};
function logo(x, L, A, alta) {
  LOGO[alta ? 'alta' : 'larga'].letras = x.canvas;
  x.textBaseline = 'alphabetic';
  const escrever = (t, px, base, corpo, esp = 0) => { x.font = `700 ${corpo}px ${FONTE}, serif`; for (const ch of t) { x.fillText(ch, px, base); px += x.measureText(ch).width + esp; } return px - esp; };
  const medir = (t, corpo, esp = 0) => { x.font = `700 ${corpo}px ${FONTE}, serif`; return [...t].reduce((s, ch) => s + x.measureText(ch).width + esp, -esp); };
  const ancoras = (o) => { LOGO[alta ? 'alta' : 'larga'].alvo = Object.fromEntries(Object.entries(o).map(([k, [px, py]]) => [k, [px / L - 0.5, (A / 2 - py) / L]])); };
  if (!alta) {
    const h = 470, base = 620, c = 282, k = h / 700, lA = 600 * k, m = medir('fterlif', c, 6), e = c * 1.36, mE = medir('E', e);
    const total = 150 * k + lA + m + mE - 10; let px = (L - total) / 2 + 150 * k;
    const ax = px; letraA(x, px, base, h); px += lA - 14;
    const ini = px; px = escrever('fterlif', px, base, c, 6) + 4; escrever('E', px, base + 34, e);
    ancoras({ a1: [ax + 185 * k, base - 235 * k], a2: [ax + 505 * k, base - 235 * k], fim: [px + mE, base + 34], meio: [ini + m * 0.5, base], pe: [ax, base] });
  } else {
    const h = 400, base = 460, c = 208, k = h / 700, lA = 600 * k, m = medir('fter', c, 2), total = 130 * k + lA + m; let px = (L - total) / 2 + 130 * k;
    const ax = px; letraA(x, px, base, h); escrever('fter', px + lA - 16, base, c, 2);
    const g = 268, m2 = medir('life', g, 16), p2 = (L - m2) / 2 + 40; escrever('life', p2, base + 262, g, 14);
    ancoras({ a1: [ax + 185 * k, base - 235 * k], a2: [ax + 505 * k, base - 235 * k], fim: [p2 + m2, base + 262], meio: [L / 2, base + 262], pe: [ax, base] });
  }
}

function desfocar(v, L, A, r) { // três passadas de caixa ≈ gaussiana
  let a = v, b = new Float32Array(v.length);
  for (let n = 0; n < 3; n++) for (const [w, h, dx, dy] of [[L, A, 1, L], [A, L, L, 1]]) {
    for (let j = 0; j < h; j++) { const o = j * dy; let s = 0; for (let i = -r; i <= r; i++) s += a[o + Math.max(0, Math.min(w - 1, i)) * dx]; for (let i = 0; i < w; i++) { b[o + i * dx] = s / (2 * r + 1); s += a[o + Math.min(w - 1, i + r + 1) * dx] - a[o + Math.max(0, i - r) * dx]; } }
    [a, b] = [b, a];
  }
  return a;
}
function compor(L, A, raio, ...formas) {
  const canais = formas.map((fn) => { const [, x] = tela(L, A); fn(x, L, A); const d = x.getImageData(0, 0, L, A).data, v = new Float32Array(L * A); for (let i = 0; i < v.length; i++) v[i] = d[i * 4 + 3]; return v; });
  const g = desfocar(Float32Array.from(canais[0]), L, A, raio), g2 = canais[1] && desfocar(Float32Array.from(canais[1]), L, A, raio);
  const px = new Uint8Array(L * A * 4);
  for (let i = 0; i < L * A; i++) { px[i * 4] = canais[0][i]; px[i * 4 + 1] = g[i]; px[i * 4 + 2] = canais[1] ? canais[1][i] : 0; px[i * 4 + 3] = g2 ? g2[i] : 255; }
  return { largura: L, altura: A, px };
}
const pausa = () => new Promise((ok) => setTimeout(ok));
export async function criarMascaras() {
  const r = {};
  for (const [nome, ...fs] of [['bruxa', bruxa], ['vampiro', vampiro], ['lobo', (x) => { pedra(x); homem(x); }, (x) => { pedra(x); lobo(x); }], ['perfil', perfil]]) { r[nome] = compor(1024, 1024, 7, ...fs); await pausa(); }
  return r;
}
export const criarLogo = (alta) => (alta ? compor(1024, 1024, 4, (x, l, a) => logo(x, l, a, true)) : compor(2048, 1024, 7, (x, l, a) => logo(x, l, a, false)));
