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
    body.classList.add('in-control');
    control.hidden = false;
    if (location.hash !== '#control') history.replaceState(null, '', '#control');
    if (instant || still) {
      room.style.setProperty('--zoom', wide() ? ZOOM : 1);
      control.classList.add('ready');
      playChannels();
      return;
    }
    // lamp down, all screens dark
    room.style.setProperty('--lamp', .25);
    room.style.setProperty('--zoom', 1);
    coverEls.forEach(function (c) { c.style.opacity = 1; });
    control.classList.add('powering');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        room.style.setProperty('--lamp', 1);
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

  function lampDown() {
    body.classList.add('leaving');
    setTimeout(function () { showControl(false); }, 750);
  }

  function enter(e) {
    if (e) e.preventDefault();
    if (still) { showControl(true); return; }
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

  // the strip is a router: each key takes a bus, and the four monitors show its sources
  var BUSES = {
    '01': [ { n: '01.1', t: 'wawa', href: 'wawa.html', video: 'assets/video/ch01-brands-loop.mp4', poster: 'assets/images/wawa/wawa-coldopen-poster.jpg' },
            { n: '01.2', t: 'nerv' }, { n: '01.3', t: 'sod' }, { n: '01.4', t: 'corporate design' } ],
    '02': [ { n: '02.1', t: 'brandskin' } ],
    '03': [ { n: '03.1', t: 'nerv · image + video' }, { n: '03.2', t: 'corporate design' } ],
    '04': [ { n: '04.1', t: 'the restoration', href: 'wawa.html#s11', video: 'assets/video/ch04-restoration-loop.mp4', poster: 'assets/images/control/ch04-restoration-poster.jpg' },
            { n: '04.2', t: 'film', video: 'assets/video/ch02-films-loop.mp4' } ]
  };
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function renderSlot(old, src) {
    var live = src && src.href, el = document.createElement(live ? 'a' : 'span');
    el.className = 'ch' + (live ? '' : ' pending') + (src && src.video ? '' : ' nosignal');
    el.setAttribute('style', old.getAttribute('style'));
    el.dataset.slot = old.dataset.slot; el.dataset.ch = src ? src.n : 'x' + old.dataset.slot;
    if (live) el.href = src.href; else el.setAttribute('aria-disabled', 'true');
    if (!src) el.classList.add('empty');
    el.innerHTML = (src && src.video
      ? '<video muted loop playsinline preload="auto"' + (src.poster ? ' poster="' + esc(src.poster) + '"' : '') + '><source src="' + esc(src.video) + '" type="video/mp4"></video>'
      : '<span class="ch-static">no signal</span>') +
      (src ? '<span class="ch-label"><span class="ch-n">' + esc(src.n) + '</span> ' + esc(src.t) + '</span>' : '');
    old.replaceWith(el);
    return el;
  }
  function take(bus) {
    var list = BUSES[bus]; if (!list) return;
    control.querySelectorAll('.ch-key[data-bus]').forEach(function (k) {
      var on = k.dataset.bus === bus; k.classList.toggle('on', on); k.setAttribute('aria-pressed', on);
    });
    control.querySelectorAll('.ch[data-slot]').forEach(function (old) {
      var el = renderSlot(old, list[+old.dataset.slot - 1]);
      if (!still) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; el.classList.add('cut'); }
      var v = el.querySelector('video'); if (v) { var pl = v.play(); if (pl && pl.catch) pl.catch(function () {}); }
    });
    try { sessionStorage.setItem('bus', bus); } catch (e) {}
  }
  control.querySelectorAll('.ch-key[data-bus]').forEach(function (k) {
    k.addEventListener('click', function () { take(k.dataset.bus); });
  });
  try { var saved = sessionStorage.getItem('bus'); if (saved && saved !== '01') take(saved); } catch (e) {}

  // back from a channel page with the browser button: show the room as it was
  window.addEventListener('pageshow', function (ev) {
    if (ev.persisted && location.hash === '#control') {
      control.classList.remove('tuning'); room.style.setProperty('--tx', '0px'); room.style.setProperty('--ty', '0px');
      room.style.setProperty('--zoom', wide() ? ZOOM : 1);
    }
  });
})();
