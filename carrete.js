/* Carrete · la web es una tira de película
   Cada sección es una foto (1, 2, 3…). Al navegar salta el obturador con flash
   y la película avanza hasta la foto elegida. Bordes como en un negativo real:
   marca y número arriba; código DX, número y medio número abajo.
   Con movimiento reducido, se salta directamente y sin sonido de arrastre. */

(function () {
  var movil = matchMedia('(max-width: 700px)');
  var quieto = matchMedia('(prefers-reduced-motion: reduce)');
  var cr = document.getElementById('cr'), tira = document.getElementById('tira');
  var U = [].slice.call(tira.children);
  var fotos = U.filter(function (u) { return u.dataset.foto; });
  var PAD = U.indexOf(fotos[0]);
  // Decidido en el probador del carrete (20 dic): avance suave, obturador + flash y sonido de réflex de palanca
  var sonidoActivo = true;
  // Textos de la interfaz según el idioma de la página (<html lang="en"> en /en/)
  var EN = document.documentElement.lang === 'en';
  var TX = EN
    ? { son: ' Sound', sinSon: ' No sound', quitarSon: 'Turn sound off', ponerSon: 'Turn sound on', claro: ' Light', oscuro: ' Dark',
        aOscuro: 'Switch to dark theme', aClaro: 'Switch to light theme', tOscuro: 'Dark theme', tClaro: 'Light theme', escaneando: 'scanning…', saludo: 'Hi, I’m Pablo.' }
    : { son: ' Sonido', sinSon: ' Sin sonido', quitarSon: 'Quitar el sonido', ponerSon: 'Activar el sonido', claro: ' Claro', oscuro: ' Oscuro',
        aOscuro: 'Cambiar a tema oscuro', aClaro: 'Cambiar a tema claro', tOscuro: 'Tema oscuro', tClaro: 'Tema claro', escaneando: 'escaneando…', saludo: 'Hola, me llamo Pablo.' };
  var actual = 0, pos = 0, ocupado = false;

  // Perforaciones y rótulos de cada tramo, como en la portada de antes
  // Código de barras DX, como en el negativo: un bloque de inicio, arriba (junto a las perforaciones)
  // una fila de rayitas regulares que marcan el paso, abajo (junto al filo) los datos, que se juntan
  // en bloques de distinto largo, y un bloque de cierre. Es el mismo código repetido en toda la película.
  var BITS = '1101001110100110010111010011011001011101';
  function dx(largo, _semilla, vertical) {
    var h = 13, paso = 5, rects = '';
    function rect(x, y, w, alto) {   // x = a lo largo de la película, y = a lo ancho (0 = junto a las perforaciones)
      rects += vertical ? '<rect x="' + y + '" y="' + x + '" width="' + alto + '" height="' + w + '"/>' : '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + alto + '"/>';
    }
    var inicio = paso * 3, cierre = paso * 1.6, n = Math.max(4, Math.floor((largo - inicio - cierre - paso) / paso));
    rect(0, 0, inicio, h);                                   // bloque de inicio
    var x0 = inicio + paso * .6, k, ini = -1;
    for (k = 0; k < n; k++) rect(x0 + k * paso, 0, paso * .5, h * .46);   // rayitas del paso
    for (k = 0; k <= n; k++) {                               // datos: los 1 seguidos forman un bloque
      var uno = k < n && BITS[k % BITS.length] === '1';
      if (uno && ini < 0) ini = k;
      if (!uno && ini >= 0) { rect(x0 + ini * paso, h * .56, (k - ini) * paso - paso * .35, h * .44); ini = -1; }
    }
    rect(x0 + n * paso + paso * .2, 0, cierre, h);           // bloque de cierre
    var total = x0 + n * paso + paso * .2 + cierre;
    var wh = vertical ? 'width="' + h + '" height="' + total + '"' : 'width="' + total + '" height="' + h + '"';
    return '<svg class="cr-dx" ' + wh + ' fill="currentColor" aria-hidden="true">' + rects + '</svg>';
  }

  // Perforaciones y rótulos de cada tramo
  function montar() {
    var W = cr.clientWidth, H = cr.clientHeight, v = movil.matches, L = v ? H : W;
    document.documentElement.style.setProperty('--u-ancho', W + 'px');
    document.documentElement.style.setProperty('--u-alto', H + 'px');
    var n = Math.floor(L / (v ? 32 : 36)), p = v ? 'top' : 'left';
    function en(pc) { return p + ':' + pc + '%'; }
    U.forEach(function (u, k) {
      [].slice.call(u.querySelectorAll('.cr-perfs,.cr-rot')).forEach(function (x) { x.remove(); });
      // las fotos van del 1 al total; antes, el principio del carrete (00 y 0)
      var num = k - PAD + 1, n0 = num < 1 ? (num === 0 ? '0' : '00') : String(num);
      ['a', 'b'].forEach(function (lado) {
        var f = document.createElement('div'); f.className = 'cr-perfs cr-perfs--' + lado; f.setAttribute('aria-hidden', 'true');
        f.innerHTML = '<i></i>'.repeat(Math.max(0, n));
        u.appendChild(f);
        var r = document.createElement('div'); r.className = 'cr-rot cr-rot--' + lado; r.setAttribute('aria-hidden', 'true');
        if (lado === 'a') {
          r.innerHTML = '<span style="' + en(5) + '">COLOR 400</span><span style="' + en(88) + '">' + n0 + '</span>';
        } else {
          var seg = Math.round(L * .3);
          r.innerHTML = '<span style="' + en(1.5) + '">' + n0 + '</span>' +
            '<span style="' + en(3.5) + '">' + dx(seg, k * 2 + 1, v) + '</span>' +
            '<span class="cr-na" style="' + en(47) + '">' + n0 + 'A</span>' +
            '<span style="' + en(50.5) + '">' + dx(seg, k * 2 + 2, v) + '</span>';
        }
        u.appendChild(r);
      });
    });
    colocar(actual, false);
  }

  function destino(i) {
    var u = U[PAD + i];
    if (movil.matches) return -(u.offsetTop);
    return cr.clientWidth / 2 - (u.offsetLeft + u.offsetWidth / 2);
  }
  function tr(v) { return movil.matches ? 'translateY(' + v + 'px)' : 'translateX(' + v + 'px)'; }
  function marcar(i) {
    U.forEach(function (u) { u.classList.remove('actual'); });
    U[PAD + i].classList.add('actual');
    fotos.forEach(function (f, k) { f.inert = k !== i; });
    [].forEach.call(document.querySelectorAll('.fg-bar__nav a'), function (a) { a.setAttribute('aria-current', +a.dataset.ir === i); });
    var bA = document.getElementById('cr-ant'), bS = document.getElementById('cr-sig');
    if (bA) bA.disabled = i === 0;
    if (bS) bS.disabled = i === fotos.length - 1;
    // aviso para quien quiera saber qué foto se ve (el chat de contacto, por ejemplo)
    document.dispatchEvent(new CustomEvent('foto', { detail: fotos[i].id }));
  }
  function colocar(i, animar) { pos = destino(i); tira.style.transform = tr(pos); marcar(i); }

  // ---------- Sonido (sintetizado, sin archivos) ----------
  var ac;
  function ctx() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
  // ráfaga de ruido filtrado: clics, cortinillas, plástico
  function ruido(cuando, dur, vol, frec, q) {
    var c = ctx(); if (!c) return;
    var n = Math.max(1, Math.floor(c.sampleRate * dur)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / n, 3);
    var s = c.createBufferSource(); s.buffer = b;
    var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = frec; f.Q.value = q || 1.2;
    var g = c.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(c.currentTime + cuando / 1000);
  }
  // golpe grave: el espejo de la réflex, el carro del proyector
  function golpe(cuando, frec, dur, vol) {
    var c = ctx(); if (!c) return;
    var t = c.currentTime + cuando / 1000, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(frec, t); o.frequency.exponentialRampToValueAtTime(frec * .45, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  function tics(dur, cada, vol, frec, azar) { for (var t = 0; t < dur; t += cada * (azar ? .7 + Math.random() * .6 : 1)) ruido(t, .016, vol, frec * (azar ? .85 + Math.random() * .3 : 1), 2); }

  var SONIDOS = {
    reflex: {      // espejo que sube, cortinilla, y la palanca arrastrando con su carraca
      disparo: function () { golpe(0, 140, .05, .5); ruido(0, .04, .9, 2600); ruido(80, .06, .7, 1700); golpe(85, 110, .05, .35); },
      arrastre: function (dur) { tics(dur, 42, .35, 4200); ruido(dur - 20, .03, .5, 2000); }
    }
  };
  function sonar(que, dur) { if (!sonidoActivo) return; try { SONIDOS.reflex[que](dur); } catch (e) {} }

  // ---------- Disparo ----------
  function disparar(listo) {
    if (quieto.matches) return listo();
    var foto = U[PAD + actual].querySelector('.cr-foto');
    var o = foto.querySelector('.cr-obt') || foto.appendChild(Object.assign(document.createElement('div'), { className: 'cr-obt' }));
    var fl = foto.querySelector('.cr-flash') || foto.appendChild(Object.assign(document.createElement('div'), { className: 'cr-flash' }));
    o.classList.remove('dispara'); void o.offsetWidth; o.classList.add('dispara'); sonar('disparo');
    fl.classList.remove('dispara'); void fl.offsetWidth; fl.classList.add('dispara');
    setTimeout(listo, 260);
  }

  // ---------- Avance ----------
  function ir(i) {
    i = Math.max(0, Math.min(fotos.length - 1, i));
    if (i === actual || ocupado) return;
    history.replaceState(null, '', '#' + fotos[i].id);
    if (quieto.matches) { actual = i; colocar(i); return; }
    ocupado = true;
    disparar(function () {
      document.body.classList.add('moviendo');
      var desde = pos, hasta = destino(i), saltos = Math.abs(i - actual), kf = [], dur;
      kf = [{ transform: tr(desde) }, { transform: tr(desde + (hasta - desde) * .5), offset: .5 }, { transform: tr(hasta) }];
      dur = 700 + 250 * saltos;
      tira.animate(kf, { duration: dur, easing: 'cubic-bezier(.65,0,.35,1)' });
      sonar('arrastre', dur);
      actual = i; pos = hasta; tira.style.transform = tr(hasta);
      U.forEach(function (u) { u.classList.remove('actual'); });
      setTimeout(function () { document.body.classList.remove('moviendo'); marcar(i); ocupado = false; }, dur);
    });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-ir]'); if (!a) return;
    e.preventDefault(); ir(+a.dataset.ir);
  });
  addEventListener('keydown', function (e) {
    if (e.target.closest('input,textarea,select')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.target.closest('button,a'))) { e.preventDefault(); ir(actual + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); ir(actual - 1); }
  });
  // Flechas en pantalla
  [['cr-ant', -1], ['cr-sig', 1]].forEach(function (p) {
    var b = document.getElementById(p[0]); if (b) b.addEventListener('click', function () { ir(actual + p[1]); });
  });
  // Rueda del ratón o panel táctil: un gesto = una foto. Mientras la película avanza, y durante
  // la inercia del panel táctil, se ignoran los gestos para no saltar dos fotos de golpe.
  // Si el ratón está sobre algo que tiene su propio scroll (el chat, por ejemplo), primero se mueve eso.
  var acum = 0, ruedaHasta = 0;
  addEventListener('wheel', function (e) {
    if (e.ctrlKey || movil.matches) return;              // zoom con el panel táctil, o móvil (ahí se desliza)
    var d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (e.deltaMode === 1) d *= 16;
    var el = e.target.closest && e.target.closest('.chat-msgs, .cr-dentro');
    if (el && el.scrollHeight > el.clientHeight + 2) {
      if ((d > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 2) || (d < 0 && el.scrollTop > 2)) return;
    }
    e.preventDefault();
    var ahora = performance.now();
    if (ocupado || ahora < ruedaHasta) { acum = 0; ruedaHasta = Math.max(ruedaHasta, ahora + 180); return; }
    acum += d;
    if (Math.abs(acum) > 40) { ir(actual + (acum > 0 ? 1 : -1)); acum = 0; ruedaHasta = ahora + 900; }
  }, { passive: false });
  // en móvil, deslizar hacia arriba o abajo
  var y0 = null;
  cr.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
  cr.addEventListener('touchend', function (e) {
    if (y0 == null) return;
    var d = y0 - e.changedTouches[0].clientY, el = e.target.closest('.cr-dentro'); y0 = null;
    if (Math.abs(d) <= 50) return;
    // si la foto tiene más contenido, primero se lee entero y luego avanza la película
    if (el && el.scrollHeight > el.clientHeight + 2) {
      if (d > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 2) return;
      if (d < 0 && el.scrollTop > 2) return;
    }
    ir(actual + (d > 0 ? 1 : -1));
  });

  // Sonido: activado por defecto, con botón en la barra para quitarlo
  var bSon = document.getElementById('sonido');
  function ponerSonido(si) {
    sonidoActivo = si;
    bSon.setAttribute('aria-pressed', si);
    bSon.innerHTML = '♪<span class="tema-txt">' + (si ? TX.son : TX.sinSon) + '</span>';
    bSon.setAttribute('aria-label', si ? TX.quitarSon : TX.ponerSon);
    bSon.title = si ? TX.quitarSon : TX.ponerSon;
  }
  bSon.onclick = function () { ponerSonido(!sonidoActivo); if (sonidoActivo) sonar('disparo'); };
  ponerSonido(true);

  // Tema claro / oscuro: el visitante elige con el botón de la barra
  var bTema = document.getElementById('tema');
  function ponerTema(claro, guardar) {
    document.body.classList.toggle('claro', claro);
    bTema.innerHTML = claro ? '☾<span class="tema-txt">' + TX.oscuro + '</span>' : '☀︎<span class="tema-txt">' + TX.claro + '</span>';
    bTema.setAttribute('aria-label', claro ? TX.aOscuro : TX.aClaro);
    bTema.title = claro ? TX.tOscuro : TX.tClaro;
  }
  bTema.onclick = function () { ponerTema(!document.body.classList.contains('claro')); };
  try { localStorage.removeItem('tema'); } catch (e) {}
  ponerTema(false, false);   // siempre abre en oscuro; el claro es para quien lo elija en esa visita


  var ini = fotos.findIndex(function (f) { return '#' + f.id === location.hash; });
  actual = ini > 0 ? ini : 0;
  montar();

  // Escaneo al cargar: la barra dice «escaneando…» mientras la línea recorre la primera foto
  var estado = document.getElementById('fg-status'), escaneo = document.getElementById('fg-escaneo');
  if (estado && escaneo && !quieto.matches && actual === 0) {
    var textoEstado = estado.textContent;
    estado.textContent = TX.escaneando;
    escaneo.classList.add('fg-run');
    setTimeout(function () { estado.textContent = textoEstado; }, 2650);
  }

  // Titular que se escribe solo al cargar, con el avatar hablando y mirando el texto:
  // primero «Hola, me llamo Pablo.»; salta de línea, esa frase sube y se desvanece, y sigue el titular y la frase de debajo.
  // El texto completo está siempre en la página (buscadores y lectores de pantalla lo leen entero);
  // el texto final ocupa su sitio sin verse y lo que se escribe va encima, para que nada salte.
  (function () {
    if (quieto.matches || actual !== 0) return;
    var h1 = document.querySelector('#inicio h1'), sub = document.querySelector('#inicio .cr-sub');
    var partes = [h1, sub].filter(Boolean);
    if (!partes.length) return;
    var timer = 0, terminado = false;
    // mientras se escanea, el avatar duerme y las pantallas de los proyectos están apagadas
    var pantallas = document.querySelector('#inicio .fg-proyectos');
    window.avatarEsperaBocadillo = true;
    if (window.avatarDuerme) window.avatarDuerme(true);
    if (pantallas) pantallas.classList.add('apagadas');
    function encender() {
      if (!pantallas || !pantallas.classList.contains('apagadas')) return;
      [].forEach.call(pantallas.children, function (li, n) {
        li.style.animationDelay = (n * 180) + 'ms'; li.classList.add('glitch');
        // al acabar se quita el efecto, para que no recorte la pantalla al pasar el ratón
        li.addEventListener('animationend', function fin(e) { if (e.target !== li) return; li.classList.remove('glitch'); li.style.animationDelay = ''; li.removeEventListener('animationend', fin); });
      });
      pantallas.classList.remove('apagadas');
      setTimeout(function () { if (window.avatarMuestraBocadillo) window.avatarMuestraBocadillo(); }, 1600);
    }
    partes.forEach(function (el) {
      el.dataset.full = el.textContent;
      el.setAttribute('aria-label', el.dataset.full);
      el.classList.add('tw');
      el.innerHTML = '<span class="tw-hold" aria-hidden="true">' + el.dataset.full + '</span>' +
        '<span class="tw-capa" aria-hidden="true"><span class="tw-vis"></span><span class="tw-cur"></span></span>';
    });
    function fijar(el) {
      if (el.dataset.full == null) return;
      el.textContent = el.dataset.full; delete el.dataset.full;
      el.removeAttribute('aria-label'); el.classList.remove('tw', 'escribiendo');
    }
    function terminar() {
      if (terminado) return; terminado = true;
      clearTimeout(timer); clearTimeout(despertar); partes.forEach(fijar);
      if (window.avatarHabla) window.avatarHabla(null);
      if (window.avatarDuerme) window.avatarDuerme(false);
      encender();
    }
    function mirar(el) {
      if (!window.avatarMira) return;
      var c = el.querySelector('.tw-cur').getBoundingClientRect();
      window.avatarMira(c.left, c.top + c.height / 2, 1400);
    }
    // escribe «texto» en el elemento; si «borrar», lo borra después
    function escribir(el, texto, borrar, luego) {
      var vis = el.querySelector('.tw-vis'), i = 0;
      el.classList.add('escribiendo');
      (function letra() {
        i++; vis.textContent = texto.slice(0, i);
        var ch = texto.charAt(i - 1);
        if (window.avatarHabla) window.avatarHabla(ch);
        mirar(el);
        if (i < texto.length) { timer = setTimeout(letra, /[.,:;]/.test(ch) ? 260 : (ch === ' ' ? 55 : 32)); return; }
        if (window.avatarHabla) window.avatarHabla('.');
        if (!borrar) { el.classList.remove('escribiendo'); return luego(); }
        // «salto de línea»: la frase sube una línea y se desvanece, y se sigue escribiendo debajo
        timer = setTimeout(function () {
          var ida = document.createElement('span');
          ida.className = 'tw-saludo'; ida.textContent = texto;
          el.querySelector('.tw-capa').appendChild(ida);
          vis.textContent = '';
          void ida.offsetWidth; ida.classList.add('se-va');
          setTimeout(function () { ida.remove(); }, 1400);
          timer = setTimeout(luego, 380);
        }, 850);
      })();
    }
    // al terminar el escaneo se despierta, y un momento después empieza a hablar
    var despertar = setTimeout(function () { if (window.avatarDuerme) window.avatarDuerme(false); }, 2650);
    timer = setTimeout(function () {
      escribir(h1, TX.saludo, true, function () {
        escribir(h1, h1.dataset.full, false, function () {
          fijar(h1);
          if (!sub) return terminar();
          timer = setTimeout(function () {
            escribir(sub, sub.dataset.full, false, function () { fijar(sub); terminar(); });
          }, 450);
        });
      });
    }, 3500);
    // si el visitante se va a otra foto, se completa de golpe
    document.addEventListener('click', function (e) { if (e.target.closest('[data-ir]')) terminar(); });
    addEventListener('keydown', function (e) { if (/^Arrow/.test(e.key)) terminar(); });
  })();

  // Fondo de la portada: polvo de escáner dibujado una vez, y el total de fotos en el visor
  (function () {
    var polvo = document.querySelector('.fx-polvo');
    if (polvo) {
      var c = document.createElement('canvas'); c.width = 1400; c.height = 800;
      var x = c.getContext('2d'), r = 7;
      function az() { r = (r * 9301 + 49297) % 233280; return r / 233280; }
      x.fillStyle = '#fff';
      for (var i = 0; i < 260; i++) { x.globalAlpha = .25 + az() * .6; x.beginPath(); x.arc(az() * 1400, az() * 800, az() < .9 ? az() * 1.3 + .3 : az() * 3 + 1.5, 0, 7); x.fill(); }
      x.strokeStyle = '#fff'; x.lineCap = 'round';
      for (var k = 0; k < 6; k++) {
        x.globalAlpha = .3 + az() * .3; x.lineWidth = .5 + az() * .5; x.beginPath();
        var px = az() * 1400, py = az() * 800; x.moveTo(px, py);
        x.bezierCurveTo(px + (az() - .5) * 60, py + (az() - .5) * 60, px + (az() - .5) * 90, py + (az() - .5) * 90, px + (az() - .5) * 120, py + (az() - .5) * 120); x.stroke();
      }
      x.globalAlpha = .18; x.lineWidth = .7; x.beginPath(); x.moveTo(930, 0); x.lineTo(940, 800); x.stroke();
      polvo.style.backgroundImage = 'url(' + c.toDataURL() + ')';
    }
    var num = document.querySelector('.fx-visor-num');
    if (num) num.textContent = '1/' + fotos.length;
  })();

  // ---------- Chat de contacto ----------
  // Los mensajes de Pablo aparecen uno a uno, con «escribiendo…», la primera vez que se llega a Contacto.
  // Al enviar, como la web no tiene servidor, se abre el correo del visitante con el mensaje ya escrito.
  (function () {
    var chat = document.querySelector('.chat'); if (!chat) return;
    var msgs = chat.querySelector('.chat-msgs'), form = chat.querySelector('.chat-form'), campo = form.querySelector('input');
    var hora = chat.querySelector('.chat-hora time');
    if (hora) { var d = new Date(); hora.textContent = d.toLocaleTimeString(EN ? 'en-GB' : 'es-ES', { hour: '2-digit', minute: '2-digit' }); }
    var deP = [].slice.call(msgs.querySelectorAll('.de-pablo')), visto = false, relojes = [], parado = false;
    function luego(f, ms) { relojes.push(setTimeout(f, ms)); }
    function bajar() { msgs.scrollTop = msgs.scrollHeight; }
    function escribiendo(siguiente, ms) {
      var e = document.createElement('li'); e.className = 'de-pablo chat-escribe'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i></i><i></i><i></i>';
      msgs.appendChild(e); bajar();
      luego(function () { e.remove(); if (!parado) siguiente(); bajar(); }, ms);
    }
    if (!quieto.matches) deP.forEach(function (m) { m.hidden = true; });
    function contar() {
      if (visto || quieto.matches) return; visto = true;
      var k = 0;
      (function sig() {
        if (k >= deP.length) return;
        var m = deP[k++];
        escribiendo(function () { m.hidden = false; msgs.appendChild(m); luego(sig, 350); }, k === 1 ? 900 : 1100);
      })();
    }
    document.addEventListener('foto', function (e) { if (e.detail === 'contacto') setTimeout(contar, 500); });
    if (location.hash === '#contacto') setTimeout(contar, 800);
    // Envío: con Formspree (data-formspree con el código del formulario) el mensaje llega directo al correo.
    // Sin código, o si Formspree falla, se abre el correo del visitante con el mensaje ya escrito.
    var CORREO = /[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/i, pendiente = [];
    function responder(texto, luego2) {
      escribiendo(function () {
        var r = document.createElement('li'); r.className = 'de-pablo'; r.textContent = texto; msgs.appendChild(r);
        if (luego2) luego2();
      }, 900);
    }
    function abrirCorreo(txt) {
      location.href = 'mailto:' + form.dataset.correo + '?subject=' + encodeURIComponent(form.dataset.asunto) + '&body=' + encodeURIComponent(txt);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var txt = campo.value.trim(); if (!txt) { campo.focus(); return; }
      // si aún estaba presentándose, se termina de golpe y en orden antes del mensaje del visitante
      parado = true; visto = true; relojes.forEach(clearTimeout); relojes = [];
      [].forEach.call(msgs.querySelectorAll('.chat-escribe'), function (x) { x.remove(); });
      deP.forEach(function (m) { if (m.hidden) { m.hidden = false; msgs.appendChild(m); } });
      parado = false;
      var yo = document.createElement('li'); yo.className = 'de-visita'; yo.textContent = txt; msgs.appendChild(yo); bajar();
      campo.value = '';
      pendiente.push(txt);
      var todo = pendiente.join('\n\n'), id = form.dataset.formspree;
      if (!id) return responder(form.dataset.respuesta, function () { setTimeout(function () { abrirCorreo(todo); }, 700); pendiente = []; });
      var correo = (todo.match(CORREO) || [])[0];
      if (!correo) return responder(form.dataset.pideCorreo);   // sin correo no se puede responder: se pide y se espera
      form.classList.add('enviando');
      fetch('https://formspree.io/f/' + id, {
        method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: correo, _replyto: correo, _subject: form.dataset.asunto, mensaje: todo, idioma: EN ? 'en' : 'es' })
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        pendiente = [];
        responder(form.dataset.recibido);
      }).catch(function () {
        responder(form.dataset.respuesta, function () { setTimeout(function () { abrirCorreo(todo); }, 700); pendiente = []; });
      }).then(function () { form.classList.remove('enviando'); });
    });
  })();

  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(montar, 120); });
})();
