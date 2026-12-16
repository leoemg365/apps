/* ============================================================
   Feliz cumpleaños, Debora · Interacciones
   JavaScript sin dependencias. Todo funciona abriendo index.html.
   ============================================================ */

(function () {
  "use strict";

  var CONFIG = window.CUMPLE || {};
  var reduceMotion = false;

  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (error) {
    reduceMotion = false;
  }

  /* ---------- Utilidades ---------- */

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function ponerTexto(selector, valor) {
    var elemento = $(selector);
    if (elemento && valor !== undefined && valor !== null) {
      elemento.textContent = valor;
    }
  }

  /* ---------- Configuración ---------- */

  var nombre = CONFIG.nombre || "Debora";
  var firma = CONFIG.firma || "León";
  var cfgPortada = CONFIG.portada || {};
  var cfgGaleria = CONFIG.galeria || {};
  var cfgCarta = CONFIG.carta || {};
  var cfgFinal = CONFIG.final || {};

  document.title = (cfgFinal.titulo || "Feliz Cumpleaños") + ", " + nombre;

  ponerTexto("#cinta-portada", cfgPortada.cinta);
  ponerTexto("#portada-para", cfgPortada.para);
  ponerTexto("#titulo-portada", nombre);
  ponerTexto("#portada-frase", cfgPortada.frase);
  ponerTexto("#indicacion-corazon", cfgPortada.indicacion || "Toca el corazón");

  ponerTexto("#cinta-galeria", cfgGaleria.cinta);
  ponerTexto("#titulo-galeria", cfgGaleria.titulo);
  ponerTexto("#boton-carta", cfgGaleria.botonFinal);

  ponerTexto("#cinta-carta", cfgCarta.cinta);
  ponerTexto("#titulo-carta", cfgCarta.titulo);
  ponerTexto("#pista-sobre", cfgCarta.pista);
  ponerTexto("#hoja-encabezado", cfgCarta.encabezado);
  ponerTexto("#hoja-nombre", nombre);
  ponerTexto("#hoja-despedida", cfgCarta.despedida || "Atentamente,");
  ponerTexto("#hoja-firma", firma);
  ponerTexto("#boton-final-carta", cfgCarta.botonFinal);

  ponerTexto("#cinta-final", cfgFinal.cinta);
  ponerTexto("#titulo-final", cfgFinal.titulo);
  ponerTexto("#final-nombre", nombre);
  ponerTexto("#final-atentamente", cfgFinal.atentamente || "Atentamente,");
  ponerTexto("#final-leon", firma);
  ponerTexto("#boton-reiniciar", cfgFinal.botonReiniciar);

  /* ---------- Escenas ---------- */

  var escenas = {
    portada: $("#portada"),
    galeria: $("#galeria"),
    carta: $("#carta"),
    final: $("#final")
  };
  var escenaActual = "portada";

  function mostrarEscena(nombreEscena) {
    if (nombreEscena === escenaActual || !escenas[nombreEscena]) {
      return;
    }

    var anterior = escenas[escenaActual];
    var siguiente = escenas[nombreEscena];

    if (anterior) {
      anterior.hidden = true;
      anterior.classList.remove("escena--entrada");
    }

    siguiente.hidden = false;
    siguiente.classList.remove("escena--entrada");
    void siguiente.offsetWidth;
    siguiente.classList.add("escena--entrada");

    escenaActual = nombreEscena;
    document.body.dataset.escena = nombreEscena;
    window.scrollTo(0, 0);

    var destino = siguiente.querySelector("h1, h2");
    if (destino) {
      if (!destino.hasAttribute("tabindex")) {
        destino.setAttribute("tabindex", "-1");
      }
      try {
        destino.focus({ preventScroll: true });
      } catch (error) {
        destino.focus();
      }
    }

    if (nombreEscena === "final") {
      iniciarConfeti();
    } else {
      detenerConfeti();
    }
  }

  /* ---------- 1 · Portada: el corazón ---------- */

  var botonCorazon = $("#boton-corazon");
  var indicacionCorazon = $("#indicacion-corazon");
  var mensajeCorazon = $("#mensaje-corazon");
  var progresoCorazon = $("#progreso-corazon");
  var anilloAvance = $("#anillo-avance");
  var totalToques = Math.max(1, Number(cfgPortada.toques) || 6);
  var mensajesCorazon = (Array.isArray(cfgPortada.mensajes) && cfgPortada.mensajes.length)
    ? cfgPortada.mensajes
    : ["Falta poquito…"];
  var toquesActuales = 0;
  var portadaBloqueada = false;
  var perimetroAnillo = 2 * Math.PI * 92;
  var coloresChispa = ["#e8687f", "#f2a27e", "#b27ac6", "#7fb5d6", "#e6a23c", "#7bbf9e"];

  function pintarPortada() {
    var proporcion = totalToques > 0 ? toquesActuales / totalToques : 0;

    if (progresoCorazon) {
      $$("li", progresoCorazon).forEach(function (punto, indice) {
        punto.classList.toggle("lleno", indice < toquesActuales);
      });
    }

    if (anilloAvance) {
      anilloAvance.style.strokeDashoffset = String(perimetroAnillo * (1 - proporcion));
    }

    if (botonCorazon) {
      botonCorazon.style.setProperty("--escala", String(1 + proporcion * 0.18));
    }
  }

  function crearProgresoPortada() {
    if (!progresoCorazon) {
      return;
    }
    progresoCorazon.innerHTML = "";
    for (var i = 0; i < totalToques; i += 1) {
      progresoCorazon.appendChild(document.createElement("li"));
    }
  }

  function lanzarChispas(cantidad) {
    if (reduceMotion || !botonCorazon) {
      return;
    }
    var zona = botonCorazon.parentElement;
    for (var i = 0; i < cantidad; i += 1) {
      var chispa = document.createElement("span");
      var angulo = Math.random() * Math.PI * 2;
      var distancia = 70 + Math.random() * 90;
      var esCorazon = Math.random() < 0.5;

      chispa.className = "chispa";
      chispa.textContent = esCorazon ? "♥" : "✦";
      chispa.style.color = coloresChispa[i % coloresChispa.length];
      chispa.style.fontSize = (10 + Math.random() * 10).toFixed(0) + "px";
      chispa.style.setProperty("--dx", (Math.cos(angulo) * distancia).toFixed(1) + "px");
      chispa.style.setProperty("--dy", (Math.sin(angulo) * distancia).toFixed(1) + "px");
      chispa.style.setProperty("--giro", (Math.random() * 120 - 60).toFixed(0) + "deg");

      zona.appendChild(chispa);
      chispa.addEventListener("animationend", function () {
        if (chispa.parentNode) {
          chispa.parentNode.removeChild(chispa);
        }
      }, { once: true });
    }
  }

  function actualizarEtiquetaCorazon() {
    if (!botonCorazon) {
      return;
    }
    var etiqueta = (cfgPortada.indicacion || "Toca el corazón") + ", " + toquesActuales + " de " + totalToques;
    botonCorazon.setAttribute("aria-label", etiqueta);
  }

  function tocarCorazon() {
    if (!botonCorazon || portadaBloqueada || toquesActuales >= totalToques) {
      return;
    }

    toquesActuales += 1;

    if (indicacionCorazon) {
      indicacionCorazon.classList.add("oculta");
    }

    if (mensajeCorazon) {
      var indiceMensaje = Math.min(toquesActuales, mensajesCorazon.length) - 1;
      mensajeCorazon.textContent = mensajesCorazon[indiceMensaje] || "";
      mensajeCorazon.classList.remove("nuevo");
      void mensajeCorazon.offsetWidth;
      mensajeCorazon.classList.add("nuevo");
    }

    botonCorazon.classList.remove("latido");
    void botonCorazon.offsetWidth;
    botonCorazon.classList.add("latido");

    lanzarChispas(6 + toquesActuales);
    pintarPortada();
    actualizarEtiquetaCorazon();

    if (toquesActuales >= totalToques) {
      portadaBloqueada = true;
      botonCorazon.disabled = true;
      window.setTimeout(function () {
        mostrarEscena("galeria");
      }, reduceMotion ? 200 : 1350);
    }
  }

  function reiniciarPortada() {
    toquesActuales = 0;
    portadaBloqueada = false;
    if (botonCorazon) {
      botonCorazon.disabled = false;
      botonCorazon.classList.remove("latido");
      botonCorazon.style.setProperty("--escala", "1");
    }
    if (indicacionCorazon) {
      indicacionCorazon.classList.remove("oculta");
    }
    if (mensajeCorazon) {
      mensajeCorazon.textContent = "";
      mensajeCorazon.classList.remove("nuevo");
    }
    actualizarEtiquetaCorazon();
    pintarPortada();
  }

  if (botonCorazon) {
    crearProgresoPortada();
    botonCorazon.addEventListener("click", tocarCorazon);
    actualizarEtiquetaCorazon();
    pintarPortada();
  }

  /* ---------- 2 · Galería ---------- */

  var pilaFotos = $("#pila-fotos");
  var puntosFotos = $("#puntos-fotos");
  var botonAnterior = $("#anterior-foto");
  var botonSiguiente = $("#siguiente-foto");
  var pistaGaleria = $("#pista-galeria");
  var estadoGaleria = $("#estado-galeria");
  var botonCarta = $("#boton-carta");
  var fotosConfig = (Array.isArray(cfgGaleria.fotos) && cfgGaleria.fotos.length)
    ? cfgGaleria.fotos
    : [{ archivo: "fotos/foto-01.jpg", leyenda: "", alt: "Nuestra foto" }];
  var giros = [-2.2, 1.8, -1.2, 2.4, -1.8, 1.2, -2.6, 1.4];
  var extensiones = ["jpg", "jpeg", "png", "webp"];
  var slides = [];
  var puntos = [];
  var indiceFoto = 0;

  var PLACEHOLDER = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#ffe1e7"></stop>' +
        '<stop offset="0.55" stop-color="#ecdaf8"></stop>' +
        '<stop offset="1" stop-color="#d4ecf8"></stop>' +
      '</linearGradient></defs>' +
      '<rect width="800" height="1000" fill="url(#g)"></rect>' +
      '<circle cx="400" cy="360" r="165" fill="#ffffff" opacity="0.45"></circle>' +
      '<text x="400" y="880" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-style="italic" fill="#6c5877">Nuestra foto</text>' +
    '</svg>'
  );

  function cargarFoto(img, archivo, indice) {
    var ruta = archivo || ("fotos/foto-" + String(indice + 1).padStart(2, "0") + ".jpg");
    var coincidencia = ruta.match(/\.([a-zA-Z0-9]+)$/);
    var extensionActual = coincidencia ? coincidencia[1].toLowerCase() : "jpg";
    var sinExtension = coincidencia ? ruta.slice(0, -coincidencia[0].length) : ruta;
    var candidatos = [ruta];

    extensiones.forEach(function (extension) {
      if (extension !== extensionActual) {
        candidatos.push(sinExtension + "." + extension);
      }
    });

    var intento = 0;
    img.addEventListener("error", function manejarError() {
      intento += 1;
      if (intento < candidatos.length) {
        img.src = candidatos[intento];
      } else {
        img.removeEventListener("error", manejarError);
        img.src = PLACEHOLDER;
        img.classList.add("es-marcador");
      }
    });
    img.src = candidatos[0];
  }

  function crearGaleria() {
    if (!pilaFotos || !puntosFotos) {
      return;
    }

    pilaFotos.innerHTML = "";
    puntosFotos.innerHTML = "";
    slides = [];
    puntos = [];

    fotosConfig.forEach(function (foto, indice) {
      var figura = document.createElement("figure");
      figura.className = "polaroid";
      figura.style.setProperty("--giro", giros[indice % giros.length] + "deg");
      figura.setAttribute("aria-hidden", "true");

      var marco = document.createElement("div");
      marco.className = "polaroid__foto";

      var imagen = document.createElement("img");
      imagen.alt = foto.alt || ("Nosotros juntos, foto " + (indice + 1));
      imagen.loading = indice === 0 ? "eager" : "lazy";
      imagen.decoding = "async";
      imagen.draggable = false;
      if (foto.posicion) {
        imagen.style.objectPosition = foto.posicion;
      }

      var ajustarFormatoCompleto = function () {
        if (!imagen.naturalWidth || !imagen.naturalHeight) {
          return;
        }
        marco.style.aspectRatio = imagen.naturalWidth + " / " + imagen.naturalHeight;
        figura.classList.toggle("polaroid--panoramica", imagen.naturalWidth > imagen.naturalHeight);
      };

      if (foto.completa) {
        figura.classList.add("polaroid--completa");
        marco.classList.add("polaroid__foto--completa");
        imagen.addEventListener("load", ajustarFormatoCompleto);
      }

      cargarFoto(imagen, foto.archivo, indice);

      if (foto.completa && imagen.complete && imagen.naturalWidth) {
        ajustarFormatoCompleto();
      }

      marco.appendChild(imagen);
      figura.appendChild(marco);

      if (foto.leyenda) {
        var leyenda = document.createElement("figcaption");
        leyenda.className = "polaroid__leyenda";
        leyenda.textContent = foto.leyenda;
        figura.appendChild(leyenda);
      }

      pilaFotos.appendChild(figura);
      slides.push(figura);

      var itemPunto = document.createElement("li");
      var botonPunto = document.createElement("button");
      botonPunto.type = "button";
      botonPunto.setAttribute("aria-label", "Ver foto " + (indice + 1) + " de " + fotosConfig.length);
      botonPunto.addEventListener("click", function () {
        irAFoto(indice);
      });
      itemPunto.appendChild(botonPunto);
      puntosFotos.appendChild(itemPunto);
      puntos.push(botonPunto);
    });
  }

  function irAFoto(indice) {
    if (!slides.length) {
      return;
    }
    var total = slides.length;
    indiceFoto = Math.max(0, Math.min(total - 1, indice));

    slides.forEach(function (slide, i) {
      var activa = i === indiceFoto;
      slide.classList.toggle("activa", activa);
      slide.setAttribute("aria-hidden", activa ? "false" : "true");
    });

    puntos.forEach(function (punto, i) {
      var activo = i === indiceFoto;
      punto.classList.toggle("activo", activo);
      if (activo) {
        punto.setAttribute("aria-current", "true");
      } else {
        punto.removeAttribute("aria-current");
      }
    });

    var esUltima = indiceFoto === total - 1;
    var esPrimera = indiceFoto === 0;

    if (botonAnterior) {
      botonAnterior.disabled = esPrimera;
    }
    if (botonSiguiente) {
      botonSiguiente.disabled = esUltima;
    }
    if (pistaGaleria) {
      pistaGaleria.textContent = esUltima
        ? (cfgGaleria.pistaFin || "¿Lista para lo que sigue?")
        : (cfgGaleria.pista || "Desliza para ver más");
    }
    if (botonCarta) {
      botonCarta.hidden = !esUltima;
    }
    if (estadoGaleria) {
      var leyendaActual = fotosConfig[indiceFoto] && (fotosConfig[indiceFoto].leyenda || fotosConfig[indiceFoto].alt);
      estadoGaleria.textContent = "Foto " + (indiceFoto + 1) + " de " + total +
        (leyendaActual ? ": " + leyendaActual : "") +
        (esUltima ? ". Ya puedes abrir la carta." : "");
    }
  }

  crearGaleria();
  irAFoto(0);

  if (botonAnterior) {
    botonAnterior.addEventListener("click", function () {
      irAFoto(indiceFoto - 1);
    });
  }
  if (botonSiguiente) {
    botonSiguiente.addEventListener("click", function () {
      irAFoto(indiceFoto + 1);
    });
  }
  if (botonCarta) {
    botonCarta.addEventListener("click", function () {
      mostrarEscena("carta");
    });
  }

  if (pilaFotos) {
    var inicioX = null;
    var inicioY = null;

    pilaFotos.addEventListener("pointerdown", function (evento) {
      if (evento.pointerType === "mouse" && evento.button !== 0) {
        return;
      }
      inicioX = evento.clientX;
      inicioY = evento.clientY;
    });

    pilaFotos.addEventListener("pointerup", function (evento) {
      if (inicioX === null) {
        return;
      }
      var diferenciaX = evento.clientX - inicioX;
      var diferenciaY = evento.clientY - inicioY;
      inicioX = null;
      inicioY = null;

      if (Math.abs(diferenciaX) > 45 && Math.abs(diferenciaX) > Math.abs(diferenciaY) * 1.2) {
        irAFoto(diferenciaX < 0 ? indiceFoto + 1 : indiceFoto - 1);
      }
    });

    pilaFotos.addEventListener("pointercancel", function () {
      inicioX = null;
      inicioY = null;
    });
  }

  document.addEventListener("keydown", function (evento) {
    if (escenaActual !== "galeria") {
      return;
    }
    if (evento.altKey || evento.ctrlKey || evento.metaKey) {
      return;
    }
    if (evento.key === "ArrowRight") {
      irAFoto(indiceFoto + 1);
    } else if (evento.key === "ArrowLeft") {
      irAFoto(indiceFoto - 1);
    }
  });

  /* ---------- 3 · Carta ---------- */

  var sobreZona = $("#sobre-zona");
  var botonSobre = $("#boton-sobre");
  var hojaCarta = $("#hoja-carta");
  var cuerpoCarta = $("#cuerpo-carta");
  var tituloHoja = $("#titulo-hoja");
  var botonFinalCarta = $("#boton-final-carta");
  var parrafosCarta = Array.isArray(cfgCarta.parrafos) ? cfgCarta.parrafos : [];
  var cartaAbierta = false;
  var temporizadoresCarta = [];
  var observadorCarta = null;

  function crearCarta() {
    if (!cuerpoCarta) {
      return;
    }
    cuerpoCarta.innerHTML = "";
    parrafosCarta.forEach(function (parrafo) {
      var elemento = document.createElement("p");
      elemento.textContent = parrafo;
      cuerpoCarta.appendChild(elemento);
    });
  }

  function programarCarta(funcion, espera) {
    var id = window.setTimeout(funcion, espera);
    temporizadoresCarta.push(id);
    return id;
  }

  function prepararRevelado() {
    if (reduceMotion || !("IntersectionObserver" in window) || !hojaCarta) {
      return;
    }

    if (observadorCarta) {
      observadorCarta.disconnect();
    }

    var parrafos = $$("#cuerpo-carta p");
    hojaCarta.classList.add("con-reveal");
    parrafos.forEach(function (parrafo) {
      parrafo.classList.remove("visible");
    });

    observadorCarta = new IntersectionObserver(function (entradas, observador) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          observador.unobserve(entrada.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    parrafos.forEach(function (parrafo) {
      observadorCarta.observe(parrafo);
    });
  }

  function abrirCarta() {
    if (cartaAbierta || !botonSobre || !hojaCarta || !sobreZona) {
      return;
    }

    cartaAbierta = true;
    botonSobre.disabled = true;
    botonSobre.classList.add("abriendo");

    programarCarta(function () {
      sobreZona.classList.add("saliendo");

      programarCarta(function () {
        sobreZona.hidden = true;
        prepararRevelado();
        hojaCarta.hidden = false;
        window.scrollTo(0, 0);
        if (tituloHoja) {
          try {
            tituloHoja.focus({ preventScroll: true });
          } catch (error) {
            tituloHoja.focus();
          }
        }
      }, reduceMotion ? 20 : 340);
    }, reduceMotion ? 20 : 800);
  }

  function reiniciarCarta() {
    temporizadoresCarta.forEach(function (id) {
      window.clearTimeout(id);
    });
    temporizadoresCarta = [];

    if (observadorCarta) {
      observadorCarta.disconnect();
      observadorCarta = null;
    }

    cartaAbierta = false;

    if (sobreZona) {
      sobreZona.hidden = false;
      sobreZona.classList.remove("saliendo");
    }
    if (botonSobre) {
      botonSobre.disabled = false;
      botonSobre.classList.remove("abriendo");
    }
    if (hojaCarta) {
      hojaCarta.hidden = true;
      hojaCarta.classList.remove("con-reveal");
    }
    $$("#cuerpo-carta p").forEach(function (parrafo) {
      parrafo.classList.remove("visible");
    });
  }

  crearCarta();

  if (botonSobre) {
    botonSobre.addEventListener("click", abrirCarta);
  }
  if (botonFinalCarta) {
    botonFinalCarta.addEventListener("click", function () {
      mostrarEscena("final");
    });
  }

  /* ---------- 4 · Final y confeti ---------- */

  var contenedorConfeti = $("#confeti");
  var botonReiniciar = $("#boton-reiniciar");
  var coloresConfeti = ["#ffb7c5", "#ffd6b8", "#ffe9a8", "#bfe8da", "#b9d8f2", "#d9c2f0", "#f28c8c"];

  function iniciarConfeti() {
    if (!contenedorConfeti || reduceMotion || contenedorConfeti.childElementCount > 0) {
      return;
    }

    var cantidad = window.innerWidth < 600 ? 26 : 46;

    for (var i = 0; i < cantidad; i += 1) {
      var pieza = document.createElement("span");
      var tipo = Math.random();
      var color = coloresConfeti[Math.floor(Math.random() * coloresConfeti.length)];

      pieza.style.left = (Math.random() * 100).toFixed(2) + "%";
      pieza.style.setProperty("--color", color);
      pieza.style.setProperty("--deriva", ((Math.random() * 2 - 1) * 130).toFixed(0) + "px");
      pieza.style.setProperty("--giro", ((Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 900)).toFixed(0) + "deg");
      pieza.style.setProperty("--duracion", (5 + Math.random() * 4).toFixed(2) + "s");
      pieza.style.setProperty("--retraso", (-Math.random() * 7).toFixed(2) + "s");

      if (tipo < 0.18) {
        pieza.className = "corazon";
        pieza.textContent = "♥";
        pieza.style.setProperty("--alto", (12 + Math.random() * 10).toFixed(0) + "px");
      } else {
        pieza.style.setProperty("--ancho", (7 + Math.random() * 7).toFixed(0) + "px");
        pieza.style.setProperty("--alto", (10 + Math.random() * 9).toFixed(0) + "px");
        if (tipo < 0.45) {
          pieza.style.setProperty("--radio", "50%");
        }
      }

      contenedorConfeti.appendChild(pieza);
    }
  }

  function detenerConfeti() {
    if (contenedorConfeti) {
      contenedorConfeti.innerHTML = "";
    }
  }

  function reiniciarExperiencia() {
    detenerConfeti();
    reiniciarPortada();
    irAFoto(0);
    reiniciarCarta();
    mostrarEscena("portada");

    if (botonCorazon) {
      window.setTimeout(function () {
        if (escenaActual === "portada") {
          try {
            botonCorazon.focus({ preventScroll: true });
          } catch (error) {
            botonCorazon.focus();
          }
        }
      }, reduceMotion ? 0 : 120);
    }
  }

  if (botonReiniciar) {
    botonReiniciar.addEventListener("click", reiniciarExperiencia);
  }

  /* ---------- Arranque ---------- */

  if (escenas.portada) {
    escenas.portada.classList.add("escena--entrada");
  }
  document.body.dataset.escena = "portada";
})();
