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
    fechaISO: "2027-11-20T17:30:00-03:00",
    fechaCorta: "20 · 11 · 2027",
    fechaLarga: "SÁBADO 20 DE NOVIEMBRE DE 2027",
    ciudad: "Buenos Aires, Argentina",
  },

  /* ---------- PORTADA ---------- */
  portada: {
    saludo: "¡NOS CASAMOS!",
    botonAbrir: "Abrir la invitación",
    pistaScroll: "Deslizá para descubrir",
    frases: [
      "Queremos compartir con vos el día en que elegimos quedarnos.",
      "Hay días que se guardan para siempre. Este es uno de ellos.",
      "Empezamos una historia nueva y queremos que seas parte.",
      "El mejor plan nos salió sin planearlo: quedarnos juntos.",
    ],
  },

  /* ---------- CUENTA REGRESIVA ---------- */
  cuenta: {
    titulo: ["Faltan", "Ya casi", "Cuenta regresiva"],
    subtitulo: "para nuestro gran día",
    unidades: { dias: "Días", horas: "Horas", minutos: "Minutos", segundos: "Segundos" },
  },

  /* ---------- CEREMONIA ---------- */
  ceremonia: {
    etiqueta: "Ceremonia",
    lugar: "Parroquia San Isidro Labrador",
    direccion: "Av. del Libertador 16.200",
    ciudad: "San Isidro",
    hora: "17:30 hs",
    mapa: "https://www.google.com/maps/search/?api=1&query=Parroquia+San+Isidro+Labrador+San+Isidro",
    icono: "anillos",
  },

  /* ---------- FIESTA ---------- */
  fiesta: {
    etiqueta: "Fiesta",
    lugar: "Estancia La Esperanza",
    direccion: "Ruta 8, km 62",
    ciudad: "Pilar",
    hora: "20:30 hs",
    mapa: "https://www.google.com/maps/search/?api=1&query=Estancia+La+Esperanza+Pilar",
    icono: "copas",
  },

  /* ---------- CITA CON FOTO DE FONDO ---------- */
  cita: {
    foto: "assets/photos/foto-01.jpg",
    textos: [
      "Elegimos caminar juntos el resto del camino.",
      "Lo nuestro no fue casualidad: fue decisión.",
      "Un sí, dos vidas, todos los días que vienen.",
    ],
    firma: "F & C",
  },

  /* ---------- HISTORIA / TEXTO EDITORIAL ---------- */
  historia: {
    etiqueta: "Nuestra historia",
    titulo: [
      "Todo empezó con una charla que no quería terminar.",
      "Entre risas, mates y planes sin fecha.",
      "Un día cualquiera que se volvió el primero de todos.",
    ],
    parrafos: [
      // En la web se muestran todos; en el PDF se elige uno al azar.
      "Lo que empezó como una conversación entre amigos se fue transformando en la certeza más linda de nuestras vidas. Compartimos viajes, domingos largos, cafés fríos y una cantidad absurda de series que nunca terminamos.",
      "Ahora queremos dar el paso más grande: decirnos que sí delante de la gente que queremos. Y ese día no tiene sentido si no estás.",
      "No nos importa tanto el lugar ni el protocolo: nos importa estar rodeados de las personas que hicieron que llegáramos hasta acá. Vos sos una de ellas.",
    ],
    fotoChica: "assets/photos/foto-03.jpg",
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

  /* ---------- REGALOS ---------- */
  regalos: {
    etiqueta: "Regalos",
    titulo: "Tu presencia es el mejor regalo",
    texto: [
      "Si además querés ayudarnos a empezar esta nueva etapa, te dejamos nuestros datos. Cualquier gesto, pequeño o grande, lo vamos a guardar con muchísimo amor.",
      "Lo más importante es que estés. Pero si querés sumarte a nuestro proyecto de casa, acá van los datos.",
    ],
    titular: "Fernando & Camila",
    banco: "Banco Galicia",
    alias: "boda.fernando.camila",
    cbu: "0000000000000000000000",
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
    fechaLimite: "1 de noviembre de 2027",
    boton: "Confirmar asistencia",
    link: "#", // ← Pegá acá el link de tu formulario de RSVP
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
