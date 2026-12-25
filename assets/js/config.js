/* ============================================================
   INVITACIÓN FERNANDO & CAMILA — CONFIGURACIÓN
   ------------------------------------------------------------
   Editá SOLO este archivo para cambiar textos, fechas, lugares,
   fotos, links y colores. Después regenerá el PDF con:
       bash scripts/build-pdf.sh

   TRUCO RANDOM:
   Cualquier campo de texto puede ser:
     - "un texto fijo"  → se muestra siempre igual
     - ["opción 1", "opción 2", "opción 3"]  → se elige una al azar
   Así podés dejar varias frases y cada visita muestra una distinta.

   OJO: los arrays de fotos, paleta, hoteles y párrafos son LISTAS
   (se usan todos o se recorren), no opciones random.
   ============================================================ */

window.CONFIG = {
  /* ---------- PAREJA ---------- */
  pareja: {
    nombreA: "Fernando",
    nombreB: "Camila",
    inicialA: "F",
    inicialB: "C",
    hashtag: "#FernandoYCamila",
  },

  /* ---------- FECHA DEL EVENTO ---------- */
  evento: {
    // Fecha y hora exactas (para la cuenta regresiva y el calendario)
    fechaISO: "2027-02-21T12:15:00-03:00",
    fechaCorta: "21 · 02 · 2027",
    fechaLarga: "DOMINGO 21 DE FEBRERO DE 2027",
    ciudad: "Buenos Aires, Argentina",
  },

  /* ---------- PORTADA ---------- */
  portada: {
    saludo: "¡NOS CASAMOS!",
    botonAbrir: "Abrir la invitación",
    pistaScroll: "Deslizá para descubrir",
    frase: [
    
      "El mejor plan nos salió sin planearlo: quedarnos juntos."
    ],
  },

  /* ---------- CUENTA REGRESIVA ---------- */
  cuenta: {
    titulo: ["Solo restan"],
    subtitulo: "para nuestro gran día",
    unidades: { dias: "Días", horas: "Horas", minutos: "Minutos", segundos: "Segundos" },
  },

  /* ---------- CEREMONIA ---------- */
  ceremonia: {
    etiqueta: "Ceremonia",
    lugar: "Parroquia Nuestra Señora de la Guardia",
    direccion: "Constitución 3050",
    ciudad: "Punta Chica, San Fernando",
    hora: "12:15 hs",
    mapa: "https://www.google.com/maps/search/?api=1&query=Parroquia+Nuestra+Se%C3%B1ora+de+la+Guardia%2C+Constituci%C3%B3n+3050%2C+Punta+Chica",
    icono: "anillos",
  },

  /* ---------- FIESTA ---------- */
  fiesta: {
    etiqueta: "Fiesta",
    texto: "Luego de la ceremonia, los esperamos en",
    lugar: "Pinotea Eventos",
    direccion: "Los Cerros 987",
    ciudad: "Loma Verde, Escobar",
    mapa: "https://www.google.com/maps/search/?api=1&query=Pinotea+Eventos%2C+Los+Cerros+987%2C+Loma+Verde%2C+Escobar",
    icono: "copas",
  },

  /* ---------- CITA CON FOTO DE FONDO ---------- */
  cita: {
    foto: "assets/photos/foto-01.jpg",
    textos: [
      "Elegimos caminar juntos el resto del camino.",

    ],
    firma: "F & C",
  },

  /* ---------- HISTORIA / TEXTO EDITORIAL ---------- */
  historia: {
    etiqueta: "Nuestra historia",
    titulo: [
      "Entre risas, mates y planes sin fecha."
    ],
    parrafos: [
      // En la web y en el PDF se muestran todos, uno debajo del otro.
      "Un sábado de 2016 comenzamos a hablar... y no paramos más.",
      "Compartimos bellos momentos y otros más desafiantes, pero siempre juntos.",
      "Así pasaron días de estudio, de viajes, de mudanzas y también la llegada de Rocco!",
      "Ahora queremos dar un nuevo paso: reafirmar nuestra elección delante de todas las personas que queremos.",
      "Y vos sos una de ellas, por eso nos encantaría que nos acompañes.",
    ],
    fotoChica: "assets/photos/rocco1.jpeg",
    fotoGrande: "assets/photos/foto-07.jpg",
  },

  /* ---------- GALERÍA ---------- */
  galeria: {
    etiqueta: "Galería",
    titulo: ["Nuestra historia en fotos", "Momentos que guardamos", "Un poco de nosotros"],
    subtitulo: "Tocá una foto para verla en grande",
    mezclar: true, // true = cambia el orden en cada visita
    // "horizontal: true" muestra la foto en formato apaisado en la marquesina.
    fotos: [
      { src: "assets/photos/foto-01.jpg", alt: "Atardecer juntos a orillas del río", horizontal: true },
      { src: "assets/photos/foto-02.jpg", alt: "Nadando en aguas turquesas" },
      { src: "assets/photos/foto-03.jpg", alt: "En casa con nuestro perro" },
      { src: "assets/photos/foto-04.jpg", alt: "De paseo frente a un edificio histórico" },
      { src: "assets/photos/foto-05.jpg", alt: "Compartiendo unos mates frente a una iglesia" },
      { src: "assets/photos/foto-06.jpg", alt: "Un viaje en auto con nuestro perro", horizontal: true },
      { src: "assets/photos/foto-07.jpg", alt: "Viajando juntos en tren" },
      { src: "assets/photos/foto-08.jpg", alt: "Junto al río en París", horizontal: true },
    ],
  },

  /* ---------- PLAYLIST / PEDIDO DE CANCIONES ---------- */
  playlist: {
    etiqueta: "La música",
    titulo: "Sé nuestro DJ",
    texto: [
      "Queremos una pista de baile que no pare. ¿Qué canción no puede faltar?",
      "Armamos la playlist entre todos. Dejanos tu tema favorito y lo hacemos sonar.",
    ],
    boton: "Pedir una canción",
    link: "#", // ← Pegá acá el link de tu formulario
  },

  /* ---------- DRESS CODE ---------- */
  dressCode: {
    etiqueta: "Dress code",
    titulo: "Elegante sport",
    texto: [
      "Vestite como para una noche especial: cómodo, elegante y con ganas de bailar. Evitá jeans rotos, zapatillas deportivas y colores que compitan con los novios.",
      "Elegante sport. La comodidad también es parte del look: queremos verte brillar y bailar hasta el final.",
    ],
    paleta: ["#7C8F72", "#A9B39A", "#E8DFCF", "#B8965A", "#3B4034"],
    paletaNota: "Nuestra paleta de colores, por si querés inspirarte",
  },

  /* ---------- SOLO ADULTOS ---------- */
  adultos: {
    titulo: "Una noche para grandes",
    texto: [
      "Este día lo pensamos para adultos. No habrá espacio para niños ni entretenimiento infantil, así que podés relajarte y disfrutar.",
      "Amamos a los chicos, pero esta vez la fiesta es solo para mayores de 18 años.",
    ],
  },

  /* ---------- INVITADO DE HONOR ---------- */
  invitado: {
    etiqueta: "Invitado de honor",
    nombre: "Rocco",
    texto: "Como ya sabes, Rocco es parte de la familia hace varios años. Por eso, aunque no use corbata, nos acompañará como nuestro invitado de honor. Ya está elgiendo su outfit!",
    foto: "assets/photos/rocco2.jpeg",
  },

  /* ---------- REGALOS ---------- */
  regalos: {
    etiqueta: "Regalos",
    titulo: "Tu presencia es el mejor regalo",
    texto: [
      "Si aún así querés hacernos un presente, podés ayudarnos a concretar la luna de miel.",
    ],
    nombre: "Fernando Ignacio Bugni",
    alias: "caldo.sabe.cinco.mp",
    cvu: "0000003100038005664077",
    mpTexto: "Transferime con Mercado Pago desde este link:",
    mpLink: "https://mpago.la/2Bj7hGm",
    copiar: "Copiar alias",
    copiado: "¡Copiado!",
  },

  /* ---------- INSTAGRAM ---------- */
  instagram: {
    usuario: "@fernandoycamila",
    url: "https://www.instagram.com/fernandoycamila",
    texto: [
      "Subí tus fotos y etiquetanos. Queremos ver la fiesta con tus ojos.",
      "Compartí tus momentos con nuestro hashtag. Las mejores fotos van al álbum compartido.",
    ],
    hashtag: "#FernandoYCamila",
  },

  /* ---------- RSVP ---------- */
  rsvp: {
    etiqueta: "Confirmación",
    titulo: ["¿Nos acompañás?", "Contanos si venís", "Reservá tu lugar"],
    texto: [
      "Nos ayudaría muchísimo saber con quién contamos. Confirmá tu asistencia antes de la fecha límite, una respuesta por persona.",
      "Cada lugar lo pensamos con cariño. Confirmá antes de la fecha límite para que podamos organizar todo.",
    ],
    fechaLimite: "1 de febrero de 2027",
    boton: "Confirmar asistencia",
    link: "https://docs.google.com/forms/d/e/1FAIpQLSeyF8ZAK1J-5pcFMWW1PZyWiNz-t3XPI_BsrgBVROlKy9mQYw/viewform?usp=header", // ← Pegá acá el link de tu formulario de RSVP
    calendario: "Agendar en Google Calendar",
  },

  /* ---------- TRANSPORTE ---------- */
  transporte: {
    etiqueta: "Transporte",
    titulo: "Te llevamos y te traemos",
    texto: [
      "Habrá transporte desde el centro hasta la fiesta y de vuelta al terminar. Si lo necesitás, anotate en el formulario de confirmación.",
      "Pensamos en un transporte para que solo te preocupes por bailar. Indicanos en el RSVP si querés usarlo.",
    ],
    icono: "colectivo",
  },

  /* ---------- HOSPEDAJE ---------- */
  hospedaje: {
    etiqueta: "Dónde dormir",
    titulo: "Para los que vienen de lejos",
    texto: "Si venís de afuera, te dejamos algunas opciones cerca del evento. Mencioná la boda al reservar.",
    opciones: [
      {
        nombre: "Hotel de los Álamos",
        direccion: "Av. Centenario 1234, San Isidro",
        url: "https://www.google.com/maps/search/?api=1&query=hotel+San+Isidro",
      },
      {
        nombre: "Casa del Parque",
        direccion: "Belgrano 567, Pilar",
        url: "https://www.google.com/maps/search/?api=1&query=hotel+Pilar",
      },
    ],
  },

  /* ---------- CIERRE ---------- */
  cierre: {
    foto: "assets/photos/foto-05.jpg", // Fondo de la última página del PDF
    frase: ["Los esperamos.", "Gracias por ser parte.", "Nos vemos en la pista."],
    firma: "Fernando & Camila",
    anio: "2027",
  },

  /* ---------- MÚSICA DE FONDO ---------- */
  audio: {
    // Dejá src vacío ("") si no querés música.
    // Ejemplo: "assets/audio/ambiente.mp3"
    src: "assets/audio/ambiente.mp3",
    titulo: "Nuestra canción",
    volumen: 0.35,
  },

  /* ---------- COLORES ---------- */
  colores: {
    papel: "#F7F3EA",
    papelOscuro: "#EFE8DA",
    salvia: "#7C8F72",
    salviaOscura: "#5E7058",
    oliva: "#A9B39A",
    dorado: "#B8965A",
    tinta: "#2F3329",
  },
};
