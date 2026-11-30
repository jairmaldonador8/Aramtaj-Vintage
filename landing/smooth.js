/* Scroll suave en computadora (mouse y touchpad). En celular y tablet no hace nada: ahí el scroll del sistema ya es perfecto.
   - Rueda de mouse: cada giro (≈100px de golpe) se convierte en un deslizamiento con inercia.
   - Touchpad: se sigue casi pegado a los dedos, solo se le quita el temblor.
   - Los efectos que dependen del scroll (portada, fotos con profundidad) se dibujan en el mismo cuadro: sin desfase.
   Se aparta sola cuando hace falta: menú o bolsa abiertos, ventanas, zonas con scroll propio, zoom con Ctrl,
   teclado, barra de scroll o saltos a secciones (en esos casos manda el navegador). */
(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!fine.matches || reduce.matches) return;

  const root = document.documentElement;
  let target = scrollY, current = scrollY, raf = 0, last = 0, tau = 110, mine = -1;
  const maxY = () => root.scrollHeight - innerHeight;

  // ¿hay algo dentro del cursor que pueda desplazarse por sí mismo en esa dirección?
  function ownScroller(el, dy) {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      if (el.nodeType !== 1) continue;
      const cs = getComputedStyle(el);
      if (!/(auto|scroll|overlay)/.test(cs.overflowY)) continue;
      if (el.scrollHeight <= el.clientHeight + 1) continue;
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    return false;
  }

  function frame(now) {
    const dt = Math.min(48, now - (last || now - 16));
    last = now;
    target = Math.max(0, Math.min(maxY(), target));
    current += (target - current) * (1 - Math.exp(-dt / tau));
    if (Math.abs(target - current) < .4) current = target;
    mine = current;
    window.scrollTo(0, current);
    // la portada y las fotos con profundidad se calculan en este mismo cuadro
    window.dispatchEvent(new Event('aram:scroll'));
    if (current !== target) raf = requestAnimationFrame(frame);
    else { raf = 0; last = 0; }
  }

  addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;          // zoom del navegador
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;              // gestos horizontales: los maneja el navegador
    if (root.classList.contains('menu-open') || document.querySelector('dialog[open]')) return;
    if (/hidden|clip/.test(getComputedStyle(root).overflowY) || /hidden|clip/.test(getComputedStyle(document.body).overflowY)) return;
    let dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    if (ownScroller(e.target, dy)) return;
    e.preventDefault();
    const w = e.wheelDeltaY;
    const mouse = e.deltaMode === 1 || (w && Math.abs(w) >= 120 && w % 120 === 0);
    tau = mouse ? 120 : 45;                                            // mouse: deslizamiento; touchpad: casi directo
    if (!raf) { current = scrollY; target = scrollY; }
    target = Math.max(0, Math.min(maxY(), target + dy));
    if (!raf) raf = requestAnimationFrame(frame);
  }, { passive: false });

  // si el scroll cambió por otra vía (teclado, barra, enlace a sección, código), se adopta esa posición
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - mine) > 2) {
      if (raf) { cancelAnimationFrame(raf); raf = 0; last = 0; }
      target = current = scrollY;
    }
  }, { passive: true });

  window.AramSmooth = { get active() { return !!raf; } };
})();
