(function () {
  var mq = window.matchMedia('(min-width: 821px)');
  mq.addEventListener && mq.addEventListener('change', function () { location.reload(); });

  var NAMES = ['Cover', 'Index', 'Wawa', 'Wawa — Results', 'BrandSkin', 'AI Production', 'Claire', 'Contact'];
  var stack = document.getElementById('stack');
  var sections = Array.prototype.slice.call(stack.querySelectorAll('.sp'));
  var K = {};
  sections.forEach(function (s) { if (s.id) K[s.id] = +s.dataset.k; });

  var route = function () {};
  if (mq.matches) {
    var book = document.getElementById('book');
    var cover = sections[0].querySelector('.cov');
    var pages = sections.slice(1).map(function (s) { return s.firstElementChild; });

    function face(side, content) {
      var f = document.createElement('div');
      f.className = 'face ' + side;
      if (content) f.appendChild(content);
      return f;
    }
    var base = document.createElement('div');
    base.className = 'base';
    base.appendChild(face('l', cover.cloneNode(true)));
    book.appendChild(base);

    var leaves = [];
    var count = Math.ceil((pages.length + 1) / 2); // leaf 0 front is the cover
    for (var i = 0; i < count; i++) {
      var leaf = document.createElement('div');
      leaf.className = 'leaf';
      var front = i === 0 ? cover : pages[2 * i - 1];
      var back = pages[2 * i] || null;
      leaf.appendChild(face('f', front));
      leaf.appendChild(face('b', back));
      book.appendChild(leaf);
      leaves.push(leaf);
    }
    stack.remove();

    var MAX = count - 1, k = 0, timer = null;
    var where = document.getElementById('where');
    var prev = document.getElementById('prev'), next = document.getElementById('next');
    function stackZ() { leaves.forEach(function (l, i) { l.style.zIndex = i < k ? i + 1 : 2 * count - i; }); }
    function ui() {
      where.textContent = NAMES[k] + ' — ' + (k + 1) + '/' + (MAX + 1);
      prev.disabled = k === 0; next.disabled = k === MAX;
      var cur = null;
      Object.keys(K).forEach(function (id) { if (K[id] <= k && (cur === null || K[id] >= K[cur])) cur = id; });
      document.querySelectorAll('.bar nav a').forEach(function (a) { a.classList.toggle('on', a.hash.slice(1) === cur && k > 0); });
    }
    function step(d) {
      var nk = k + d; if (nk < 0 || nk > MAX) return;
      var leaf = leaves[d > 0 ? k : k - 1];
      leaf.style.zIndex = 999; leaf.classList.toggle('flip', d > 0);
      k = nk; ui();
      clearTimeout(leaf._t); leaf._t = setTimeout(stackZ, 1000);
    }
    function goTo(t) {
      clearInterval(timer); if (t === k) return;
      timer = setInterval(function () { if (k === t) return clearInterval(timer); step(t > k ? 1 : -1); }, 170);
    }
    stackZ(); ui();
    prev.onclick = function () { clearInterval(timer); step(-1); };
    next.onclick = function () { clearInterval(timer); step(1); };
    var sx = null, swiped = false;
    book.addEventListener('pointerdown', function (e) { sx = e.clientX; swiped = false; });
    book.addEventListener('pointerup', function (e) {
      if (sx !== null && Math.abs(e.clientX - sx) > 50) { swiped = true; clearInterval(timer); step(e.clientX < sx ? 1 : -1); }
      sx = null;
    });
    book.addEventListener('click', function (e) {
      if (swiped || e.target.closest('a')) return;
      var r = book.getBoundingClientRect();
      clearInterval(timer); step(e.clientX > r.left + r.width / 2 ? 1 : -1);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
    route = function () { var h = location.hash.slice(1); if (h in K) goTo(K[h]); };
  } else {
    route = function () { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView({ behavior: 'smooth' }); };
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) { e.preventDefault(); route(); }
  });
  if (location.hash) route();
})();
