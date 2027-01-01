/* NOMADANAID · language switch (EN / IT / RO).
   The English text in the HTML is the source. Each dictionary maps an English string to its translation;
   anything not listed stays in English. The choice is remembered on this device. */
(function () {
  var T = {
    it: {
      'Nomadanaid · Diana Gramada, Creative Director': 'Nomadanaid · Diana Gramada, Direttrice Creativa',
      'work': 'lavori', 'contact': 'contatti',
      'Creative direction for founder-led brands': 'Direzione creativa per brand guidati dai fondatori',
      "whose ads, reels and packaging don't look like one brand.": 'le cui pubblicità, i reel e il packaging non sembrano un unico brand.',
      'One creative director builds the system and makes the content on it,': 'Una sola direttrice creativa costruisce il sistema e ci crea sopra i contenuti,',
      'so the brand holds from the logo to the last reel.': "così il brand regge dal logo all'ultimo reel.",
      'start a visual direction sprint': 'inizia uno sprint di direzione visiva',
      'see the work': 'guarda i lavori',
      'in production': 'in produzione', 'next brand': 'prossimo brand',
      'nerv · ai workflow': 'nerv · workflow ai', 'corporate design · ai workflow': 'corporate design · workflow ai',
      'about me': 'chi sono', 'take': 'prenota', 'your slot': 'il tuo slot',
      'Before design, I coordinated TV productions and designed sets. This is the room I learned in.': 'Prima del design coordinavo produzioni televisive e progettavo scenografie. Questa è la stanza in cui ho imparato.',
      'groups': 'gruppi', 'brands': 'brand', 'agency': 'agenzia', 'systems · ai workflows': 'sistemi · workflow ai', 'ai short film': 'cortometraggio ai',
      'Diana Gramada sits under a single lamp in a dark tiled room, smiling at the viewer.': 'Diana Gramada seduta sotto una sola lampada in una stanza buia piastrellata, sorride a chi guarda.',
      'Take your slot: book a project': 'Prenota il tuo slot: prenota un progetto',
      'control room': 'sala regia', 'thinking': 'ragionamento', 'back to the control room': 'torna alla sala regia', 'take your slot': 'prenota il tuo slot',
      'viewer': 'spettatore', 'open': 'apertura', 'faults': 'difetti', 'book': 'manuale', 'voice': 'voce', 'serum': 'siero', 'birthday': 'compleanno',
      'shop': 'negozio', 'between': 'tra campagne', 'results': 'risultati', 'credits': 'crediti', 'shows': 'show', 'hooks': 'hook',
      'universe': 'universo', 'characters': 'personaggi', 'episode 1': 'episodio 1', 'episode 2': 'episodio 2',
      'A dark tiled room. A wall of old television monitors, four of them live.': 'Una stanza buia piastrellata. Una parete di vecchi televisori, quattro accesi.'
    },
    ro: {
      'Nomadanaid · Diana Gramada, Creative Director': 'Nomadanaid · Diana Gramada, Director de Creație',
      'work': 'proiecte', 'contact': 'contact',
      'Creative direction for founder-led brands': 'Direcție creativă pentru branduri conduse de fondatori',
      "whose ads, reels and packaging don't look like one brand.": 'ale căror reclame, reels și ambalaje nu arată ca un singur brand.',
      'One creative director builds the system and makes the content on it,': 'Un singur director de creație construiește sistemul și creează conținutul pe el,',
      'so the brand holds from the logo to the last reel.': 'ca brandul să rămână același de la logo până la ultimul reel.',
      'start a visual direction sprint': 'începe un sprint de direcție vizuală',
      'see the work': 'vezi proiectele',
      'in production': 'în producție', 'next brand': 'următorul brand',
      'nerv · ai workflow': 'nerv · workflow ai', 'corporate design · ai workflow': 'corporate design · workflow ai',
      'about me': 'despre mine', 'take': 'rezervă-ți', 'your slot': 'locul',
      'Before design, I coordinated TV productions and designed sets. This is the room I learned in.': 'Înainte de design, am coordonat producții TV și am proiectat decoruri. Aceasta e camera în care am învățat.',
      'groups': 'grupuri', 'brands': 'branduri', 'agency': 'agenție', 'systems · ai workflows': 'sisteme · workflow-uri ai', 'ai short film': 'scurtmetraj ai',
      'Diana Gramada sits under a single lamp in a dark tiled room, smiling at the viewer.': 'Diana Gramada stă sub o singură lampă, într-o cameră întunecată cu faianță, și zâmbește.',
      'Take your slot: book a project': 'Rezervă-ți locul: rezervă un proiect',
      'control room': 'regie', 'thinking': 'gândire', 'back to the control room': 'înapoi în regie', 'take your slot': 'rezervă-ți locul',
      'viewer': 'privitorul', 'open': 'deschidere', 'faults': 'probleme', 'book': 'manual', 'voice': 'voce', 'serum': 'ser', 'birthday': 'aniversare',
      'shop': 'magazin', 'between': 'între campanii', 'results': 'rezultate', 'credits': 'credite', 'shows': 'emisiuni', 'hooks': 'hook-uri',
      'universe': 'univers', 'characters': 'personaje', 'episode 1': 'episodul 1', 'episode 2': 'episodul 2',
      'A dark tiled room. A wall of old television monitors, four of them live.': 'O cameră întunecată, cu faianță. Un perete de televizoare vechi, patru dintre ele în emisie.'
    }
  };
  if (window.I18N_EXTRA) ['it', 'ro'].forEach(function (l) {
    var x = window.I18N_EXTRA[l] || {}; for (var k in x) if (!T[l][k]) T[l][k] = x[k];
  });
  var ATTRS = ['alt', 'aria-label', 'title', 'data-sub', 'data-umd', 'data-en', 'data-old', 'data-note'];
  var lang = 'en';
  try { lang = localStorage.getItem('lang') || 'en'; } catch (e) {}
  if (!T[lang]) lang = 'en';

  function one(en) {
    if (T[lang][en]) return T[lang][en];
    var m = /^(\d\d\s)(.+)$/.exec(en);            // "06 the shop" -> "06 " + translation
    if (m && T[lang][m[2]]) return m[1] + T[lang][m[2]];
    return en;
  }
  function tr(en) {
    if (lang === 'en' || !en) return en;
    var whole = one(en); if (whole !== en) return whole;
    if (en.indexOf(' · ') > -1) return en.split(' · ').map(one).join(' · ');   // monitor labels
    return en;
  }
  window.i18nLang = function () { return lang; };

  function apply() {
    document.documentElement.lang = lang;
    if (!document.__titleEn) document.__titleEn = document.title;
    document.title = tr(document.__titleEn);
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { var p = n.parentNode && n.parentNode.nodeName; return (p === 'SCRIPT' || p === 'STYLE') ? 2 : 1; }
    });
    var n;
    while ((n = w.nextNode())) {
      if (n.__en === undefined) { var t = n.nodeValue.trim(); if (!t) continue; n.__en = t; n.__pad = n.nodeValue.split(t); }
      var out = tr(n.__en);
      n.nodeValue = n.__pad[0] + out + (n.__pad[1] || '');
    }
    document.querySelectorAll('[alt],[aria-label],[title],[data-note]').forEach(function (el) {
      ATTRS.forEach(function (a) {
        if (!el.hasAttribute(a)) return;
        var key = 'en' + a.replace(/-/g, '');
        if (el.dataset[key] === undefined) el.dataset[key] = el.getAttribute(a);
        el.setAttribute(a, tr(el.dataset[key]));
      });
    });
    document.querySelectorAll('.lang button').forEach(function (b) {
      var on = b.dataset.lang === lang; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    });
    if (window.liveDraw) window.liveDraw();
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  }

  function set(l) { lang = l; try { localStorage.setItem('lang', l); } catch (e) {} apply(); }
  document.addEventListener('click', function (e) { var b = e.target.closest('.lang button'); if (b) set(b.dataset.lang); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
