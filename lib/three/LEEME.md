# Three.js r187

Copiado de `three.js-master/build/` y `examples/jsm/`. Solo lo imprescindible:

- `three.module.js` — el núcleo (644 KB)
- `jsm/controls/OrbitControls.js` — girar la escena con el ratón o el dedo (40 KB)

## Importante

**Ningún archivo de esta carpeta se carga todavía.** No están referenciados desde
`index.html`, así que no pesan nada para quien visita la web: solo ocupan sitio en
el repositorio. El coste aparece el día que se importen.

## Cómo se usaría

Three.js se importa como módulo ES, y para que el navegador resuelva `'three'`
hace falta un *import map* en el HTML:

```html
<script type="importmap">
{
  "imports": {
    "three": "./lib/three/three.module.js",
    "three/addons/": "./lib/three/jsm/"
  }
}
</script>
<script type="module" src="lab-setsuna.js"></script>
```

Y en el JavaScript:

```js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
```

## Para qué está aquí

Idea aparcada: montar el troquel de la caja de Setsuna en 3D y plegable, dentro
de un futuro apartado de Labs. Plano no se lee; plegándose sí enseña cómo se
construye el objeto. El razonamiento completo está en `PORTFOLIO/DECISIONES.md`.

No va en la portada: la web se defiende por contención.
