/* Portada · el fotograma
   Perforaciones según el ancho, escaneo al cargar y reloj de la barra.
   Sin JavaScript la portada se ve igual, solo que sin escaneo ni reloj. */

(function () {
  var movil = matchMedia('(max-width: 700px)');
  var quieto = matchMedia('(prefers-reduced-motion: reduce)');

  // Perforaciones: tantas como quepan, en horizontal o en vertical
  var fg = document.querySelector('.fg');
  function perforar() {
    var n = movil.matches
      ? Math.floor((fg.clientHeight - 24) / 34)
      : Math.floor(fg.clientWidth / 42);
    document.querySelectorAll('.fg-perfs').forEach(function (fila) {
      if (fila.childElementCount !== n) fila.innerHTML = '<i></i>'.repeat(Math.max(0, n));
    });
  }
  perforar();
  addEventListener('resize', perforar);

  // Escaneo: la barra dice «escaneando…» mientras la línea recorre el fotograma
  var estado = document.getElementById('fg-status');
  var escaneo = document.getElementById('fg-escaneo');
  var textoEstado = estado.textContent;
  if (!quieto.matches) {
    estado.textContent = 'escaneando…';
    escaneo.classList.add('fg-run');
    setTimeout(function () { estado.textContent = textoEstado; }, 2650);
  }

  // Reloj
  var reloj = document.getElementById('fg-clock');
  function hora() {
    var d = new Date();
    var dia = d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
    var hm = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    reloj.textContent = dia + ' · ' + hm;
  }
  hora();
  setInterval(hora, 30000);
})();
