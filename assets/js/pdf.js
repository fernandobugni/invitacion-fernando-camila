/* ============================================================
   PDF — rellena la invitación con los datos de config.js
   ============================================================ */

(() => {
  "use strict";

  const cfg = window.CONFIG;
  if (!cfg) return;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const pick = (value) => (Array.isArray(value) ? value[Math.floor(Math.random() * value.length)] : value);
  const text = (sel, value) => {
    const el = typeof sel === "string" ? $(sel) : sel;
    if (el) el.textContent = pick(value);
  };
  const kebab = (s) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());

  Object.entries(cfg.colores || {}).forEach(([key, value]) => {
    document.documentElement.style.setProperty(`--${kebab(key)}`, value);
  });

  document.title = `${cfg.pareja.nombreA} & ${cfg.pareja.nombreB} — Invitación`;

  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* ---------- portada ---------- */
  text("#c-nombre-a", cfg.pareja.nombreA);
  text("#c-nombre-b", cfg.pareja.nombreB);
  text("#c-saludo", cfg.portada.saludo);
  text("#c-fecha", cfg.evento.fechaLarga);
  text("#c-frase", cfg.portada.frases);
  text("#c-ciudad", cfg.evento.ciudad);

  /* ---------- página 2: el gran día ---------- */
  text("#i-titulo", cfg.historia.titulo);
  const iTexto = $("#i-texto");
  if (iTexto) {
    iTexto.innerHTML = "";
    (cfg.historia.parrafos || []).forEach((parrafo) => {
      const p = document.createElement("p");
      p.textContent = parrafo;
      iTexto.appendChild(p);
    });
  }
  text("#i-cita", cfg.portada.frases);

  const dateParts = cfg.evento.fechaISO.slice(0, 10).split("-");
  const meses = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
  text("#i-mes", meses[Number(dateParts[1]) - 1] || "");
  text("#i-dia", dateParts[2] || "");
  text("#i-anio", dateParts[0] || "");
  text("#i-hora", cfg.ceremonia.hora);

  const fotoMain = $("#i-foto-1");
  const fotoSmall = $("#i-foto-2");
  if (fotoMain) {
    fotoMain.src = cfg.historia.fotoGrande;
    fotoMain.alt = `Foto de ${cfg.pareja.nombreA} y ${cfg.pareja.nombreB}`;
  }
  if (fotoSmall) {
    fotoSmall.src = cfg.historia.fotoChica;
    fotoSmall.alt = `Un momento de ${cfg.pareja.nombreA} y ${cfg.pareja.nombreB}`;
  }

  /* ---------- página 3: ceremonia y fiesta ---------- */
  const fillEvent = (prefix, data) => {
    text(`#${prefix}-etiqueta`, data.etiqueta);
    text(`#${prefix}-lugar`, data.lugar);
    text(`#${prefix}-dir`, data.direccion);
    text(`#${prefix}-ciudad`, data.ciudad);
    if (data.texto) text(`#${prefix}-texto`, data.texto);
    if (data.hora) text(`#${prefix}-hora`, data.hora);
    const link = $(`#${prefix}-mapa`);
    if (link && data.mapa) link.href = data.mapa;
  };
  fillEvent("e1", cfg.ceremonia);
  fillEvent("e2", cfg.fiesta);
  text("#e-nota", cfg.cita.textos);

  /* ---------- página 4: galería ---------- */
  text("#g-titulo", cfg.galeria.titulo);
  text("#g-sub", cfg.galeria.subtitulo);
  text("#g-cita", cfg.cita.textos);

  let galleryPhotos = Array.isArray(cfg.galeria.fotos) ? cfg.galeria.fotos.slice() : [];
  if (cfg.galeria.mezclar) galleryPhotos = shuffle(galleryPhotos);
  galleryPhotos = galleryPhotos.slice(0, 5);
  galleryPhotos.forEach((photo, index) => {
    const img = $(`#g-foto-${index + 1}`);
    if (!img) return;
    img.src = photo.src;
    img.alt = photo.alt || "";
  });

  /* ---------- página 5: dress code ---------- */
  text("#d-titulo", cfg.dressCode.titulo);
  text("#d-texto", cfg.dressCode.texto);
  text("#d-paleta-nota", cfg.dressCode.paletaNota);
  text("#d-adultos-titulo", cfg.adultos.titulo);
  text("#d-adultos-texto", cfg.adultos.texto);
  text("#d-cierre", cfg.cierre.frase);

  const palette = $("#d-palette");
  if (palette) {
    cfg.dressCode.paleta.forEach((color) => {
      const dot = document.createElement("span");
      dot.className = "palette-dot";
      dot.style.background = color;
      dot.title = color;
      palette.appendChild(dot);
    });
  }

  /* ---------- página 5: invitado de honor ---------- */
  if (cfg.invitado) {
    text("#h-etiqueta", cfg.invitado.etiqueta);
    text("#h-nombre", cfg.invitado.nombre);
    text("#h-texto", cfg.invitado.texto);
    const honorFoto = $("#h-foto");
    if (honorFoto) {
      honorFoto.src = cfg.invitado.foto;
      honorFoto.alt = `${cfg.invitado.nombre}, nuestro invitado de honor`;
    }
  }

  /* ---------- página 6: regalos + instagram ---------- */
  text("#r-titulo", cfg.regalos.titulo);
  text("#r-texto", cfg.regalos.texto);
  text("#r-alias", cfg.regalos.alias);
  text("#r-nombre", cfg.regalos.nombre);
  text("#r-cvu", cfg.regalos.cvu);
  text("#r-mp-texto", cfg.regalos.mpTexto);
  const rMpLink = $("#r-mp-link");
  if (rMpLink && cfg.regalos.mpLink) {
    rMpLink.href = cfg.regalos.mpLink;
    rMpLink.textContent = cfg.regalos.mpLink;
  }

  text("#r-ig-user", cfg.instagram.usuario);
  text("#r-ig-texto", cfg.instagram.texto);
  text("#r-hashtag", cfg.instagram.hashtag);
  const igLink = $("#r-ig-link");
  if (igLink && cfg.instagram.url) igLink.href = cfg.instagram.url;

  text("#r-dj-titulo", cfg.playlist.titulo);
  text("#r-dj-texto", cfg.playlist.texto);
  text("#r-dj-boton", cfg.playlist.boton);
  const djLink = $("#r-dj-link");
  if (djLink && cfg.playlist.link && cfg.playlist.link !== "#") djLink.href = cfg.playlist.link;

  /* ---------- página 7: rsvp ---------- */
  text("#s-titulo", cfg.rsvp.titulo);
  text("#s-texto", cfg.rsvp.texto);
  text("#s-fecha", cfg.rsvp.fechaLimite);
  text("#s-boton", cfg.rsvp.boton);
  text("#s-cal-texto", cfg.rsvp.calendario);
  text("#s-transporte-etiqueta", cfg.transporte.etiqueta);
  text("#s-transporte-texto", cfg.transporte.texto);
  text("#s-hospedaje-etiqueta", cfg.hospedaje.etiqueta);
  text("#s-hospedaje-texto", cfg.hospedaje.texto);

  const rsvpLink = $("#s-link");
  if (rsvpLink && cfg.rsvp.link && cfg.rsvp.link !== "#") rsvpLink.href = cfg.rsvp.link;

  const calendarUrl = () => {
    const start = new Date(cfg.evento.fechaISO);
    const end = new Date(start.getTime() + 10 * 60 * 60 * 1000);
    const fmt = (date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const title = `Boda de ${cfg.pareja.nombreA} & ${cfg.pareja.nombreB}`;
    const details = `¡Nos casamos! ${cfg.evento.fechaLarga}.`;
    const location = `${cfg.ceremonia.lugar}, ${cfg.ceremonia.direccion}, ${cfg.ceremonia.ciudad}`;
    return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      `&text=${encodeURIComponent(title)}` +
      `&dates=${fmt(start)}/${fmt(end)}` +
      `&details=${encodeURIComponent(details)}` +
      `&location=${encodeURIComponent(location)}` +
      "&ctz=America/Argentina/Buenos_Aires";
  };
  const calLink = $("#s-cal");
  if (calLink) calLink.href = calendarUrl();

  const hoteles = $("#s-hoteles");
  if (hoteles && Array.isArray(cfg.hospedaje.opciones)) {
    cfg.hospedaje.opciones.forEach((hotel) => {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = hotel.url || "#";
      const name = document.createElement("span");
      name.className = "name";
      name.textContent = hotel.nombre;
      const addr = document.createElement("span");
      addr.className = "addr";
      addr.textContent = hotel.direccion;
      link.append(name, addr);
      li.appendChild(link);
      hoteles.appendChild(li);
    });
  }

  /* ---------- página 8: cierre ---------- */
  const closeBg = $("#close-bg");
  if (closeBg) closeBg.style.backgroundImage = `url("${cfg.cierre.foto || cfg.cita.foto}")`;
  text("#close-frase", cfg.cierre.frase);
  text("#close-nombres", `${cfg.pareja.nombreA} & ${cfg.pareja.nombreB}`);
  text("#close-fecha", cfg.evento.fechaLarga);

  const closeMono = $(".close__monogram");
  if (closeMono) {
    closeMono.textContent = "";
    const amp = document.createElement("span");
    amp.textContent = "&";
    closeMono.append(
      document.createTextNode(cfg.pareja.inicialA + " "),
      amp,
      document.createTextNode(" " + cfg.pareja.inicialB)
    );
  }

  /* ---------- pies ---------- */
  $$("[id^='pf-']").forEach((el) => {
    el.textContent = `${cfg.pareja.inicialA} & ${cfg.pareja.inicialB}`;
  });

  /* ---------- aviso de links sin configurar (solo consola) ---------- */
  if (cfg.rsvp.link === "#") console.warn("PDF: configurá rsvp.link en config.js antes de la versión final.");
  if (cfg.playlist.link === "#") console.warn("PDF: configurá playlist.link en config.js antes de la versión final.");
})();
