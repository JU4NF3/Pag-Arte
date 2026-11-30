/* ==================================================================
   Paz Arte Color — lógica COMÚN a todas las páginas
   (menú, buscador, carrito, avisos, footer, videos perezosos)
   Los datos vienen de js/data/categorias.js y js/data/productos.js
   ================================================================== */

const CATEGORIAS = window.CATEGORIAS || [];
const PRODUCTOS = window.PRODUCTOS || [];

/* ---------- Ajustes de la tienda ---------- */
const ENVIO_GRATIS_DESDE = 150000;
const COSTO_ENVIO = 12000;
const PRODUCTOS_INICIALES = 8;        // cuántos se ven antes de "Ver todos"
const POCAS_UNIDADES = 3;             // desde cuántas unidades se avisa "¡Últimas!"

/* ---------- Utilidades ---------- */
const $ = id => document.getElementById(id);
const fmt = n => "$" + Number(n).toLocaleString("es-CO");
const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const byId = id => PRODUCTOS.find(p => p.id === String(id));
const catOf = id => CATEGORIAS.find(c => c.id === id) || { id, nombre: id, tallas: ["Única"], detalles: {} };

// ¿Estamos en la página de inicio (donde está la tienda)?
const EN_INICIO = !!$("productGrid");
const enlaceTienda = (cat, q) => EN_INICIO ? "#tienda"
  : `index.html${cat || q ? "?" + new URLSearchParams({ ...(cat ? { cat } : {}), ...(q ? { buscar: q } : {}) }) : ""}#tienda`;

// Las fotos de Unsplash se piden recortadas al tamaño justo; las locales se usan tal cual.
const isUnsplash = src => /images\.unsplash\.com/.test(src);
const imgCrop = (src, w = 700, h = 875) => isUnsplash(src) ? `${src.split("?")[0]}?auto=format&fit=crop&w=${w}&h=${h}&q=80` : src;
const imgFull = (src, w = 1200) => isUnsplash(src) ? `${src.split("?")[0]}?auto=format&w=${w}&q=80` : src;
const asImg = i => (typeof i === "string" ? { src: i } : i);
function imagen(img, w, h) {
  const o = asImg(img);
  return { url: o.posicion ? imgFull(o.src) : imgCrop(o.src, w, h), pos: o.posicion || "center" };
}

const tallasDe = p => (p.tallas && p.tallas.length ? p.tallas : catOf(p.categoria).tallas || ["Única"]);
const coloresDe = p => (p.colores && p.colores.length ? p.colores : [{ nombre: "Único", hex: "#e6dfd4" }]);
const imagenesDe = (p, colorIdx = 0) => {
  const c = coloresDe(p)[colorIdx];
  return (c && c.imagenes && c.imagenes.length ? c.imagenes : p.imagenes) || [];
};
const detallesDe = p => ({ ...(catOf(p.categoria).detalles || {}), ...(p.detalles || {}) });
const agotado = p => p.stock === 0;
const sinPrecio = p => typeof p.precio !== "number";   // precio: null → "Consultar precio"

// Para quién es la ropa (filtro "¿Para quién?" en camisetas, hoodies y chaquetas)
const PUBLICOS = [
  { id: "mujer", nombre: "Mujer", color: "var(--rose)" },
  { id: "hombre", nombre: "Hombre", color: "var(--sky)" },
  { id: "nina", nombre: "Niña", color: "var(--butter)" },
  { id: "nino", nombre: "Niño", color: "var(--sage)" },
];
const publicoNombre = id => (PUBLICOS.find(x => x.id === id) || { nombre: id }).nombre;
const tallaInicial = t => t[Math.min(1, t.length - 1)];

const ICON_PLUS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`;
const ICON_HEART = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>`;
const ICON_TRASH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>`;
const precioHTML = p => sinPrecio(p) ? `<span class="ask-price">Consultar precio</span>`
  : `${fmt(p.precio)}${p.precioAntes ? ` <s>${fmt(p.precioAntes)}</s>` : ""}`;

/* ---------- Revisión de datos: avisa en la consola si falta algo ---------- */
(function revisarDatos() {
  const ids = new Set();
  PRODUCTOS.forEach((p, i) => {
    const donde = `Producto #${i + 1} (${p.nombre || "sin nombre"})`;
    if (!p.id) console.warn(`${donde}: falta "id".`);
    else if (ids.has(p.id)) console.warn(`${donde}: el id "${p.id}" está repetido.`);
    ids.add(p.id);
    if (!CATEGORIAS.some(c => c.id === p.categoria)) console.warn(`${donde}: la categoría "${p.categoria}" no existe en categorias.js.`);
    if (p.precio === null || p.precio === undefined) console.info(`${donde}: precio pendiente (se muestra "Consultar precio").`);
    else if (typeof p.precio !== "number") console.warn(`${donde}: "precio" debe ser un número sin puntos (ej. 45000).`);
    if (!p.imagenes || !p.imagenes.length) console.warn(`${donde}: no tiene imágenes.`);
  });
})();

/* ---------- Chips del menú y enlaces del footer ---------- */
if ($("mchips")) $("mchips").innerHTML = CATEGORIAS.map(c =>
  `<a href="${enlaceTienda(c.id)}" class="pill" data-mlink${EN_INICIO ? ` data-go="${c.id}"` : ""} style="background:${c.color}">${esc(c.nombre)}</a>`).join("");
if ($("footCats")) $("footCats").innerHTML = CATEGORIAS.map(c =>
  `<li><a href="${enlaceTienda(c.id)}"${EN_INICIO ? ` data-go="${c.id}"` : ""}>${esc(c.nombre)}</a></li>`).join("");

/* ---------- Header: transparente sobre el video de inicio, sólido en el resto ---------- */
const header = $("header");
if ($("intro")) {
  new IntersectionObserver(([en]) => header.classList.toggle("solid", !en.isIntersecting), { rootMargin: "-80px 0px 0px 0px" }).observe($("intro"));
} else if (header) {
  header.classList.add("solid");
}

/* ---------- Videos que se cargan y reproducen solo cuando se ven ---------- */
const vio = new IntersectionObserver(entries => entries.forEach(en => {
  const v = en.target;
  if (en.isIntersecting) {
    if (!v.src && v.dataset.src) v.src = v.dataset.src;
    v.play().catch(() => {});
  } else if (!v.paused) v.pause();
}), { rootMargin: "200px 0px" });
document.querySelectorAll("video[data-src]").forEach(v => vio.observe(v));

/* ---------- Paneles (detalle de producto y carrito) ---------- */
const overlay = $("overlay"), cartEl = $("cart");
const panels = () => [$("pdp"), cartEl].filter(Boolean);
function openPanel(el) {
  if (mmenu && mmenu.classList.contains("open")) toggleMenu(false);
  panels().forEach(x => x !== el && x.classList.remove("open"));
  el.classList.add("open"); overlay.classList.add("open"); document.body.classList.add("locked");
}
function closePanels() {
  panels().forEach(x => x.classList.remove("open"));
  if (overlay) overlay.classList.remove("open");
  document.body.classList.remove("locked");
}
if (overlay) overlay.addEventListener("click", closePanels);
document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => {
  closePanels();
  const goto = b.dataset.goto;
  if (!goto) return;
  if ($(goto)) $(goto).scrollIntoView({ behavior: "smooth" });
  else location.href = `index.html#${goto}`;
}));

/* ---------- Menú móvil / buscador ---------- */
const mmenu = $("mmenu"), burger = $("burger");
function toggleMenu(open, focusSearch) {
  if (!mmenu) return;
  const isOpen = open ?? !mmenu.classList.contains("open");
  if (isOpen) closePanels();
  mmenu.classList.toggle("open", isOpen);
  mmenu.setAttribute("aria-hidden", !isOpen);
  burger.setAttribute("aria-expanded", isOpen);
  burger.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
  document.body.classList.toggle("locked", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
  if (isOpen && focusSearch) setTimeout(() => $("searchInput").focus(), 350);
}
if (burger) burger.addEventListener("click", () => toggleMenu());
if ($("searchBtn")) $("searchBtn").addEventListener("click", () => toggleMenu(true, true));
if (mmenu) mmenu.addEventListener("click", e => { if (e.target.closest("[data-mlink]")) toggleMenu(false); });
if ($("searchForm")) $("searchForm").addEventListener("submit", e => {
  e.preventDefault();
  const q = $("searchInput").value.trim();
  // En inicio filtra la tienda; en otras páginas lleva a la tienda con la búsqueda
  if (typeof window.buscarEnTienda === "function") { toggleMenu(false); window.buscarEnTienda(q); }
  else location.href = enlaceTienda(null, q);
});
matchMedia("(min-width: 861px)").addEventListener("change", e => {
  if (e.matches && $("searchInput") && !$("searchInput").matches(":focus")) toggleMenu(false);
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { closePanels(); toggleMenu(false); } });

/* ---------- Carrito (se guarda en el navegador y se comparte entre páginas) ---------- */
let cart = [];
try { cart = (JSON.parse(localStorage.getItem("pac-cart")) || []).filter(l => byId(l.id) && !sinPrecio(byId(l.id))); } catch (e) { cart = []; }
const save = () => { try { localStorage.setItem("pac-cart", JSON.stringify(cart)); } catch (e) {} };
const limite = p => Math.min(10, p.stock ?? 10);

function addToCart(p, color, size, qty) {
  if (agotado(p)) return;
  if (sinPrecio(p)) { showToast("Escríbenos y te contamos el precio de este producto ✿"); return; }
  const key = `${p.id}|${color}|${size}`;
  const found = cart.find(l => l.key === key);
  if (found) found.qty = Math.min(limite(p), found.qty + qty);
  else cart.push({ key, id: p.id, color, size, qty: Math.min(limite(p), qty) });
  save(); renderCart();
  const btn = $("cartBtn"), cnt = $("cartCount");
  btn.classList.remove("shake"); btn.offsetWidth; btn.classList.add("shake");
  cnt.classList.add("bump"); setTimeout(() => cnt.classList.remove("bump"), 300);
  showToast(`“${p.nombre}” agregado al carrito ✿`);
}

function renderCart() {
  if (!cartEl) return;
  const n = cart.reduce((s, l) => s + l.qty, 0);
  const sub = cart.reduce((s, l) => s + byId(l.id).precio * l.qty, 0);
  $("cartCount").textContent = n;
  $("cartHeadCount").textContent = n;
  cartEl.classList.toggle("is-empty", cart.length === 0);
  $("cartItems").innerHTML = cart.map(l => {
    const p = byId(l.id);
    const ci = Math.max(0, coloresDe(p).findIndex(c => c.nombre === l.color));
    const f = imagen(imagenesDe(p, ci)[0], 200, 200);
    return `
    <div class="line" data-key="${esc(l.key)}">
      <div class="line-img" style="background:${p.fondo || catOf(p.categoria).color}"><img src="${f.url}" alt="${esc(p.nombre)}" style="object-position:${f.pos}"></div>
      <div>
        <h4>${esc(p.nombre)}</h4>
        <small>${esc(l.color)}${l.size !== "Única" ? " · Talla " + esc(l.size) : ""}</small>
        <div class="qty"><button data-act="minus" aria-label="Menos">−</button><span>${l.qty}</span><button data-act="plus" aria-label="Más">+</button></div>
      </div>
      <div class="line-right">
        <button class="trash" data-act="remove" aria-label="Quitar">${ICON_TRASH}</button>
        <strong>${fmt(p.precio * l.qty)}</strong>
      </div>
    </div>`;
  }).join("");
  const missing = Math.max(0, ENVIO_GRATIS_DESDE - sub);
  $("shipText").innerHTML = missing > 0 ? `Te faltan <b>${fmt(missing)}</b> para el envío gratis ✈` : `¡Tienes <b>envío gratis</b>! ✿`;
  $("shipBar").style.width = Math.min(100, sub / ENVIO_GRATIS_DESDE * 100) + "%";
  const ship = sub === 0 || missing === 0 ? 0 : COSTO_ENVIO;
  $("subTotal").textContent = fmt(sub);
  $("shipCost").textContent = ship ? fmt(ship) : "Gratis";
  $("grandTotal").textContent = fmt(sub + ship);
}
renderCart();

if ($("cartItems")) $("cartItems").addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const row = b.closest(".line"), l = cart.find(x => x.key === row.dataset.key);
  if (b.dataset.act === "plus") l.qty = Math.min(limite(byId(l.id)), l.qty + 1);
  if (b.dataset.act === "minus") l.qty = Math.max(1, l.qty - 1);
  if (b.dataset.act === "remove") {
    row.classList.add("removing");
    setTimeout(() => { cart = cart.filter(x => x !== l); save(); renderCart(); }, 280);
    return;
  }
  save(); renderCart();
});
if ($("cartBtn")) $("cartBtn").addEventListener("click", () => openPanel(cartEl));
if ($("checkoutBtn")) $("checkoutBtn").addEventListener("click", () => showToast("El pago estará disponible muy pronto ✿"));

/* ---------- Avisos ---------- */
const toast = $("toast");
function showToast(text) {
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* ---------- Newsletter ---------- */
if ($("newsForm")) $("newsForm").addEventListener("submit", e => {
  e.preventDefault();
  $("newsMsg").textContent = "¡Gracias por suscribirte! Revisa tu correo.";
  e.target.reset();
});

/* ---------- Puente para los módulos 3D ---------- */
window.PAC = { addToCart, byId, fmt, coloresDe, detallesDe, PRODUCTOS };
