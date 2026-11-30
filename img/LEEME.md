# Imágenes de Paz Arte Color

Aquí van **todas las fotos reales** de la tienda. Déjalas en la carpeta que corresponde y yo las conecto a la página.

## Carpetas

| Carpeta | Qué va aquí |
|---|---|
| `productos/gorras/` | Fotos de cada gorra |
| `productos/camisetas/` | Fotos de cada camiseta |
| `productos/hoodies/` | Fotos de cada hoodie |
| `productos/chaquetas/` | Fotos de cada chaqueta |
| `productos/bolsos/` | Fotos de cada bolso / tote |
| `productos/llaveros/` | Fotos de cada llavero |
| `productos/termos/` | Fotos de cada termo o vaso |
| `productos/objetos-3d/` | Fotos de cada objeto impreso en 3D |
| `categorias/` | Una foto de portada por categoría (opcional) |
| `marca/` | Logo, sello, fotos del equipo y del taller |
| `secciones/` | Fotos para la portada, "Quiénes somos", banners, etc. |

Los **videos** van en la carpeta `videos/` (al lado de esta carpeta `img/`).

## Cómo nombrar las fotos

Usa el **mismo id del producto** (el de `js/data/productos.js`) + un número:

```
productos/gorras/gorra-sol-1.jpg      ← foto principal
productos/gorras/gorra-sol-2.jpg      ← aparece al pasar el mouse
productos/gorras/gorra-sol-3.jpg
```

Si un producto tiene fotos distintas por color, lo más ordenado es una carpeta por producto y otra por color
(así lo tienen los termos):

```
productos/termos/termo-clasico/negro/termo-clasico-negro-1.jpg
productos/termos/termo-clasico/gris/termo-clasico-gris-1.jpg
```

O, si prefieres todo en una carpeta, agrega el color al nombre:

```
productos/termos/termo-pastel-rosa-1.jpg
productos/termos/termo-pastel-menta-1.jpg
```

Reglas: todo en **minúsculas**, **sin tildes, sin ñ y sin espacios** (usa guiones `-`).

## Recomendaciones para que se vean bien

- **Formato:** `.jpg` o `.webp` (`.png` solo si necesita fondo transparente).
- **Tamaño:** mínimo 1200 px de ancho; ideal 1600 × 2000 px (vertical 4:5).
- **Peso:** idealmente menos de 400 KB por foto (puedes comprimir en squoosh.app o tinypng.com).
- **Fondo blanco liso:** si quieres que un producto "se salga" de su recuadro (como la gorra amarilla), tómale una foto sobre fondo blanco.
- **Videos:** `.mp4`, máximo 1920 px de ancho y unos 10–20 segundos; que pesen menos de 8 MB.
