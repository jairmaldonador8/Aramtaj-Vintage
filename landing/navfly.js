/* Aram Taj 2 · al subir la portada, el "ARAM TAJ" grande viaja y se encoge hasta quedar junto al isotipo AT
   del menú; ahí el menú se vuelve de cristal y se queda visible en toda la página. */
(() => {
  const nav = document.querySelector('.nav.nav--fly');
  const img = document.querySelector('.hero.simple .hero__title img');
  const name = nav && nav.querySelector('.nav__name');
  if (!nav || !img || !name) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let base = null, raf = 0;

  function measure() {
    img.style.transform = '';
    nav.style.setProperty('--nf', 1);                    // dónde queda el nombre al final
    const t = name.getBoundingClientRect(), r = img.getBoundingClientRect(), y = scrollY;
    base = { cx: r.left + r.width / 2, cy: r.top + y + r.height / 2, w: r.width, tx: t.left + t.width / 2, ty: t.top + t.height / 2, tw: t.width };
    base.d = Math.max(1, base.cy - base.ty);              // al subir esto, el título llega solo a la altura del menú
  }
  function frame() {
    raf = 0;
    if (!base) measure();
    const p = Math.min(1, Math.max(0, scrollY / base.d));
    const landed = p > .985;
    nav.classList.toggle('landed', landed);
    nav.style.setProperty('--nf', reduce ? (landed ? 1 : 0) : p);
    if (reduce) return;
    const e = p * p * (3 - 2 * p);                         // suave al salir y al llegar
    const s = 1 + (base.tw / base.w - 1) * e;
    img.style.transform = p > 0 ? `translateX(${((base.tx - base.cx) * e).toFixed(1)}px) scale(${s.toFixed(4)})` : '';
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { base = null; ask(); });
  addEventListener('load', () => { base = null; ask(); });
  frame();
})();
