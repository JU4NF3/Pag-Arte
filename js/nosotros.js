/* ==================================================================
   Paz Arte Color — página "Quiénes somos"
   Animaciones al aparecer, números que cuentan y collage que flota.
   ================================================================== */

// Elementos que aparecen al llegar a ellos
const revealObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  en.target.classList.add("in");
  revealObs.unobserve(en.target);
}), { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach(el => revealObs.observe(el));

// Números que cuentan hacia arriba
const countObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  const el = en.target, target = +el.dataset.count, start = performance.now();
  const pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
  (function tick(now) {
    const k = Math.min(1, (now - start) / 1600);
    el.textContent = pre + Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString("es-CO") + suf;
    if (k < 1) requestAnimationFrame(tick);
  })(start);
  countObs.unobserve(el);
}), { threshold: 0.6 });
document.querySelectorAll("[data-count]").forEach(el => countObs.observe(el));

// El collage de la portada se mueve un poco con el mouse y al bajar
const collage = document.querySelector(".n-collage");
if (collage && matchMedia("(hover: hover)").matches) {
  let mx = 0, my = 0;
  addEventListener("mousemove", e => {
    mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
    collage.style.setProperty("--mx", mx.toFixed(3));
    collage.style.setProperty("--my", my.toFixed(3));
  }, { passive: true });
}
addEventListener("scroll", () => {
  if (collage) collage.style.setProperty("--sy", Math.min(1, scrollY / innerHeight).toFixed(3));
}, { passive: true });
