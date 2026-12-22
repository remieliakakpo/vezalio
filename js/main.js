/* Vezalio : script principal du site (menu, thème, monnaie, paiement, offre sur mesure).
   Aucune clé ni mot de passe ici. Ce fichier est public. */
(function () {
  'use strict';

  // ===================== PAIEMENT =====================
  // Affiché seulement après un clic sur le moyen de paiement.
  // INTERAC : À COMPLÉTER. Mettez entre les guillemets l'email (ou le numéro) qui reçoit
  // les virements Interac, et le nom du titulaire du compte.
  // Tant que c'est vide, la page invite le client à demander les coordonnées sur WhatsApp.
  var PAIEMENT = {
    interac: { contact: '', titulaire: '' },
    taptap: {
      titulaire: '', // nom exact enregistré sur le compte mobile (demandé par Taptap Send)
      numeros: [
        { operateur: 'Togocel (Mixx by Yas, ex T-Money)', numero: '+228 91 12 75 84' }
      ]
    }
  };
  var EMAIL = 'dg.ouradigi@gmail.com';

  var root = document.documentElement;
  root.classList.add('js');
  function chaque(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  // --- Mode clair / sombre : mémorise le choix, sinon suit le système
  var sombreSysteme = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  var btnTheme = document.querySelector('.theme-btn');
  if (btnTheme) btnTheme.addEventListener('click', function () {
    var actuel = root.getAttribute('data-theme') || (sombreSysteme.matches ? 'dark' : 'light');
    var nouveau = actuel === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', nouveau);
    try { localStorage.setItem('vezalio-theme', nouveau); } catch (e) {}
  });

  // --- Menu mobile
  // (se ferme avec Échap, en touchant ailleurs, ou en choisissant une rubrique)
  var btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu-mobile');
  function etatMenu(ouvert) {
    menu.classList.toggle('ouvert', ouvert);
    btn.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
    btn.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
  }
  if (btn && menu) {
    btn.addEventListener('click', function () { etatMenu(!menu.classList.contains('ouvert')); });
    Array.prototype.forEach.call(menu.querySelectorAll('a'), function (a) { a.addEventListener('click', function () { etatMenu(false); }); });
    document.addEventListener('keydown', function (e) { if ((e.key === 'Escape' || e.key === 'Esc') && menu.classList.contains('ouvert')) { etatMenu(false); btn.focus(); } });
    document.addEventListener('click', function (e) { if (menu.classList.contains('ouvert') && !menu.contains(e.target) && !btn.contains(e.target)) etatMenu(false); });
  }

  // --- Apparition des blocs au défilement
  var blocs = document.querySelectorAll('.revele');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    blocs.forEach(function (b) { io.observe(b); });
  } else { blocs.forEach(function (b) { b.classList.add('vu'); }); }

  // --- Menu : rubrique active (pastille jaune qui glisse) + barre de progression
  var entete = document.querySelector('.entete');
  var barre = document.querySelector('.progression span');
  var liens = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var indic = document.querySelector('.nav .indic');
  var sections = liens.map(function (a) { return document.getElementById((a.getAttribute('href') || '').slice(1)); });
  var contact = document.getElementById('contact');
  function placerIndic(a) {
    if (!indic) return;
    if (!a) { indic.style.opacity = 0; return; }
    indic.style.opacity = 1; indic.style.width = a.offsetWidth + 'px';
    indic.style.transform = 'translateX(' + a.offsetLeft + 'px)';
  }
  var enAttente = false;
  function majDefilement() {
    enAttente = false;
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    if (entete) entete.classList.toggle('defile', y > 40);
    if (barre) barre.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    var actif = null;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < window.innerHeight * 0.4) actif = liens[i]; });
    if (actif && contact && contact.getBoundingClientRect().top < window.innerHeight * 0.4) actif = null;
    liens.forEach(function (a) { a.classList.toggle('actif', a === actif); });
    placerIndic(actif);
  }
  // une seule mise à jour par image affichée (défilement plus fluide sur téléphone)
  function demander() { if (!enAttente) { enAttente = true; (window.requestAnimationFrame || setTimeout)(majDefilement); } }
  window.addEventListener('scroll', demander, { passive: true });
  window.addEventListener('resize', demander);
  majDefilement();



  // ===================== PARTIE LUDIQUE =====================
  // Rien ne bouge si le visiteur a demandé moins d'animations sur son appareil.
  var calme = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var cadre = document.querySelector('.cadre');

  // --- Quelques points qui scintillent doucement (moins nombreux sur téléphone)
  var ciel = document.querySelector('.ciel');
  for (var i = 0, nb = window.innerWidth < 700 ? 3 : 6; ciel && i < nb; i++) {
    var et = document.createElement('span');
    et.className = 'etoile' + (i % 3 === 0 ? ' bl' : '');
    et.style.left = (i % 2 ? 80 + Math.random() * 18 : 2 + Math.random() * 18) + '%'; // sur les côtés, jamais derrière le texte
    et.style.top = (Math.random() * 100) + '%';
    et.style.setProperty('--t', (2 + Math.random() * 3).toFixed(2) + 's');
    et.style.setProperty('--dl', (-Math.random() * 4).toFixed(2) + 's');
    ciel.appendChild(et);
  }

  // --- Les points s'allument autour de la souris (ou du doigt) et les éléments flottants la suivent un peu
  if (cadre && !calme) {
    var calques = Array.prototype.slice.call(cadre.querySelectorAll('[data-prof]')), prevu = false, px = 0, py = 0;
    var bouge = function () {
      prevu = false;
      var r = cadre.getBoundingClientRect(), x = px - r.left, y = py - r.top;
      cadre.style.setProperty('--mx', x + 'px'); cadre.style.setProperty('--my', y + 'px');
      if (window.innerWidth < 1100) return;
      calques.forEach(function (c) {
        var p = +c.getAttribute('data-prof');
        c.style.transform = 'translate(' + ((x / r.width - .5) * -p).toFixed(1) + 'px,' + ((y / r.height - .5) * -p).toFixed(1) + 'px)';
      });
    };
    cadre.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; if (!prevu) { prevu = true; requestAnimationFrame(bouge); } });
  }

  // --- Animations en pause quand le bloc n'est plus à l'écran (économise la batterie)
  if ('IntersectionObserver' in window) {
    var veille = new IntersectionObserver(function (l) { l.forEach(function (e) { e.target.classList.toggle('pause', !e.isIntersecting); }); });
    chaque('.vivant', function (b) { veille.observe(b); });
  }

  // --- Petits carrés qui jaillissent d'un bouton
  function jaillir(el) {
    if (calme || !el.animate) return;
    var r = el.getBoundingClientRect(), couleurs = ['#FFB703', '#1D4ED8', '#FFD66B'];
    for (var n = 0; n < 14; n++) (function (n) {
      var s = document.createElement('i'), a = Math.PI * 2 * n / 14, d = 45 + Math.random() * 55;
      s.className = 'jet'; s.style.background = couleurs[n % 3];
      s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
      document.body.appendChild(s);
      s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d * 1.5 + 'px,' + Math.sin(a) * d + 'px) rotate(200deg) scale(.2)', opacity: 0 }],
        { duration: 700, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = function () { s.remove(); };
    })(n);
  }

  // --- Essai de miniature : titre, nom et couleurs changent en direct (rien n'est envoyé ni enregistré)
  var kit = document.getElementById('kit'), champTitre = document.getElementById('essai-titre'), champNom = document.getElementById('essai-nom');
  if (kit && champTitre && champNom) {
    var IDEES = ['Mon plus gros raté', 'J\'ai tout quitté', 'La vérité sur mon métier', 'Ce que personne ne dit', '7 jours sans téléphone', 'Mon premier client', 'Pourquoi j\'ai dit non'];
    var idee = -1;
    var dessiner = function () {
      var t = champTitre.value.trim() || champTitre.placeholder, b = document.getElementById('kit-titre'), s = document.getElementById('kit-short');
      b.textContent = t; b.classList.toggle('long', t.length > 18);
      // le dernier mot est surligné, comme un sous-titre de short
      var k = t.lastIndexOf(' '), m = document.createElement('i');
      s.textContent = k > 0 ? t.slice(0, k + 1) : ''; m.textContent = t.slice(k + 1); s.appendChild(m); s.classList.toggle('long', t.length > 18);
      document.getElementById('kit-nom').textContent = champNom.value.trim() || champNom.placeholder;
    };
    var sauter = function () { kit.classList.remove('saute'); void kit.offsetWidth; kit.classList.add('saute'); };
    champTitre.addEventListener('input', dessiner); champNom.addEventListener('input', dessiner);
    chaque('.palettes button', function (b) {
      b.addEventListener('click', function () {
        chaque('.palettes button', function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        kit.setAttribute('data-palette', b.getAttribute('data-palette')); sauter();
      });
    });
    document.getElementById('essai-idee').addEventListener('click', function () {
      idee = (idee + 1) % IDEES.length; champTitre.value = IDEES[idee]; dessiner(); sauter(); jaillir(this);
    });
  }

  // --- Halo qui suit la souris sur les cartes
  chaque('.carte', function (c) {
    c.addEventListener('pointermove', function (ev) { var b = c.getBoundingClientRect(); c.style.setProperty('--mx', (ev.clientX - b.left) + 'px'); c.style.setProperty('--my', (ev.clientY - b.top) + 'px'); });
  });


  // --- Monnaie du visiteur : FCFA pour les pays de l'UEMOA, dollars canadiens au Canada, euros ailleurs
  // 1) estimation immédiate par le fuseau horaire de l'appareil
  // 2) confirmation par le pays de l'adresse IP (service gratuit, sans clé)
  // 3) si rien ne marche : euros. Tester avec ?zone=fcfa, ?zone=cad ou ?zone=eur dans l'adresse.
  // Le pays est gardé 7 jours sur l'appareil : un seul appel par visiteur et par semaine,
  // sans cookie, sans envoyer l'adresse de la page (no-referrer) et abandonné après 3 secondes.
  var UEMOA = ['TG','BJ','BF','CI','GW','ML','NE','SN'];
  var FUSEAUX_UEMOA = ['Africa/Lome','Africa/Porto-Novo','Africa/Ouagadougou','Africa/Abidjan','Africa/Bissau','Africa/Bamako','Africa/Niamey','Africa/Dakar'];
  var FUSEAUX_CANADA = ['America/Toronto','America/Montreal','America/Vancouver','America/Edmonton','America/Winnipeg','America/Halifax','America/Regina','America/St_Johns','America/Moncton','America/Whitehorse','America/Yellowknife','America/Iqaluit'];
  function zoneDuPays(c) { return UEMOA.indexOf(c) > -1 ? 'fcfa' : (c === 'CA' ? 'cad' : 'eur'); }
  function zoneDuFuseau(f) { return FUSEAUX_UEMOA.indexOf(f) > -1 ? 'fcfa' : (FUSEAUX_CANADA.indexOf(f) > -1 ? 'cad' : 'eur'); }
  var zoneActuelle = 'eur', paysVisiteur = '';
  function appliquerZone(z, anim) {
    zoneActuelle = z === 'fcfa' || z === 'cad' ? z : 'eur';
    chaque('[data-fcfa]', function (el) {
      var t = el.getAttribute('data-' + zoneActuelle) || el.getAttribute('data-eur');
      if (!t || el.textContent === t) return;
      el.textContent = t;
      if (anim) { el.classList.remove('prix-change'); void el.offsetWidth; el.classList.add('prix-change'); }
    });
  }
  var forcee = (location.search.match(/[?&]zone=(fcfa|cad|eur)/) || [])[1];
  if (forcee) { appliquerZone(forcee, false); }
  else {
    var fuseau = ''; try { fuseau = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    appliquerZone(zoneDuFuseau(fuseau), false);
    var CLE_PAYS = 'vezalio-pays', DUREE = 7 * 24 * 3600 * 1000;
    function codeValide(c) { return typeof c === 'string' && /^[A-Za-z]{2}$/.test(c) ? c.toUpperCase() : ''; }
    var memo = '';
    try { var m = JSON.parse(localStorage.getItem(CLE_PAYS) || 'null'); if (m && Date.now() - m.t < DUREE) memo = codeValide(m.c); } catch (e) {}
    function selonPays(code, garder) {
      code = codeValide(code); if (!code) return;
      paysVisiteur = code;
      appliquerZone(zoneDuPays(code), true);
      if (garder) { try { localStorage.setItem(CLE_PAYS, JSON.stringify({ c: code, t: Date.now() })); } catch (e) {} }
    }
    function chercher(url, lire) {
      var ctl = window.AbortController ? new AbortController() : null;
      var minuterie = setTimeout(function () { if (ctl) ctl.abort(); }, 3000);
      var options = { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' };
      if (ctl) options.signal = ctl.signal;
      return fetch(url, options)
        .then(function (r) { clearTimeout(minuterie); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (d) { var c = codeValide(d && lire(d)); if (!c) throw new Error('pays inconnu'); return c; },
              function (err) { clearTimeout(minuterie); throw err; });
    }
    if (memo) selonPays(memo, false);
    else if (window.fetch && window.JSON) {
      chercher('https://get.geojs.io/v1/ip/country.json', function (d) { return d.country; })
        .catch(function () { return chercher('https://ipapi.co/json/', function (d) { return d.country_code; }); })
        .then(function (c) { selonPays(c, true); })
        .catch(function () { /* on garde l'estimation par fuseau, sinon euros */ });
    }
  }

  // --- Messages WhatsApp et email : le texte est rédigé pour le visiteur.
  // Rien n'est envoyé à un serveur : le texte est nettoyé (caractères invisibles retirés,
  // longueur limitée) puis encodé dans le lien WhatsApp. Il n'est jamais injecté dans la page.
  var NUMERO_WHATSAPP = '22898000493';
  function propre(valeur, max) {
    return String(valeur || '')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '')
      .replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n')
      .trim().slice(0, max);
  }
  function ouvrir(url) {
    var w = null;
    try { w = window.open(url, '_blank'); } catch (e) {}
    if (w) { try { w.opener = null; } catch (e) {} } else { window.location.href = url; } // fenêtre bloquée : on ouvre dans l'onglet
  }
  function libelleZone() {
    var noms = { fcfa: 'Afrique de l\'Ouest (FCFA)', cad: 'Canada (dollars canadiens)', eur: 'International (euros)' };
    return noms[zoneActuelle] + (paysVisiteur ? ' - pays : ' + paysVisiteur : '');
  }
  function lienWhatsApp(texte) { return 'https://wa.me/' + NUMERO_WHATSAPP + '?text=' + encodeURIComponent(texte); }
  var dernierEnvoi = 0;
  // --- Copier un texte, avec confirmation sur le bouton
  function copier(texte, bouton) {
    var libelle = bouton.getAttribute('data-libelle') || bouton.textContent;
    bouton.setAttribute('data-libelle', libelle);
    function fini(ok) {
      bouton.textContent = ok ? 'Copié' : 'Copie impossible';
      if (ok) jaillir(bouton);
      setTimeout(function () { bouton.textContent = libelle; }, 2000);
    }
    function secours() {
      var z = document.createElement('textarea'), ok = false;
      z.value = texte; z.style.position = 'fixed'; z.style.opacity = '0';
      document.body.appendChild(z); z.select();
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(z); bouton.focus(); fini(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(function () { fini(true); }, secours);
    else secours();
  }

  // --- « Choisir ce pack » : le message WhatsApp contient le prix que le visiteur a sous les yeux
  chaque('[data-pack]', function (a) {
    a.addEventListener('click', function () {
      jaillir(a);
      var prix = a.parentNode.querySelector('.montant');
      a.href = lienWhatsApp('Bonjour Vezalio, je suis intéressé(e) par le pack ' + a.getAttribute('data-pack') + ', à ' +
        prix.textContent.replace(/\s+/g, ' ').trim() + '.\n\nMa chaîne : ');
    });
  });

  // --- Paiement : les coordonnées sont ajoutées à la page seulement après le clic
  var coord = document.getElementById('coordonnees');
  function creer(balise, classe, texte) { var e = document.createElement(balise); if (classe) e.className = classe; if (texte) e.textContent = texte; return e; }
  function lignePaiement(titre, valeur, aCopier) {
    var l = creer('div', 'ligne-paie'), g = creer('span', '', titre), b = creer('button', 'copier', 'Copier');
    g.appendChild(creer('b', '', valeur));
    b.type = 'button'; b.setAttribute('aria-label', 'Copier ' + valeur);
    b.addEventListener('click', function () { copier(aCopier, b); });
    l.appendChild(g); l.appendChild(b); coord.appendChild(l);
  }
  function boutonWhatsApp(libelle, texte) {
    var a = creer('a', 'btn btn-whatsapp', libelle);
    a.href = lienWhatsApp(texte); a.target = '_blank'; a.rel = 'noopener noreferrer'; coord.appendChild(a);
  }
  function afficherPaiement(moyen) {
    coord.textContent = '';
    if (moyen === 'interac' && !PAIEMENT.interac.contact) {
      coord.appendChild(creer('p', '', 'Nous vous envoyons les coordonnées Interac avec la confirmation de votre pack.'));
      boutonWhatsApp('Demander les coordonnées', 'Bonjour Vezalio, je souhaite payer mon pack par virement Interac. Pouvez-vous m\'envoyer les coordonnées ?');
    } else {
      var infos = PAIEMENT[moyen];
      if (moyen === 'interac') {
        coord.appendChild(creer('p', '', 'Dans l\'application de votre banque, choisissez Virement Interac et envoyez le montant convenu à :'));
        lignePaiement('Interac', infos.contact, infos.contact);
      } else {
        coord.appendChild(creer('p', '', 'Dans l\'application Taptap Send, choisissez le Togo, puis envoyez le montant convenu à ce numéro :'));
        infos.numeros.forEach(function (n) { lignePaiement(n.operateur, n.numero, n.numero.replace(/\s/g, '')); });
      }
      if (infos.titulaire) lignePaiement('Au nom de', infos.titulaire, infos.titulaire);
      boutonWhatsApp('Envoyer mon reçu', 'Bonjour Vezalio, je viens de payer mon pack par ' + (moyen === 'interac' ? 'Interac' : 'Taptap Send') + '. Voici le reçu :\n\nPack : \nMa chaîne : ');
    }
    coord.hidden = false;
  }
  if (coord) chaque('[data-paiement]', function (b) {
    b.addEventListener('click', function () {
      var ouvert = b.getAttribute('aria-expanded') === 'true';
      chaque('[data-paiement]', function (x) { x.setAttribute('aria-expanded', 'false'); });
      if (ouvert) { coord.hidden = true; coord.textContent = ''; return; }
      b.setAttribute('aria-expanded', 'true');
      afficherPaiement(b.getAttribute('data-paiement'));
    });
  });

  // --- Offre sur mesure : ouvre l'email ou WhatsApp avec la demande déjà rédigée (rien n'est stocké)
  var formBoost = document.getElementById('form-boost');
  if (formBoost) {
    var canal = 'email', demandeBoost = '';
    chaque('#form-boost [name="canal"]', function (b) { b.addEventListener('click', function () { canal = b.value; }); });
    document.getElementById('copier-boost').addEventListener('click', function () { copier(demandeBoost, this); });
    formBoost.addEventListener('submit', function (e) {
      e.preventDefault();
      if (e.submitter && e.submitter.value) canal = e.submitter.value;
      var champs = formBoost.elements, premier = null;
      var nom = propre(champs.nom.value, 80).replace(/\n/g, ' '), chaine = propre(champs.chaine.value, 150).replace(/\n/g, ' ');
      [[champs.nom, nom], [champs.chaine, chaine]].forEach(function (c) {
        if (c[1].length < 2) { c[0].setAttribute('aria-invalid', 'true'); premier = premier || c[0]; } else c[0].removeAttribute('aria-invalid');
      });
      document.getElementById('erreur-boost').hidden = !premier;
      if (premier) { premier.focus(); return; }
      if (Date.now() - dernierEnvoi < 3000) return; // évite les doubles clics
      dernierEnvoi = Date.now();
      var besoins = Array.prototype.filter.call(formBoost.querySelectorAll('[name="besoin"]'), function (c) { return c.checked; }).map(function (c) { return c.value; });
      var message = propre(champs.message.value, 600);
      var lignes = ['Bonjour Vezalio, je souhaite une offre sur mesure pour ma chaîne.', '', 'Nom : ' + nom, 'Chaîne : ' + chaine,
        'Plateforme : ' + champs.plateforme.value, 'Abonnés : ' + champs.abonnes.value, 'Monétisée : ' + champs.monetisee.value];
      if (besoins.length) lignes.push('Besoins : ' + besoins.join(', '));
      lignes.push('Zone : ' + libelleZone());
      if (message) lignes.push('', 'Ma situation : ' + message);
      demandeBoost = lignes.join('\n');
      if (canal === 'whatsapp') { ouvrir(lienWhatsApp(demandeBoost)); return; }
      document.getElementById('suite-boost').hidden = false;
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Offre sur mesure : ' + chaine) +
        '&body=' + encodeURIComponent(lignes.join('\r\n').replace(/\r?\n/g, '\r\n'));
    });
  }

  var annee = document.getElementById('annee');
  if (annee) annee.textContent = String(new Date().getFullYear());
})();
