/* Ficha de cada pieza: piece.html?id=vb-r001 — fotos, firma, década, medidas, estado, bolsa y WhatsApp.
   Las piezas vienen de catalog.js (PRODUCTS / CATS). */
(() => {
  const WA = 'https://wa.me/'; // TODO: número de Aram (formato internacional, sin + ni espacios)
  const id = new URLSearchParams(location.search).get('id');
  const keyOf = p => p.id || p.img + p.en;
  const p = PRODUCTS.find(x => keyOf(x) === id);
  const bag = window.AramBag;
  const $ = s => document.getElementById(s);
  let lang = 'en';

  const T = {
    en: { add: 'Add to bag', added: 'In your bag', ask: 'Ask on WhatsApp', onReq: 'Price on request',
          note: 'One of one. No online checkout yet: we confirm availability and shipping on WhatsApp.',
          designer: 'Designer', decade: 'Decade', origin: 'Origin', materials: 'Materials', condition: 'Condition', measurements: 'Measurements', clasp: 'Clasp', earring: 'Earrings',
          clip: 'Clip-on', pierced: 'Pierced', unsigned: 'Unsigned', more: c => `More <em>${c}</em>`, photo: (i, n) => `Photo ${i} of ${n}`,
          msg: (n, ref, price) => `Hi Aram, I'm interested in this piece:\n\n${n}${price ? ` — ${price}` : ''}\nRef. ${ref}\n${location.href}\n\nIs it still available?` },
    es: { add: 'Agregar a la bolsa', added: 'En tu bolsa', ask: 'Preguntar por WhatsApp', onReq: 'Precio a consultar',
          note: 'Pieza única. Por ahora no hay pago en línea: confirmamos disponibilidad y envío por WhatsApp.',
          designer: 'Firma', decade: 'Década', origin: 'Origen', materials: 'Materiales', condition: 'Estado', measurements: 'Medidas', clasp: 'Cierre', earring: 'Aretes',
          clip: 'De clip', pierced: 'Para oreja perforada', unsigned: 'Sin firma', more: c => `Más <em>${c.toLowerCase()}</em>`, photo: (i, n) => `Foto ${i} de ${n}`,
          msg: (n, ref, price) => `Hola Aram, me interesa esta pieza:\n\n${n}${price ? ` — ${price}` : ''}\nRef. ${ref}\n${location.href}\n\n¿Sigue disponible?` },
  };
  const money = n => 'US$ ' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  if (!p) {
    $('pc').hidden = true; document.querySelector('.pc-crumbs').hidden = true; $('pc-missing').hidden = false;
    document.title = 'Aram Taj';
    return;
  }
  const imgs = (p.images && p.images.length ? p.images : [p.img]);
  const cat = CATS.find(c => c.id === p.cat) || CATS[0];

  function renderGallery() {
    const t = T[lang], name = lang === 'es' ? p.es : p.en;
    $('pc-gallery').innerHTML = `<div class="pc-slides" tabindex="0" aria-label="${esc(name)}">${imgs.map((src, i) => `
      <figure class="pc-slide"><img src="${src}" alt="${esc(name)}${imgs.length > 1 ? ' — ' + t.photo(i + 1, imgs.length) : ''}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></figure>`).join('')}</div>
      ${imgs.length > 1 ? `<div class="pc-dots">${imgs.map((_, i) => `<button type="button" aria-label="${t.photo(i + 1, imgs.length)}" data-i="${i}" ${i ? '' : 'aria-current="true"'}></button>`).join('')}</div>` : ''}`;
    const slides = $('pc-gallery').querySelector('.pc-slides');
    const dots = [...$('pc-gallery').querySelectorAll('.pc-dots button')];
    dots.forEach(d => d.onclick = () => slides.children[+d.dataset.i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' }));
    if (dots.length) slides.addEventListener('scroll', () => {
      const i = Math.round(slides.scrollLeft / slides.clientWidth);
      dots.forEach((d, k) => d.toggleAttribute('aria-current', k === i));
    }, { passive: true });
  }

  function renderInfo() {
    const t = T[lang], es = lang === 'es';
    const name = es ? p.es : p.en, catName = cat[lang];
    document.title = `${name} · Aram Taj`;
    $('pc-cat').textContent = catName; $('pc-cat').href = `shop.html?c=${p.cat}`;
    $('pc-sig').textContent = [p.designer || '', p.decade || ''].filter(Boolean).join(' · ') || catName;
    $('pc-name').textContent = name;
    $('pc-price').textContent = p.price ? money(p.price) : t.onReq;
    const inBag = bag && bag.has(keyOf(p));
    $('pc-add').innerHTML = `${inBag ? t.added : t.add} <i>${inBag ? '✓' : '+'}</i>`;
    $('pc-add').classList.toggle('done', !!inBag);
    $('pc-wa').innerHTML = `${t.ask} <i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.8L2.3 21.8l4.9-1.3A9.7 9.7 0 1 0 12 2.2Z"/></svg></i>`;
    $('pc-wa').href = `${WA}?text=${encodeURIComponent(t.msg(p.en, keyOf(p), p.price ? money(p.price) : ''))}`;
    $('pc-note').textContent = t.note;
    const desc = es ? (p.desc_es || p.des) : (p.desc || p.den);
    $('pc-desc').textContent = desc || '';
    $('pc-desc').hidden = !desc;
    const rows = [
      [t.designer, p.designer || (p.id && p.id.startsWith('vb-') ? t.unsigned : '')],
      [t.decade, p.decade],
      [t.materials, es ? (p.materials_es || p.materials) : p.materials],
      [t.condition, es ? (p.condition_es || p.condition) : p.condition],
      [t.measurements, es ? (p.measurements_es || p.measurements) : p.measurements],
      [t.clasp, p.clasp],
      [t.earring, p.earring ? (t[p.earring] || p.earring) : ''],
      [t.origin, es ? (p.origin_es || p.origin) : p.origin],
    ].filter(r => r[1]);
    $('pc-specs').innerHTML = rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
    $('pc-specs').hidden = !rows.length;

    // Más de la misma categoría
    const more = PRODUCTS.filter(x => x.cat === p.cat && keyOf(x) !== keyOf(p)).slice(0, 4);
    $('pc-more').hidden = !more.length;
    $('pc-more-title').innerHTML = t.more(catName);
    $('pc-grid').innerHTML = more.map(x => `
      <article class="cp-item in"><a class="cp-link" href="piece.html?id=${encodeURIComponent(keyOf(x))}">
        <div class="ph"><img src="${x.img}" alt="${esc(es ? x.es : x.en)}" loading="lazy"></div>
        <div class="cp-item__cap"><h3>${esc(es ? x.es : x.en)}</h3><span>${x.price ? money(x.price) : t.onReq}</span></div>
      </a></article>`).join('');
  }

  $('pc-add').addEventListener('click', () => {
    if (!bag) return;
    const added = bag.toggle({ id: keyOf(p), img: p.img, en: p.en, es: p.es, price: p.price, cat: p.cat });
    renderInfo();
    if (added) { const b = document.querySelector('.bag-btn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  });
  if (bag) bag.subscribe(renderInfo);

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
    renderGallery(); renderInfo();
  }
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.l)));
  let saved = 'en';
  try { saved = localStorage.getItem('lang') || 'en'; } catch (e) {}
  applyLang(saved);
})();
