/* ==================================================================
   CATEGORÍAS DE LA TIENDA
   ------------------------------------------------------------------
   Cada categoría aparece en: la sección "Compra por categoría",
   los filtros de la tienda, el menú del celular y el footer.

   Campos:
   - id                 Identificador corto, sin espacios ni tildes.
                        Es el que usan los productos en "categoria".
   - nombre             Cómo se muestra en la página.
   - color              Color de fondo de la tarjeta (variables de css/styles.css).
   - portada            Imagen de la tarjeta (ruta local o enlace).
   - portadaPos         Opcional: encuadre de la foto, ej. "center 12%" para mostrar
                        más la parte de arriba (0% = arriba, 100% = abajo).
   - portadaModo        Opcional: "producto" para fotos de producto con fondo blanco:
                        se ven completas, sin fondo, dentro del recuadro.
   - tallas             Tallas que se usan si el producto no define las suyas.
   - detalles           Características por defecto si el producto no las trae.
   - porPublico         true = en esta categoría aparece el filtro "¿Para quién?"
                        (Mujer, Hombre, Niña, Niño). Los productos dicen a quién van
                        con el campo "para".
   ================================================================== */

window.CATEGORIAS = [
  {
    id: "gorras",
    nombre: "Gorras",
    color: "var(--rose)",
    portada: "img/productos/gorras/destacado/gorra-amarilla-recorte.jpg",
    portadaModo: "producto",   // foto con fondo blanco: se ve completa dentro del recuadro
    tallas: ["Única"],
    detalles: {
      "Técnica": "Estampado en nuestro taller",
      "Cuidado": "Lavar a mano con agua fría",
    },
  },
  {
    id: "camisetas",
    nombre: "Camisetas",
    porPublico: true,          // muestra el filtro "¿Para quién?" (mujer, hombre, niña, niño)
    color: "var(--sage)",
    portada: "https://images.unsplash.com/photo-1759572095384-1a7e646d0d4f",
    tallas: ["S", "M", "L", "XL"],
    detalles: {
      "Material": "Algodón peinado de 180 g",
      "Técnica": "Serigrafía con tintas de alta duración",
      "Cuidado": "Lavar al revés con agua fría",
    },
  },
  {
    id: "hoodies",
    nombre: "Hoodies",
    porPublico: true,
    color: "var(--sky)",
    portada: "img/productos/hoodies/hoodie-menta/verde-menta/hoodie-menta-verde-menta-1.jpg",
    tallas: ["S", "M", "L", "XL"],
    detalles: {
      "Material": "Algodón perchado de 320 g",
      "Técnica": "Serigrafía",
      "Cuidado": "Lavar al revés con agua fría",
    },
  },
  {
    id: "chaquetas",
    nombre: "Chaquetas",
    porPublico: true,
    color: "var(--peach)",
    portada: "img/productos/chaquetas/chaqueta-flechas/amarillo/chaqueta-flechas-amarillo-1.jpg",
    portadaPos: "center 12%",  // encuadre más arriba para que se vea la cara de la chica
    tallas: ["S", "M", "L", "XL"],
    detalles: {
      "Técnica": "Estampados de diseño propio",
      "Cuidado": "Lavar al revés con agua fría",
    },
  },
  {
    id: "bolsos",
    nombre: "Bolsos",
    color: "var(--lilac)",
    portada: "https://images.unsplash.com/photo-1623222403596-d0255da44c0b",  // tote bag estampada usada por alguien
    tallas: ["Única"],
    detalles: {
      "Material": "Lona de algodón gruesa",
      "Capacidad": "Portátil de 15\"",
      "Cuidado": "Limpiar con paño húmedo",
    },
  },
  {
    id: "llaveros",
    nombre: "Llaveros y detalles",
    color: "var(--butter)",
    portada: "img/productos/llaveros/llavero-cruz/grupo/llavero-cruz-grupo-1.jpg",
    tallas: ["Única"],
    detalles: {
      "Argolla": "Metálica reforzada",
    },
  },
  {
    id: "termos",
    nombre: "Termos",
    color: "var(--sky)",
    portada: "img/productos/termos/termo-clasico-1.jpg",
    tallas: ["Única"],
    detalles: {
      "Cuidado": "Lavar a mano",
    },
  },
  {
    id: "tazas",
    nombre: "Tazas",
    color: "var(--peach)",
    portada: "img/productos/tazas/pocillo-ceramica/blanco/pocillo-ceramica-blanco-2.jpg",
    tallas: ["Única"],
    detalles: {
      "Cuidado": "Lavar a mano",
    },
  },
  {
    id: "3d",
    nombre: "Objetos 3D",
    color: "var(--lilac)",
    portada: "img/productos/objetos-3d/lampara-espiral/blanco/lampara-espiral-blanco-1.jpg",
    tallas: ["Única"],
    detalles: {
      "Material": "PLA (plástico vegetal biodegradable)",
      "Capas": "0,2 mm",
      "Cuidado": "Limpiar con paño seco",
    },
  },
];
