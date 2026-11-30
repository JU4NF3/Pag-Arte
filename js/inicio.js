/* ==================================================================
   Paz Arte Color — lógica de la PÁGINA DE INICIO
   (categorías, tienda, detalle de producto, video de entrada, termo)
   Usa las funciones de js/comun.js, que se carga antes.
   ================================================================== */

/* ---------- Categorías y filtros ---------- */
const cuenta = id => PRODUCTOS.filter(p => p.categoria === id).length;
$("cats").innerHTML = CATEGORIAS.map(c => {
  // Todas las fotos quedan dentro de su recuadro. "producto" = foto con fondo blanco,
  // se muestra completa y sin fondo sobre un tono claro.
  const media = c.portadaModo === "producto"
    ? `<div class="cat-producto"><img src="${imgFull(c.portada, 900)}" alt="${esc(c.nombre)}" loading="lazy"></div>`
    : `<img src="${imgCrop(c.portada, 700, 700)}" alt="${esc(c.nombre)}" loading="lazy"${c.portadaPos ? ` style="object-position:${c.portadaPos}"` : ""}>`;
  return `<a href="#tienda" class="cat" style="background:${c.color}" data-go="${c.id}">
    <div class="cat-img${c.portadaModo === "producto" ? " is-producto" : ""}"><span class="cat-count">${cuenta(c.id)} ${cuenta(c.id) === 1 ? "pieza" : "piezas"}</span>${media}</div>
    <div class="cat-row"><h3>${esc(c.nombre)}</h3><span class="arrow">→</span></div></a>`;
}).join("");
// Columnas en computador: 4 si caben parejas, 3 si son múltiplo de 3 (así no queda una sola abajo)
$("cats").style.setProperty("--cols", CATEGORIAS.length % 4 === 0 ? 4 : CATEGORIAS.length % 3 === 0 ? 3 : 4);
$("filters").innerHTML = `<button class="pill is-active" data-filter="todos">Todos</button>` +
  CATEGORIAS.map(c => `<button class="pill" data-filter="${c.id}">${esc(c.nombre)}</button>`).join("");

/* ---------- Burbuja "desde $..." del bloque GORRAS: precio más bajo de las gorras ---------- */
(function precioGorras() {
  const precios = PRODUCTOS.filter(p => p.categoria === "gorras" && !sinPrecio(p)).map(p => p.precio);
  if (precios.length && $("gorrasDesde")) $("gorrasDesde").textContent = fmt(Math.min(...precios));
})();

/* ---------- Tienda (filtro + búsqueda + ver más) ---------- */
const grid = $("productGrid");
let state = { filter: "todos", query: "", all: false, para: "todos" };
const conPublico = () => !!(CATEGORIAS.find(c => c.id === state.filter) || {}).porPublico;
const ordenados = () => [...PRODUCTOS.filter(p => p.destacado), ...PRODUCTOS.filter(p => !p.destacado)];

function render() {
  const q = norm(state.query.trim());
  let list = ordenados().filter(p =>
    (state.filter === "todos" || p.categoria === state.filter) &&
    (state.para === "todos" || !conPublico() || (p.para || []).includes(state.para)) &&
    (!q || norm(`${p.nombre} ${catOf(p.categoria).nombre} ${p.descripcion}`).includes(q)));
  const showMore = state.filter === "todos" && !q && PRODUCTOS.length > PRODUCTOS_INICIALES;
  $("moreBtn").parentElement.style.display = showMore ? "" : "none";
  $("moreBtn").innerHTML = state.all ? `Ver menos <span class="go">↑</span>` : `Ver todos los productos (${PRODUCTOS.length}) <span class="go">↓</span>`;
  if (showMore && !state.all) list = list.slice(0, PRODUCTOS_INICIALES);
  if (!list.length) {
    grid.innerHTML = state.para !== "todos" && conPublico()
      ? `<div class="empty-grid"><strong>Muy pronto ✿</strong>Aún no tenemos ${esc(catOf(state.filter).nombre.toLowerCase())} para ${esc(publicoNombre(state.para).toLowerCase())}, pero ya estamos diseñando.</div>`
      : `<div class="empty-grid"><strong>No encontramos “${esc(state.query)}”</strong>Prueba con gorra, termo, llavero o chaqueta.</div>`;
    return;
  }
  grid.innerHTML = list.map((p, i) => {
    const imgs = imagenesDe(p);
    const a = imagen(imgs[0]), b = imgs[1] ? imagen(imgs[1]) : null;
    const badge = agotado(p) ? `<span class="badge sold">Agotado</span>`
      : p.etiqueta ? `<span class="badge${p.modelo3d ? " b3d" : ""}">${p.modelo3d ? "↻ " : ""}${esc(p.etiqueta)}</span>` : "";
    return `
      <article class="card${agotado(p) ? " is-sold" : ""}" data-id="${p.id}" style="animation-delay:${Math.min(i, 8) * 50}ms">
        <div class="card-media" style="background:${p.fondo || catOf(p.categoria).color}">
          ${badge}
          <button class="fav" aria-label="Agregar a favoritos">${ICON_HEART}</button>
          <div class="photo"><img src="${a.url}" alt="${esc(p.nombre)}" loading="lazy" style="object-position:${a.pos}"></div>
          ${b ? `<div class="photo2"><img src="${b.url}" alt="" loading="lazy" style="object-position:${b.pos}"></div>` : ""}
          ${agotado(p) || sinPrecio(p) ? "" : `<button class="quick-add" aria-label="Agregar ${esc(p.nombre)} al carrito">${ICON_PLUS}<span class="qa-text">Agregar rápido</span></button>`}
        </div>
        <div class="card-info">
          <div><h3>${esc(p.nombre)}</h3><span class="cat-label">${esc(catOf(p.categoria).nombre)}</span></div>
          <span class="price">${precioHTML(p)}</span>
        </div>
        <div class="swatches">
          ${coloresDe(p).map((c, j) => `<button class="swatch${j === 0 ? " is-active" : ""}" style="background:${c.hex}" aria-label="${esc(c.nombre)}" title="${esc(c.nombre)}"></button>`).join("")}
        </div>
      </article>`;
  }).join("");
}

function renderFilters() {
  $("filters").querySelectorAll(".pill[data-filter]").forEach(b => b.classList.toggle("is-active", b.dataset.filter === state.filter));
  const old = $("filters").querySelector(".search-tag");
  if (old) old.remove();
  if (state.query) {
    const tag = document.createElement("button");
    tag.className = "pill search-tag";
    tag.textContent = `“${state.query}” ✕`;
    tag.setAttribute("aria-label", "Quitar búsqueda");
    tag.onclick = () => { state.query = ""; $("searchInput").value = ""; renderFilters(); render(); };
    $("filters").prepend(tag);
  }
  const active = $("filters").querySelector(".is-active");
  if (active) centrarEnFila(active);
}

// Centra un botón dentro de su fila deslizable SIN mover la página.
// (scrollIntoView también desplazaba la página entera hacia los lados.)
function centrarEnFila(el) {
  let fila = el.parentElement;
  while (fila && fila !== document.body && fila.scrollWidth <= fila.clientWidth) fila = fila.parentElement;
  if (!fila || fila === document.body) return;
  const fr = fila.getBoundingClientRect(), er = el.getBoundingClientRect();
  fila.scrollBy({ left: (er.left + er.width / 2) - (fr.left + fr.width / 2), behavior: "smooth" });
}

/* ---------- Filtro "¿Para quién?" (solo en categorías con porPublico) ---------- */
const audience = $("audience");
function moverIndicador() {
  const on = audience.querySelector("button.on"), ind = audience.querySelector(".aud-ind");
  if (!on || !ind) return;
  ind.style.left = on.offsetLeft + "px";
  ind.style.width = on.offsetWidth + "px";
}
function renderAudience() {
  if (!conPublico()) { audience.hidden = true; return; }
  const enCat = PRODUCTOS.filter(p => p.categoria === state.filter);
  const opciones = [{ id: "todos", nombre: "Todos", color: "var(--lilac)" }, ...PUBLICOS];
  audience.innerHTML = `<span class="aud-label"><b>✿</b> ¿Para quién?</span>
    <div class="aud-seg" role="tablist">${opciones.map(o => {
      const n = o.id === "todos" ? enCat.length : enCat.filter(p => (p.para || []).includes(o.id)).length;
      return `<button role="tab" data-para="${o.id}" class="${o.id === state.para ? "on" : ""}${n ? "" : " empty"}" aria-selected="${o.id === state.para}">
        <i style="--c:${o.color}"></i>${o.nombre}<small>${n}</small></button>`;
    }).join("")}<span class="aud-ind" aria-hidden="true"></span></div>`;
  audience.hidden = false;
  requestAnimationFrame(moverIndicador);
}
audience.addEventListener("click", e => {
  const b = e.target.closest("[data-para]"); if (!b) return;
  state.para = b.dataset.para;
  audience.querySelectorAll("[data-para]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
  moverIndicador();
  centrarEnFila(b);
  render();
});
addEventListener("resize", moverIndicador);

function setFilter(f) { state.filter = f; state.para = "todos"; renderFilters(); renderAudience(); render(); }

// Búsqueda desde el menú (comun.js llama a esta función)
window.buscarEnTienda = q => {
  state.query = q; state.filter = "todos"; state.para = "todos";
  renderFilters(); renderAudience(); render();
  $("tienda").scrollIntoView({ behavior: "smooth" });
};

// Si se llega desde otra página: index.html?cat=gorras#tienda  o  ?buscar=termo
(function leerEnlace() {
  const params = new URLSearchParams(location.search);
  if (params.get("cat") && CATEGORIAS.some(c => c.id === params.get("cat"))) state.filter = params.get("cat");
  if (params.get("buscar")) { state.query = params.get("buscar"); $("searchInput").value = state.query; }
  if (state.filter !== "todos" || state.query) renderFilters();
  renderAudience();
})();
render();

$("filters").addEventListener("click", e => { const b = e.target.closest("[data-filter]"); if (b) setFilter(b.dataset.filter); });
document.addEventListener("click", e => { const a = e.target.closest("[data-go]"); if (a) setFilter(a.dataset.go); });
$("moreBtn").addEventListener("click", () => {
  state.all = !state.all; render();
  if (!state.all) $("tienda").scrollIntoView({ behavior: "smooth" });
});

grid.addEventListener("click", e => {
  const card = e.target.closest(".card");
  if (!card) return;
  const p = byId(card.dataset.id);
  const fav = e.target.closest(".fav");
  const sw = e.target.closest(".swatch");
  if (fav) { fav.classList.toggle("is-on"); return; }
  if (sw) {
    const sws = [...sw.parentElement.querySelectorAll(".swatch")];
    sws.forEach(s => s.classList.toggle("is-active", s === sw));
    const c = coloresDe(p)[sws.indexOf(sw)];
    if (c.imagenes && c.imagenes.length) {           // si el color tiene fotos propias, se cambian
      const f = imagen(c.imagenes[0]);
      const img = card.querySelector(".photo img");
      img.src = f.url; img.style.objectPosition = f.pos;
      // La foto del hover también debe ser de ESE color: su 2.ª foto si tiene,
      // y si no tiene, se quita para que al pasar el mouse no vuelva a otro color.
      let ph2 = card.querySelector(".photo2");
      if (c.imagenes[1]) {
        if (!ph2) {
          ph2 = document.createElement("div"); ph2.className = "photo2";
          ph2.innerHTML = `<img alt="" loading="lazy">`;
          card.querySelector(".photo").after(ph2);
        }
        const f2 = imagen(c.imagenes[1]), img2 = ph2.querySelector("img");
        img2.src = f2.url; img2.style.objectPosition = f2.pos;
      } else if (ph2) ph2.remove();
    }
    return;
  }
  if (e.target.closest(".quick-add")) {
    const colorIdx = [...card.querySelectorAll(".swatch")].findIndex(s => s.classList.contains("is-active"));
    addToCart(p, coloresDe(p)[Math.max(0, colorIdx)].nombre, tallaInicial(tallasDe(p)), 1);
    return;
  }
  openPdp(p.id);
});
document.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => { if (byId(b.dataset.open)) openPdp(b.dataset.open); }));

/* ---------- Intro: video vertical + fondo difuminado + efecto al bajar ---------- */
const iv = $("introVideo");
iv.play().catch(() => {});
// En pantallas anchas el video vertical va en tarjeta y el fondo es una copia
// difuminada del mismo video (dibujada en un canvas diminuto, así va sincronizada).
const introEl = $("intro"), blur = $("introBlur"), bctx = blur.getContext("2d");
const anchaMQ = matchMedia("(min-aspect-ratio: 1/1) and (min-width: 900px)");
let blurOn = false, pendiente = false;
function dibujarFondo() {
  pendiente = false;
  if (!blurOn) return;
  if (iv.readyState >= 2 && !document.hidden) {
    // recorte "cover" del video vertical dentro del canvas horizontal
    const vw = iv.videoWidth, vh = iv.videoHeight, cw = blur.width, ch = blur.height;
    const sh = vw * ch / cw;
    bctx.drawImage(iv, 0, (vh - sh) / 2, vw, sh, 0, 0, cw, ch);
  }
  pendiente = true;
  if (iv.requestVideoFrameCallback) iv.requestVideoFrameCallback(dibujarFondo);
  else requestAnimationFrame(dibujarFondo);
}
function modoPortada() {
  blurOn = anchaMQ.matches;
  introEl.classList.toggle("intro--card", blurOn);
  if (blurOn && !pendiente) dibujarFondo();
}
anchaMQ.addEventListener("change", modoPortada);
modoPortada();
$("vidCtrl").addEventListener("click", () => {
  const b = $("vidCtrl");
  if (iv.paused) { iv.play(); b.classList.remove("paused"); b.setAttribute("aria-label", "Pausar video"); }
  else { iv.pause(); b.classList.add("paused"); b.setAttribute("aria-label", "Reproducir video"); }
});
const introMedia = $("introMedia"), introContent = $("introContent");
let ticking = false;
addEventListener("scroll", () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    const p = Math.min(1, scrollY / innerHeight);
    introMedia.style.transform = `scale(${1 - p * .08})`;
    introMedia.style.borderRadius = `0 0 ${p * 60}px ${p * 60}px`;
    introContent.style.opacity = 1 - p * 1.3;
    introContent.style.transform = `translateY(${p * 60}px)`;
    ticking = false;
  });
}, { passive: true });

/* ---------- Termo: interruptor frío / caliente ---------- */
const thermo = $("thermo");
thermo.querySelectorAll(".toggle button").forEach(b => b.addEventListener("click", () => {
  const hot = b.dataset.t === "hot";
  thermo.classList.toggle("hot", hot);
  thermo.querySelectorAll(".toggle button").forEach(x => x.classList.toggle("on", x === b));
  $("temp").innerHTML = hot ? `12<small>h caliente</small>` : `24<small>h frío</small>`;
  $("flake").textContent = hot ? "☀" : "❄";
  $("thermoTitle").textContent = hot ? "Tu café caliente toda la mañana." : "Tu bebida, justo como te gusta.";
}));

/* ---------- Detalle de producto ---------- */
const pdp = $("pdp");
let cur = { p: null, img: 0, color: 0, size: "", qty: 1 };
const galeria = () => imagenesDe(cur.p, cur.color);

function showImg(i) {
  const g = galeria();
  if (!g.length) return;
  cur.img = (i + g.length) % g.length;
  const f = imagen(g[cur.img], 1000, 1100);
  const img = $("pdpImg");
  img.src = f.url; img.alt = cur.p.nombre;
  img.style.objectPosition = f.pos;
  img.style.animation = "none"; img.offsetHeight; img.style.animation = "";
  $("pdpThumbs").querySelectorAll("button").forEach((b, j) => b.classList.toggle("is-active", j === cur.img));
  $("pdpDots").querySelectorAll("i").forEach((d, j) => d.classList.toggle("on", j === cur.img));
}

function renderGallery() {
  const g = galeria(), bg = cur.p.fondo || catOf(cur.p.categoria).color;
  $("pdpThumbs").innerHTML = g.map((im, j) => {
    const f = imagen(im, 300, 300);
    return `<button style="background:${bg}" aria-label="Foto ${j + 1}"><img src="${f.url}" alt="" style="object-position:${f.pos}"></button>`;
  }).join("");
  $("pdpThumbs").querySelectorAll("button").forEach((b, j) => b.addEventListener("click", () => showImg(j)));
  $("pdpDots").innerHTML = g.length > 1 ? g.map(() => "<i></i>").join("") : "";
  $("pdpPrev").style.visibility = $("pdpNext").style.visibility = g.length > 1 ? "" : "hidden";
  showImg(0);
}

function openPdp(id) {
  const p = byId(id);
  if (!p) return;
  const tallas = tallasDe(p), colores = coloresDe(p);
  cur = { p, img: 0, color: 0, size: tallaInicial(tallas), qty: 1 };
  $("pdpMain").style.background = p.fondo || catOf(p.categoria).color;
  $("pdpCat").textContent = catOf(p.categoria).nombre;
  $("pdpName").textContent = p.nombre;
  $("pdpPrice").innerHTML = precioHTML(p);
  $("pdpDesc").textContent = p.descripcion || "";
  const specs = { ...(p.para && p.para.length ? { "Para": p.para.map(publicoNombre).join(" · ") } : {}), ...detallesDe(p) };
  $("pdpSpecs").innerHTML = Object.entries(specs).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
  $("pdpStock").textContent = agotado(p) ? "Agotado por ahora — vuelve pronto."
    : (p.stock != null && p.stock <= POCAS_UNIDADES) ? `¡Últimas ${p.stock} unidades!` : "";
  $("pdpAdd").disabled = agotado(p);
  $("pdpAdd").querySelector(".label").textContent = agotado(p) ? "Agotado" : sinPrecio(p) ? "Consultar precio" : "Agregar al carrito";
  document.querySelector(".pdp .qty").style.display = sinPrecio(p) ? "none" : "";
  $("qtyVal").textContent = 1;
  $("pdpSee3d").style.display = p.modelo3d ? "" : "none";
  $("pdpSwatches").innerHTML = colores.map((c, j) =>
    `<button class="swatch${j === 0 ? " is-active" : ""}" style="background:${c.hex}" aria-label="${esc(c.nombre)}" title="${esc(c.nombre)}" data-i="${j}"></button>`).join("");
  $("pdpColorName").textContent = colores[0].nombre;
  $("pdpSizesWrap").style.display = tallas.length > 1 ? "" : "none";
  $("pdpSizes").innerHTML = tallas.map(s => `<button class="size${s === cur.size ? " is-active" : ""}">${esc(s)}</button>`).join("");
  $("pdpAdd").classList.remove("added");
  renderGallery();
  pdp.scrollTop = 0;
  openPanel(pdp);
}

document.addEventListener("keydown", e => {
  if (!pdp.classList.contains("open")) return;
  if (e.key === "ArrowRight") showImg(cur.img + 1);
  if (e.key === "ArrowLeft") showImg(cur.img - 1);
});
$("pdpSee3d").addEventListener("click", () => {
  const m = cur.p.modelo3d, colorIdx = cur.color;
  closePanels();
  $("estudio-3d").scrollIntoView({ behavior: "smooth" });
  if (window.Studio3D) window.Studio3D.select(m, colorIdx); else window.pending3D = m;
});
$("pdpPrev").addEventListener("click", () => showImg(cur.img - 1));
$("pdpNext").addEventListener("click", () => showImg(cur.img + 1));
let touchX = null;
$("pdpMain").addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
$("pdpMain").addEventListener("touchend", e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) showImg(cur.img + (dx < 0 ? 1 : -1));
  touchX = null;
});
$("pdpSwatches").addEventListener("click", e => {
  const b = e.target.closest(".swatch"); if (!b) return;
  const prevImgs = galeria();
  cur.color = +b.dataset.i;
  $("pdpSwatches").querySelectorAll(".swatch").forEach(s => s.classList.toggle("is-active", s === b));
  $("pdpColorName").textContent = coloresDe(cur.p)[cur.color].nombre;
  if (galeria() !== prevImgs) renderGallery();
});
$("pdpSizes").addEventListener("click", e => {
  const b = e.target.closest(".size"); if (!b) return;
  cur.size = b.textContent;
  $("pdpSizes").querySelectorAll(".size").forEach(s => s.classList.toggle("is-active", s === b));
});
const maxQty = () => Math.min(10, cur.p.stock ?? 10);
$("qtyMinus").addEventListener("click", () => { cur.qty = Math.max(1, cur.qty - 1); $("qtyVal").textContent = cur.qty; });
$("qtyPlus").addEventListener("click", () => { cur.qty = Math.min(maxQty(), cur.qty + 1); $("qtyVal").textContent = cur.qty; });
$("pdpAdd").addEventListener("click", () => {
  if (agotado(cur.p)) return;
  if (sinPrecio(cur.p)) { addToCart(cur.p); return; }   // muestra el aviso de "consultar precio"
  addToCart(cur.p, coloresDe(cur.p)[cur.color].nombre, cur.size, cur.qty);
  const btn = $("pdpAdd");
  btn.classList.add("added");
  setTimeout(() => btn.classList.remove("added"), 1600);
});

// Si el 3D no carga (por ejemplo, al abrir el archivo con doble clic), se muestra una foto.
setTimeout(() => {
  if (!window.Studio3D) $("stage3d").classList.add("no-webgl", "ready");
}, 6000);
