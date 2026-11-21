# Portfolio · Pablo Martínez Axpe

Web personal de portfolio para buscar prácticas de UX (enero–junio 2027).
Es una sola página estática: HTML, CSS y un poco de JavaScript, sin dependencias ni paso de compilación.

## Estructura

```
WEB/
├── index.html      Contenido de la página (portada, proyectos, sobre mí, trayectoria, herramientas, contacto)
├── styles.css      Estilos. Las variables de diseño están al principio, en :root
├── main.js         Carrusel de imágenes: contador y flechas
├── imagenes/       Imágenes de los proyectos (PNG original + AVIF de 2400 y 1280 px)
└── cv/             CV en PDF que se descarga desde Contacto
```

## Verla en local

Basta con abrir `index.html` en el navegador. Para probar como si estuviera publicada (rutas, descarga del CV), arranca un servidor desde esta carpeta:

```sh
python3 -m http.server 8000
```

y entra en <http://localhost:8000>.

## Cambiar el diseño

Todo el sistema visual está en variables al principio de [styles.css](styles.css):

- **Color:** `--tinta`, `--secundario`, `--fondo`, `--linea`, `--acento`, `--acento-fuerte`
- **Tipografía:** `--serif` (Cactus Classical Serif), `--sans` (Inter), `--mono` (Azeret Mono), cargadas desde Google Fonts en `index.html`
- **Tamaños e interlineados:** `--t-*` y `--lh-*`
- **Espaciado:** múltiplos de 8 (`--entre-secciones`, `--entre-proyectos`, …)

Los valores de `:root` son los de móvil; a partir de **900 px** un `@media` los sustituye por los de escritorio. Si cambia algo en Figma, se cambia la variable y no hace falta tocar el resto del CSS.

## Añadir o cambiar contenido

### Un proyecto nuevo

Copia un bloque `<article class="proyecto">` dentro de `#proyectos` en `index.html` y cambia título (`proyecto__titulo`), descripción (`proyecto__linea`) y etiquetas (`proyecto__etiquetas`).

Mientras no haya imagen, deja el marcador gris:

```html
<div class="marcador" role="img" aria-label="Imagen pendiente del proyecto …"></div>
```

### Imágenes en un carrusel

1. Guarda la imagen en `imagenes/` (formato 16:9, idealmente 2400 × 1350, con prefijo numérico: `04-proyecto-descripcion.png`).
2. Crea dos versiones ligeras en AVIF desde la carpeta `imagenes/` (`sips` viene con macOS):

   ```sh
   b=04-proyecto-descripcion
   sips -s format avif -s formatOptions 75 $b.png --out $b.avif
   sips -z 720 1280 $b.png --out /tmp/$b-1280.png
   sips -s format avif -s formatOptions 75 /tmp/$b-1280.png --out $b-1280.avif
   ```

   La pequeña tiene que ser **1280 × 720**: con medidas impares (por ejemplo 1200 × 675) `sips` genera un AVIF que Chrome muestra vacío.
3. Copia un `<li class="carrusel__lamina">` entero dentro de `[data-pista]` (con su `<picture>`) y cambia los tres nombres de archivo. Pon `loading="lazy"` (salvo en la primera) y un `alt` que describa lo que se ve.
4. No hace falta tocar el contador: `main.js` cuenta las láminas solo.

El navegador elige solo: AVIF de 1280 px en móvil, AVIF de 2400 px en pantallas grandes o retina, y el PNG solo si el navegador es tan antiguo que no entiende AVIF. Por eso hay que dejar el PNG en la carpeta.

Para usar un carrusel en otro proyecto, copia el bloque `<div class="carrusel" data-carrusel>` entero; el script inicializa todos los que encuentre.

El desplazamiento lo hace el CSS (`scroll-snap`), así que el carrusel funciona con el dedo aunque falle el JavaScript; el script solo actualiza el contador y gestiona las flechas.

### Actualizar el CV

Sustituye `cv/CV_Pablo_Martinez_Axpe.pdf` por la versión nueva con el mismo nombre. Si cambias el nombre, actualiza el enlace en la sección Contacto.

## Pendiente antes de publicar

En la sección Contacto de `index.html` (marcados con `TODO Pablo`):

- [ ] URL del perfil de LinkedIn (sustituir `PENDIENTE` en `linkedin.com/in/PENDIENTE`)
- [ ] Número de WhatsApp con el 34 delante, sin `+` ni espacios (`wa.me/34PENDIENTE`)
- [ ] Imágenes de *Mudarse en Madrid* y *Reto climático* (ahora son marcadores)

## Accesibilidad

- Enlace «Saltar al contenido» al principio de la página.
- Todas las imágenes llevan `alt` descriptivo; los marcadores, `role="img"` con `aria-label`.
- El contador del carrusel usa `aria-live="polite"` y las flechas tienen `aria-label`.
- Se respeta `prefers-reduced-motion`.

Al añadir contenido, mantén estas pautas.

## Publicar

Como no hay compilación, se puede subir la carpeta tal cual a cualquier alojamiento estático (GitHub Pages, Netlify, Vercel, Cloudflare Pages…). La página de entrada es `index.html`.
