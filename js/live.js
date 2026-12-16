/* NOMADANAID · live feed origin.
   Change these two lines when Diana moves: the place she is broadcasting from
   and its time zone (IANA name, e.g. Europe/Rome, Europe/Bucharest, America/Mexico_City). */
var LIVE = { place: 'italy', tz: 'Europe/Rome' };

(function () {
  var fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: LIVE.tz });
  function draw() {
    var t = fmt.format(new Date());
    document.querySelectorAll('.tc').forEach(function (el) {
      el.textContent = 'live from ' + LIVE.place + ' · ' + t;
      el.setAttribute('aria-label', 'Live from ' + LIVE.place + ', local time ' + t);
      el.removeAttribute('aria-hidden');
    });
  }
  draw();
  setInterval(draw, 15000);
})();
