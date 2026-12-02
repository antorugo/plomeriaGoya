/* =========================================================================
   MAIN.JS · Funciones generales de la landing
   - Menú desplegable en celulares
   - Sombra del panel al hacer scroll
   - Marca en el menú la sección que se está viendo
   ========================================================================= */

(function () {
  'use strict';

  const cabecera = document.getElementById('cabecera');
  const menuBoton = document.getElementById('menuBoton');
  const menu = document.getElementById('menu');
  const enlaces = document.querySelectorAll('.menu__enlace');

  /* ---------- Menú en celulares ---------- */
  function cerrarMenu() {
    menu.classList.remove('menu--abierto');
    menuBoton.setAttribute('aria-expanded', 'false');
    menuBoton.setAttribute('aria-label', 'Abrir menú');
  }

  menuBoton.addEventListener('click', function () {
    const abierto = menu.classList.toggle('menu--abierto');
    menuBoton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    menuBoton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });

  // Se cierra al tocar un enlace, al tocar fuera o con la tecla Escape
  enlaces.forEach(function (enlace) {
    enlace.addEventListener('click', cerrarMenu);
  });
  document.addEventListener('click', function (e) {
    if (!cabecera.contains(e.target)) cerrarMenu();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') cerrarMenu();
  });

  /* ---------- Sombra del panel al bajar ---------- */
  function alHacerScroll() {
    cabecera.classList.toggle('cabecera--sombra', window.scrollY > 10);
  }
  window.addEventListener('scroll', alHacerScroll, { passive: true });
  alHacerScroll();

  /* ---------- Enlace activo según la sección visible ----------
     Solo mira las secciones que existan en el HTML, así que no hay que
     tocar nada cuando agreguemos las siguientes. */
  const secciones = Array.from(enlaces)
    .map(function (enlace) {
      const id = enlace.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && secciones.length) {
    const observador = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            enlaces.forEach(function (enlace) {
              enlace.classList.toggle(
                'menu__enlace--activo',
                enlace.getAttribute('href') === '#' + entrada.target.id
              );
            });
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    secciones.forEach(function (seccion) { observador.observe(seccion); });
  }
})();


(function () {
  'use strict';

  var elementos = document.querySelectorAll('.revelar');
  if (!elementos.length) return;

  // Si el navegador es muy viejo, no ocultamos nada
  if (!('IntersectionObserver' in window)) return;

  // Esta clase hace que los elementos empiecen ocultos (ver servicios.css y nosotros.css)
  document.documentElement.classList.add('js-activo');

  var observador = new IntersectionObserver(function (entradas, obs) {
    entradas.forEach(function (entrada) {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('revelar--visible');
        obs.unobserve(entrada.target); // se anima una sola vez
      }
    });
  }, { threshold: 0.15 });

  elementos.forEach(function (el) { observador.observe(el); });
})();
/* =========================================================================
   PEGAR ESTE BLOQUE AL FINAL DE js/main.js
   - Formulario de contacto: arma el mensaje y abre WhatsApp
   - Año automático del copyright del footer
   ========================================================================= */

(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     >>> CAMBIAR ACÁ EL NÚMERO DE WHATSAPP <<<
     Formato: 54 + 9 + código de área (sin 0) + número (sin 15).
     Todo junto, sin espacios, guiones ni el signo +.
     Ejemplo Goya (código 3777) y número 123456  →  '5493777123456'
     --------------------------------------------------------------------- */
  var NUMERO_WHATSAPP = '543777319886';

  /* ---------- Año del footer ---------- */
  var anio = document.getElementById('anioActual');
  if (anio) anio.textContent = new Date().getFullYear();

  /* ---------- Formulario ---------- */
  var form = document.getElementById('formContacto');
  if (!form) return;

  var campoNombre = document.getElementById('cNombre');
  var campoServicio = document.getElementById('cServicio');
  var campoMensaje = document.getElementById('cMensaje');
  var boton = document.getElementById('botonEnviar');
  var textoBoton = boton.querySelector('.contacto__enviar-texto');

  // Muestra u oculta el error de un campo
  function marcarError(campo, idError, texto) {
    var contenedor = campo.closest('.contacto__campo');
    var mensajeError = document.getElementById(idError);
    contenedor.classList.add('contacto__campo--error');
    mensajeError.textContent = texto;
    campo.setAttribute('aria-invalid', 'true');
  }
  function limpiarError(campo, idError) {
    var contenedor = campo.closest('.contacto__campo');
    contenedor.classList.remove('contacto__campo--error');
    document.getElementById(idError).textContent = '';
    campo.removeAttribute('aria-invalid');
  }

  // El error desaparece apenas el usuario corrige el campo
  campoNombre.addEventListener('input', function () { limpiarError(campoNombre, 'errorNombre'); });
  campoServicio.addEventListener('change', function () { limpiarError(campoServicio, 'errorServicio'); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var nombre = campoNombre.value.trim();
    var servicio = campoServicio.value;
    var detalle = campoMensaje.value.trim();
    var hayError = false;

    if (!nombre) {
      marcarError(campoNombre, 'errorNombre', 'Escribí tu nombre para poder atenderte.');
      hayError = true;
    }
    if (!servicio) {
      marcarError(campoServicio, 'errorServicio', 'Elegí el servicio que necesitás.');
      hayError = true;
    }
    if (hayError) {
      (!nombre ? campoNombre : campoServicio).focus();
      return;
    }

    /* ----- MENSAJE QUE LLEGA POR WHATSAPP (CAMBIAR el texto si querés) -----
       Ejemplo:
         Hola, soy Ana. Solicito el servicio de Destapaciones.
         Motivo: se me tapó el desagüe de la cocina.
       Si la persona no escribe detalle, esa última línea no aparece. */
    var texto = 'Hola, soy ' + nombre + '. Solicito el servicio de ' + servicio + '.';
    if (detalle) texto += '\nMotivo: ' + detalle;

    var url = 'https://wa.me/' + NUMERO_WHATSAPP + '?text=' + encodeURIComponent(texto);
    window.open(url, '_blank', 'noopener');

    // Aviso en el botón y se limpia el formulario
    textoBoton.textContent = '¡Abriendo WhatsApp!';
    boton.disabled = true;
    setTimeout(function () {
      textoBoton.textContent = 'Enviar por WhatsApp';
      boton.disabled = false;
      form.reset();
    }, 2500);
  });
})();

(function () {
  'use strict';

  var select = document.getElementById('cServicio');
  var botones = document.querySelectorAll('[data-servicio]');
  if (!select || !botones.length) return;

  botones.forEach(function (boton) {
    boton.addEventListener('click', function () {
      var servicio = boton.getAttribute('data-servicio');
      select.value = servicio;               // si el nombre no coincide con una opción, queda vacío
      select.dispatchEvent(new Event('change')); // limpia el error si lo había
      // el scroll lo hace el href="#contacto" del propio botón
    });
  });
})();