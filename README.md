# Reflex Challenge

Juego web de reacción de cinco rondas, en español, responsive y sin dependencias de runtime.

## Ejecutar localmente

Abrí `index.html` en un navegador. Para probar la Web Share API y Clipboard API, servilo mediante localhost o HTTPS.

Por ejemplo:

```bash
python3 -m http.server 8080
```

Luego visitá http://localhost:8080.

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

## Mecánica

- Cinco mediciones válidas.
- Tiempo de espera aleatorio antes de la señal verde.
- Las salidas anticipadas no cuentan y permiten repetir la ronda.
- Promedio y mejor marca de la sesión.
- Récord personal persistido en localStorage.
- Compartir mediante Web Share API o copiar texto al portapapeles.

## Limitaciones conocidas

El récord es local al navegador/dispositivo; todavía no existe ranking global ni identificación de usuarios. Los tiempos dependen del dispositivo, navegador, pantalla y método de entrada, por lo que sirven como juego recreativo y no como medición clínica.

## Estructura

- `index.html`: interfaz y accesibilidad base.
- `styles.css`: diseño responsive.
- `game.js`: estados y lógica de la partida.

## Licencia

MIT.
