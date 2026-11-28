/* New Arrivals — carrusel de paneles que se expanden.
   La pieza activa se abre al centro y las vecinas quedan como franjas verticales.
   Es infinito: se clona el juego de piezas a cada lado y, al terminar cada
   movimiento, se salta sin animación a la copia equivalente del centro. */
(() => {
  const root = document.querySelector('.nac');
  if (!root) return;
  const track = root.querySelector('.nac-track');
  const originals = [...track.children];
  const N = originals.length;
  if (!N) return;
  const dots = [...root.querySelectorAll('.nac-dots button')];
  const live = root.querySelector('.nac-live');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Copias a los lados: [copia][originales][copia]
  const clone = el => {
    const c = el.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    c.querySelectorAll('a').forEach(a => a.setAttribute('tabindex', '-1'));
    c.querySelectorAll('img').forEach(i => { i.loading = 'lazy'; i.alt = ''; i.removeAttribute('data-es-attr'); });
    return c;
  };
  originals.slice().reverse().forEach(el => track.prepend(clone(el)));
  originals.forEach(el => track.append(clone(el)));
  const slides = [...track.children];

  // Medidas reales de "franja" y "abierta" (vienen de variables CSS con clamp/min)
  const probe = v => {
    const p = document.createElement('div');
    p.style.cssText = `position:absolute;visibility:hidden;height:0;width:var(${v})`;
    root.appendChild(p);
    const w = p.getBoundingClientRect().width;
    p.remove();
    return w;
  };
  let strip = 0, open = 0, gap = 0;
  const measure = () => {
    strip = probe('--strip');
    open = probe('--open');
    gap = parseFloat(getComputedStyle(track).columnGap) || 0;
  };

  let pos = N; // índice en la lista con copias
  const offsetFor = p => root.clientWidth / 2 - (p * (strip + gap) + open / 2);

  function paint() {
    slides.forEach((s, i) => s.classList.toggle('is-active', i === pos));
    track.style.transform = `translate3d(${offsetFor(pos)}px,0,0)`;
    const real = ((pos % N) + N) % N;
    dots.forEach((d, i) => d.setAttribute('aria-selected', String(i === real)));
    originals.forEach((o, i) => o.querySelector('.nac-label').setAttribute('tabindex', i === real ? '0' : '-1'));
    if (live) live.textContent = `${real + 1} / ${N} — ${originals[real].querySelector('.nac-label').textContent.trim()}`;
  }

  // Sin animación: para normalizar al juego del centro y al cambiar de tamaño
  function jump(p) {
    root.classList.remove('is-ready');
    pos = p;
    paint();
    void track.offsetWidth;
    requestAnimationFrame(() => root.classList.add('is-ready'));
  }

  let busy = false;
  function go(p) {
    if (busy || p === pos) return;
    busy = !reduce;
    pos = p;
    paint();
    if (reduce) normalize();
  }
  function normalize() {
    busy = false;
    if (pos < N || pos >= 2 * N) jump(((pos % N) + N) % N + N);
  }
  track.addEventListener('transitionend', e => { if (e.target === track && e.propertyName === 'transform') normalize(); });

  const next = () => go(pos + 1);
  const prev = () => go(pos - 1);
  root.querySelector('.nac-next')?.addEventListener('click', next);
  root.querySelector('.nac-prev')?.addEventListener('click', prev);
  dots.forEach((d, i) => d.addEventListener('click', () => go(N + i)));

  // Tocar una franja la abre
  let dragged = false;
  slides.forEach((s, i) => s.addEventListener('click', e => {
    if (dragged) { e.preventDefault(); return; }
    if (i !== pos) { e.preventDefault(); go(i); }
  }));

  // Arrastre / swipe
  let x0 = null;
  root.addEventListener('pointerdown', e => { x0 = e.clientX; dragged = false; });
  root.addEventListener('pointermove', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 8) dragged = true; });
  const end = e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
    setTimeout(() => { dragged = false; }, 0);
  };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', () => { x0 = null; dragged = false; });

  // Teclado: con foco dentro o, sin foco, mientras el carrusel está en pantalla
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  });
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    if (!visible || root.contains(e.target) || document.documentElement.classList.contains('menu-open')) return;
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    e.preventDefault();
    if (e.key === 'ArrowRight') next(); else prev();
  });

  // Autoplay: solo a la vista, sin mouse encima ni foco dentro
  let visible = false, hover = false, focus = false, timer = null;
  const schedule = () => {
    clearInterval(timer);
    if (!reduce && visible && !hover && !focus) timer = setInterval(next, 5200);
  };
  root.addEventListener('mouseenter', () => { hover = true; schedule(); });
  root.addEventListener('mouseleave', () => { hover = false; schedule(); });
  root.addEventListener('focusin', () => { focus = true; schedule(); });
  root.addEventListener('focusout', () => { focus = false; schedule(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }, { threshold: .35 }).observe(root);

  let rz = 0;
  addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { measure(); jump(pos); }); });

  measure();
  jump(N);
})();
