/* Aram Taj 2 · galería de Instagram con las últimas publicaciones reales (feed de Behold.so).
   El enlace del feed va en data-feed de la sección .ig. Si está vacío o falla, se quedan las 6 fotos fijas. */
(() => {
  const sec = document.querySelector('.ig[data-feed]');
  const url = sec && sec.dataset.feed.trim();
  if (!url) return;
  const tiles = [...sec.querySelectorAll('.ig__grid li')];
  const pick = p => {
    const s = p.sizes || {};
    const best = (s.medium || s.large || s.small || {}).mediaUrl;
    return best || (p.mediaType === 'VIDEO' ? p.thumbnailUrl : p.mediaUrl) || p.thumbnailUrl || p.mediaUrl;
  };
  const clip = t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  fetch(url, { cache: 'no-cache' })
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(d => {
      const posts = (Array.isArray(d) ? d : d.posts || []).filter(p => pick(p) && p.permalink).slice(0, tiles.length);
      if (posts.length < tiles.length) return;   // con pocas publicaciones se quedan las fotos fijas (la cuadrícula siempre completa)
      posts.forEach((p, i) => {
        const a = tiles[i].querySelector('a'), img = tiles[i].querySelector('img');
        const pre = new Image();
        pre.onload = () => {
          a.href = p.permalink;
          img.src = pre.src;
          img.alt = clip(p.prunedCaption || p.caption) || 'Instagram post by Aram Taj';
          img.removeAttribute('data-es-attr');
        };
        pre.src = pick(p);
      });
    })
    .catch(() => {});
})();
