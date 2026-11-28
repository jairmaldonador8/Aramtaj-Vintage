/* Menú lateral: se abre con las 3 líneas junto al isotipo (mismo archivo en todas las páginas).
   Mismo lenguaje que la portada: la foto de la mano por defecto y la de cada categoría al pasar por ella. */
(() => {
  const menu = document.getElementById('site-menu');
  const burger = document.querySelector('.burger');
  if (!menu || !burger) return;
  const panel = menu.querySelector('.menu__panel');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const media = [...menu.querySelectorAll('.menu__media img')];
  const count = menu.querySelector('.menu__count span');
  const catLinks = [...menu.querySelectorAll('.menu__cats a')];
  let lastFocus = null, loaded = false, closeTimer = 0;

  // Las fotos se piden la primera vez que se abre el menú, no al cargar la página.
  // En la portada se usa la misma foto que la carta de cada categoría (así siguen al admin).
  function loadMedia() {
    if (loaded) return;
    loaded = true;
    media.forEach(img => {
      const card = document.querySelector(`.deck .cat[data-i="${img.dataset.for}"] .ph img:not(.ring-img)`);
      img.src = (card && card.getAttribute('src')) || img.dataset.src;
    });
  }

  function show(i) {
    media.forEach(img => img.classList.toggle('is-on', img.dataset.for === String(i)));
    catLinks.forEach(a => a.classList.toggle('is-on', a.dataset.for === String(i) && String(i) !== '0'));
    if (count) count.textContent = String(+i + 1).padStart(2, '0');
  }

  function open() {
    clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    loadMedia();
    show(0);
    menu.hidden = false;
    menu.offsetHeight; // fija el estado inicial antes de animar
    menu.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('menu-open');
    const first = panel.querySelector('.menu__cats a');
    if (first) first.focus({ preventScroll: true });
  }

  function close() {
    if (menu.hidden || !menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('menu-open');
    // se oculta cuando el panel termina de salir (con respaldo por si no llega transitionend)
    const done = () => { if (!menu.classList.contains('is-open')) { menu.hidden = true; panel.scrollTop = 0; } };
    if (reduce.matches) done();
    else {
      const onEnd = e => { if (e.target === panel) { panel.removeEventListener('transitionend', onEnd); done(); } };
      panel.addEventListener('transitionend', onEnd);
      closeTimer = setTimeout(done, 900);
    }
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  burger.addEventListener('click', () => (menu.classList.contains('is-open') ? close() : open()));
  menu.querySelectorAll('[data-menu-close]').forEach(el => el.addEventListener('click', close));
  // Un enlace a una sección de esta misma página: cerrar y dejar que el navegador haga el scroll.
  menu.querySelectorAll('.menu__body a').forEach(a => a.addEventListener('click', close));

  // Al pasar el mouse o el foco por una categoría, la foto cambia a esa categoría.
  catLinks.forEach(a => {
    a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(a.dataset.for); });
    a.addEventListener('focus', () => show(a.dataset.for));
  });
  menu.querySelector('.menu__cats').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') show(0); });

  document.addEventListener('keydown', e => {
    if (menu.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    // Mantener el foco dentro del panel mientras está abierto.
    const f = [...panel.querySelectorAll('a[href], button')].filter(el => el.offsetParent);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();

/* Isotipo del footer: se firma la primera vez que entra en pantalla. */
(() => {
  const mark = document.querySelector('.wordmark');
  if (!mark) return;
  if (!('IntersectionObserver' in window)) { mark.classList.add('is-signed'); return; }
  const io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) { mark.classList.add('is-signed'); io.disconnect(); }
  }, { threshold: 0.45 });
  io.observe(mark);
})();
