/* ============================================================
   FERNANDO & CAMILA — lógica de la invitación
   No hace falta editar este archivo: todo se configura en config.js
   ============================================================ */

(() => {
  "use strict";

  const cfg = window.CONFIG;
  if (!cfg) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pick = (value) => (Array.isArray(value) ? value[Math.floor(Math.random() * value.length)] : value);
  const text = (sel, value) => {
    const el = typeof sel === "string" ? $(sel) : sel;
    if (el) el.textContent = pick(value);
  };
  const kebab = (s) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- colores desde la configuración ---------- */
  Object.entries(cfg.colores || {}).forEach(([key, value]) => {
    document.documentElement.style.setProperty(`--${kebab(key)}`, value);
  });

  document.title = `${cfg.pareja.nombreA} & ${cfg.pareja.nombreB} — ¡Nos casamos!`;

  /* ---------- textos generales ---------- */
  text("#intro-nombre-a", cfg.pareja.nombreA);
  text("#intro-nombre-b", cfg.pareja.nombreB);
  text("#intro-fecha", cfg.evento.fechaLarga);
  text("#intro-boton", cfg.portada.botonAbrir);
  text("#hero-nombre-a", cfg.pareja.nombreA);
  text("#hero-nombre-b", cfg.pareja.nombreB);
  text("#hero-fecha", cfg.evento.fechaLarga);
  text("#hero-frase", cfg.portada.frases);
  text("#hero-scroll-texto", cfg.portada.pistaScroll);
  text("#cuenta-fecha", cfg.evento.fechaLarga);
  text("#cuenta-titulo", cfg.cuenta.titulo);
  text("#cuenta-sub", cfg.cuenta.subtitulo);
  text("#cd-l-dias", cfg.cuenta.unidades.dias);
  text("#cd-l-horas", cfg.cuenta.unidades.horas);
  text("#cd-l-minutos", cfg.cuenta.unidades.minutos);
  text("#cd-l-segundos", cfg.cuenta.unidades.segundos);

  /* ---------- ceremonia y fiesta ---------- */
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
  fillEvent("ceremonia", cfg.ceremonia);
  fillEvent("fiesta", cfg.fiesta);

  /* ---------- cita ---------- */
  const quoteBg = $("#cita-bg");
  if (quoteBg) quoteBg.style.backgroundImage = `url("${cfg.cita.foto}")`;
  text("#cita-texto", cfg.cita.textos);
  text("#cita-firma", cfg.cita.firma);

  /* ---------- historia ---------- */
  text("#historia-titulo", cfg.historia.titulo);
  const historiaParrafos = $("#historia-parrafos");
  if (historiaParrafos) {
    historiaParrafos.innerHTML = "";
    (cfg.historia.parrafos || []).forEach((parrafo) => {
      const p = document.createElement("p");
      p.className = "section__text";
      p.textContent = parrafo;
      historiaParrafos.appendChild(p);
    });
  }
  const fotoGrande = $("#historia-foto-grande");
  const fotoChica = $("#historia-foto-chica");
  if (fotoGrande) {
    fotoGrande.src = cfg.historia.fotoGrande;
    fotoGrande.alt = `Foto de ${cfg.pareja.nombreA} y ${cfg.pareja.nombreB}`;
  }
  if (fotoChica) {
    fotoChica.src = cfg.historia.fotoChica;
    fotoChica.alt = `Un momento de ${cfg.pareja.nombreA} y ${cfg.pareja.nombreB}`;
  }

  /* ---------- galería ---------- */
  text("#galeria-titulo", cfg.galeria.titulo);
  text("#galeria-sub", cfg.galeria.subtitulo);

  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  let photos = Array.isArray(cfg.galeria.fotos) ? cfg.galeria.fotos.slice() : [];
  if (cfg.galeria.mezclar) photos = shuffle(photos);

  const marquee = $("#marquee");
  const makeMarqueeGroup = () => {
    const group = document.createElement("div");
    group.className = "marquee__group";
    photos.forEach((photo, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "marquee__item";
      if (photo.horizontal) btn.classList.add("marquee__item--wide");
      btn.dataset.index = String(index);
      btn.setAttribute("aria-label", `Ver foto: ${photo.alt || "recuerdo"}`);
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.alt || "";
      img.loading = "lazy";
      img.decoding = "async";
      btn.appendChild(img);
      group.appendChild(btn);
    });
    return group;
  };
  if (marquee) marquee.append(makeMarqueeGroup(), makeMarqueeGroup());

  /* ---------- lightbox ---------- */
  const lightbox = $("#lightbox");
  const lbImg = $("#lb-img");
  const lbCap = $("#lb-cap");
  let lightboxIndex = 0;
  let lastFocused = null;

  const renderLightbox = () => {
    const photo = photos[lightboxIndex];
    if (!photo) return;
    lbImg.src = photo.src;
    lbImg.alt = photo.alt || "";
    lbCap.textContent = photo.alt || "";
  };

  const openLightbox = (index) => {
    if (!lightbox || !photos.length) return;
    lastFocused = document.activeElement;
    lightboxIndex = (index + photos.length) % photos.length;
    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    $("#lb-close").focus();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  };

  const stepLightbox = (dir) => {
    if (!photos.length) return;
    lightboxIndex = (lightboxIndex + dir + photos.length) % photos.length;
    renderLightbox();
  };

  if (marquee) {
    marquee.addEventListener("click", (event) => {
      const item = event.target.closest(".marquee__item");
      if (item) openLightbox(Number(item.dataset.index));
    });
  }
  if (lightbox) {
    lightbox.setAttribute("aria-hidden", "true");
    $("#lb-close").addEventListener("click", closeLightbox);
    $("#lb-prev").addEventListener("click", () => stepLightbox(-1));
    $("#lb-next").addEventListener("click", () => stepLightbox(1));
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") stepLightbox(-1);
      if (event.key === "ArrowRight") stepLightbox(1);
    });
  }

  /* ---------- playlist ---------- */
  text("#playlist-titulo", cfg.playlist.titulo);
  text("#playlist-texto", cfg.playlist.texto);
  text("#playlist-boton", cfg.playlist.boton);

  /* ---------- dress code ---------- */
  text("#dress-titulo", cfg.dressCode.titulo);
  text("#dress-texto", cfg.dressCode.texto);
  text("#palette-nota", cfg.dressCode.paletaNota);
  const palette = $("#palette");
  if (palette) {
    cfg.dressCode.paleta.forEach((color, index) => {
      const dot = document.createElement("span");
      dot.className = "palette__dot";
      dot.style.background = color;
      dot.style.setProperty("--i", String(index));
      dot.title = color;
      palette.appendChild(dot);
    });
  }

  /* ---------- adultos ---------- */
  text("#adultos-titulo", cfg.adultos.titulo);
  text("#adultos-texto", cfg.adultos.texto);

  /* ---------- invitado de honor ---------- */
  if (cfg.invitado) {
    text("#honor-etiqueta", cfg.invitado.etiqueta);
    text("#honor-nombre", cfg.invitado.nombre);
    text("#honor-texto", cfg.invitado.texto);
    const honorFoto = $("#honor-foto");
    if (honorFoto) {
      honorFoto.src = cfg.invitado.foto;
      honorFoto.alt = `${cfg.invitado.nombre}, nuestro invitado de honor`;
    }
  }

  /* ---------- regalos ---------- */
  text("#regalos-titulo", cfg.regalos.titulo);
  text("#regalos-texto", cfg.regalos.texto);
  text("#regalos-alias", cfg.regalos.alias);
  text("#regalos-titular", cfg.regalos.titular);
  text("#regalos-banco", cfg.regalos.banco);
  text("#regalos-cbu", cfg.regalos.cbu);
  text("#btn-copiar-texto", cfg.regalos.copiar);

  const toast = (message) => {
    let el = $(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = message;
    requestAnimationFrame(() => el.classList.add("is-visible"));
    clearTimeout(toast._timer);
    toast._timer = window.setTimeout(() => el.classList.remove("is-visible"), 3400);
  };

  const copyToClipboard = async (value) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch (error) {
      /* seguimos con el fallback */
    }
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    area.remove();
    return ok;
  };

  const copyBtn = $("#btn-copiar");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const ok = await copyToClipboard(cfg.regalos.alias);
      if (!ok) {
        toast("No pudimos copiar el alias. Anotalo a mano.");
        return;
      }
      text("#btn-copiar-texto", cfg.regalos.copiado);
      copyBtn.classList.add("is-copied");
      window.setTimeout(() => {
        text("#btn-copiar-texto", cfg.regalos.copiar);
        copyBtn.classList.remove("is-copied");
      }, 2200);
    });
  }

  /* ---------- instagram ---------- */
  text("#ig-user", cfg.instagram.usuario);
  text("#ig-texto", cfg.instagram.texto);
  text("#ig-hashtag", cfg.instagram.hashtag);
  const igLink = $("#ig-link");
  if (igLink && cfg.instagram.url) igLink.href = cfg.instagram.url;

  /* ---------- links externos con placeholder ---------- */
  const setExternalLink = (el, href, message) => {
    if (!el) return;
    if (href && href !== "#") {
      el.href = href;
      return;
    }
    el.href = "#";
    el.addEventListener("click", (event) => {
      event.preventDefault();
      toast(message || "Este link todavía no está configurado.");
    });
  };

  setExternalLink($("#playlist-link"), cfg.playlist.link, "Pegá el link del formulario en config.js → playlist.link");
  setExternalLink($("#rsvp-link"), cfg.rsvp.link, "Pegá el link del formulario en config.js → rsvp.link");

  /* ---------- rsvp y calendario ---------- */
  text("#rsvp-titulo", cfg.rsvp.titulo);
  text("#rsvp-texto", cfg.rsvp.texto);
  text("#rsvp-fecha", cfg.rsvp.fechaLimite);
  text("#rsvp-boton", cfg.rsvp.boton);
  text("#rsvp-cal-texto", cfg.rsvp.calendario);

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
  const calLink = $("#rsvp-cal");
  if (calLink) calLink.href = calendarUrl();

  /* ---------- transporte y hospedaje ---------- */
  text("#transporte-titulo", cfg.transporte.titulo);
  text("#transporte-texto", cfg.transporte.texto);
  text("#hospedaje-titulo", cfg.hospedaje.titulo);
  text("#hospedaje-texto", cfg.hospedaje.texto);

  const hospedajeLista = $("#hospedaje-lista");
  if (hospedajeLista && Array.isArray(cfg.hospedaje.opciones)) {
    cfg.hospedaje.opciones.forEach((hotel) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = hotel.url || "#";
      a.target = "_blank";
      a.rel = "noopener";
      const left = document.createElement("span");
      const name = document.createElement("span");
      name.className = "name";
      name.textContent = hotel.nombre;
      const addr = document.createElement("span");
      addr.className = "addr";
      addr.textContent = hotel.direccion;
      left.append(name, addr);
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("class", "icon");
      icon.setAttribute("aria-hidden", "true");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#i-flecha");
      icon.appendChild(use);
      a.append(left, icon);
      li.appendChild(a);
      hospedajeLista.appendChild(li);
    });
  }

  /* ---------- cierre ---------- */
  text("#cierre-frase", cfg.cierre.frase);
  text("#cierre-firma", cfg.cierre.firma);
  text("#cierre-fecha", `${cfg.evento.ciudad} · ${cfg.cierre.anio}`);
  const monogram = $(".footer__monogram");
  if (monogram) {
    monogram.textContent = "";
    monogram.append(
      document.createTextNode(cfg.pareja.inicialA + " "),
      (() => { const s = document.createElement("span"); s.textContent = "&"; return s; })(),
      document.createTextNode(" " + cfg.pareja.inicialB)
    );
  }

  /* ---------- cinta animada ---------- */
  const ribbonTrack = $("#ribbon-track");
  if (ribbonTrack) {
    const buildSeq = () => {
      const seq = document.createElement("div");
      seq.className = "ribbon__seq";
      for (let i = 0; i < 4; i++) {
        const span = document.createElement("span");
        span.textContent = `${cfg.pareja.nombreA} & ${cfg.pareja.nombreB} · ${cfg.evento.fechaCorta}`;
        const dot = document.createElement("span");
        dot.className = "leaf-dot";
        seq.append(span, dot);
      }
      return seq;
    };
    const first = buildSeq();
    ribbonTrack.append(first, first.cloneNode(true));
  }

  /* ---------- nombres con animación letra a letra ---------- */
  const splitLetters = (el, offset) => {
    if (!el || reducedMotion) return;
    const original = el.textContent.trim();
    el.textContent = "";
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--offset", offset);
    Array.from(original).forEach((char, index) => {
      const outer = document.createElement("span");
      outer.className = "letter";
      const inner = document.createElement("span");
      inner.textContent = char;
      inner.style.setProperty("--i", String(index));
      outer.appendChild(inner);
      el.appendChild(outer);
    });
  };
  const heroNames = $("#hero-nombres");
  if (heroNames) heroNames.setAttribute("aria-label", `${cfg.pareja.nombreA} & ${cfg.pareja.nombreB}`);
  splitLetters($("#hero-nombre-a"), "0.5s");
  splitLetters($("#hero-nombre-b"), "0.78s");

  /* ---------- cuenta regresiva ---------- */
  const target = new Date(cfg.evento.fechaISO).getTime();
  const cd = {
    days: $("#cd-dias"),
    hours: $("#cd-horas"),
    minutes: $("#cd-minutos"),
    seconds: $("#cd-segundos"),
  };
  const previous = {};

  const updateCountdown = () => {
    const diff = target - Date.now();
    const rest = Math.max(0, diff);
    const values = {
      days: String(Math.floor(rest / 86400000)).padStart(2, "0"),
      hours: String(Math.floor(rest / 3600000) % 24).padStart(2, "0"),
      minutes: String(Math.floor(rest / 60000) % 60).padStart(2, "0"),
      seconds: String(Math.floor(rest / 1000) % 60).padStart(2, "0"),
    };
    Object.keys(values).forEach((key) => {
      if (!cd[key]) return;
      if (previous[key] !== values[key]) {
        cd[key].textContent = values[key];
        cd[key].classList.remove("is-tick");
        void cd[key].offsetWidth;
        cd[key].classList.add("is-tick");
        previous[key] = values[key];
      }
    });
    if (diff <= 0) {
      const title = $("#cuenta-titulo");
      if (title) title.textContent = "¡Llegó el día!";
    }
  };
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* ---------- audio ---------- */
  const audio = $("#audio");
  const audioBtn = $("#audio-btn");
  const introHint = $("#intro-hint");
  const hasAudio = Boolean(cfg.audio && cfg.audio.src);
  const targetVolume = Math.min(1, Math.max(0, Number(cfg.audio.volumen) || 0.35));
  let fadeTimer = null;
  let isPlaying = false;

  if (audio && hasAudio) {
    audio.src = cfg.audio.src;
    audio.volume = 0;
    audio.loop = true;
  } else if (audioBtn) {
    audioBtn.hidden = true;
  }
  if (introHint) {
    introHint.textContent = hasAudio ? "Con música · Mejor con auriculares" : "Una invitación para disfrutar";
  }

  const setPlaying = (state) => {
    isPlaying = state;
    if (!audioBtn) return;
    audioBtn.classList.toggle("is-playing", state);
    audioBtn.setAttribute("aria-pressed", state ? "true" : "false");
  };

  const fadeTo = (to, duration = 1800) => {
    if (!audio) return;
    clearInterval(fadeTimer);
    const from = audio.volume;
    const start = performance.now();
    fadeTimer = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / duration);
      audio.volume = Math.min(1, Math.max(0, from + (to - from) * t));
      if (t >= 1) clearInterval(fadeTimer);
    }, 50);
  };

  const playAudio = async () => {
    if (!audio || !hasAudio || audio.paused === false) return;
    try {
      audio.volume = 0;
      await audio.play();
      setPlaying(true);
      fadeTo(targetVolume);
    } catch (error) {
      setPlaying(false);
    }
  };

  const pauseAudio = () => {
    if (!audio) return;
    fadeTo(0, 600);
    window.setTimeout(() => {
      audio.pause();
      setPlaying(false);
    }, 620);
  };

  if (audioBtn) {
    audioBtn.addEventListener("click", () => {
      if (!hasAudio) return;
      if (isPlaying) pauseAudio();
      else playAudio();
    });
  }
  if (audio) {
    audio.addEventListener("play", () => setPlaying(true));
    audio.addEventListener("pause", () => setPlaying(false));
  }

  /* ---------- abrir la invitación ---------- */
  const intro = $("#intro");
  const openBtn = $("#btn-abrir");
  let opened = false;

  const openInvitation = () => {
    if (opened) return;
    opened = true;
    document.body.classList.add("opened");
    if (intro) intro.classList.add("is-open");
    if (hasAudio) playAudio();
    window.setTimeout(() => {
      document.body.classList.remove("locked");
      if (intro) intro.remove();
    }, 1150);
  };

  if (openBtn) openBtn.addEventListener("click", openInvitation);
  if (intro) {
    intro.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") openInvitation();
    });
  }

  // Atajo para previsualizar sin hacer clic: index.html?abrir=1
  // Modo video: index.html?abrir=1&video=1 (oculta controles fijos)
  const params = new URLSearchParams(window.location.search);
  if (params.has("video")) document.body.classList.add("video-mode");
  if (params.has("abrir")) {
    window.setTimeout(openInvitation, 350);
  }

  /* ---------- revelado al scroll ---------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- progreso y parallax ---------- */
  const progress = $("#progress");
  const quote = $(".quote");
  const heroRamaTL = $("#rama-tl");
  const heroRamaTR = $("#rama-tr");

  const updateScrollUI = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = max > 0 ? `${Math.min(100, (window.scrollY / max) * 100)}%` : "0%";

    if (!reducedMotion && quote && quoteBg && window.innerWidth > 760) {
      const rect = quote.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const p = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        quoteBg.style.transform = `translate3d(0, ${(p * -9).toFixed(2)}%, 0) scale(1.09)`;
      }
    }
  };

  let scrollTicking = false;
  const onScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      updateScrollUI();
      scrollTicking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", updateScrollUI);
  updateScrollUI();

  /* ---------- parallax suave con el mouse ---------- */
  if (!reducedMotion && window.matchMedia("(pointer: fine)").matches && heroRamaTL && heroRamaTR) {
    const hero = $(".hero");
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    hero.addEventListener("mousemove", (event) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * -28;
      targetY = (event.clientY / window.innerHeight - 0.5) * -22;
    });
    hero.addEventListener("mouseleave", () => {
      targetX = 0;
      targetY = 0;
    });

    const animate = () => {
      currentX += (targetX - currentX) * 0.055;
      currentY += (targetY - currentY) * 0.055;
      heroRamaTL.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      heroRamaTR.style.transform = `scaleX(-1) translate3d(${(-currentX).toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }

  /* ---------- pétalos ---------- */
  const canvas = $("#petalos");
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext("2d");
    if (ctx) {
      let width = 0;
      let height = 0;
      let dpr = 1;
      let particles = [];
      const colors = ["#7c8f72", "#a9b39a", "#b8965a", "#93a584"];

      const makeParticle = () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 3.5 + Math.random() * 7,
        vy: 0.12 + Math.random() * 0.32,
        vx: -0.1 + Math.random() * 0.2,
        rot: Math.random() * Math.PI * 2,
        vr: (-0.18 + Math.random() * 0.36) * 0.01,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.0009 + Math.random() * 0.0022,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 0.25 + Math.random() * 0.45,
      });

      const resizeCanvas = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = width < 700 ? 9 : 18;
        particles = Array.from({ length: count }, makeParticle);
      };

      const drawParticle = (p) => {
        ctx.save();
        ctx.translate(p.x + Math.sin(p.sway) * 13, p.y);
        ctx.rotate(p.rot);
        ctx.scale(p.size, p.size);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(0.65, -0.85, 1.65, -0.75, 2.15, 0);
        ctx.bezierCurveTo(1.65, 0.75, 0.65, 0.85, 0, 0);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.restore();
      };

      let lastTime = performance.now();
      const frame = (now) => {
        const dt = Math.min(now - lastTime, 40);
        lastTime = now;
        ctx.clearRect(0, 0, width, height);
        if (!document.hidden) {
          particles.forEach((p) => {
            p.y += p.vy * dt * 0.06;
            p.x += p.vx * dt * 0.06;
            p.rot += p.vr * dt * 0.06;
            p.sway += p.swaySpeed * dt;
            if (p.y > height + 24) {
              p.y = -24;
              p.x = Math.random() * width;
            }
            if (p.x < -36) p.x = width + 24;
            if (p.x > width + 36) p.x = -24;
            drawParticle(p);
          });
        }
        requestAnimationFrame(frame);
      };

      resizeCanvas();
      window.addEventListener("resize", resizeCanvas);
      requestAnimationFrame(frame);
    }
  }

})();
