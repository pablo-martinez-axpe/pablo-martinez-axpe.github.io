/* Avatar · viene de la demo avatar-portfolio
   Ojos que siguen al cursor, parpadeo, sonrisa al pasar por encima
   y modo música al pulsar (gafas de sol, AirPods y una canción).
   Sonríe un poco con el cursor cerca, mira a su aire si nadie lo mueve
   y en móvil mira al punto que tocas.
   El botón de silenciar vive en la barra de sistema. */

(function () {
  var av = document.getElementById('av');
  if (!av) return;
  var iris = document.getElementById('av-iris');
  var mute = document.getElementById('mute');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  // Ojos: el iris se desplaza hacia el cursor, con suavizado
  var EX = 1.7, EYD = 0.8, EYU = 0.9;
  var tx = 0, ty = 0, cx = 0, cy = 0, near = false;
  var lastMove = -1e9, holdUntil = 0, nextIdle = 0;
  function aim(x, y) {
    var r = av.getBoundingClientRect();
    var ox = r.left + r.width * 0.5, oy = r.top + r.height * 0.52;
    var dx = x - ox, dy = y - oy, d = Math.hypot(dx, dy) || 1;
    var k = Math.min(1, d / (r.width * 1.6));
    tx = dx / d * k; ty = dy / d * k;
    return { d: d, r: r };
  }
  // Con ratón: mira al cursor y sonríe un poco cuando está cerca
  addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse' || e.buttons) {
      lastMove = performance.now();
      var m = aim(e.clientX, e.clientY);
      var n = e.pointerType === 'mouse' && m.d < m.r.width * 0.95;
      if (n !== near) { near = n; setSmile(near); }
    }
  });
  // En móvil o tableta: los ojos van un momento al punto que tocas
  addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    aim(e.clientX, e.clientY);
    lastMove = performance.now();
    holdUntil = lastMove + 1600;
  });
  document.addEventListener('pointerleave', function () {
    tx = 0; ty = 0;
    if (near) { near = false; setSmile(false); }
  });
  // Mirada viva: si nadie mueve el cursor, mira a otro sitio de vez en cuando
  setInterval(function () {
    var now = performance.now();
    if (reduce || now - lastMove < 2500 || now < holdUntil || now < nextIdle) return;
    if (Math.random() < 0.35) { tx = 0; ty = 0; }
    else { var ang = Math.random() * Math.PI * 2, mag = 0.35 + Math.random() * 0.55; tx = Math.cos(ang) * mag; ty = Math.sin(ang) * mag * 0.7; }
    nextIdle = now + 1200 + Math.random() * 2600;
  }, 200);
  function tick() {
    var m = av.classList.contains('music'), gx = m ? 0 : tx, gy = m ? 0 : ty;
    cx += (gx - cx) * 0.18; cy += (gy - cy) * 0.18;
    iris.style.setProperty('--ex', (cx * EX).toFixed(3) + '%');
    iris.style.setProperty('--ey', (cy * (cy > 0 ? EYD : EYU)).toFixed(3) + '%');
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // Parpadeo: abierto → medio → cerrado → medio → abierto
  var parp = $('av-parp'), PN = 9;
  function pset(p) {
    var i = Math.round(p * (PN - 1));
    parp.style.opacity = i ? 1 : 0;
    parp.style.backgroundPosition = '0 ' + (i / (PN - 1) * 100) + '%';
  }
  var blinking = false;
  function blinkOnce() {
    if (blinking) return;
    blinking = true;
    var T1 = 85, TH = 35, T2 = 115, t0 = performance.now();
    function st(now) {
      var t = now - t0, p;
      if (t < T1) p = t / T1;
      else if (t < T1 + TH) p = 1;
      else if (t < T1 + TH + T2) { var u = (t - T1 - TH) / T2; p = 1 - u * u * (3 - 2 * u); }
      else { pset(0); blinking = false; return; }
      pset(Math.min(1, p));
      requestAnimationFrame(st);
    }
    requestAnimationFrame(st);
  }
  function doBlink() {
    blinkOnce();
    if (Math.random() < 0.2) setTimeout(blinkOnce, 320);
    setTimeout(doBlink, 2800 + Math.random() * 3500);
  }
  if (!reduce) setTimeout(doBlink, 1800);

  // Sonrisa: fotogramas interpolados entre neutra (0) y completa (15)
  var boca = $('av-boca'), NF = 16, pos = 0, goal = 0, from = 0, t0 = 0, dur = 1, raf = 0, delayT = 0;
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function paint(p) {
    var i = Math.round(p * (NF - 1));
    boca.style.opacity = i ? 1 : 0;
    boca.style.backgroundPosition = '0 ' + (i / (NF - 1) * 100) + '%';
  }
  function anim(now) {
    var k = Math.min(1, (now - t0) / dur);
    pos = from + (goal - from) * ease(k);
    paint(pos);
    raf = k < 1 ? requestAnimationFrame(anim) : 0;
  }
  // Cerca del cursor o con el foco: un tercio de sonrisa. Con música: completa
  function setSmile(v) {
    var g = av.classList.contains('music') ? 1 : (v ? 1 / 3 : 0);
    if (g === goal && (raf || delayT)) return;
    goal = g; clearTimeout(delayT); cancelAnimationFrame(raf); raf = 0;
    if (reduce) { pos = g; paint(pos); return; }
    var go = function () { delayT = 0; from = pos; t0 = performance.now(); dur = Math.max(180, Math.abs(g - pos) * (g > pos ? 560 : 340)); raf = requestAnimationFrame(anim); };
    if (g && pos === 0) delayT = setTimeout(go, 110); else go();
  }
  av.addEventListener('focus', function () { setSmile(true); });
  av.addEventListener('blur', function () { setSmile(false); });

  // Música provisional, generada en el navegador (falta elegir una canción libre de derechos)
  var ctx, master, timer, muted = false, step = 0;
  var chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]];
  var hz = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };
  function note(f, t, d, type, g) {
    var o = ctx.createOscillator(), v = ctx.createGain();
    o.type = type; o.frequency.value = f;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(master); o.start(t); o.stop(t + d + 0.05);
  }
  function kick(t) {
    var o = ctx.createOscillator(), v = ctx.createGain();
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
    v.gain.setValueAtTime(0.7, t); v.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    o.connect(v).connect(master); o.start(t); o.stop(t + 0.3);
  }
  function hat(t) {
    var b = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain();
    f.type = 'highpass'; f.frequency.value = 6000; v.gain.value = 0.12;
    s.buffer = b; s.connect(f).connect(v).connect(master); s.start(t);
  }
  var beat = 60 / 96 / 2;
  function schedule() {
    var t = ctx.currentTime + 0.05, bar = Math.floor(step / 8) % 4, s = step % 8;
    if (s === 0) chords[bar].forEach(function (n) { note(hz(n), t, beat * 8, 'triangle', 0.06); });
    if (s === 0 || s === 5) kick(t);
    if (s % 2 === 1) hat(t);
    if (s === 3 || s === 6) note(hz(chords[bar][2] + 12), t, beat * 1.5, 'sine', 0.05);
    step++;
  }
  function startMusic() {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      if (!master) {
        var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
        master = ctx.createGain(); master.gain.value = muted ? 0 : 0.35;
        master.connect(lp).connect(ctx.destination);
      }
      step = 0; timer = setInterval(schedule, beat * 1000);
    } catch (e) {}
  }
  function stopMusic() { clearInterval(timer); }

  av.addEventListener('click', function () {
    var on = av.classList.toggle('music');
    var tl = $('av-tilt');
    tl.classList.remove('nod'); void tl.offsetWidth; if (!reduce) tl.classList.add('nod');
    av.setAttribute('aria-pressed', on);
    mute.hidden = !on;
    setSmile(near);
    if (on) startMusic(); else stopMusic();
  });
  // Bocadillo «¿ponemos música?»: aparece al poco y se va en cuanto alguien pulsa
  var bocadillo = $('av-bocadillo'), tocado = false;
  if (bocadillo) {
    av.addEventListener('click', function () { tocado = true; bocadillo.classList.remove('show'); });
    bocadillo.addEventListener('click', function () { av.click(); });
    setTimeout(function () { if (!tocado) bocadillo.classList.add('show'); }, 1500);
  }

  mute.addEventListener('click', function () {
    muted = !muted;
    mute.setAttribute('aria-pressed', muted);
    mute.textContent = muted ? '♪ Activar sonido' : '♪ Silenciar';
    if (master) master.gain.value = muted ? 0 : 0.35;
  });
})();
