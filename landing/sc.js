/* Aram Taj 2 · Categorías en paneles: en compu se abre al pasar el mouse (clic = ir a la categoría);
   en celular el primer toque abre el panel y el segundo entra. Teclado: el foco también abre. */
(() => {
  const row = document.getElementById('scRow'); if (!row) return;
  const panels = [...row.querySelectorAll('.scp')];
  const P = typeof PRODUCTS !== 'undefined' ? PRODUCTS : [];
  const es = () => document.documentElement.lang === 'es';
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const paint = () => row.querySelectorAll('.scp__n').forEach(el => {
    const n = P.filter(p => p.cat === el.dataset.c && p.saleStatus !== 'sold').length;
    el.textContent = n ? `${n} ${es() ? (n === 1 ? 'pieza' : 'piezas') : (n === 1 ? 'piece' : 'pieces')}` : (es() ? 'Muy pronto' : 'Coming soon');
  });
  const open = el => panels.forEach(p => p.classList.toggle('on', p === el));
  let t = 0;
  panels.forEach(p => {
    if (fine) p.addEventListener('mouseenter', () => { clearTimeout(t); t = setTimeout(() => open(p), 60); });
    p.addEventListener('focus', () => open(p));
    p.addEventListener('click', e => { if (!p.classList.contains('on')) { e.preventDefault(); open(p); } });
  });
  if (fine) row.addEventListener('mouseleave', () => clearTimeout(t));
  addEventListener('aram:lang', paint);
  paint();
})();
