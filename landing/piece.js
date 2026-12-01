// Título sin la firma (la firma va en su propia línea): "Kenneth Jay Lane Green Enamel…" → firma "Kenneth Jay Lane", título "Green Enamel…"
function splitTitle(p, es) {
  const name = (es ? p.es : p.en) || p.en || '';
  const brand = p.designer ? ((p.es || '').includes(' — ') && p.es.startsWith(p.designer) ? p.es.split(' — ')[0] : p.designer) : '';
  let title = name;
  if (brand) {
    if (es && name.startsWith(brand + ' — ')) title = name.slice(brand.length + 3);
    else if (name.startsWith(brand + ' ')) title = name.slice(brand.length + 1);
    title = title.replace(/^[,:—–-]\s*/, '');
    title = title.length < 4 ? name : title.charAt(0).toUpperCase() + title.slice(1);
  }
  return { brand, title };
}

/* Ficha de cada pieza: piece.html?id=vb-r001 — fotos, firma, década, medidas, estado, bolsa y WhatsApp.
   Las piezas vienen de catalog.js (PRODUCTS / CATS). */
(() => {
  const WA = 'https://wa.me/447734884545'; // WhatsApp de Aram (+44 7734 884545)
  const id = new URLSearchParams(location.search).get('id');
  const keyOf = p => p.id || p.img + p.en;
  const p = PRODUCTS.find(x => keyOf(x) === id);
  const bag = window.AramBag;
// Miniatura ligera (img/thumbs/, 800px) para tarjetas; si no existe (foto recién subida), usa la original
  const thumbAttrs = src => `src="img/thumbs/${String(src).split("/").pop()}?v=10" onerror="this.onerror=null;this.src='${src}'"`;
  // Encuadre elegido en el admin ("x y zoom"): con encuadre se usa la foto original (la miniatura ya viene recortada)
  const frameCss = f => { if (!f) return ''; const [x, y, z] = String(f).split(' '); return `object-position:${x}% ${y}%;transform-origin:${x}% ${y}%${z && z !== '1' ? `;scale:${z}` : ''}`; };
  const cardImg = (src, f) => f ? `src="${src}" style="${frameCss(f)}"` : thumbAttrs(src);
  const $ = s => document.getElementById(s);
  let lang = 'en';

  const T = {
    en: { soldBtn: 'Sold', reserve: 'Reserve on WhatsApp', add: 'Add to bag', added: 'In your bag', askQ: 'Ask a question', askSimilar: 'Ask about similar pieces', onReq: 'Price on request',
          note: 'One of one · Aram confirms availability, shipping and payment on WhatsApp.',
          designer: 'Designer', decade: 'Era', origin: 'Origin', materials: 'Materials', condition: 'Condition', measurements: 'Measurements', clasp: 'Closure', earring: 'Earrings', ref: 'Reference',
          clip: 'Clip-on', pierced: 'Pierced', unsigned: 'Unsigned', more: c => `More <em>${c}</em>`, photo: (i, n) => `Photo ${i} of ${n}`, zoom: 'Open photo and zoom',
          close: 'Close', prev: 'Previous photo', next: 'Next photo', share: 'Share', copy: 'Copy link', copied: 'Link copied', gallery: 'Photos', jump: 'Go to photo', sold: 'Sold',
          acc: { details: 'Details', ship: 'Shipping & delivery', ret: 'Returns', care: 'Care', auth: 'Authenticity & condition' },
          shipTxt: 'Within Mexico, jewelry ships for MXN $130 per piece; two or more jewelry pieces totalling MXN $3,100 or more ship free. Objects are quoted by size and destination. Aram confirms shipping on WhatsApp before payment, so you pay once for the piece and its delivery.',
          shipLink: 'Full shipping policy', retTxt: 'Each piece is vintage and one of one, so returns and exchanges for a change of mind are not offered. If something arrives damaged or differs from its description, write to Aram within 48 hours of delivery with photos.',
          retLink: 'Full returns policy', careTxt: 'Store each piece on its own in a soft pouch. Keep it away from perfume, water and sweat, and wipe gently with a dry soft cloth after wearing.',
          authTxt: 'Every piece is vintage, handpicked by Aram. Vintage disclosure: pre-loved pieces may show age-appropriate wear; any notable flaws are listed above.',
          msg: (n, ref, price) => `Hi Aram, I'm interested in this piece:\n\n${n}${price ? ` — ${price}` : ''}\nRef. ${ref}\n${location.origin}/p/${encodeURIComponent(id)}\n\nIs it still available?`,
          q: (n, ref) => `Hi Aram, I have a question about this piece:\n\n${n}\nRef. ${ref}\n${location.origin}/p/${encodeURIComponent(id)}\n\n`,
          sim: (n, ref) => `Hi Aram, I saw that this piece is sold:\n\n${n}\nRef. ${ref}\n\nDo you have something similar?` },
    es: { soldBtn: 'Vendido', reserve: 'Reservar por WhatsApp', add: 'Agregar a la bolsa', added: 'En tu bolsa', askQ: 'Hacer una pregunta', askSimilar: 'Preguntar por piezas similares', onReq: 'Precio a consultar',
          note: 'Pieza única · Aram confirma disponibilidad, envío y pago por WhatsApp.',
          designer: 'Firma', decade: 'Época', origin: 'Origen', materials: 'Materiales', condition: 'Estado', measurements: 'Medidas', clasp: 'Cierre', earring: 'Aretes', ref: 'Referencia',
          clip: 'De clip', pierced: 'Para oreja perforada', unsigned: 'Sin firma', more: c => `Más <em>${c.toLowerCase()}</em>`, photo: (i, n) => `Foto ${i} de ${n}`, zoom: 'Abrir foto y acercar',
          close: 'Cerrar', prev: 'Foto anterior', next: 'Foto siguiente', share: 'Compartir', copy: 'Copiar enlace', copied: 'Enlace copiado', gallery: 'Fotos', jump: 'Ir a la foto', sold: 'Vendido',
          acc: { details: 'Detalles', ship: 'Envío y entrega', ret: 'Devoluciones', care: 'Cuidado', auth: 'Autenticidad y estado' },
          shipTxt: 'Dentro de México, las joyas se envían por MXN $130 por pieza; dos o más piezas de joyería con un total de MXN $3,100 o más van sin costo de envío. Los objetos se cotizan según tamaño y destino. Aram confirma el envío por WhatsApp antes del pago, así pagas una sola vez la pieza y su entrega.',
          shipLink: 'Política de envíos completa', retTxt: 'Cada pieza es vintage y única, por lo que no se ofrecen devoluciones ni cambios por arrepentimiento. Si algo llega dañado o distinto a su descripción, escribe a Aram dentro de las 48 horas posteriores a la entrega, con fotos.',
          retLink: 'Política de devoluciones completa', careTxt: 'Guarda cada pieza por separado en una bolsita suave. Evita el perfume, el agua y el sudor, y límpiala con un paño suave y seco después de usarla.',
          authTxt: 'Cada pieza es vintage y está seleccionada a mano por Aram. Aviso vintage: las piezas con historia pueden mostrar el desgaste propio de su edad; cualquier detalle notable se indica arriba.',
          msg: (n, ref, price) => `Hola Aram, me interesa esta pieza:\n\n${n}${price ? ` — ${price}` : ''}\nRef. ${ref}\n${location.origin}/p/${encodeURIComponent(id)}?l=es\n\n¿Sigue disponible?`,
          q: (n, ref) => `Hola Aram, tengo una pregunta sobre esta pieza:\n\n${n}\nRef. ${ref}\n${location.origin}/p/${encodeURIComponent(id)}?l=es\n\n`,
          sim: (n, ref) => `Hola Aram, vi que esta pieza ya está vendida:\n\n${n}\nRef. ${ref}\n\n¿Tienes algo parecido?` },
  };
  const money = n => AramFX.price(n, lang === 'es');
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MOBILE = matchMedia('(max-width:800px) and (max-aspect-ratio:13/10), (max-width:1100px) and (max-aspect-ratio:4/5)');
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
  const smooth = () => (REDUCED.matches ? 'instant' : 'smooth');

  if (!p) {
    $('pc').hidden = true; document.querySelector('.pd-crumbs').hidden = true; $('pc-missing').hidden = false;
    document.title = 'Aram Taj';
    return;
  }
  const imgs0 = (p.images && p.images.length ? p.images : [p.img]);
  const fi = +new URLSearchParams(location.search).get('f') || 0;   // tarjeta de una foto concreta: esa va primero
  const imgs = fi > 0 && fi < imgs0.length ? [imgs0[fi], ...imgs0.filter((_, k) => k !== fi)] : imgs0;
  const cat = CATS.find(c => c.id === p.cat) || CATS[0];
  const sku = String(keyOf(p)).toUpperCase();
  const sold = p.saleStatus === 'sold';

  // encuadre: la joya al centro de la foto (dato calculado en focus.js; si no hay, al centro)
  const focusOf = src => { const f = window.AramFocus && window.AramFocus[String(src).split('/').pop()]; return f ? ` style="object-position:${f}"` : ''; };

  /* ---------- Galería ----------
     Computadora: fotos apiladas que se destapan al entrar; pager vertical fijo a la izquierda (clic = ir a esa foto).
     Celular: tira deslizable con snap, contador y barra de avance. Clic / toque = visor con zoom. */
  let cur = 0;
  function setCurrent(i) {
    cur = i;
    [...$('pc-pager').querySelectorAll('button')].forEach((b, k) => b.toggleAttribute('aria-current', k === i));
    const c = $('pc-gallery').querySelector('.pd-count'); if (c) c.textContent = `${i + 1} / ${imgs.length}`;
  }
  let galObs = null, revObs = null, shown = false;
  function renderGallery() {
    const t = T[lang], name = lang === 'es' ? p.es : p.en, n = imgs.length;
    if (galObs) galObs.disconnect();
    if (revObs) revObs.disconnect();
    $('pc-gallery').innerHTML = `<div class="pd-stack" tabindex="0" role="group" aria-roledescription="carousel" aria-label="${esc(t.gallery)}">${imgs.map((src, i) => `
      <figure class="pd-fig" data-i="${i}">${sold ? `<span class="sold-pill sold-pill--lg">${t.sold}</span>` : ''}<button type="button" class="pd-fig__btn" aria-label="${esc(t.zoom)} · ${esc(t.photo(i + 1, n))}"><img src="${src}"${focusOf(src)} alt="${esc(name)}${n > 1 ? ' — ' + t.photo(i + 1, n) : ''}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" draggable="false"></button></figure>`).join('')}</div>
      ${n > 1 ? `<span class="pd-count" aria-hidden="true">1 / ${n}</span><span class="pd-prog" aria-hidden="true"><i></i></span>` : ''}`;
    const pager = $('pc-pager');
    pager.hidden = n < 2;
    pager.setAttribute('aria-label', t.gallery);
    pager.innerHTML = imgs.map((src, i) => `<li><button type="button" aria-label="${esc(t.jump)} ${i + 1}" data-i="${i}"><img src="${src}" alt="" loading="lazy" decoding="async"></button></li>`).join('');
    const stack = $('pc-gallery').querySelector('.pd-stack');
    const figs = [...stack.children];
    const goTo = i => {
      if (MOBILE.matches) stack.scrollTo({ left: i * stack.clientWidth, behavior: smooth() });
      else { const r = figs[i].getBoundingClientRect(); scrollTo({ top: scrollY + r.top - Math.max(96, (innerHeight - r.height) / 2), behavior: smooth() }); }
    };
    pager.querySelectorAll('button').forEach(b => { b.onclick = () => goTo(+b.dataset.i); });
    // revelado: cortina de arriba abajo + foto que se asienta (solo transform/opacity en la foto; ver piece.css)
    revObs = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.bottom < 0) { e.target.classList.add('in'); revObs.unobserve(e.target); } }), { threshold: .12 }) : null;
    figs.forEach((f, i) => { if (shown) f.classList.add('in'); else if (!revObs || i === 0) requestAnimationFrame(() => requestAnimationFrame(() => f.classList.add('in'))); else revObs.observe(f); });
    // foto actual: computadora = la que cruza el centro de la pantalla; celular = según el deslizamiento
    if ('IntersectionObserver' in window) {
      galObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !MOBILE.matches) setCurrent(+e.target.dataset.i); }), { rootMargin: '-48% 0px -48% 0px' });
      figs.forEach(f => galObs.observe(f));
    }
    const prog = $('pc-gallery').querySelector('.pd-prog i');
    let tick = false;
    stack.addEventListener('scroll', () => {
      if (!MOBILE.matches || tick) return;
      tick = true;
      requestAnimationFrame(() => {
        tick = false;
        const pos = stack.scrollLeft / Math.max(1, stack.clientWidth);
        setCurrent(Math.min(n - 1, Math.max(0, Math.round(pos))));
        if (prog) prog.style.transform = `scaleX(${(pos + 1) / n})`;
      });
    }, { passive: true });
    if (prog) prog.style.transform = `scaleX(${1 / n})`;
    stack.addEventListener('keydown', e => {
      if (!MOBILE.matches || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      goTo(Math.min(n - 1, Math.max(0, cur + (e.key === 'ArrowRight' ? 1 : -1))));
      e.preventDefault();
    });
    stack.addEventListener('click', e => { const b = e.target.closest('.pd-fig__btn'); if (b) openViewer(+b.parentElement.dataset.i, b); });
    shown = true;
    setCurrent(Math.min(cur, n - 1));
  }

  /* ---------- Visor a pantalla completa ----------
     Deslizar / flechas / Esc entre fotos. Zoom: computadora = clic acerca y la foto sigue al cursor; celular = pellizco y doble toque. */
  let lb = null, lbBusy = false, lbOpener = null, lbIdx = 0, z = 1, tx = 0, ty = 0;
  const lbImg = () => lb && lb.querySelectorAll('.pdl__slide img')[lbIdx];
  function lbClamp() {
    const im = lbImg(); if (!im) return;
    const mx = Math.max(0, (im.offsetWidth * z - innerWidth) / 2), my = Math.max(0, (im.offsetHeight * z - innerHeight) / 2);
    tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
  }
  function lbApply(animate) {
    const im = lbImg(); if (!im) return;
    lbClamp();
    im.style.transition = animate && !REDUCED.matches ? 'transform .45s cubic-bezier(.2,.7,.2,1)' : 'none';
    im.style.transform = z === 1 ? '' : `translate3d(${tx}px,${ty}px,0) scale(${z})`;
    lb.classList.toggle('is-zoomed', z > 1);
  }
  function lbZoomAt(nz, cx, cy, animate) {
    const im = lbImg(), r = im.getBoundingClientRect();
    const cxI = r.left + r.width / 2, cyI = r.top + r.height / 2, k = nz / z;
    const c0x = cxI - tx, c0y = cyI - ty;
    tx = cx - (cx - cxI) * k - c0x; ty = cy - (cy - cyI) * k - c0y; z = nz;
    if (z <= 1.001) { z = 1; tx = ty = 0; }
    lbApply(animate);
  }
  function lbGo(i, instant) {
    const track = lb.querySelector('.pdl__track');
    if (i < 0 || i >= imgs.length) return;
    track.scrollTo({ left: i * track.clientWidth, behavior: instant || REDUCED.matches ? 'instant' : 'smooth' });
    lbBusy = true; setTimeout(() => { lbBusy = false; track.style.scrollSnapType = ''; }, instant ? 0 : 900);   // el snap vuelve cuando ya llegó
    lbSet(i);
  }
  function lbSet(i) {
    if (i !== lbIdx) { const old = lbImg(); if (old) old.style.transform = ''; z = 1; tx = ty = 0; lb.classList.remove('is-zoomed'); }
    lbIdx = i;
    lb.querySelector('.pdl__count').textContent = imgs.length > 1 ? `${i + 1} / ${imgs.length}` : '';
    const pr = lb.querySelector('.pdl__prev'), nx = lb.querySelector('.pdl__next');
    if (pr) { pr.disabled = i === 0; nx.disabled = i === imgs.length - 1; }
  }
  function openViewer(start, opener) {
    const t = T[lang], name = lang === 'es' ? p.es : p.en, n = imgs.length;
    if (!lb) {
      lb = document.createElement('div'); lb.className = 'pdl'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
      document.body.appendChild(lb);
      addEventListener('keydown', e => {
        if (!lb || lb.hidden) return;
        if (e.key === 'Escape') closeViewer();
        else if (e.key === 'ArrowRight' && z === 1) lbGo(lbIdx + 1);
        else if (e.key === 'ArrowLeft' && z === 1) lbGo(lbIdx - 1);
        else if (e.key === 'Tab') {
          const f = [...lb.querySelectorAll('button:not(:disabled)')]; if (!f.length) return;
          const first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
          else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
        }
      });
      addEventListener('popstate', () => { if (lb && !lb.hidden) closeViewer(true); });
      addEventListener('resize', () => { if (lb && !lb.hidden) { lbGo(lbIdx, true); lbApply(false); } });
    }
    lbOpener = opener || null; z = 1; tx = ty = 0; lbIdx = start;
    lb.setAttribute('aria-label', name);
    lb.innerHTML = `<div class="pdl__track">${imgs.map((src, i) => `<figure class="pdl__slide"><img src="${src}" alt="${esc(name)}${n > 1 ? ' — ' + t.photo(i + 1, n) : ''}" decoding="async" draggable="false"></figure>`).join('')}</div>
      <div class="pdl__top"><span class="pdl__count" aria-live="polite"></span><button type="button" class="pdl__x" aria-label="${t.close}"><i></i><i></i></button></div>
      ${n > 1 ? `<button type="button" class="pdl__prev" aria-label="${t.prev}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="pdl__next" aria-label="${t.next}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>` : ''}`;
    const track = lb.querySelector('.pdl__track');
    lb.querySelector('.pdl__x').onclick = () => closeViewer();
    const pr = lb.querySelector('.pdl__prev'), nx = lb.querySelector('.pdl__next');
    if (pr) { pr.onclick = () => lbGo(lbIdx - 1); nx.onclick = () => lbGo(lbIdx + 1); }
    track.addEventListener('scroll', () => { const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); if (!lbBusy && i !== lbIdx && z === 1) lbSet(i); }, { passive: true });
    wirePointers(track);
    lb.hidden = false;
    document.documentElement.classList.add('pdl-open');
    lbSet(start);
    requestAnimationFrame(() => {
      track.style.scrollSnapType = 'none'; track.scrollLeft = start * track.clientWidth; track.style.scrollSnapType = '';
      lb.classList.add('is-open'); lb.querySelector('.pdl__x').focus({ preventScroll: true });
    });
    try { history.pushState({ lb: 1 }, ''); } catch (e) {}
  }
  function closeViewer(fromBack) {
    if (!lb || lb.hidden) return;
    lb.classList.remove('is-open');
    document.documentElement.classList.remove('pdl-open');
    // la foto que viste queda a la vista en la página (celular: la tira; computadora: la pila)
    const stack = $('pc-gallery').querySelector('.pd-stack');
    if (stack && lbIdx !== cur) {
      if (MOBILE.matches) stack.scrollTo({ left: lbIdx * stack.clientWidth, behavior: 'instant' });
      else stack.children[lbIdx].scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    setTimeout(() => { lb.hidden = true; lb.innerHTML = ''; z = 1; }, REDUCED.matches ? 0 : 320);
    if (lbOpener && lbOpener.isConnected) lbOpener.focus({ preventScroll: true });
    if (!fromBack) try { if (history.state && history.state.lb) history.back(); } catch (e) {}
  }
  // Punteros: mouse (clic = acercar, la foto sigue al cursor), dedo (arrastre entre fotos, pellizco, doble toque)
  function wirePointers(track) {
    const pts = new Map(); let pinch0 = null, drag = null, lastTap = 0, lastTapXY = null, moved = false;
    track.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false;
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), z }; drag = null; }
      else drag = { x: e.clientX, y: e.clientY, tx, ty, sl: track.scrollLeft, t: Date.now(), mode: null };
      if (e.pointerType !== 'mouse') { try { track.setPointerCapture(e.pointerId); } catch (x) {} }
    });
    track.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') {   // acercado: la foto sigue al cursor
        if (z > 1) {
          const im = lbImg(), mx = Math.max(0, (im.offsetWidth * z - innerWidth) / 2), my = Math.max(0, (im.offsetHeight * z - innerHeight) / 2);
          tx = (.5 - e.clientX / innerWidth) * 2 * mx; ty = (.5 - e.clientY / innerHeight) * 2 * my;
          im.style.transition = 'transform .18s ease-out'; im.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${z})`;
        }
        return;
      }
      const pt = pts.get(e.pointerId); if (!pt) return;
      pt.x = e.clientX; pt.y = e.clientY;
      if (pts.size === 2 && pinch0) {
        const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        lbZoomAt(Math.max(1, Math.min(4, pinch0.z * d / Math.max(1, pinch0.d))), (a.x + b.x) / 2, (a.y + b.y) / 2, false); moved = true; return;
      }
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (z > 1) { tx = drag.tx + dx; ty = drag.ty + dy; lbApply(false); }
      else if (Math.abs(dx) > Math.abs(dy) || drag.mode === 'swipe') { drag.mode = 'swipe'; track.style.scrollSnapType = 'none'; track.scrollLeft = drag.sl - dx; }
    });
    const end = e => {
      if (!pts.delete(e.pointerId)) return;
      if (pts.size < 2) pinch0 = null;
      if (e.pointerType === 'mouse') {
        if (!moved && e.type === 'pointerup') lbZoomAt(z === 1 ? 2.4 : 1, e.clientX, e.clientY, true);
        return;
      }
      if (drag && drag.mode === 'swipe' && e.type === 'pointerup') {
        const dx = e.clientX - drag.x, v = dx / Math.max(1, Date.now() - drag.t);
        lbGo(Math.max(0, Math.min(imgs.length - 1, lbIdx + (dx < -60 || v < -.4 ? 1 : dx > 60 || v > .4 ? -1 : 0))));
      } else if (drag && !moved && e.type === 'pointerup') {   // doble toque
        const now = Date.now();
        if (now - lastTap < 320 && lastTapXY && Math.hypot(e.clientX - lastTapXY.x, e.clientY - lastTapXY.y) < 30) { lbZoomAt(z === 1 ? 2.5 : 1, e.clientX, e.clientY, true); lastTap = 0; }
        else { lastTap = now; lastTapXY = { x: e.clientX, y: e.clientY }; }
      }
      if (pts.size === 0) { drag = null; if (z > 1 && z < 1.05) lbZoomAt(1, innerWidth / 2, innerHeight / 2, true); }
    };
    track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);
    track.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); lbZoomAt(Math.max(1, Math.min(4, z * (e.deltaY < 0 ? 1.15 : .87))), e.clientX, e.clientY, false); } }, { passive: false });
  }

  // SEO y vista previa al compartir (WhatsApp, Instagram, Google): título, descripción, foto y datos de producto
  function meta(attr, key, val) {
    let m = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!m) { m = document.createElement('meta'); m.setAttribute(attr, key); document.head.appendChild(m); }
    m.setAttribute('content', val);
  }
  function seo(name, desc) {
    const abs = u => new URL(u, location.href).href;
    const d = (desc || `${name}. Signed vintage jewelry, one of one, handpicked across Europe.`).slice(0, 160);
    meta('name', 'description', d);
    meta('property', 'og:title', `${name} · Aram Taj`);
    meta('property', 'og:description', d);
    meta('property', 'og:image', abs(imgs[0]));
    meta('property', 'og:type', 'product');
    meta('name', 'twitter:card', 'summary_large_image');
    let ld = document.getElementById('pc-ld');
    if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'pc-ld'; document.head.appendChild(ld); }
    const status = p.saleStatus === 'sold' ? 'SoldOut' : p.saleStatus === 'reserved' ? 'LimitedAvailability' : 'InStock';
    const data = { '@context': 'https://schema.org', '@type': 'Product', name: p.en, image: imgs.map(abs), description: p.desc || p.den || undefined, sku: keyOf(p),
      category: cat.en, itemCondition: 'https://schema.org/UsedCondition' };
    if (p.designer) data.brand = { '@type': 'Brand', name: p.designer };
    if (p.price) data.offers = { '@type': 'Offer', price: p.price, priceCurrency: 'USD', availability: 'https://schema.org/' + status, url: location.href };
    ld.textContent = JSON.stringify(data);
  }

  const WA_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.8L2.3 21.8l4.9-1.3A9.7 9.7 0 1 0 12 2.2Z"/></svg>';
  const waLink = text => `${WA}?text=${encodeURIComponent(text)}`;
  const circleLine = es => { const c = window.AramCircle && window.AramCircle.code(); return c ? `\n\n${es ? 'Código del Círculo' : 'Circle code'}: ${c}` : ''; };
  const absUrl = u => new URL(u, location.href).href;
  // Cada clic a WhatsApp con sesión se guarda en `reservations` (ver nav.js → AramAccount.logReservation)
  function logClick(intent) {
    try { if (window.AramAccount && AramAccount.logReservation) AramAccount.logReservation({ handle: keyOf(p), sku, title: p.en, image_url: absUrl(imgs[0]), price_amount: p.price, intent }); } catch (e) {}
  }

  let openAcc = new Set();
  function renderAcc() {
    const t = T[lang], es = lang === 'es';
    const row = (k, v) => v ? `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>` : '';
    const details = `<dl class="pd-acc__dl">${row(t.clasp, p.clasp)}${row(t.earring, p.earring ? (t[p.earring] || p.earring) : '')}${row(t.origin, es ? (p.origin_es || p.origin) : p.origin)}${row(t.ref, sku)}</dl>`;
    const items = [
      ['details', details],
      ['ship', `<p>${t.shipTxt}</p><a class="pd-link" href="shipping.html">${t.shipLink}</a>`],
      ['ret', `<p>${t.retTxt}</p><a class="pd-link" href="returns.html">${t.retLink}</a>`],
      ['care', `<p>${t.careTxt}</p>`],
      ['auth', `<p>${t.authTxt}</p>`],
    ];
    $('pc-acc').innerHTML = items.map(([k, body]) => `<div class="pd-acc__item${openAcc.has(k) ? ' is-open' : ''}" data-k="${k}">
      <h3><button type="button" class="pd-acc__h" id="acc-${k}-h" aria-expanded="${openAcc.has(k)}" aria-controls="acc-${k}"><span>${t.acc[k]}</span><i aria-hidden="true"></i></button></h3>
      <div class="pd-acc__p" id="acc-${k}" role="region" aria-labelledby="acc-${k}-h"><div class="pd-acc__in">${body}</div></div></div>`).join('');
  }
  $('pc-acc').addEventListener('click', e => {
    const b = e.target.closest('.pd-acc__h'); if (!b) return;
    const it = b.closest('.pd-acc__item'), k = it.dataset.k, open = !it.classList.contains('is-open');
    it.classList.toggle('is-open', open); b.setAttribute('aria-expanded', String(open));
    open ? openAcc.add(k) : openAcc.delete(k);
  });

  function renderShare() {
    const t = T[lang];
    const url = `${location.origin}/p/${encodeURIComponent(id)}`;
    $('pc-share').innerHTML = `<span class="pd-share__k">${t.share}</span>
      <button type="button" class="pd-share__b" data-copy><span>${t.copy}</span></button>
      <a class="pd-share__b" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent((lang === 'es' ? p.es : p.en) + ' ' + url)}">WhatsApp</a>
      <a class="pd-share__b" target="_blank" rel="noopener" href="https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&media=${encodeURIComponent(absUrl(imgs[0]))}&description=${encodeURIComponent((lang === 'es' ? p.es : p.en))}">Pinterest</a>`;
  }
  $('pc-share').addEventListener('click', e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    const url = `${location.origin}/p/${encodeURIComponent(id)}`, lbl = b.firstElementChild;
    const done = () => { lbl.textContent = T[lang].copied; b.classList.add('ok'); setTimeout(() => { lbl.textContent = T[lang].copy; b.classList.remove('ok'); }, 1800); };
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(done, () => {
      const ta = document.createElement('textarea'); ta.value = url; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (x) {} ta.remove();
    });
  });

  function renderInfo() {
    const t = T[lang], es = lang === 'es';
    const name = es ? p.es : p.en, catName = cat[lang];
    document.title = `${name} · Aram Taj`;
    $('pc-cat').textContent = catName; $('pc-cat').href = `shop.html?c=${p.cat}`;
    $('pc-back').href = `shop.html?c=${p.cat}`;
    const { brand, title: shown } = splitTitle(p, es);   // la firma va arriba del título; el título no la repite
    $('pc-sig').innerHTML = p.designer ? `<a href="shop.html?d=${encodeURIComponent(p.designer)}">${esc(brand)}</a>` : esc(catName);
    seo(name, es ? (p.desc_es || p.des) : (p.desc || p.den));
    $('pc-name').textContent = shown;
    $('pc-ref').textContent = [p.decade, sku].filter(Boolean).join(' · ');
    $('pc-price').innerHTML = p.price ? (es && AramFX.rate ? `${esc(money(p.price))} <small>≈ ${esc(AramFX.usd(p.price))}</small>` : esc(money(p.price))) : esc(t.onReq);
    const inBag = bag && bag.has(keyOf(p));
    const wa = $('pc-wa'), ask = $('pc-ask'), add = $('pc-add');
    const priceTxt = p.price ? (es && AramFX.rate ? `${money(p.price)} (${AramFX.usd(p.price)})` : money(p.price)) : '';
    if (sold) {
      wa.innerHTML = t.soldBtn; wa.removeAttribute('href'); wa.setAttribute('aria-disabled', 'true'); wa.tabIndex = -1; wa.classList.add('is-sold');
      add.hidden = true;
      ask.textContent = t.askSimilar; ask.href = waLink(t.sim(p.en, sku));
    } else {
      wa.innerHTML = `${WA_ICO}<span>${t.reserve}</span>`; wa.href = waLink(t.msg(p.en, sku, priceTxt) + circleLine(es));
      wa.removeAttribute('aria-disabled'); wa.removeAttribute('tabindex'); wa.classList.remove('is-sold');
      add.hidden = false;
      add.innerHTML = inBag ? `<svg class="ck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.6l3.1 3.1 6.5-7.2"/></svg><span>${t.added}</span>` : `<span>${t.add}</span>`;
      add.classList.toggle('done', !!inBag);
      ask.textContent = t.askQ; ask.href = waLink(t.q(p.en, sku) + circleLine(es).trim());
    }
    $('pc-note').textContent = t.note;
    const desc = es ? (p.desc_es || p.des) : (p.desc || p.den);
    $('pc-desc').textContent = desc || '';
    $('pc-desc').hidden = !desc;
    // Medidas más limpias al mostrarlas (no cambia lo que se guarda): "(1 in; 1 in)" → "(1 × 1 in)", "; " → " · ",
    // y sin cortes de renglón entre el número y su unidad ni dentro de fracciones como "1 1/2"
    const tidyMeasure = v => !v ? v : String(v)
      .replace(/\(([^;()×]+?) in; ([^;()×]+?) in\)/g, '($1 × $2 in)')
      .replace(/; (?![^()]*\))/g, ' · ')
      .replace(/(\d) (\d+\/\d+)/g, '$1 $2')
      .replace(/([\d¼½¾]) (cm|in)\b/g, '$1 $2')
      .replace(/(\d) × (\d)/g, '$1 × $2');
    const rows = [
      [t.designer, p.designer || (p.id && p.id.startsWith('vb-') ? t.unsigned : '')],
      [t.decade, p.decade],
      [t.materials, es ? (p.materials_es || p.materials) : p.materials],
      [t.measurements, tidyMeasure(es ? (p.measurements_es || p.measurements) : p.measurements)],
      [t.condition, es ? (p.condition_es || p.condition) : p.condition],
    ].filter(r => r[1]);
    $('pc-specs').innerHTML = rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
    $('pc-specs').hidden = !rows.length;

    // Más de la misma categoría: las que siguen a esta en la colección (dando la vuelta), primero las disponibles
    const same = PRODUCTS.filter(x => x.cat === p.cat), at = same.findIndex(x => keyOf(x) === keyOf(p));
    const ring = same.slice(at + 1).concat(same.slice(0, Math.max(at, 0))).filter(x => keyOf(x) !== keyOf(p));
    const more = ring.filter(x => x.saleStatus !== 'sold').concat(ring.filter(x => x.saleStatus === 'sold')).slice(0, 8);
    $('pc-more').hidden = !more.length;
    $('pc-more-title').innerHTML = t.more(catName);
    $('pc-more-prev').setAttribute('aria-label', es ? 'Anterior' : 'Previous'); $('pc-more-next').setAttribute('aria-label', es ? 'Siguiente' : 'Next');
    $('pc-grid').innerHTML = more.map(x => `
      <article class="cp-item in"><a class="cp-link" href="piece.html?id=${encodeURIComponent(keyOf(x))}">
        <div class="ph"><img ${cardImg(x.img, x.frames && x.frames[x.img])} alt="${esc(es ? x.es : x.en)}" loading="lazy" decoding="async"></div>
        <div class="cp-item__cap">${(st => `<h3>${esc(st.title)}</h3>${st.brand ? `<span class="cp-item__sig">${esc(st.brand)}</span>` : ''}`)(splitTitle(x, es))}<span>${x.price ? money(x.price) : t.onReq}</span></div>
      </a></article>`).join('');
  }
  const rail = () => $('pc-grid');
  const railStep = d => rail().scrollBy({ left: d * Math.max(240, rail().clientWidth * .8), behavior: smooth() });
  $('pc-more-prev').onclick = () => railStep(-1); $('pc-more-next').onclick = () => railStep(1);

  // Panel fijo: si es más alto que la pantalla se queda pegado por su parte de abajo (así se alcanza todo sin scroll interno)
  const sticky = $('pd-sticky');
  function stickyTop() {
    if (MOBILE.matches) { sticky.style.top = ''; return; }
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 68;
    sticky.style.top = Math.min(navH + 24, innerHeight - sticky.offsetHeight - 24) + 'px';
  }
  if ('ResizeObserver' in window) new ResizeObserver(stickyTop).observe(sticky);
  addEventListener('resize', stickyTop);

  // Celular: barra fija con precio + Reservar cuando los botones principales salen de la vista
  const bar = document.createElement('div');
  bar.className = 'pd-bar';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = `<div class="pd-bar__info"><b></b><span></span></div><a class="pd-bar__wa" target="_blank" rel="noopener" tabindex="-1"></a>`;
  document.body.appendChild(bar);
  const syncBar = () => {
    const t = T[lang];
    bar.querySelector('b').textContent = splitTitle(p, lang === 'es').title;
    bar.querySelector('.pd-bar__info span').textContent = p.price ? money(p.price) : t.onReq;
    const a = bar.querySelector('.pd-bar__wa');
    a.hidden = sold;
    a.href = $('pc-wa').href; a.innerHTML = `${WA_ICO}<span>${t.reserve}</span>`;
  };
  bar.querySelector('.pd-bar__wa').addEventListener('click', () => logClick('buy'));
  $('pc-wa').addEventListener('click', e => { if (sold) return e.preventDefault(); logClick('buy'); });
  $('pc-ask').addEventListener('click', () => logClick(sold ? 'photos' : 'question'));
  if ('IntersectionObserver' in window && !sold) {
    new IntersectionObserver(([e]) => {
      const show = !e.isIntersecting && e.boundingClientRect.top < 0 && MOBILE.matches;
      bar.classList.toggle('on', show);
      bar.setAttribute('aria-hidden', String(!show));
      bar.querySelector('.pd-bar__wa').tabIndex = show ? 0 : -1;
    }).observe($('pc-buy'));
  }

  $('pc-add').addEventListener('click', () => {
    if (!bag || sold) return;
    const added = bag.toggle({ id: keyOf(p), img: p.img, en: p.en, es: p.es, price: p.price, cat: p.cat });
    renderInfo(); syncBar();
    if (added) { const b = document.querySelector('.bag-btn'); if (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } }
  });
  if (bag) bag.subscribe(() => { renderInfo(); syncBar(); });
  addEventListener('aram:fx', () => { if (lang === 'es') { renderInfo(); syncBar(); } });   // llegó el tipo de cambio del día

  // Idioma: mismo sistema que el resto del sitio (data-es) + volver a dibujar la ficha
  function applyLang(l) {
    lang = l;
    document.documentElement.lang = l;
    document.querySelectorAll('[data-es]').forEach(el => {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      el.innerHTML = l === 'es' ? el.dataset.es : el.dataset.en;
    });
    document.querySelectorAll('[data-es-attr]').forEach(el => {
      el.dataset.esAttr.split('|').forEach(pair => {
        const i = pair.indexOf(':'), name = pair.slice(0, i), v = pair.slice(i + 1);
        const key = 'en_' + name.replace(/-/g, '_');
        if (el.dataset[key] === undefined) el.dataset[key] = el.getAttribute(name) || '';
        el.setAttribute(name, l === 'es' ? v : el.dataset[key]);
      });
    });
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l)));
    try { localStorage.setItem('lang', l); } catch (e) {}
    renderGallery(); renderInfo(); renderAcc(); renderShare(); syncBar(); stickyTop();
  }
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.l)));
  $('pc-back').addEventListener('click', e => {
    let ref = null; try { ref = document.referrer ? new URL(document.referrer) : null; } catch (x) {}
    if (ref && ref.origin === location.origin && history.length > 1 && !/\/piece\.html$/.test(ref.pathname)) { e.preventDefault(); history.back(); }
  });
  let saved = 'en';
  try { saved = localStorage.getItem('lang') || 'en'; } catch (e) {}
  applyLang(saved);
})();
