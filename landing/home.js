/* home — premium pass (1 dic 2026): reveals, títulos por palabra, reels y footer. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* ---- Reels: cargan y suenan (sin audio) solo mientras están en pantalla ---- */
  const vids = [...document.querySelectorAll('.rl video[data-src]')];
  if (vids.length && 'IntersectionObserver' in window && !reduce) {
    const vio = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.getAttribute('src')) v.src = v.dataset.src;
        v.play().catch(() => {});
      } else v.pause();
    }), { threshold: .35 });
    vids.forEach(v => vio.observe(v));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      vids.forEach(v => { if (v.paused && v.getAttribute('src') && v.getBoundingClientRect().top < innerHeight && v.getBoundingClientRect().bottom > 0) v.play().catch(() => {}); });
    });
  } // con reduced-motion se quedan los pósters fijos

  if (reduce || !('IntersectionObserver' in window)) return;

  /* ---- Títulos: cada palabra sube desde una máscara ---- */
  const split = el => {
    let n = 0;
    const walk = node => {
      [...node.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span'); w.className = 'wd';
            const i = document.createElement('span'); i.textContent = part; i.style.setProperty('--d', n++);
            w.style.setProperty('--d', n); w.append(i); frag.append(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) walk(c);
      });
    };
    el.setAttribute('aria-label', el.textContent.trim());
    walk(el);
    el.querySelectorAll('.wd').forEach(w => w.setAttribute('aria-hidden', 'true'));
  };
  document.querySelectorAll('[data-hx="title"]').forEach(split);

  /* ---- Footer: bloques que entran en cascada ---- */
  document.querySelectorAll('.foot .fx > div').forEach((b, i) => { b.dataset.fx = ''; b.style.setProperty('--i', i); });

  /* ---- Marca: JS activo; el CSS solo oculta si esta clase existe ---- */
  document.querySelectorAll('.why [data-hx="item"]').forEach((el, i) => el.style.setProperty('--i', i));
  root.classList.add('hx');

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.why, .social, .craft, .foot').forEach(el => io.observe(el));
})();
