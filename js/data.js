export const GAME_CONFIG = {
  title: "El jardín de mi papita amada",
  introPrompt: "Toca a Hello Kitty para comenzar nuestra aventura, papita hermosa ❤️",
  transitionDurationMs: 1150,
  storageKey: "jardin_papita_save_v1"
};

export const SPECIAL_FLOWERS = [
  {
    id: "tulipan-rosa",
    species: "Tulipán rosa",
    title: "Samia — El día que llegaste",
    quote: "Samia, entre tantas personas que pasan por nuestra vida, qué bonito fue coincidir contigo. No sabía que aquella primera conversación terminaría despertando tantas ganas de conocerte.",
    spot: { gx: 2, gy: 2 },
    color: "#ff85b5",
    petalDark: "#d84c87",
    center: "#fff3b0"
  },
  {
    id: "gerbera-rosa",
    species: "Gerbera rosa",
    title: "Papita — Tus pequeñas cosas",
    quote: "Papita, quizá no te des cuenta, pero hay pequeñas cosas tuyas que se quedan conmigo: tu manera de conversar, tus ocurrencias y esa forma tan tuya de hacerme sonreír incluso estando detrás de una pantalla.",
    spot: { gx: 8, gy: 2 },
    color: "#ff6aa6",
    petalDark: "#c93d78",
    center: "#ffe066"
  },
  {
    id: "flor-cerezo-rosa",
    species: "Flor de cerezo rosa",
    title: "Mi princesa — Nuestra primera tarde",
    quote: "Mi princesa, tenía tantas ganas de compartir ese momento contigo que hasta mis nervios quisieron acompañarme. Quizá no dije todo lo que llevaba preparado, pero créeme que disfruté cada instante que pude compartir a tu lado.",
    spot: { gx: 5, gy: 2 },
    color: "#ffc2dc",
    petalDark: "#e57ca8",
    center: "#fff6cc"
  },
  {
    id: "rosa",
    species: "Rosa",
    title: "Mi compañera — Mi manera de quererte",
    quote: "Mi compañera, quiero que mis palabras no sean lo único que te recuerde cuánto me importas. Quiero demostrarte cariño en los días buenos, acompañarte en los complicados y encontrar siempre algún pequeño motivo para sacarte una sonrisa.",
    spot: { gx: 2, gy: 8 },
    color: "#ff4d8d",
    petalDark: "#b5255d",
    center: "#ffd6e7"
  },
  {
    id: "peonia-rosa",
    species: "Peonía rosa",
    title: "Mi croaxkera — Todos esos momentos",
    quote: "Mi croaxkera, todavía existen tantos lugares por conocer, tantas conversaciones por tener y tantas risas que nos quedan por compartir. No sé qué nos espera mañana, pero me encantaría que algunos de esos recuerdos llevaran tu nombre.",
    spot: { gx: 8, gy: 8 },
    color: "#f497c6",
    petalDark: "#be4f89",
    center: "#fff0b3"
  }
];

export const MEMORY_PHOTOS = [
  {
    id: "foto-1",
    unlockHint: "Completa al menos 2 flores",
    title: "Recuerdo 1 — Nuestra salida",
    src: "assets/images/recuerdo-1.jpg"
  },
  {
    id: "foto-2",
    unlockHint: "Descubre la zona central del lobito (4 flores)",
    title: "Recuerdo 2 — Tú y yo",
    src: "assets/images/recuerdo-2.jpg"
  },
  {
    id: "foto-3",
    unlockHint: "Sorpresa antes de la carta (5 flores)",
    title: "Recuerdo 3 — El primer detalle de muchos para mi princesa",
    src: "assets/images/recuerdo-3.jpg"
  }
];

export const WOLF_SPECIAL_DIALOGUE = {
  title: "El lobito tiene algo que decirte",
  paragraphs: [
    "Este pequeño lobito tiene algo de su creador: a veces le cuesta encontrar las palabras y se pone nervioso cuando alguien le importa demasiado.",
    "Pero tiene un corazón lleno de cosas bonitas que quisiera demostrarte a ti.",
    "Porque cuando imagina todos esos momentos que todavía le gustaría vivir, quisiera que tú estuvieras a su lado. No sabe qué traerá el futuro, pero hay algo que tiene claro: le haría mucha ilusión compartirlo contigo."
  ]
};

export const FINAL_LETTER = {
  title: "Para Samia",
  paragraphs: [
    "Samia, si llegaste hasta aquí, espero que hayas disfrutado este pequeño mundo tanto como yo disfruté imaginándolo para ti.",
    "Quizá no siempre encuentre las palabras correctas cuando estoy frente a ti, pero quería encontrar otra manera de demostrarte todo lo bonito que me nace compartir contigo.",
    "Ojalá este sea solamente uno de muchos recuerdos bonitos que podamos construir."
  ]
};

export const PLAYLIST = [
  { title: "A Dios le Pido", artist: "Juanes", file: "assets/audio/pista1.mp3" }
];

export const SECRET_BONUS = {
  buttonLabel: "✨ Sorpresa secreta",
  tag: "Sorpresa secreta",
  title: "Para cuando termines el jardín",
  song: { title: "Sin documentos", artist: "Los Rodríguez", file: "assets/audio/secreto.mp3" },
  finalPhrases: [
    "TE QUIERO MUCHO SAMIA",
    "NUNCA TE VAYAS DE MI VIDA",
    "PERO SI UN DÍA NO TE SIENTES CÓMODA CONMIGO, ME LO PUEDES DECIR",
    "YO LO ENTENDERÉ",
    "GRACIAS POR APARECER EN MI VIDA ❤️",
    "Y PERMÍTEME ESTAR CONTIGO EN LAS BUENAS Y EN LAS MALAS",
    "PORQUE SIEMPRE TE APOYARÉ, SERÉ TU LOCO ENAMORADO ❤️"
  ],
  subtitle: "Vale especial para nuestra próxima salida (sin prisas).",
  notes: [
    "Un plan pendiente cuando ambos tengamos tiempo libre.",
    "Una ronda extra de risas y anécdotas de la semana.",
    "Guardar este rincón para cuando quieras volver a entrar."
  ]
};
