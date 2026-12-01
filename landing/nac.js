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

  // Arrastre / swipe: la tira sigue al dedo (o al mouse) y al soltar pasa a la vecina o regresa.
  // Se usan eventos táctiles en el celular (más fiables en iOS) y pointer con mouse.
  let drag = null;
  const startDrag = (x, y) => {
    if (busy) return;
    drag = { x0: x, y0: y, dx: 0, axis: null, base: offsetFor(pos) };
    dragged = false;
  };
  const moveDrag = (x, y, ev) => {
    if (!drag) return;
    const dx = x - drag.x0, dy = y - drag.y0;
    if (!drag.axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (drag.axis === 'x') { root.classList.remove('is-ready'); root.classList.add('is-dragging'); }
    }
    if (drag.axis !== 'x') return;
    if (ev && ev.cancelable) ev.preventDefault();   // que la página no se mueva de lado
    dragged = true;
    drag.dx = dx;
    track.style.transform = `translate3d(${drag.base + dx}px,0,0)`;
  };
  const endDrag = () => {
    if (!drag) return;
    const { dx, axis } = drag;
    drag = null;
    root.classList.remove('is-dragging');
    if (axis !== 'x') return;
    void track.offsetWidth;
    root.classList.add('is-ready');
    const limit = Math.min(60, root.clientWidth * .12);
    if (dx < -limit) next(); else if (dx > limit) prev(); else paint();
    setTimeout(() => { dragged = false; }, 0);
  };
  root.addEventListener('touchstart', e => startDrag(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  root.addEventListener('touchmove', e => moveDrag(e.touches[0].clientX, e.touches[0].clientY, e), { passive: false });
  root.addEventListener('touchend', endDrag);
  root.addEventListener('touchcancel', endDrag);
  root.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { startDrag(e.clientX, e.clientY); } });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') moveDrag(e.clientX, e.clientY, e); });
  addEventListener('pointerup', e => { if (e.pointerType === 'mouse') endDrag(); });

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

  // Autoplay + "acércate y se mueve solo".
  // Táctil / sin mouse encima: avanza cada 5.2 s (solo a la vista, sin foco dentro).
  // Con mouse encima (puntero fino): se desliza solo; al acercarse a las franjas de un lado
  // avanza hacia ese lado más seguido, en el centro va lento, y se detiene sobre el botón de la pieza.
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let visible = false, hover = false, focus = false, timer = null, zone = 0, overLabel = false, fresh = true;
  const schedule = () => {
    clearTimeout(timer);
    if (reduce || !visible || focus || drag) return;
    let delay = 5200, dir = 1;
    if (hover && fine) {
      if (overLabel) return;
      if (zone) { dir = zone; delay = fresh ? 650 : 1300; } else delay = fresh ? 1400 : 2900;
    } else if (hover) return;
    timer = setTimeout(() => { fresh = false; go(pos + dir); schedule(); }, delay);
  };

  // Parallax suave de la foto abierta (solo transform/translate, un solo bucle rAF con inercia)
  let tx = 0, cx = 0, raf = 0, lastImg = null;
  const loop = () => {
    cx += (tx - cx) * .075;
    if (Math.abs(tx - cx) < .002) cx = tx;
    const img = slides[pos].querySelector('img');
    if (lastImg && lastImg !== img) lastImg.style.translate = '';
    img.style.translate = `${(cx * -16).toFixed(2)}px 0`;
    lastImg = img;
    raf = cx === tx ? 0 : requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  root.addEventListener('mouseenter', () => { hover = true; fresh = true; schedule(); });
  root.addEventListener('mouseleave', () => { hover = false; zone = 0; tx = 0; overLabel = false; kick(); schedule(); });
  if (fine && !reduce) {
    root.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || drag) return;
      const r = root.getBoundingClientRect();
      const f = (e.clientX - r.left) / r.width;
      tx = (f - .5) * 2;
      kick();
      const z = f < .27 ? -1 : f > .73 ? 1 : 0;
      const ol = !!(e.target.closest && e.target.closest('.nac-label, .nac-bar'));
      if (z !== zone || ol !== overLabel) { zone = z; overLabel = ol; schedule(); }
    });
  }
  root.addEventListener('focusin', () => { focus = true; schedule(); });
  root.addEventListener('focusout', () => { focus = false; schedule(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }, { threshold: .35 }).observe(root);

  let rz = 0;
  addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { measure(); jump(pos); }); });

  measure();
  jump(N);
})();
