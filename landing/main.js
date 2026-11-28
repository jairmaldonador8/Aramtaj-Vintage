const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p, a, b) => clamp((p - a) / (b - a));
const ease = t => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* palabras para el texto de "Nosotros" */
function splitWords() {
  document.querySelectorAll('[data-words]').forEach(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  });
}
splitWords();

const hero = document.querySelector('.hero');
const stage = document.querySelector('.hero__stage');
const clip = document.querySelector('.hero__clip');
const heroImg = document.querySelector('.hero__img');

const sparkle = document.querySelector('.sparkle');
const titleSpans = document.querySelectorAll('.hero__title span');
const caption = document.querySelector('.hero__caption');
const cta = document.querySelector('.hero__actions');
const hint = document.querySelector('.hero__hint');
const meta = document.querySelector('.hero__meta');
const line = document.querySelector('.hero__line');
const eyebrow = document.querySelector('.hero__eyebrow');
const lede = document.querySelector('.hero__lede');
const nav = document.querySelector('.nav');
const trioHead = document.querySelector('.trio__head');
const trio = document.querySelector('.trio');
const cats = [...document.querySelectorAll('.cat')];
const ringsPh = document.querySelector('.cat--rings .ph');
const catCaps = document.querySelectorAll('.cat__cap');
const deck = document.querySelector('.deck');
const toc = document.querySelector('.toc');
const ringsCard = document.querySelector('.cat--rings');
const ringImg = document.querySelector('.ring-img');
let deckReset = () => {};
const car = document.querySelector('.car');
const bar = document.querySelector('.car__bar');

/* cámara sobre la foto HD (2000×1328): de la mano completa al anillo de rubí */
const IW = 2000, IH = 1328;
const RUBY = { x: 873 / IW, y: 536 / IH };
let tall = false;
// En teléfono (o pantalla táctil) se omiten los desenfoques animados: son lo más caro de pintar.
const lite = matchMedia('(pointer: coarse)').matches;
/* Geometría cacheada: se mide solo al cargar y al cambiar el tamaño, nunca en cada cuadro
   (leer medidas después de escribir estilos obligaba a recalcular el layout en cada scroll). */
let G = null;
function offsetIn(el, root) {
  let x = 0, y = 0, n = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  if (n !== root) { const a = el.getBoundingClientRect(), b = root.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top }; }
  return { x, y };
}
function measure() {
  const W = stage.clientWidth, H = stage.clientHeight;
  const o = offsetIn(ringsPh, stage); // offsets: no les afectan los transforms de la pila de cartas
  const rr = { left: o.x, top: o.y, width: ringsPh.offsetWidth, height: ringsPh.offsetHeight };
  // encuadre final dentro de la carta Rings: el rubí centrado, con zoom de joyería
  const sc = Math.max(rr.width / IW, rr.height / IH) * 1.8;
  Object.assign(ringImg.style, { width: IW * sc + 'px', height: IH * sc + 'px',
    left: rr.width / 2 - RUBY.x * IW * sc + 'px', top: rr.height / 2 - RUBY.y * IH * sc + 'px' });
  let top = 0, n = hero; while (n) { top += n.offsetTop; n = n.offsetParent; }
  G = { W, H, rr, sc, heroTop: top, heroH: hero.offsetHeight };
}
function layoutMedia() {
  tall = innerWidth / innerHeight < 0.8;
  craftVideoSrc();
  document.documentElement.classList.toggle('is-tall', tall);
  measure();
  tick();
}
function camera(z) {
  const { W, H } = G;
  const cover = Math.max(W / IW, H / IH);
  let s0, s1, c0, fy0;
  if (tall) {
    s0 = W / 1640;                       // de las uñas a la muñeca, a todo el ancho
    c0 = { x: (98 + 1738) / 2 / IW, y: .5 };
    fy0 = .455;                          // mano un poco más abajo, cerca del logotipo
    s1 = cover * 1.5;
  } else {
    s0 = Math.min(W / IW, H / IH) * .76; // mano completa y algo más pequeña: deja el pie libre al logotipo
    c0 = { x: .5, y: .5 };
    fy0 = .045 + .5 * IH * s0 / H;       // la foto arranca justo bajo el menú
    s1 = cover * 2.1;
  }
  const s = Math.exp(lerp(Math.log(s0), Math.log(s1), z));
  const cz = z * z * (3 - 2 * z);
  const cx = lerp(c0.x, RUBY.x, cz), cy = lerp(c0.y, RUBY.y, cz), fy = lerp(fy0, .5, cz);
  const w = IW * s, h = IH * s;
  let left = W / 2 - cx * w, top = H * fy - cy * h;
  // si sobra ancho, la mano se apoya a la derecha (el brazo sale por el borde) y deja aire al título
  if (w >= W) left = clamp(left, W - w, 0); else left = tall ? lerp(W / 2 - c0.x * w, (W - w) / 2, cz) : lerp(W - w, (W - w) / 2, cz);
  if (h >= H) top = clamp(top, H - h, 0);
  return { s, left, top, w, h };
}

/* progreso real del scroll dentro del hero (0 → 1) */
function heroTarget() {
  return clamp((scrollY - G.heroTop) / (G.heroH - innerHeight));
}

function heroFrame(p) {
  line.style.setProperty('--p', range(p, 0, .5));
  nav.classList.toggle('hide', scrollY > 30);

  // 1. zoom de la cámara hacia el anillo (0 → 0.5), con un leve desenfoque de movimiento
  const z = ease(range(p, 0, .5)) * .35 + range(p, 0, .5) * .65;
  const cam = camera(z);
  // 5a. al encogerse hacia la tarjeta "Rings", el rubí viaja con el recorte y queda centrado en ella
  const k = ease(range(p, .76, .9));
  const { rr, sc, W, H } = G;
  if (k > 0) {
    const s2 = Math.exp(lerp(Math.log(cam.s), Math.log(sc), k));
    const px = lerp(cam.left + RUBY.x * cam.w, rr.left + rr.width / 2, k);
    const py = lerp(cam.top + RUBY.y * cam.h, rr.top + rr.height / 2, k);
    cam.s = s2; cam.w = IW * s2; cam.h = IH * s2;
    cam.left = px - RUBY.x * cam.w; cam.top = py - RUBY.y * cam.h;
  }
  // al terminar, la foto pasa a vivir dentro de la carta (y ya se puede arrastrar)
  const landed = k >= .999;
  clip.style.visibility = landed ? 'hidden' : '';
  ringImg.style.visibility = landed ? 'visible' : 'hidden';
  if (!landed) deckReset();
  // solo transform (GPU): sin cambiar width/height, que obligaba a recalcular el layout en cada cuadro
  heroImg.style.transform = `translate3d(${cam.left}px, ${cam.top}px, 0) scale(${cam.s})`;
  const hb = lite ? 0 : Math.sin(Math.PI * range(p, .3, .5)) * 3.5;
  heroImg.style.filter = hb > .05 ? `blur(${hb.toFixed(2)}px)` : 'none';
  const rx = cam.left + RUBY.x * cam.w, ry = cam.top + RUBY.y * cam.h;

  // 2. el título se desenfoca y se va
  titleSpans.forEach((s, i) => {
    const t = range(p, .005 + i * .025, .07 + i * .03);
    s.style.opacity = 1 - t;
    s.style.filter = !lite && t > .005 ? `blur(${(t * 12).toFixed(2)}px)` : 'none';
  });
  cta.style.opacity = meta.style.opacity = eyebrow.style.opacity = lede.style.opacity = 1 - range(p, .005, .05);
  hint.style.opacity = 1 - range(p, .07, .12);

  // 4. ficha y destello
  const cap = range(p, .55, .6) - range(p, .7, .74);
  caption.style.opacity = cap;
  caption.style.filter = !lite && cap > 0 && cap < .995 ? `blur(${((1 - cap) * 6).toFixed(2)}px)` : 'none';
  const s = range(p, .58, .63) - range(p, .63, .69);
  sparkle.style.opacity = s;
  sparkle.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%) scale(${(.3 + s * .9) * cam.s * 1.6}) rotate(${p * 120}deg)`;

  // 5. se encoge hacia la columna central y aparecen los otros dos anillos
  // destino: el hueco de la tarjeta "Rings"
  const T = [rr.top / H * 100, (H - rr.top - rr.height) / H * 100,
             rr.left / W * 100, (W - rr.left - rr.width) / W * 100];
  clip.style.setProperty('--ct', `${k * T[0]}%`);
  clip.style.setProperty('--cb', `${k * T[1]}%`);
  clip.style.setProperty('--cl', `${k * T[2]}%`);
  clip.style.setProperty('--cr', `${k * T[3]}%`);
  const g = range(p, .82, .94);
  stage.style.background = g > 0 ? `color-mix(in srgb, #f0ebe9 ${(1 - g) * 100}%, #f6f3ef)` : '';
  trioHead.style.opacity = g;
  trio.classList.toggle('on', g > .5);
  car.style.opacity = bar.style.opacity = range(p, .88, .98);
  toc.style.opacity = range(p, .84, .95);
  ringsCard.style.setProperty('--paper', g);
  // entrada de las cartas de detrás: cortinilla de abajo arriba y la foto que se asienta
  cats.slice(1).forEach((el, i) => {
    const gi = ease(range(p, .9 + i * .014, .96 + i * .008));
    el.style.opacity = gi > 0 ? 1 : 0;
    el.style.setProperty('--rv', `${(1 - gi) * 100}%`);
    const im = el.querySelector('.ph img');
    if (im) im.style.setProperty('--es', 1.22 - .22 * gi);
  });
  cats.forEach((el, i) => {
    const ci = ease(range(p, .86 + i * .015, .93 + i * .012));
    const cap = el.querySelector('.cat__cap');
    cap.style.opacity = ci;
    cap.style.setProperty('--cy', `${(1 - ci) * 18}px`);
  });
}

const about = document.querySelector('.about');
let words = [...document.querySelectorAll('.about__text .w')];
const floats = document.querySelectorAll('.float');
const items = document.querySelectorAll('.item');
const tex = document.querySelector('.craft__tex video');
const wsImg = document.querySelector('.workshop__img');

function aboutFrame() {
  const r = about.getBoundingClientRect();
  const p = clamp((innerHeight - r.top) / (r.height + innerHeight));
  floats.forEach(f => {
    const sp = parseFloat(f.dataset.speed);
    f.style.transform = `translateY(${(p - .5) * sp * innerHeight * (innerWidth < 800 ? .35 : 1)}px) rotate(${(p - .5) * sp * 30}deg)`;
  });
  const shown = Math.round(range(p, .18, .48) * words.length);
  words.forEach((w, i) => w.classList.toggle('on', i < shown));
}

function parallaxFrame() {
  items.forEach(it => {
    const r = it.getBoundingClientRect();
    const d = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    it.style.transform = `translateY(${d * parseFloat(it.dataset.speed) * -220}px)`;
  });
  const tr = tex.parentElement.getBoundingClientRect();
  tex.style.transform = `translateY(${-range(innerHeight - tr.top, 0, innerHeight + tr.height) * 7}%)`;
  if (wsImg) {
    const wr = wsImg.getBoundingClientRect();
    const wp = range(innerHeight - wr.top, 0, innerHeight * .9);
    wsImg.style.setProperty('--wi', `${(1 - ease(wp)) * 10}%`);
    wsImg.firstElementChild.style.transform = `translateY(${-wp * 12}%)`;
  }
}


/* catálogo de cartas: se arrastran con la mano; lanzada lejos, la carta pasa al fondo */
(() => {
  const num = car.querySelector('.car__num b');
  const prev = car.querySelector('.car__prev'), next = car.querySelector('.car__next');
  const tocBtns = [...toc.querySelectorAll('button')];
  let order = cats.map((_, i) => i), shown = 0;

  function setCount(i) {
    if (i === shown) return;
    const dir = (i - shown + cats.length) % cats.length <= cats.length / 2 ? 1 : -1;
    shown = i;
    num.style.transform = `translateY(${-110 * dir}%)`;
    setTimeout(() => {
      num.textContent = String(i + 1).padStart(2, '0');
      num.style.transition = 'none';
      num.style.transform = `translateY(${110 * dir}%)`;
      num.offsetHeight;
      num.style.transition = '';
      num.style.transform = 'translateY(0)';
    }, 260);
  }
  // posición de cada carta según su profundidad en la pila: abanico suave hacia la derecha
  function pose(d) {
    const m = innerWidth < 800 ? .55 : 1;
    return `translate3d(${d * 22 * m}px, ${d * 6 * m}px, 0) rotate(${d * 2.4}deg) scale(${1 - d * .045})`;
  }
  function layout() {
    order.forEach((ci, d) => {
      const el = cats[ci];
      el.style.zIndex = 20 - d;
      el.style.transform = pose(d);
      el.style.filter = d ? `brightness(${1 - d * .035})` : '';
      el.style.pointerEvents = d ? 'none' : '';
      el.setAttribute('tabindex', d ? '-1' : '0');
      const im = el.querySelector('.ph img:not(.ring-img)');
      if (im) im.style.setProperty('--px', '0px');
    });
    const top = order[0];
    tocBtns.forEach((b, i) => b.classList.toggle('on', i === top));
    setCount(top);
    bar.style.setProperty('--cp', (top + 1) / cats.length);
  }
  const rotateTo = i => { const at = order.indexOf(i); order = order.slice(at).concat(order.slice(0, at)); layout(); };

  // lanza la carta de arriba fuera y la manda al fondo
  function fling(dir = -1, vy = 0) {
    const el = cats[order[0]];
    const w = el.offsetWidth;
    el.classList.remove('held');
    el.classList.add('fly');
    el.style.transform = `translate3d(${dir * w * 1.25}px, ${vy * 120 - 30}px, 0) rotate(${dir * 16}deg)`;
    setTimeout(() => {
      el.classList.remove('fly');
      order.push(order.shift());
      layout();
    }, 330);
  }
  // trae la última carta de vuelta desde la izquierda
  function bringBack() {
    const ci = order[order.length - 1], el = cats[ci];
    el.style.transition = 'none';
    el.style.zIndex = 30;
    el.style.transform = `translate3d(${-el.offsetWidth * 1.25}px, -30px, 0) rotate(-16deg)`;
    el.offsetHeight;
    el.style.transition = '';
    order.unshift(order.pop());
    layout();
  }
  deckReset = () => { if (order[0] !== 0 || order.some((v, i) => v !== i)) { order = cats.map((_, i) => i); layout(); } };

  next.addEventListener('click', () => fling(-1));
  prev.addEventListener('click', bringBack);
  tocBtns.forEach((b, i) => b.addEventListener('click', () => rotateTo(i)));
  deck.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); fling(-1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); bringBack(); }
  });
  // Flechas del teclado sin tener que enfocar las cartas: mientras las categorías están en pantalla
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    if (!trio.classList.contains('on') || document.documentElement.classList.contains('menu-open')) return;
    if (hero.getBoundingClientRect().bottom < innerHeight * .6) return; // la portada ya quedó atrás
    if (e.target.closest && e.target.closest('input, textarea, select, .deck')) return;
    e.preventDefault();
    if (e.key === 'ArrowRight') fling(-1); else bringBack();
  });

  // arrastre con ratón o dedo: la carta se inclina con el gesto y la foto se desplaza dentro
  let drag = null, moved = false;
  deck.addEventListener('pointerdown', e => {
    const el = e.target.closest('.cat');
    if (!el || el !== cats[order[0]]) return;
    drag = { el, x: e.clientX, y: e.clientY, lx: e.clientX, lt: performance.now(), v: 0, axis: null, id: e.pointerId };
    moved = false;
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.axis && Math.hypot(dx, dy) > 6) drag.axis = Math.abs(dx) > Math.abs(dy) * .8 ? 'x' : 'y';
    if (drag.axis !== 'x') return;
    moved = true;
    drag.el.classList.add('held');
    drag.el.style.transform = `translate3d(${dx}px, ${dy * .3}px, 0) rotate(${dx * .045}deg)`;
    const im = drag.el.querySelector('.ph img:not(.ring-img)');
    if (im) im.style.setProperty('--px', `${-dx * .06}px`);
    // las de detrás se acercan un poco, como si la pila respirara
    const t = Math.min(Math.abs(dx) / drag.el.offsetWidth, 1);
    order.slice(1).forEach((ci, d) => { cats[ci].style.transform = pose(d + 1 - t * .6); });
    const now = performance.now();
    drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt);
    drag.lx = e.clientX; drag.lt = now; drag.dx = dx; drag.dy = dy;
  });
  const end = e => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const { el, dx = 0, dy = 0, v } = drag;
    drag = null;
    if (Math.abs(dx) > el.offsetWidth * .28 || Math.abs(v) > .55) fling(Math.sign(dx || v), dy / 200);
    else { el.classList.remove('held'); layout(); }
  };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
  deck.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
  deck.addEventListener('dragstart', e => e.preventDefault());
  addEventListener('resize', layout);
  layout();
})();

/* El hero sigue al scroll con un suavizado corto: cada golpe de rueda se reparte
   en unos cuadros, así el recorrido se siente parejo y continuo, no a saltos. */
let ticking = false, heroP = null, heroDrawn = -1;
// En el teléfono el dedo ya da un scroll suave: el suavizado es más corto para que la mano responda al instante.
const SMOOTH = lite ? .5 : .24;
const near = el => { const r = el.getBoundingClientRect(); return r.bottom > -innerHeight * .25 && r.top < innerHeight * 1.25; };
function tick() {
  if (!G) measure();
  const t = heroTarget();
  heroP = heroP === null || reduce ? t : heroP + (t - heroP) * SMOOTH;
  if (Math.abs(t - heroP) < .0005) heroP = t;
  // fuera del hero ya no se redibuja: solo si el progreso cambió
  if (heroP !== heroDrawn) { heroFrame(heroP); heroDrawn = heroP; }
  // mientras se recorre la portada, las secciones de abajo ni se miden ni se tocan
  if (!reduce && scrollY > G.heroTop + G.heroH - innerHeight * 1.6) {
    if (near(about)) aboutFrame();
    parallaxFrame();
  }
  if (heroP !== t) requestAnimationFrame(tick); else ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true });
addEventListener('resize', () => { layoutMedia(); heroDrawn = -1; tick(); });
addEventListener('load', () => { measure(); heroDrawn = -1; tick(); });
layoutMedia();
tick();
if (reduce) words.forEach(w => w.classList.add('on'));

/* apariciones y contadores */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    const b = e.target.querySelector('[data-count]');
    if (b && !b.dataset.done) {
      b.dataset.done = 1;
      const to = +b.dataset.count, suf = b.dataset.suffix || '', t0 = performance.now();
      const step = now => {
        const t = ease(clamp((now - t0) / 900));
        b.textContent = Math.round(to * t) + suf;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    io.unobserve(e.target);
  });
}, { threshold: .12, rootMargin: '0px 0px -4% 0px' });
document.querySelectorAll('.reveal, .stat, .about, .facts, .wordmark').forEach(el => io.observe(el));

/* botón Agregar */
document.querySelectorAll('.add').forEach(b => b.addEventListener('click', () => {
  b.classList.toggle('done');
  b.firstChild.textContent = addLabel(b.classList.contains('done'));
  b.querySelector('i').textContent = b.classList.contains('done') ? '✓' : '+';
}));

/* idioma: inglés por defecto, español opcional (se recuerda la elección) */
function addLabel(done) {
  const es = document.documentElement.lang === 'es';
  return done ? (es ? 'Agregado ' : 'Added ') : (es ? 'Agregar ' : 'Add ');
}
function applyLang(l) {
  document.documentElement.lang = l;
  document.querySelectorAll('[data-es]').forEach(el => {
    if (el.dataset.en === undefined) el.dataset.en = el.hasAttribute('data-words') ? el.textContent.trim() : el.innerHTML;
    el.innerHTML = l === 'es' ? el.dataset.es : el.dataset.en;
  });
  document.querySelectorAll('[data-es-attr]').forEach(el => {
    el.dataset.esAttr.split('|').forEach(pair => {
      const i = pair.indexOf(':'), name = pair.slice(0, i), es = pair.slice(i + 1);
      const key = 'en_' + name.replace(/-/g, '_');
      if (el.dataset[key] === undefined) el.dataset[key] = el.getAttribute(name) || '';
      el.setAttribute(name, l === 'es' ? es : el.dataset[key]);
    });
  });
  document.querySelectorAll('.add').forEach(b => { b.firstChild.textContent = addLabel(b.classList.contains('done')); });
  splitWords();
  words = [...document.querySelectorAll('.about__text .w')];
  if (reduce) words.forEach(w => w.classList.add('on')); else aboutFrame();
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l)));
  try { localStorage.setItem('lang', l); } catch (e) {}
}
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.l)));
let savedLang = 'en';
try { savedLang = localStorage.getItem('lang') || 'en'; } catch (e) {}
applyLang(savedLang);

/* video de "Made unhurried": vertical o horizontal según la forma del hueco; solo suena (en silencio) cuando se ve */
function craftVideoSrc() {
  if (tex.dataset.near !== '1') return; // no se descarga nada mientras la sección está lejos (la portada carga primero)
  const box = tex.parentElement;
  const src = box.clientWidth / Math.max(1, box.clientHeight) > 1.1 ? 'video/portada-h' : 'video/portada-v';
  if (tex.dataset.src === src) return;
  tex.dataset.src = src;
  tex.poster = src + '.webp';
  tex.src = src + '.mp4';
  if (tex.dataset.visible === '1') tex.play().catch(() => {});
}
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return;
  tex.dataset.near = '1'; craftVideoSrc(); o.disconnect();
}, { rootMargin: '150% 0px' }).observe(tex.parentElement);
new IntersectionObserver(([e]) => {
  tex.dataset.visible = e.isIntersecting ? '1' : '';
  if (e.isIntersecting && !reduce) tex.play().catch(() => {}); else tex.pause();
}, { threshold: .15 }).observe(tex.parentElement);

