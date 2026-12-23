# Reflex Lab

Prototipo web de búsqueda visual y reflejos con una lámina de playa pixel art, sin dependencias de runtime.

## Ejecutar localmente

Usá Node.js para iniciar el servidor local:

```sh
node server.js
```

Luego abrí [http://localhost:8081](http://localhost:8081). El servidor entrega cada archivo estático (`index.html`, `styles.css` y `game.js`) con su tipo MIME y desactiva la caché durante el desarrollo.

Para elegir otro puerto:

```sh
PORT=8082 node server.js
```

## Integración en un portal

Se puede embeber directamente:

```html
<iframe
  src="https://TU-DOMINIO/reflex-challenge/"
  title="Reflex Challenge"
  width="100%"
  height="760"
  loading="lazy"
  allow="clipboard-write; web-share"
  style="border:0;border-radius:16px"
></iframe>
```

Publicá el contenido estático en GitHub Pages, Vercel, Cloudflare Pages o cualquier hosting estático.

## Mecánica del prototipo

- Nivel 01: encontrá al niño de remera azul entre los bañistas.
- Tras una espera aleatoria aparece una lámina estática de búsqueda con una multitud y actividades de playa.
- El cronómetro mide el tiempo de búsqueda; hacer clic fuera del objetivo suma una penalización.
- Al terminar se puede repetir la búsqueda.

## Alcance

Esta versión valida una sola imagen de búsqueda antes de sumar otras escenas.

## Estructura

- `index.html`: interfaz y accesibilidad base.
- `styles.css`: diseño responsive.
- `game.js`: estados y lógica de la partida.
- `assets/`: imagen pixel art de la playa.

## Licencia

MIT.
