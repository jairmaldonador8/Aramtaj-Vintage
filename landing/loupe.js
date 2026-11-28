/* La Loupe — visor de piezas con lupa de joyero (ver loupe.css).
   Uso: Loupe.open({ items:[{src,title,cat,sub,price}], index, thumb:i => <img> }) */
(() => {
  const L = {
    en: { close: 'Close', prev: 'Previous piece', next: 'Next piece', ask: 'Ask about this piece', label: 'Piece viewer',
          hintFine: '[ Move over the piece · Click to zoom ]', hintTouch: '[ Hold to inspect · Double tap to zoom ]' },
    es: { close: 'Cerrar', prev: 'Pieza anterior', next: 'Pieza siguiente', ask: 'Preguntar por esta pieza', label: 'Visor de piezas',
          hintFine: '[ Pasa por la pieza · Clic para acercar ]', hintTouch: '[ Mantén para ver de cerca · Doble toque para acercar ]' },
  };
  const ease = 'cubic-bezier(.2,.85,.2,1)';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const arrow = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;

  let root, stage, img, loupe, info, items = [], idx = 0, thumbOf = () => null, lastFocus = null, open = false;
  let Z = 2.4, zoomed = false, ox = 50, oy = 50;

  function build() {
    root = document.createElement('div');
    root.className = 'lp' + (fine ? ' is-fine' : '');
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.innerHTML = `
      <div class="lp__stage"><div class="lp__frame"><img class="lp__img" alt="" draggable="false"></div></div>
      <div class="lp__info"></div>
      <div class="lp__loupe" aria-hidden="true"><b></b></div>
      <button class="lp__btn lp__close">${arrow('M6 6l12 12M18 6L6 18')}</button>
      <button class="lp__btn lp__prev">${arrow('M15 5l-7 7 7 7')}</button>
      <button class="lp__btn lp__next">${arrow('M9 5l7 7-7 7')}</button>`;
    document.body.appendChild(root);
    stage = root.querySelector('.lp__stage');
    img = root.querySelector('.lp__img');
    loupe = root.querySelector('.lp__loupe');
    info = root.querySelector('.lp__info');
    root.querySelector('.lp__close').addEventListener('click', close);
    root.querySelector('.lp__prev').addEventListener('click', () => go(-1));
    root.querySelector('.lp__next').addEventListener('click', () => go(1));
    stage.addEventListener('click', e => { if (e.target === stage && !zoomed) close(); });
    // en todo el documento: al hacer clic en la foto el foco puede salir del visor
    document.addEventListener('keydown', e => { if (open) onKey(e); });
    fine ? bindMouse() : bindTouch();
  }

  const lang = () => (document.documentElement.lang === 'es' ? 'es' : 'en');

  function fill() {
    const t = L[lang()], p = items[idx], n = items.length;
    root.setAttribute('aria-label', t.label);
    root.querySelector('.lp__close').setAttribute('aria-label', t.close);
    root.querySelector('.lp__prev').setAttribute('aria-label', t.prev);
    root.querySelector('.lp__next').setAttribute('aria-label', t.next);
    root.querySelector('.lp__prev').hidden = root.querySelector('.lp__next').hidden = n < 2;
    const pad = v => String(v).padStart(2, '0');
    info.innerHTML = `
      <p class="lp__count" style="--i:0">${pad(idx + 1)}<small>/ ${pad(n)}</small></p>
      ${p.cat ? `<p class="tag lp__cat" style="--i:1">[ ${p.cat} ]</p>` : ''}
      <h2 class="lp__title" style="--i:2">${p.title}</h2>
      ${p.sub ? `<p class="lp__sub" style="--i:3">${p.sub}</p>` : ''}
      <p class="lp__price" style="--i:4">${p.price}</p>
      <div class="lp__actions" style="--i:5"><a class="pill" href="https://wa.me/" target="_blank" rel="noopener">${t.ask} <i>+</i></a></div>
      <p class="tag lp__hint" style="--i:6">${fine ? t.hintFine : t.hintTouch}</p>`;
    img.alt = p.title;
  }

  function setSrc(src) {
    return new Promise(res => {
      if (img.getAttribute('src') === src && img.complete) return res();
      img.onload = img.onerror = () => res();
      img.src = src;
    });
  }

  /* ── abrir: la foto sale de su tarjeta (escala tipo "cover" + recorte que se abre) ── */
  async function openAt(opts) {
    if (!root) build();
    items = opts.items; idx = opts.index; thumbOf = opts.thumb || (() => null);
    lastFocus = document.activeElement;
    fill(); resetZoom();
    root.hidden = false;
    document.documentElement.classList.add('lp-lock');
    img.style.visibility = 'hidden';
    await setSrc(items[idx].src);
    img.style.visibility = '';
    const th = thumbOf(idx);
    if (!reduce && th) flipFrom(th, false);
    requestAnimationFrame(() => root.classList.add('is-open'));
    open = true;
    root.querySelector('.lp__close').focus({ preventScroll: true });
  }

  function flipFrom(th, reverse) {
    const a = th.getBoundingClientRect(), b = img.getBoundingClientRect();
    if (!a.width || !b.width) return Promise.resolve();
    const s = Math.max(a.width / b.width, a.height / b.height);
    const dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
    const ix = Math.max(0, (b.width - a.width / s) / 2), iy = Math.max(0, (b.height - a.height / s) / 2);
    const from = { transform: `translate(${dx}px,${dy}px) scale(${s})`, clipPath: `inset(${iy}px ${ix}px)`, boxShadow: '0 0 0 rgba(0,0,0,0)' };
    const to = { transform: 'none', clipPath: 'inset(0px 0px)' };
    const anim = img.animate(reverse ? [to, from] : [from, to], { duration: reverse ? 480 : 720, easing: ease, fill: reverse ? 'forwards' : 'none' });
    return anim.finished.catch(() => {});
  }

  async function close() {
    if (!open) return;
    open = false;
    hideLoupe(); resetZoom();
    root.classList.remove('is-open');
    const th = thumbOf(idx);
    const r = th && th.getBoundingClientRect();
    const visible = r && r.bottom > 0 && r.top < innerHeight;
    if (!reduce) {
      if (visible) await flipFrom(th, true);
      else await img.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.92)' }], { duration: 300, easing: ease, fill: 'forwards' }).finished.catch(() => {});
    }
    img.getAnimations().forEach(a => a.cancel());
    img.style.transform = '';
    root.hidden = true;
    document.documentElement.classList.remove('lp-lock');
    (lastFocus && lastFocus.focus) && lastFocus.focus({ preventScroll: true });
  }

  /* ── cambiar de pieza ── */
  let swapping = false;
  async function go(dir) {
    if (swapping || items.length < 2) return;
    swapping = true;
    hideLoupe(); resetZoom();
    idx = (idx + dir + items.length) % items.length;
    root.classList.add('is-swap');
    if (!reduce) {
      img.classList.add(dir > 0 ? 'out-l' : 'out-r');
      await new Promise(r => setTimeout(r, 260));
    }
    img.classList.remove('out-l', 'out-r');
    img.style.transform = '';
    await setSrc(items[idx].src);
    fill();
    if (!reduce) img.animate([{ opacity: 0, transform: `translateX(${dir > 0 ? 12 : -12}%) rotate(${dir > 0 ? 2 : -2}deg)` }, { opacity: 1, transform: 'none' }],
      { duration: 520, easing: ease });
    requestAnimationFrame(() => root.classList.remove('is-swap'));
    swapping = false;
  }

  /* ── lupa ── */
  function magnification() {
    const r = img.getBoundingClientRect();
    // nunca más de ~1.3× la resolución real de la foto, para que se vea nítida
    return Math.min(3, Math.max(1.8, (img.naturalWidth / r.width) * 1.3));
  }
  function showLoupe(cx, cy, offsetY = 0) {
    const r = img.getBoundingClientRect();
    const x = cx - r.left, y = cy - r.top;
    if (x < 0 || y < 0 || x > r.width || y > r.height) return hideLoupe();
    const z = magnification(), s = loupe.offsetWidth / 2;
    loupe.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
    loupe.style.backgroundSize = `${r.width * z}px ${r.height * z}px`;
    loupe.style.backgroundPosition = `${-(x * z - s)}px ${-(y * z - s)}px`;
    loupe.style.setProperty('--x', `${cx}px`);
    loupe.style.setProperty('--y', `${cy + offsetY}px`);
    loupe.querySelector('b').textContent = `× ${z.toFixed(1)}`;
    if (!loupe.classList.contains('on')) {
      loupe.classList.add('on');
      setTimeout(() => loupe.classList.add('track'), 300);
    }
  }
  function hideLoupe() { loupe && loupe.classList.remove('on', 'track'); }

  /* ── zoom completo ── */
  function applyZoom() {
    img.style.transformOrigin = `${ox}% ${oy}%`;
    img.style.transform = zoomed ? `scale(${Z})` : '';
  }
  function resetZoom() {
    zoomed = false; ox = oy = 50;
    if (img) { img.classList.remove('is-zoomed'); img.style.transition = ''; img.style.transform = ''; img.style.transformOrigin = ''; }
  }
  function toggleZoom(cx, cy) {
    const r = img.getBoundingClientRect();
    zoomed = !zoomed;
    if (zoomed) {
      Z = Math.min(3, Math.max(2, (img.naturalWidth / r.width) * 1.4));
      ox = ((cx - r.left) / r.width) * 100; oy = ((cy - r.top) / r.height) * 100;
      hideLoupe();
    }
    img.classList.toggle('is-zoomed', zoomed);
    img.style.transition = reduce ? '' : `transform .6s ${ease}, transform-origin .6s ${ease}`;
    applyZoom();
    setTimeout(() => { if (zoomed) img.style.transition = 'transform-origin .12s linear'; }, 600);
  }

  function bindMouse() {
    img.addEventListener('mousemove', e => {
      if (zoomed) {
        // con el zoom puesto, la posición del mouse sobre la foto (sin escalar) manda el encuadre
        const r = img.parentElement.getBoundingClientRect();
        ox = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
        oy = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100));
        applyZoom();
      } else showLoupe(e.clientX, e.clientY);
    });
    img.addEventListener('mouseleave', hideLoupe);
    img.addEventListener('click', e => toggleZoom(e.clientX, e.clientY));
  }

  function bindTouch() {
    let t0 = null, mode = null, hold = 0, lastTap = 0, panBase = null;
    const bg = () => root.style.setProperty('background', '');
    stage.addEventListener('touchstart', e => {
      if (e.touches.length > 1) return;
      const p = e.touches[0];
      t0 = { x: p.clientX, y: p.clientY, t: Date.now() };
      mode = zoomed ? 'pan' : null;
      panBase = { ox, oy };
      clearTimeout(hold);
      if (!zoomed && e.target === img) {
        hold = setTimeout(() => { if (!mode) { mode = 'loupe'; showLoupe(t0.x, t0.y, -110); navigator.vibrate?.(8); } }, 170);
      }
    }, { passive: true });

    stage.addEventListener('touchmove', e => {
      if (!t0 || e.touches.length > 1) return;
      const p = e.touches[0], dx = p.clientX - t0.x, dy = p.clientY - t0.y;
      if (!mode && Math.hypot(dx, dy) > 10) {
        clearTimeout(hold);
        mode = Math.abs(dx) > Math.abs(dy) ? 'swipe' : (dy > 0 ? 'dismiss' : 'none');
      }
      if (e.cancelable && mode && mode !== 'none') e.preventDefault();
      if (mode === 'loupe') showLoupe(p.clientX, p.clientY, -110);
      else if (mode === 'pan') {
        const r = img.parentElement.getBoundingClientRect();
        ox = Math.min(100, Math.max(0, panBase.ox - (dx / r.width) * 100 / (Z - 1)));
        oy = Math.min(100, Math.max(0, panBase.oy - (dy / r.height) * 100 / (Z - 1)));
        img.style.transition = 'none';
        applyZoom();
      } else if (mode === 'swipe') {
        img.style.transition = 'none';
        img.style.transform = `translateX(${dx}px) rotate(${dx / 60}deg)`;
      } else if (mode === 'dismiss') {
        img.style.transition = 'none';
        img.style.transform = `translateY(${dy}px) scale(${1 - Math.min(dy, 400) / 1600})`;
        root.style.background = `rgba(246,243,239,${1 - Math.min(dy, 300) / 450})`;
      }
    }, { passive: false });

    stage.addEventListener('touchend', e => {
      clearTimeout(hold);
      if (!t0) return;
      const p = e.changedTouches[0], dx = p.clientX - t0.x, dy = p.clientY - t0.y;
      const quick = Date.now() - t0.t < 250 && Math.hypot(dx, dy) < 10;
      if (mode === 'loupe') hideLoupe();
      else if (mode === 'swipe') {
        img.style.transition = `transform .4s ${ease}`;
        if (Math.abs(dx) > 60) { img.style.transform = ''; go(dx < 0 ? 1 : -1); }
        else img.style.transform = '';
      } else if (mode === 'dismiss') {
        if (dy > 110) { bg(); close(); }
        else { img.style.transition = `transform .45s ${ease}`; img.style.transform = ''; bg(); }
      } else if (quick && e.target === img) {
        const now = Date.now();
        if (now - lastTap < 300) { lastTap = 0; toggleZoom(p.clientX, p.clientY); }
        else lastTap = now;
      }
      t0 = null; mode = null;
    });
  }

  /* ── teclado: flechas, Escape y foco atrapado ── */
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); zoomed ? resetZoom() : close(); }
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'Tab') {
      const f = [...root.querySelectorAll('button:not([hidden]),a[href]')].filter(el => el.offsetParent);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  window.Loupe = { open: openAt, close };
})();
