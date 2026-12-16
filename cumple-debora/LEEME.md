# Feliz cumpleaños, Debora 💌

Página web romántica de estilo retro en tonos pastel, hecha para el cumpleaños de Debora.
Funciona **sin internet**, sin instalar nada y sin servidor: solo se abre `index.html`.

## Cómo verla

1. Haz doble clic en **`index.html`**.
2. Se abrirá en tu navegador (Chrome, Edge, Firefox o Safari).
3. Toca el corazón 6 veces, recorre las fotos, abre la carta y llega al final.

Para enviarla, comprime la carpeta completa `cumple-debora` en un ZIP y compártela.
Es importante conservar la carpeta `fotos` junto a `index.html`.

## Cómo cambiar las fotos

La galería ya usa tus 6 fotos: `fotos/foto-01.jpg` … `fotos/foto-06.jpg`.
Las versiones colocadas en la página están optimizadas para cargar rápido: las fotos
1, 2, 3, 4 y 6 están recortadas en proporción **4:5** (1080 × 1350 px), y la **foto 5
se muestra completa** en su proporción original (16:9) gracias a la opción
`completa: true`. Las fotos originales que subiste se conservan en `fotos/originales/`.

Para cambiar alguna más adelante:

- Coloca la nueva foto en `fotos/` con el mismo nombre, por ejemplo `foto-01.jpg`.
- Se recomienda una foto vertical en proporción **4:5**. Si es horizontal, se recortará para llenar el marco, salvo que añadas `completa: true` en su entrada de `config.js` para verla entera.
- Si tu foto es `.png` o `.webp`, puedes guardarla como `.jpg` o colocar `foto-01.png`; la página la buscará automáticamente.
- Si una foto no existe, se muestra un marcador de posición con un corazón.

Puedes agregar más fotos o cambiar las leyendas en `config.js`, dentro de `galeria.fotos`.
Cada entrada tiene:

```js
{
  archivo: "fotos/foto-01.jpg",  // ruta de la imagen
  leyenda: "Tú y yo",            // texto debajo de la polaroid
  alt: "Nosotros juntos, foto 1", // descripción para lectores de pantalla
  completa: false                 // opcional: true para mostrarla entera, sin recortar
}
```

## Cómo personalizar los textos

Abre **`config.js`** con Notepad o cualquier editor de texto. Ahí se puede cambiar:

- `nombre` y `firma` (aparecen en la portada, la carta y el final).
- Los **mensajes de "falta poquito"** y la cantidad de toques (`portada.toques` y `portada.mensajes`).
- Las leyendas de las fotos.
- El texto completo de la carta (`carta.parrafos`, un párrafo por comilla).
- Los textos de los botones y títulos.

Si cambias la cantidad de toques, ajusta también la lista de mensajes para que coincida.

## Estructura

```
cumple-debora/
├── index.html        · página principal
├── estilos.css       · diseño pastel años 80 y animaciones
├── config.js         · todo lo que puedes personalizar
├── app.js            · corazón, galería, carta y final
├── fotos/            · tus fotos para la galería (y originales/ con las versiones sin recortar)
├── vista-previa/     · capturas de referencia del recorrido
└── LEEME.md          · este archivo
```

## Notas

- La carta se conserva tal como fue escrita, incluida la palabra «Moléstate».
- La página no hace peticiones a internet ni envía datos a ningún sitio.
- Incluye soporte para teclado, lectores de pantalla y movimiento reducido.
- El botón «Volver a vivirlo» reinicia todo desde la portada.
