/* NOMADANAID · live feed origin.
   Change these lines when Diana moves: the place she is broadcasting from, in each language,
   and its time zone (IANA name, e.g. Europe/Rome, Europe/Bucharest, America/Mexico_City). */
var LIVE = { tz: 'Europe/Rome',
  place: { en: 'live from italy', it: "in diretta dall'italia", ro: 'live din italia' } };

(function () {
  var fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: LIVE.tz });
  function draw() {
    var t = fmt.format(new Date());
    document.querySelectorAll('.tc').forEach(function (el) {
      var lang = window.i18nLang ? window.i18nLang() : 'en';
      var label = LIVE.place[lang] || LIVE.place.en;
      el.textContent = label + ' · ' + t;
      el.__en = label + ' · ' + t;
      el.setAttribute('aria-label', label + ', ' + t);
      el.removeAttribute('aria-hidden');
    });
  }
  window.liveDraw = draw;
  draw();
  setInterval(draw, 15000);
})();
