/* Aram Taj 2 · la frase de la portada mide lo mismo que el título ARAM TAJ:
   su renglón más largo queda del ancho exacto de la firma (celular y computadora, inglés y español). */
(() => {
  const img = document.querySelector('.hero.simple .hero__title img');
  const lede = document.querySelector('.hero.simple .hero__lede');
  if (!img || !lede) return;
  let busy = false;
  function lineWidth() {
    const r = document.createRange();
    r.selectNodeContents(lede);
    let w = 0;
    for (const b of r.getClientRects()) w = Math.max(w, b.width);
    return w;
  }
  function fit() {
    if (busy) return;
    busy = true;
    lede.style.fontSize = '';
    const t = img.offsetWidth;                       // ancho real de la firma (sin la animación de subida)
    const fs = parseFloat(getComputedStyle(lede).fontSize);
    const w = lineWidth();
    if (t > 0 && w > 0) lede.style.fontSize = (fs * t / w).toFixed(2) + 'px';
    busy = false;
  }
  const ask = () => requestAnimationFrame(fit);
  addEventListener('resize', ask);
  addEventListener('load', ask);
  if (document.fonts) document.fonts.ready.then(ask);
  if (img.complete) ask(); else img.addEventListener('load', ask);
  new MutationObserver(() => { if (!busy) ask(); }).observe(lede, { childList: true, characterData: true, subtree: true });
})();
