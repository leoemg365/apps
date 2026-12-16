/* ============================================================
   Feliz cumpleaños, Debora · Personalización
   ------------------------------------------------------------
   Aquí puedes cambiar:
   • El nombre y la firma.
   • Los mensajes que aparecen al tocar el corazón.
   • Las fotos y sus leyendas.
   • El texto completo de la carta.

   Las fotos se colocan en la carpeta «fotos» con los nombres
   foto-01.jpg, foto-02.jpg, ... (o .jpeg, .png, .webp).
   Si alguna foto debe verse completa, sin recortar, añade
   completa: true a su entrada (la polaroid adoptará su proporción).
   ============================================================ */

window.CUMPLE = {
  nombre: "Debora",
  firma: "León",

  portada: {
    cinta: "Hoy celebramos tu vida",
    para: "Para ti,",
    frase: "Un detalle hecho con todo mi amor",
    indicacion: "Toca el corazón",
    toques: 6,
    mensajes: [
      "Falta poquito…",
      "Un poquito menos…",
      "Casi…",
      "Ya casi, mi amor…",
      "Un último toque…",
      "¡Es hoy!"
    ]
  },

  galeria: {
    cinta: "Nuestros momentos",
    titulo: "Nosotros",
    pista: "Desliza para ver más",
    pistaFin: "¿Lista para lo que sigue?",
    botonFinal: "Abrir mi carta",
    fotos: [
      {
        archivo: "fotos/foto-01.jpg",
        leyenda: "Tú y yo",
        alt: "Nosotros juntos, foto 1"
      },
      {
        archivo: "fotos/foto-02.jpg",
        leyenda: "Siempre",
        alt: "Nosotros juntos, foto 2"
      },
      {
        archivo: "fotos/foto-03.jpg",
        leyenda: "Nuestro lugar",
        alt: "Nosotros juntos, foto 3"
      },
      {
        archivo: "fotos/foto-04.jpg",
        leyenda: "Contigo",
        alt: "Nosotros juntos, foto 4"
      },
      {
        archivo: "fotos/foto-05.jpg",
        leyenda: "Hoy y siempre",
        alt: "Nosotros juntos, foto 5",
        completa: true
      },
      {
        archivo: "fotos/foto-06.jpg",
        leyenda: "Nosotros",
        alt: "Nosotros juntos, foto 6"
      }
    ]
  },

  carta: {
    cinta: "Tengo algo para ti",
    titulo: "Una carta",
    pista: "Toca el sobre para abrirlo",
    encabezado: "Con todo mi amor",
    despedida: "Atentamente,",
    botonFinal: "Un último detalle…",
    parrafos: [
      "La vida es bonita, no sólo porque estemos respirando, sino porque lo que nos inspira lo podemos palpar.",
      "El mundo que nos rodea es tan complejo, a veces sencillo pero también difícil de recorrer, quiero que sepas que ese mundo quiero vivirlo junto a ti.",
      "Nuestros pensamientos nos hacen diferentes, y la forma en la que actuamos cambia tal vez la realidad de otro; pues, quiero vivir las diferencias y las posibles realidades junto a ti.",
      "Un año más de vida no es nada; para un alma tan hermosa e inmortal como la tuya.",
      "Moléstate las veces que quieras, ríe, llora, grita, calla, canta, baila, quiero verte y estaré para ti.",
      "Somos un momento, pero el momento somos hoy. Cada vez que te escribo cosas como ésta aprendo y recuerdo lo tanto que te amo.",
      "Te protegeré siempre que respire, te abrazaré cuando tengas frío, y te salvaré de todas las cucarachas.",
      "Muchas veces el tiempo se me va rápido, pero al verte siento que no lo pierdo. Gracias por recordarme mi afán, aunque a veces sea terco, y por traer a mi mente nuevamente lo bonito de vivir el presente.",
      "Este escrito termina como empezó: La vida es bonita, pero sólo si estás en ella."
    ]
  },

  final: {
    cinta: "Hoy es tu día",
    titulo: "Feliz Cumpleaños",
    atentamente: "Atentamente,",
    botonReiniciar: "Volver a vivirlo"
  }
};
