// Pruebas del carrusel de main.js, sin dependencias.
// Ejecutar desde la carpeta WEB:  node --test tests/

const { test, beforeEach, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const CODIGO = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
const ANCHO = 300; // ancho de cada lámina en px

// ---------- DOM mínimo ----------

function elemento(extra) {
  var oyentes = {};
  return Object.assign({
    textContent: '',
    disabled: false,
    children: [],
    addEventListener: function (tipo, fn) { (oyentes[tipo] = oyentes[tipo] || []).push(fn); },
    emitir: function (tipo) { (oyentes[tipo] || []).forEach(function (fn) { fn(); }); },
  }, extra);
}

function montarCarrusel(opciones) {
  opciones = opciones || {};
  var n = opciones.laminas === undefined ? 3 : opciones.laminas;
  var ancho = opciones.ancho === undefined ? ANCHO : opciones.ancho;

  var pista = elemento({ offsetLeft: 20, scrollLeft: 0, llamadasScrollTo: [] });
  pista.children = Array.from({ length: n }, function (_, i) {
    return elemento({
      offsetLeft: pista.offsetLeft + i * ancho,
      getBoundingClientRect: function () { return { width: ancho }; },
    });
  });
  // Como en el navegador: scrollTo mueve la pista y dispara 'scroll'
  pista.scrollTo = function (args) {
    pista.llamadasScrollTo.push(args);
    pista.scrollLeft = args.left;
    pista.emitir('scroll');
  };

  var partes = {
    '[data-pista]': pista,
    '[data-actual]': elemento({ textContent: '01' }),
    '[data-total]': elemento({ textContent: '03' }),
    '[data-anterior]': elemento(),
    '[data-siguiente]': elemento(),
  };
  (opciones.sin || []).forEach(function (sel) { partes[sel] = null; });

  var carrusel = { querySelector: function (sel) { return partes[sel] === undefined ? null : partes[sel]; } };
  return { carrusel: carrusel, pista: pista, partes: partes };
}

function ejecutar(carruseles) {
  var documento = {
    querySelectorAll: function (sel) {
      assert.equal(sel, '[data-carrusel]');
      return carruseles;
    },
  };
  vm.runInNewContext(CODIGO, {
    document: documento,
    // Delegan en los temporizadores globales, que mock.timers sustituye
    setTimeout: function (fn, ms) { return setTimeout(fn, ms); },
    clearTimeout: function (id) { return clearTimeout(id); },
  });
}

beforeEach(function () { mock.timers.enable({ apis: ['setTimeout'] }); });
afterEach(function () { mock.timers.reset(); });

// ---------- Pruebas ----------

test('al cargar: cuenta las láminas y deja la primera activa', function () {
  var c = montarCarrusel({ laminas: 5 });
  ejecutar([c.carrusel]);

  assert.equal(c.partes['[data-total]'].textContent, '05');
  assert.equal(c.partes['[data-actual]'].textContent, '01');
  assert.equal(c.partes['[data-anterior]'].disabled, true);
  assert.equal(c.partes['[data-siguiente]'].disabled, false);
});

test('la flecha siguiente desplaza a la lámina 2 y actualiza el contador', function () {
  var c = montarCarrusel();
  ejecutar([c.carrusel]);

  c.partes['[data-siguiente]'].emitir('click');
  assert.equal(c.pista.llamadasScrollTo.at(-1).left, ANCHO);

  mock.timers.tick(80);
  assert.equal(c.partes['[data-actual]'].textContent, '02');
  assert.equal(c.partes['[data-anterior]'].disabled, false);
});

test('en la última lámina se desactiva siguiente y no se pasa del final', function () {
  var c = montarCarrusel();
  ejecutar([c.carrusel]);

  for (var i = 0; i < 5; i++) {
    c.partes['[data-siguiente]'].emitir('click');
    mock.timers.tick(80);
  }

  assert.equal(c.partes['[data-actual]'].textContent, '03');
  assert.equal(c.partes['[data-siguiente]'].disabled, true);
  assert.equal(c.pista.llamadasScrollTo.at(-1).left, 2 * ANCHO);
});

test('la flecha anterior en la primera lámina no se sale del principio', function () {
  var c = montarCarrusel();
  ejecutar([c.carrusel]);

  c.partes['[data-anterior]'].emitir('click');
  mock.timers.tick(80);

  assert.equal(c.pista.llamadasScrollTo.at(-1).left, 0);
  assert.equal(c.partes['[data-actual]'].textContent, '01');
});

test('al deslizar con el dedo, el contador sigue al scroll (redondeando)', function () {
  var c = montarCarrusel();
  ejecutar([c.carrusel]);

  c.pista.scrollLeft = 2 * ANCHO - 40; // casi en la tercera
  c.pista.emitir('scroll');

  mock.timers.tick(79);
  assert.equal(c.partes['[data-actual]'].textContent, '01', 'espera a que el scroll se calme');

  mock.timers.tick(1);
  assert.equal(c.partes['[data-actual]'].textContent, '03');
  assert.equal(c.partes['[data-siguiente]'].disabled, true);

  // Tras deslizar, las flechas parten de la posición nueva
  c.partes['[data-anterior]'].emitir('click');
  assert.equal(c.pista.llamadasScrollTo.at(-1).left, ANCHO);
});

test('varios eventos de scroll seguidos solo actualizan una vez, con la posición final', function () {
  var c = montarCarrusel();
  ejecutar([c.carrusel]);

  c.pista.scrollLeft = ANCHO;
  c.pista.emitir('scroll');
  mock.timers.tick(50);
  c.pista.scrollLeft = 2 * ANCHO;
  c.pista.emitir('scroll');
  mock.timers.tick(50);
  assert.equal(c.partes['[data-actual]'].textContent, '01');

  mock.timers.tick(30);
  assert.equal(c.partes['[data-actual]'].textContent, '03');
});

test('si las láminas aún no tienen ancho, no toca el contador', function () {
  var c = montarCarrusel({ ancho: 0 });
  ejecutar([c.carrusel]);

  c.pista.scrollLeft = 500;
  c.pista.emitir('scroll');
  mock.timers.tick(80);

  assert.equal(c.partes['[data-actual]'].textContent, '01');
});

test('un carrusel sin láminas no falla ni toca el total', function () {
  var c = montarCarrusel({ laminas: 0 });
  assert.doesNotThrow(function () { ejecutar([c.carrusel]); });
  assert.equal(c.partes['[data-total]'].textContent, '03');
});

test('funciona sin contador ni flechas (todos son opcionales)', function () {
  var c = montarCarrusel({
    sin: ['[data-actual]', '[data-total]', '[data-anterior]', '[data-siguiente]'],
  });
  assert.doesNotThrow(function () {
    ejecutar([c.carrusel]);
    c.pista.scrollLeft = ANCHO;
    c.pista.emitir('scroll');
    mock.timers.tick(80);
  });
});

test('inicializa cada carrusel de la página por separado', function () {
  var a = montarCarrusel({ laminas: 3 });
  var b = montarCarrusel({ laminas: 7 });
  ejecutar([a.carrusel, b.carrusel]);

  b.partes['[data-siguiente]'].emitir('click');
  mock.timers.tick(80);

  assert.equal(a.partes['[data-total]'].textContent, '03');
  assert.equal(b.partes['[data-total]'].textContent, '07');
  assert.equal(a.partes['[data-actual]'].textContent, '01');
  assert.equal(b.partes['[data-actual]'].textContent, '02');
});
