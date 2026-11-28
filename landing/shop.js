/* Página de colección: todos los productos, filtrables por categoría (?c=rings …), en inglés o español */

const CATS = [
  { id: 'all', en: 'All', es: 'Todo' },
  { id: 'rings', en: 'Rings', es: 'Anillos' },
  { id: 'necklaces', en: 'Necklaces', es: 'Collares' },
  { id: 'earrings', en: 'Earrings', es: 'Aretes' },
  { id: 'bracelets', en: 'Bracelets', es: 'Pulseras' },
  { id: 'brooches', en: 'Brooches', es: 'Broches' },
  { id: 'home', en: 'Home', es: 'Hogar' },
];

// Catálogo: cambia o añade piezas aquí (img, categoría, nombres, descripción y precio)
const PRODUCTS = [
  // New Arrivals (precio a consultar: price null)
  { cat: 'necklaces', img: 'img/new-01.jpg', en: 'Turquoise Cabochon Necklace', es: 'Collar con cabujón turquesa', den: 'Gold curb chain', des: 'Cadena barbada dorada', price: null },
  { cat: 'bracelets', img: 'img/new-02.jpg', en: 'Gold Bangle Stack', es: 'Set de brazaletes dorados', den: 'Fluted, jewelled & pavé', des: 'Estriados, con piedras y pavé', price: null },
  { cat: 'necklaces', img: 'img/new-03.jpg', en: 'Mesh V Necklace', es: 'Collar malla en V', den: 'Gold mesh with pavé slides', des: 'Malla dorada con pavé', price: null },
  { cat: 'earrings', img: 'img/new-04.jpg', en: 'Enamel Clip Earrings', es: 'Aretes de clip esmaltados', den: 'White enamel, green stone', des: 'Esmalte blanco, piedra verde', price: null },
  { cat: 'rings', img: 'img/sierra.jpg', en: 'Sierra Ring', es: 'Anillo Sierra', den: 'Green tourmaline', des: 'Turmalina verde', price: 220 },
  { cat: 'rings', img: 'img/sandia.jpg', en: 'Watermelon Ring', es: 'Anillo Sandía', den: 'Bicolour tourmaline', des: 'Turmalina bicolor', price: 460 },
  { cat: 'rings', img: 'img/rosa2.jpg', en: 'Rose Ring', es: 'Anillo Rosa', den: 'Pink tourmaline', des: 'Turmalina rosa', price: 190 },
  { cat: 'rings', img: 'img/alianza.jpg', en: 'Hammered Band', es: 'Alianza Martillada', den: '950 silver', des: 'Plata 950', price: 95 },
  { cat: 'necklaces', img: 'img/collar.jpg', en: 'Veio Necklace', es: 'Collar Veio', den: 'Raw tourmaline', des: 'Turmalina en bruto', price: 290 },
  { cat: 'earrings', img: 'img/aretes.jpg', en: 'Drop Earrings', es: 'Aretes Gota', den: 'Green tourmaline', des: 'Turmalina verde', price: 160 },
  { cat: 'earrings', img: 'img/aros.jpg', en: 'Hammered Hoops', es: 'Aros Martillados', den: '950 silver', des: 'Plata 950', price: 110 },
  { cat: 'bracelets', img: 'img/pulsera.jpg', en: 'Thread Bracelet', es: 'Pulsera Hilo', den: '950 silver', des: 'Plata 950', price: 130 },
];

const T = {
  en: { all: 'All <em>pieces</em>', pieces: n => `${String(n).padStart(2, '0')} ${n === 1 ? 'piece' : 'pieces'}`, add: 'Add', added: 'Added',
        soon: 'New pieces arriving soon', soonSub: 'Write to us on WhatsApp and we’ll let you know first.' },
  es: { all: 'Todas las <em>piezas</em>', pieces: n => `${String(n).padStart(2, '0')} ${n === 1 ? 'pieza' : 'piezas'}`, add: 'Agregar', added: 'Agregado',
        soon: 'Muy pronto llegan piezas nuevas', soonSub: 'Escríbenos por WhatsApp y te avisamos primero.' },
};

const filtersEl = document.querySelector('.cp-filters');
const gridEl = document.querySelector('.cp-grid');
const countEl = document.querySelector('.cp-count');
const titleEl = document.getElementById('cp-title');
const bagN = document.querySelector('.bag-n');
const bag = new Set();
let lang = 'en';
let current = new URLSearchParams(location.search).get('c') || 'all';
if (!CATS.some(c => c.id === current)) current = 'all';

const count = id => (id === 'all' ? PRODUCTS.length : PRODUCTS.filter(p => p.cat === id).length);

function renderFilters() {
  filtersEl.innerHTML = CATS.map(c => `
    <button role="tab" aria-selected="${c.id === current}" data-c="${c.id}">
      ${c[lang]}<sup>${count(c.id)}</sup>
    </button>`).join('');
}

function renderGrid() {
  const t = T[lang];
  const list = current === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.cat === current);
  const cat = CATS.find(c => c.id === current);
  titleEl.innerHTML = current === 'all' ? t.all : `<em>${cat[lang]}</em>`;
  countEl.textContent = t.pieces(list.length);
  document.title = `${current === 'all' ? (lang === 'es' ? 'Colección' : 'Collection') : cat[lang]} · Aram Taj`;

  if (!list.length) {
    gridEl.innerHTML = `<div class="cp-empty"><img src="img/aramtaj-isotipo.svg" alt=""><h2>${t.soon}</h2><p>${t.soonSub}</p>
      <a class="pill" href="https://wa.me/" target="_blank" rel="noopener">WhatsApp <i>+</i></a></div>`;
    return;
  }
  gridEl.innerHTML = list.map((p, i) => {
    const key = p.img + p.en, done = bag.has(key);
    return `
    <article class="cp-item" style="--d:${i * 70}ms">
      <div class="ph"><img src="${p.img}" alt="${p[lang]}" loading="lazy">
        <button class="add${done ? ' done' : ''}" data-k="${key}">${done ? t.added : t.add} <i>${done ? '✓' : '+'}</i></button>
      </div>
      <div class="cp-item__cap">
        <h3>${p[lang]}</h3><span>${p.price ? 'US$ ' + p.price : (lang === 'es' ? 'Precio a consultar' : 'Price on request')}</span>
        <p>${lang === 'es' ? p.des : p.den}</p>
      </div>
    </article>`;
  }).join('');
  requestAnimationFrame(() => gridEl.querySelectorAll('.cp-item').forEach(el => el.classList.add('in')));
}

filtersEl.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.dataset.c === current) return;
  current = b.dataset.c;
  history.replaceState(null, '', current === 'all' ? 'shop.html' : `shop.html?c=${current}`);
  renderFilters();
  gridEl.classList.add('out');
  setTimeout(() => { gridEl.classList.remove('out'); renderGrid(); }, 220);
});

gridEl.addEventListener('click', e => {
  const b = e.target.closest('.add');
  if (!b) return;
  const k = b.dataset.k;
  bag.has(k) ? bag.delete(k) : bag.add(k);
  const done = bag.has(k);
  b.classList.toggle('done', done);
  b.innerHTML = `${done ? T[lang].added : T[lang].add} <i>${done ? '✓' : '+'}</i>`;
  bagN.textContent = bag.size ? ` · ${bag.size}` : '';
});

/* idioma: mismo sistema que la portada (data-es), comparte la elección guardada */
function applyLang(l) {
  lang = l;
  document.documentElement.lang = l;
  document.querySelectorAll('[data-es]').forEach(el => {
    if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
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
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l)));
  try { localStorage.setItem('lang', l); } catch (e) {}
  renderFilters();
  renderGrid();
}
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.l)));
let saved = 'en';
try { saved = localStorage.getItem('lang') || 'en'; } catch (e) {}
applyLang(saved);

// el filtro activo queda visible en la barra deslizable del celular
filtersEl.querySelector('[aria-selected="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
