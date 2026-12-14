# Invitación Fernando & Camila

Invitación de boda con la estética de la referencia (papel crema, hojas botánicas, verde salvia y tipografía serif). Todo el contenido se edita en **un solo archivo**: `assets/js/config.js`.

## Qué hay en la carpeta

| Archivo | Para qué sirve |
| --- | --- |
| `invitacion-fernando-camila.pdf` | **PDF final de 8 páginas A4.** Es el archivo para subir a Google Drive o imprimir. Es estático (los PDF no reproducen animaciones en Drive). |
| `invitacion-fernando-camila.mp4` | **Video animado de 48 s, 1080 × 1920, con música.** Es lo que conviene subir a Drive si querés que se vea en movimiento. Drive lo reproduce directamente. |
| `index.html` | Versión web interactiva y animada: cuenta regresiva, pétalos, marquesina de fotos, lightbox, música, animaciones al hacer scroll. Se abre con doble clic. |
| `invitacion-standalone.html` | **La misma web en un solo archivo**, con CSS, JS, fuentes, fotos y audio embebidos. Funciona sin internet al abrirla en el navegador. No necesita la carpeta `assets/`. |
| `pdf.html` | Plantilla que se usa para generar el PDF. No hace falta abrirla. |
| `assets/js/config.js` | **Acá se edita todo**: nombres, fecha, lugares, textos, fotos, links, regalos, colores. |
| `assets/photos/` | Las fotos de Fernando y Camila (`foto-01.jpg` … `foto-08.jpg`). |
| `assets/audio/ambiente.mp3` | Música de fondo instrumental alegre generada para esta invitación. Se puede cambiar o quitar. |
| `scripts/build-pdf.sh` | Regenera el PDF después de editar la configuración. |
| `scripts/build-video.sh` | Regenera el MP4 después de editar la configuración. |
| `scripts/build-standalone.mjs` | Regenera el HTML de un solo archivo después de editar la configuración. |
| `scripts/build-music.mjs` | Regenera la música de fondo (`assets/audio/ambiente.mp3`). |

## Cómo editar los textos

Abrí `assets/js/config.js` con cualquier editor de texto. Cada campo de texto puede ser:

- **Un texto fijo:** `"Queremos compartir nuestro gran día con vos."`
- **Varias opciones random:** `["Una frase", "Otra frase", "Una más"]` → cada visita elige una al azar.

Los arrays que son listas (fotos, paleta de colores, hoteles) se usan completos. Los párrafos de `historia.parrafos` se muestran todos en la web y se elige uno al azar para la página “El gran día” del PDF. Todo está comentado en el archivo.

Los datos que hoy son de ejemplo y conviene reemplazar:

- `ceremonia` y `fiesta`: nombre del lugar, dirección, hora y link de Google Maps.
- `regalos`: alias, CBU, banco y titular.
- `rsvp.link`: link del formulario de confirmación (Google Forms, etc.).
- `playlist.link`: link del formulario para pedir canciones.
- `instagram.url` y `instagram.usuario`.
- `hospedaje.opciones`: hoteles y links reales.
- `evento.fechaISO`: fecha y hora reales. La cuenta regresiva y el botón de Google Calendar se generan solos a partir de ese dato. Si la cambiás, actualizá también `evento.fechaLarga` y `evento.fechaCorta`, que son los textos visibles en la portada y las secciones.
- `audio.src`: si querés otra canción, poné el archivo en `assets/audio/` y actualizá el nombre. Si no querés música, dejá `""`.

> Si `rsvp.link` o `playlist.link` quedan en `"#"`, al hacer clic en la web aparece un aviso recordando configurarlos. En el PDF esos botones quedan sin destino hasta que pongas el link real.

## Cómo cambiar las fotos

1. Guardá tus fotos en `assets/photos/`.
2. Podés reemplazar los archivos `foto-01.jpg` … `foto-08.jpg` manteniendo el mismo nombre, o cambiar las rutas en `config.js` (`galeria.fotos`, `historia.fotoGrande`, `historia.fotoChica`, `cita.foto`, `cierre.foto`).
3. Se recomienda JPG vertical, alrededor de 1200 × 1500 px.
4. Después de cambiarlas, regenerá el PDF y, si querés, el video.

## Generar el PDF

```bash
bash scripts/build-pdf.sh
```

Genera `invitacion-fernando-camila.pdf` en la raíz del proyecto. Necesita Google Chrome. Si usás otro navegador:

```bash
CHROME=/usr/bin/chromium bash scripts/build-pdf.sh
```

## Generar el video MP4

```bash
bash scripts/build-video.sh
```

Tarda unos minutos. Captura la invitación completa y arma un scroll continuo de 48 s con la música. Necesita Node, Google Chrome y ffmpeg.

## Generar el HTML standalone

```bash
node scripts/build-standalone.mjs
```

Genera `invitacion-standalone.html` (unos 4,8 MB) con **todo embebido**: estilos, JavaScript, fuentes, fotos y audio en base64. Se abre con doble clic y funciona sin internet, sin la carpeta `assets/`.

Sirve para abrirlo localmente, mandarlo por mail/WhatsApp o subirlo a un hosting. **Google Drive sigue sin renderizarlo**, aunque esté todo inline: Drive no ejecuta HTML. Para Drive usá el PDF o el MP4.

1. Entrá a [drive.google.com](https://drive.google.com) y subí el archivo que quieras compartir:
   - **PDF** → se ve como documento de 8 páginas.
   - **MP4** → se reproduce con movimiento y música.
2. Clic derecho sobre el archivo → **Compartir**.
3. En “Acceso general”, elegí **Cualquier persona con el vínculo** y rol **Lector**.
4. Copiá el vínculo y compartilo.

### Sobre el HTML y Google Drive

Google Drive **no renderiza archivos HTML como páginas web** por seguridad: si subís `index.html`, se descarga o se muestra como archivo, pero no se ejecuta. La versión web animada sirve para:

- Abrirla localmente con doble clic y verla en pantalla completa.
- Publicarla en un hosting gratuito (GitHub Pages, Netlify, Vercel) y compartir ese link.

Para que en Drive se vea **en movimiento**, subí el MP4. Para que se vea **como documento elegante**, subí el PDF.

## Detalles de la versión web

- Portada de apertura con botón “Abrir la invitación”.
- Cuenta regresiva en vivo hasta la fecha.
- Nombres con animación letra por letra.
- Pétalos y hojas flotando.
- Parallax suave con el mouse.
- Galería en marquesina con lightbox (se abre al tocar una foto).
- Música de fondo con botón para activar/pausar.
- Animaciones de aparición al hacer scroll.
- Diseño responsive para celular.

Atajo para previsualizar sin hacer clic en “Abrir”:

```
index.html?abrir=1
```

## Colores y tipografías

- Paleta editable en `config.js` → `colores`.
- Tipografías locales: Cormorant Garamond (serif) y Jost (sans), incluidas en `assets/fonts/`.
- Hojas botánicas: `assets/img/rama.svg`, generadas para este proyecto.

## Nota

Los lugares, CBU y links de `config.js` son de ejemplo hasta que los reemplaces por los definitivos.
