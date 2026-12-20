# Portfolio · Pablo Martínez Axpe

Web personal de portfolio para buscar prácticas de UX. Es una sola página estática
(HTML, CSS y JavaScript, sin dependencias ni paso de compilación) publicada con GitHub Pages
desde la rama `main`.

La web es un **carrete de película**: cada sección es una foto (1 portada, 2 proyectos,
3 sobre mí, 4 contacto). Al navegar salta el obturador con flash y la película avanza.

## Estructura

```
WEB/
├── index.html     Contenido: la barra y las cuatro fotos del carrete
├── portada.css    Variables de color y letra, barra superior, avatar y pantallas de la portada
├── carrete.css    La tira de película, sus bordes, cada foto por dentro y el tema claro
├── carrete.js     Bordes de la película, avance, obturador y sonido, tema, titular que se escribe,
│                  pantallas que se encienden con glitch
├── avatar.js      Avatar: mirada, parpadeo, sonrisa, habla, dormir/despertar y modo música
├── imagenes/      avatar/ (capas WebP), polaroid y fotos de Setsuna (PNG + AVIF 2400 y 1280 px)
├── lib/three/     Three.js, reservado para el futuro lab de Setsuna (aún no se usa)
└── cv/            CV en PDF que se descarga desde Contacto
```

## Verla en local

Hace falta un servidor (las máscaras del avatar no funcionan abriendo el archivo con doble clic):

```sh
python3 -m http.server 8000
```

y entra en <http://localhost:8000>. En Safari, la recarga forzada es ⌥⌘R.

## Añadir o cambiar contenido

### Un proyecto nuevo

En la foto 2 (`#proyectos`) de `index.html`, copia un `<li>` de `.cr-hoja` y cambia título,
descripción y etiquetas. Con imagen, ponla dentro de `.cr-pantalla` (formato 16:9, versión AVIF
de 1280 × 720). Sin imagen, deja la terminal `.cr-term` con el estado del proyecto.
`data-pagina` guarda la dirección de su futura página.

Para que salga también en la portada, añade su pantalla en `.fg-proyectos` (foto 1).

### Una foto nueva en el carrete

Copia un `<section class="cr-u" … data-foto="N">` dentro de `#tira`, con su `id`. La numeración
del borde y el total se calculan solos. Para que salga en el menú, añade un enlace con `data-ir="N"`.

### Actualizar el CV

Sustituye `cv/CV_Pablo_Martinez_Axpe.pdf` por la versión nueva con el mismo nombre.
