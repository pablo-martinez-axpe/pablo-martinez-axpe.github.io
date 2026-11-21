/* Carrusel: el desplazamiento lo hace el CSS con scroll-snap.
   Esto solo mantiene el contador al día y da flechas en escritorio.
   Si falla el JavaScript, el carrusel se sigue deslizando con el dedo. */

document.querySelectorAll('[data-carrusel]').forEach(function (carrusel) {
  var pista     = carrusel.querySelector('[data-pista]');
  var laminas   = Array.prototype.slice.call(pista.children);
  var actual    = carrusel.querySelector('[data-actual]');
  var total     = carrusel.querySelector('[data-total]');
  var anterior  = carrusel.querySelector('[data-anterior]');
  var siguiente = carrusel.querySelector('[data-siguiente]');

  if (!laminas.length) return;

  var indice = 0;
  var dosDigitos = function (n) { return String(n).padStart(2, '0'); };

  if (total) total.textContent = dosDigitos(laminas.length);

  function pintar() {
    if (actual) actual.textContent = dosDigitos(indice + 1);
    if (anterior)  anterior.disabled  = indice === 0;
    if (siguiente) siguiente.disabled = indice === laminas.length - 1;
  }

  function ir(nuevo) {
    indice = Math.max(0, Math.min(laminas.length - 1, nuevo));
    pista.scrollTo({ left: laminas[indice].offsetLeft - pista.offsetLeft });
  }

  // El paso no es el ancho de la lámina: hay separación entre ellas,
  // así que se mide de una al principio de la siguiente.
  function paso() {
    return laminas.length > 1
      ? laminas[1].offsetLeft - laminas[0].offsetLeft
      : laminas[0].getBoundingClientRect().width;
  }

  // Al deslizar con el dedo, el índice lo manda el scroll, no los botones
  var esperando;
  pista.addEventListener('scroll', function () {
    clearTimeout(esperando);
    esperando = setTimeout(function () {
      var p = paso();
      if (!p) return;
      indice = Math.max(0, Math.min(laminas.length - 1, Math.round(pista.scrollLeft / p)));
      pintar();
    }, 80);
  }, { passive: true });

  if (anterior)  anterior.addEventListener('click',  function () { ir(indice - 1); });
  if (siguiente) siguiente.addEventListener('click', function () { ir(indice + 1); });

  pintar();
});
