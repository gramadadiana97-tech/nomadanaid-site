/* NOMADANAID · page 1 to control room, control room to channel.
   No libraries. Every step has a reduced-motion path. */
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;
  var control = document.getElementById('control');
  var room = control.querySelector('.room');
  var covers = control.querySelector('.covers');

  // every screen on the wall, in percent of the plate (2720 x 1536)
  var cols = [[768, 921], [971, 1127], [1178, 1336], [1388, 1546], [1599, 1757], [1809, 1965]];
  var rows = [[390, 506], [557, 674], [725, 843], [895, 1013]];
  var W = 2720, H = 1536, coverEls = [];
  rows.forEach(function (r) {
    cols.forEach(function (c) {
      var d = document.createElement('i');
      d.className = 'cover';
      d.style.left = (c[0] - 4) / W * 100 + '%';
      d.style.top = (r[0] - 4) / H * 100 + '%';
      d.style.width = (c[1] - c[0] + 8) / W * 100 + '%';
      d.style.height = (r[1] - r[0] + 8) / H * 100 + '%';
      covers.appendChild(d); coverEls.push(d);
    });
  });

  var wide = function () { return window.matchMedia('(min-aspect-ratio: 1/1)').matches; };
  var ZOOM = 1.28;

  function playChannels() {
    control.querySelectorAll('.ch video').forEach(function (v) {
      v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  }

  function showControl(instant) {
    if (!(instant || still)) control.classList.add('powering');
    control.hidden = false;
    if (instant || still) body.classList.add('in-control');
    else {
      // the room fades in while the camera is still moving, so page 1 and the wall read as one push
      control.style.opacity = 0;
      void control.offsetWidth;
      control.style.transition = 'opacity .7s ease-out';
      control.style.opacity = 1;
      setTimeout(function () { body.classList.add('in-control'); control.style.transition = ''; }, 750);
    }
    if (location.hash !== '#control') history.replaceState(null, '', '#control');
    if (instant || still) {
      room.style.setProperty('--zoom', wide() ? ZOOM : 1);
      control.classList.add('ready');
      playChannels();
      return;
    }
    // lamp down, all screens dark
    room.style.setProperty('--lamp', .55);
    room.style.setProperty('--zoom', .9);
    room.style.setProperty('--ty', '-14vh');   // the wall arrives from above: the camera is still tilting up
    coverEls.forEach(function (c) { c.style.opacity = 1; });
    control.classList.add('powering');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        room.style.setProperty('--lamp', 1);
        room.style.setProperty('--ty', '0px');
        if (wide()) room.style.setProperty('--zoom', ZOOM);
        // the tiles switch on one by one, in a shuffled order
        var order = coverEls.slice().sort(function () { return Math.random() - .5; });
        order.forEach(function (c, i) { setTimeout(function () { c.style.opacity = 0; }, 450 + i * 38); });
        setTimeout(function () { control.classList.add('ready'); playChannels(); }, 450 + order.length * 38 + 120);
      });
    });
  }

  // the turn video: used only when the file exists, so the page works before it is made
  var turn = document.querySelector('.turn'), hasTurn = false;
  var TURN_SRC = window.matchMedia('(min-aspect-ratio: 3/2) and (min-width: 1000px)').matches ? 'assets/video/turn.mp4' : 'assets/video/turn-mobile.mp4';
  if (turn && !still) {
    fetch(TURN_SRC, { method: 'HEAD' }).then(function (r) {
      if (r.ok) { hasTurn = true; turn.src = TURN_SRC; turn.preload = 'auto'; }
    }).catch(function () {});
  }

  // the camera pushes past Diana into the wall behind her; the wall becomes the monitors
  function lampDown() {
    body.classList.add('leaving');
    setTimeout(function () { showControl(false); }, 900);
  }

  function enter(e) {
    if (e) e.preventDefault();
    if (still) {   // reduced motion: no camera move, only a short dissolve
      control.style.opacity = 0; showControl(true); void control.offsetWidth;
      control.style.transition = 'opacity .5s ease-out'; control.style.opacity = 1;
      return;
    }
    if (hasTurn) {
      body.classList.add('turning');          // subtitle and keys cut, the clean frame comes up
      var go = function () { turn.removeEventListener('ended', go); lampDown(); };
      turn.addEventListener('ended', go);
      setTimeout(function () { var p = turn.play(); if (p && p.catch) p.catch(go); }, 250);
      setTimeout(function () { if (!body.classList.contains('leaving')) go(); }, 12000); // never get stuck
      return;
    }
    lampDown();
  }

  document.querySelectorAll('[data-enter]').forEach(function (a) { a.addEventListener('click', enter); });

  // nobody has to press anything: page 1 holds for a few seconds, the "see the work" key fills like a countdown,
  // then the camera moves into the control room on its own. Hovering or focusing the sprint link, or leaving the tab, stops it.
  var HOLD = 5200, key = document.querySelector('.strip .key[data-enter]'), timer = null, left = HOLD, started = 0;
  function cancelCue() { if (timer) { clearTimeout(timer); timer = null; } body.classList.remove('counting'); }
  function startCue() {
    if (timer || body.classList.contains('leaving') || body.classList.contains('in-control')) return;
    body.style.setProperty('--hold', left + 'ms');
    void body.offsetWidth; body.classList.add('counting'); started = Date.now();
    timer = setTimeout(function () { timer = null; try { sessionStorage.setItem('autocut', '1'); } catch (e) {} enter(); }, left);
  }
  var seen = false; try { seen = sessionStorage.getItem('autocut') === '1'; } catch (e) {}
  if (key && !location.hash && !seen) {
    var go = function () { if (document.visibilityState === 'visible') setTimeout(startCue, 600); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden' && timer) { left = HOLD; cancelCue(); }
      else if (document.visibilityState === 'visible' && !seen) startCue();
    });
    document.querySelectorAll('.sprint, .bar a, .bar-nav a').forEach(function (a) {
      a.addEventListener('mouseenter', function () { seen = true; cancelCue(); });
      a.addEventListener('focus', function () { seen = true; cancelCue(); });
    });
    key.addEventListener('click', cancelCue);
  }
  if (location.hash === '#control') showControl(true);

  // tuning in: push into the screen, then cut to the channel
  function tune(e) {
    var href = this.getAttribute('href');
    if (still) return;              // plain navigation
    e.preventDefault();
    var screen = control.querySelector('.ch[data-ch="' + this.dataset.ch + '"]');
    var rr = room.getBoundingClientRect(), sr = screen.getBoundingClientRect();
    var z = parseFloat(getComputedStyle(room).getPropertyValue('--zoom')) || 1;
    var ox = rr.left + rr.width * .5, oy = rr.top + rr.height * .46;           // the transform origin on screen
    var sx = sr.left + sr.width / 2, sy = sr.top + sr.height / 2;              // the screen's centre now
    var Z = Math.min(window.innerWidth / (sr.width / z), window.innerHeight / (sr.height / z)) * 1.05;
    var tx = window.innerWidth / 2 - ox - (sx - ox) * Z / z;
    var ty = window.innerHeight / 2 - oy - (sy - oy) * Z / z;
    control.classList.add('tuning');
    room.style.setProperty('--tx', tx + 'px');
    room.style.setProperty('--ty', ty + 'px');
    room.style.setProperty('--zoom', Z);
    setTimeout(function () { location.href = href.indexOf('#') > -1 ? href : href + '#s00'; }, 720);
  }
  control.addEventListener('click', function (e) {
    var a = e.target.closest('a.ch'); if (a) tune.call(a, e);
  });

  // the strip selects a group: its monitors light up, the rest of the wall dims
  var keysG = control.querySelectorAll('.ch-key[data-group]');
  function focusGroup(g) {
    control.classList.toggle('grouped', !!g);
    control.querySelectorAll('.ch[data-group]').forEach(function (c) { c.classList.toggle('in-group', c.dataset.group === g); });
    keysG.forEach(function (k) { var on = k.dataset.group === g; k.classList.toggle('on', on); k.setAttribute('aria-pressed', on); });
  }
  keysG.forEach(function (k) {
    k.addEventListener('click', function () { focusGroup(k.classList.contains('on') ? null : k.dataset.group); });
    k.addEventListener('mouseenter', function () { if (!control.querySelector('.ch-key.on')) control.querySelectorAll('.ch[data-group]').forEach(function (c) { c.classList.toggle('hint', c.dataset.group === k.dataset.group); }); });
    k.addEventListener('mouseleave', function () { control.querySelectorAll('.ch.hint').forEach(function (c) { c.classList.remove('hint'); }); });
  });

  // back from a channel page with the browser button: show the room as it was
  window.addEventListener('pageshow', function (ev) {
    if (ev.persisted && location.hash === '#control') {
      control.classList.remove('tuning'); room.style.setProperty('--tx', '0px'); room.style.setProperty('--ty', '0px');
      room.style.setProperty('--zoom', wide() ? ZOOM : 1);
    }
  });
})();
