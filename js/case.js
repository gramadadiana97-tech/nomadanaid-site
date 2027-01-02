/* NOMADANAID · case pages: rundown, on-air strip, reticle, viewer, arrival from the wall */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var note = document.querySelector('.now .note'), count = document.querySelector('.exit .count');
  var items = [].slice.call(document.querySelectorAll('.hero, .programme [data-note]'));
  var rd = document.querySelector('.rundown'), ol = rd.querySelector('ol'), lis = [].slice.call(ol.children);
  var last = lis[lis.length - 1].dataset.ch;
  var head = document.querySelector('.play-head span');

  // arriving from the wall
  var root = document.documentElement;
  if (root.classList.contains('arrive')) {
    var cut = document.querySelector('.cutin'), hero = document.querySelector('.hero');
    var land = function () {
      var r = hero.getBoundingClientRect();
      cut.classList.add('go');
      cut.style.top = r.top + 'px'; cut.style.left = r.left + 'px'; cut.style.width = r.width + 'px'; cut.style.height = r.height + 'px';
      setTimeout(function () { root.classList.remove('arrive'); }, 900);
      history.replaceState(null, '', location.pathname);
    };
    var im = cut.querySelector('img');
    (im.complete ? Promise.resolve() : new Promise(function (ok) { im.onload = ok; im.onerror = ok; })).then(function () { setTimeout(function () { requestAnimationFrame(land); }, 350); });
    setTimeout(function () { if (root.classList.contains('arrive')) root.classList.remove('arrive'); }, 3000);
  }

  // phone captions
  items.forEach(function (f) { if (f.tagName !== 'FIGURE' || f.classList.contains('thumb') || f.classList.contains('rule') || f.classList.contains('made')) return; var c = document.createElement('figcaption'); c.className = 'cap'; c.innerHTML = '<i>' + f.dataset.no + '</i><span></span>'; c.lastChild.textContent = f.dataset.note; f.appendChild(c); });

  // phone: the on-air strip opens the rundown as a sheet
  var lower = document.querySelector('.lower');
  var lw = { n: lower.querySelector('.lw-n'), t: lower.querySelector('.lw-t'), c: lower.querySelector('.lw-c'), bar: lower.querySelector('.lw-bar span') };
  function closeSheet() { document.body.classList.remove('sheet'); lower.setAttribute('aria-expanded', 'false'); }
  lower.addEventListener('click', function () { var o = document.body.classList.toggle('sheet'); lower.setAttribute('aria-expanded', o); });

  // rundown
  var onCh = null;
  function setCh(ch) {
    if (ch === onCh) return; onCh = ch;
    var k = 0;
    lis.forEach(function (li, i) { var d = Math.abs(li.dataset.ch - ch); li.classList.toggle('on', !d); li.style.opacity = [1, .5, .3, .18, .1][Math.min(d, 4)]; if (!d) k = i; });
    requestAnimationFrame(function () { var a = lis[k]; ol.style.transform = 'translateY(' + (-(a.offsetTop + a.offsetHeight / 2)) + 'px)'; });
    count.textContent = ch + ' / ' + last;
    lw.n.textContent = ch; lw.c.textContent = ch + ' / ' + last;
    var li = lis.filter(function (l) { return l.dataset.ch === ch; })[0]; if (li) lw.t.textContent = li.querySelector('span').textContent;
  }
  lis.forEach(function (li) { li.querySelector('button').addEventListener('click', function () { var t = document.querySelector('.hero[data-no="' + li.dataset.ch + '"], .programme [data-no="' + li.dataset.ch + '"]'); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); closeSheet(); }); });
  setCh('00');
  window.addEventListener('resize', function () { var c = onCh; onCh = null; setCh(c); });

  document.addEventListener('langchange', function () { var c = document.querySelector('.hero[data-no="' + onCh + '"], .programme [data-no="' + onCh + '"]'); if (c && window.__cur) note.textContent = window.__cur.dataset.note; else if (c) note.textContent = c.dataset.note; });

  // play head
  function prog() { var h = document.documentElement.scrollHeight - innerHeight; head.style.width = lw.bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; }
  addEventListener('scroll', prog, { passive: true }); prog();

  // film
  var film = document.querySelector('.film');
  if (film) film.addEventListener('click', function () { if (film.classList.contains('on')) return; var v = film.querySelector('video'); film.classList.add('on'); v.controls = true; v.play(); });

  // on air + reveal
  var shots = [].slice.call(document.querySelectorAll('.hero, .programme figure:not(.film)')).filter(function (f) { return f.querySelector('img') && !f.querySelector('video'); });
  var reveal = [].slice.call(document.querySelectorAll('.programme figure:not(.film)'));
  if ('IntersectionObserver' in window) {
    var cur = null;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting || e.target === cur) return;
        cur = e.target; window.__cur = cur; setCh(cur.dataset.no); note.classList.add('swap');
        setTimeout(function () { note.textContent = cur.dataset.note; note.classList.remove('swap'); }, 180);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    items.forEach(function (f) { io.observe(f); });
    var rv = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    reveal.forEach(function (f) { rv.observe(f); });
    // loops play only while on screen
    var vids = [].slice.call(document.querySelectorAll('.programme .vid video, .programme .stepvid'));
    var vo = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }); }, { threshold: .25 });
    if (!reduce) vids.forEach(function (v) { vo.observe(v); });
  } else reveal.forEach(function (f) { f.classList.add('in'); });

  // reticle
  var ret = document.querySelector('.reticle'), lb = ret.querySelector('.lb');
  shots.forEach(function (f, i) {
    f.addEventListener('mouseenter', function () { lb.textContent = f.dataset.no + ' · ' + String(i + 1).padStart(2, '0') + ' / ' + shots.length + '  ' + ({ it: 'apri', ro: 'deschide' }[window.i18nLang ? window.i18nLang() : 'en'] || 'view'); ret.classList.add('show'); });
    f.addEventListener('mouseleave', function () { ret.classList.remove('show'); });
  });
  addEventListener('mousemove', function (e) { ret.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; }, { passive: true });

  // viewer
  var vw = document.querySelector('.viewer'), vimg = vw.querySelector('.stage img'), vc = vw.querySelector('.vn .c'), vp = vw.querySelector('.vn p'), rail = vw.querySelector('.rail'), at = 0, back = null;
  shots.forEach(function (f, i) { var t = document.createElement('img'); t.src = f.querySelector('img').currentSrc || f.querySelector('img').src; t.alt = ''; t.loading = 'lazy'; t.addEventListener('click', function () { show(i); }); rail.appendChild(t); });
  function show(i) {
    at = (i + shots.length) % shots.length; var f = shots[at], im = f.querySelector('img');
    vimg.src = im.getAttribute('src'); vimg.alt = im.alt; vc.textContent = String(at + 1).padStart(2, '0') + ' / ' + shots.length; vp.textContent = f.dataset.note;
    [].forEach.call(rail.children, function (t, k) { t.classList.toggle('on', k === at); if (k === at) t.scrollIntoView({ block: 'nearest' }); });
  }
  function open(i) { back = document.activeElement; show(i); vw.classList.add('open'); document.body.style.overflow = 'hidden'; vw.querySelector('.x').focus(); }
  function close() { vw.classList.remove('open'); document.body.style.overflow = ''; if (back) back.focus(); }
  shots.forEach(function (f, i) { f.tabIndex = 0; f.addEventListener('click', function () { open(i); }); f.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(i); }); });
  vw.querySelector('.x').addEventListener('click', close);
  vw.querySelector('.pv').addEventListener('click', function () { show(at - 1); });
  vw.querySelector('.nx').addEventListener('click', function () { show(at + 1); });
  vw.addEventListener('click', function (e) { if (e.target.classList.contains('stage')) close(); });
  addEventListener('keydown', function (e) { if (!vw.classList.contains('open')) return; if (e.key === 'Escape') close();
    if (e.key === 'Tab') { var f = [].slice.call(vw.querySelectorAll('button')); var i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
  var x0 = null; vw.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  vw.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1)); x0 = null; });
})();
