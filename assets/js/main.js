/* CAPEDS — interactions et mouvement.
   Regle : la page reste lisible et complete sans JavaScript.
   Le script n'ajoute que du mouvement et des reperes de lecture. */
(function () {
  'use strict';

  /* ---------- Ecran de demarrage ----------
     Il n'attend que ce qui se voit a la premiere seconde : le logo et
     le fond du premier volet. Tout le reste du carrousel se charge
     derriere, pendant que le visiteur lit. Un temps minimum empeche
     l'ecran de clignoter, un temps maximum l'empeche de retenir. */
  (function demarrage() {
    var ecran = document.getElementById('demarrage');
    if (!ecran || document.documentElement.getAttribute('data-demarrage') !== 'on') { return; }

    var jauge = document.getElementById('demarrage-jauge');
    var valeur = document.getElementById('demarrage-valeur');
    var essentielles = [
      'assets/img/logo-capeds.jpg',
      'assets/img/photos/hero-accueil.jpg'
    ];
    var ensuite = [
      'assets/img/photos/protection.jpg',
      'assets/img/photos/soins.jpg',
      'assets/img/photos/ecole.jpg',
      'assets/img/photos/marche.jpg',
      'assets/img/photos/groupe.jpg'
    ];
    var MINI = 300;
    var MAXI = 2000;
    var debut = Date.now();
    var faits = 0;
    var ferme = false;
    var butoir = window.setTimeout(fermer, MAXI);

    function charger(src, quand) {
      var dejaDit = false;
      function uneFois() { if (dejaDit) { return; } dejaDit = true; quand(); }
      var image = new Image();
      image.onload = uneFois;
      image.onerror = uneFois;          // une image absente ne bloque jamais
      image.src = src;
      if (image.complete) { uneFois(); } // deja en cache
    }

    var cible = 0.04;
    var affiche = 0;
    function peindre() {
      affiche += (cible - affiche) * 0.11;
      if (cible - affiche < 0.004) { affiche = cible; }
      if (jauge) { jauge.style.transform = 'scaleX(' + affiche + ')'; }
      if (valeur) { valeur.textContent = Math.round(affiche * 100) + '\u00a0%'; }
      if (affiche < 1) { window.requestAnimationFrame(peindre); }
    }
    window.requestAnimationFrame(peindre);

    function progresser() {
      faits++;
      cible = Math.max(faits / essentielles.length, 0.04);
      if (faits >= essentielles.length) { fermer(); }
    }

    /* Sortie en un seul palier. L'enchainement precedent empilait trois
       minuteries ; chacune se paie, car le fil principal est occupe au
       demarrage et rend la main en retard. Mesure a l'appui : 320 ms
       demandes devenaient 677 ms reels. Une seule attente, calee sur la
       transition du CSS, tient la promesse. */
    function fermer() {
      if (ferme) { return; }
      ferme = true;
      window.clearTimeout(butoir);
      var reste = Math.max(0, MINI - (Date.now() - debut));
      window.setTimeout(function () {
        cible = 1;
        ecran.setAttribute('data-sortie', 'oui');
        window.setTimeout(function () {
          document.documentElement.removeAttribute('data-demarrage');
          ensuite.forEach(function (src) { charger(src, function () {}); });
        }, 300);
      }, reste);
    }

    essentielles.forEach(function (src) { charger(src, progresser); });
  })();

  var racine = document.documentElement;
  var defilant = document.scrollingElement || racine;
  var sobre = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var entete = document.getElementById('entete');
  var progres = document.getElementById('progres');
  var remonter = document.getElementById('remonter');
  var heroFonds = document.querySelector('.hero__fonds');

  /* Mesure robuste du defilement.
     Certains conteneurs d'affichage (apercus, panneaux, cadres) font
     defiler la page sans alimenter window.scrollY. La position du haut
     du document par rapport au viewport, elle, est toujours juste. */
  function positionDefilement() {
    var parBoite = -document.body.getBoundingClientRect().top;
    if (parBoite > 0.5) { return parBoite; }
    return window.scrollY || defilant.scrollTop || 0;
  }

  function hauteurDefilable() {
    return Math.max(document.body.scrollHeight, racine.scrollHeight) - window.innerHeight;
  }

  /* ---------- En-tete, jauge de lecture, retour en haut, parallaxe ---------- */
  var dernierEtat = null;
  function majDefilement() {
    var y = positionDefilement();

    if (entete) {
      var etat = y > 24 ? 'oui' : 'non';
      if (etat !== dernierEtat) { entete.setAttribute('data-colle', etat); dernierEtat = etat; }
    }
    if (progres) {
      var total = hauteurDefilable();
      progres.style.transform = 'scaleX(' + (total > 0 ? Math.min(y / total, 1) : 0) + ')';
    }
    if (remonter) {
      remonter.setAttribute('data-visible', y > 700 ? 'oui' : 'non');
    }
    if (heroFonds && !sobre) {
      heroFonds.style.transform = 'translate3d(0,' + (Math.min(y, 900) * 0.16) + 'px,0)';
    }
  }

  var derniereY = -1;
  function boucle() {
    if (!document.hidden) {
      var y = Math.round(positionDefilement());
      if (y !== derniereY) { derniereY = y; majDefilement(); }
    }
    window.requestAnimationFrame(boucle);
  }
  majDefilement();
  window.requestAnimationFrame(boucle);
  window.addEventListener('resize', majDefilement, { passive: true });

  if (remonter) {
    remonter.addEventListener('click', function () {
      var haut = document.getElementById('hero') || document.body;
      if (haut.scrollIntoView) { haut.scrollIntoView({ behavior: sobre ? 'auto' : 'smooth', block: 'start' }); }
      window.scrollTo({ top: 0, behavior: sobre ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Carrousel du hero ---------- */
  (function carrousel() {
    var hero = document.getElementById('hero');
    var pile = document.getElementById('pile');
    if (!hero || !pile) { return; }

    var diapos = Array.prototype.slice.call(pile.querySelectorAll('.diapo'));
    var fonds = Array.prototype.slice.call(hero.querySelectorAll('.hero__fond'));
    var onglets = Array.prototype.slice.call(hero.querySelectorAll('.onglet'));
    if (diapos.length < 2) { return; }

    var courant = 0;

    function relancerJauge(onglet) {
      var jauge = onglet.querySelector('.onglet__jauge i');
      if (!jauge) { return; }
      jauge.style.animation = 'none';
      void jauge.offsetWidth;          // force le navigateur a repartir de zero
      jauge.style.animation = '';
    }

    function aller(cible) {
      cible = (cible + diapos.length) % diapos.length;
      if (cible === courant) { return; }
      var ancien = courant;
      courant = cible;

      diapos[ancien].setAttribute('data-sortant', 'oui');
      diapos[ancien].removeAttribute('data-actif');
      window.setTimeout(function () { diapos[ancien].removeAttribute('data-sortant'); }, 650);
      diapos[cible].setAttribute('data-actif', 'oui');

      if (fonds[ancien]) { fonds[ancien].removeAttribute('data-actif'); }
      if (fonds[cible]) { fonds[cible].setAttribute('data-actif', 'oui'); }

      onglets.forEach(function (o, i) {
        var actif = i === cible;
        o.setAttribute('aria-selected', String(actif));
        o.setAttribute('tabindex', actif ? '0' : '-1');
        if (actif) { relancerJauge(o); }
      });

      // Sur petit ecran la barre d'onglets defile : on amene l'actif en vue.
      var liste = onglets[0].parentNode;
      if (liste.scrollWidth > liste.clientWidth + 4 && liste.scrollTo) {
        liste.scrollTo({ left: Math.max(onglets[cible].offsetLeft - 12, 0), behavior: sobre ? 'auto' : 'smooth' });
      }
    }

    onglets.forEach(function (o, i) {
      o.setAttribute('tabindex', i === 0 ? '0' : '-1');
      o.addEventListener('click', function () { aller(i); });
    });

    var precedent = document.getElementById('precedent');
    var suivant = document.getElementById('suivant');
    if (precedent) { precedent.addEventListener('click', function () { aller(courant - 1); }); }
    if (suivant) { suivant.addEventListener('click', function () { aller(courant + 1); }); }

    hero.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { aller(courant + 1); onglets[courant].focus(); }
      else if (e.key === 'ArrowLeft') { aller(courant - 1); onglets[courant].focus(); }
    });

    /* La jauge de l'onglet actif EST le minuteur : quand elle est pleine,
       on passe au volet suivant. La mettre en pause suffit donc a
       suspendre le defilement. */
    hero.addEventListener('animationend', function (e) {
      if (e.animationName !== 'remplir') { return; }
      if (hero.getAttribute('data-pause') === 'oui') { return; }
      if (!e.target.parentNode || e.target.parentNode.parentNode !== onglets[courant]) { return; }
      aller(courant + 1);
    });

    function pause(etat) { hero.setAttribute('data-pause', etat ? 'oui' : 'non'); }
    hero.addEventListener('mouseenter', function () { pause(true); });
    hero.addEventListener('mouseleave', function () { pause(false); });
    hero.addEventListener('focusin', function () { pause(true); });
    hero.addEventListener('focusout', function () { pause(false); });
    document.addEventListener('visibilitychange', function () { pause(document.hidden); });
    pause(false);
  })();

  /* ---------- Menu mobile ---------- */
  var burger = document.getElementById('burger');
  var navigation = document.getElementById('navigation');
  if (burger && navigation) {
    burger.addEventListener('click', function () {
      var ouvert = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!ouvert));
      burger.setAttribute('aria-label', ouvert ? 'Ouvrir le menu' : 'Fermer le menu');
      navigation.setAttribute('data-ouvert', ouvert ? 'non' : 'oui');
    });
    navigation.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Ouvrir le menu');
        navigation.setAttribute('data-ouvert', 'non');
      }
    });
  }

  /* ---------- Onglet de navigation actif selon la section lue ---------- */
  var liens = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"], .sommaire a[href^="#"]'));
  if (liens.length && 'IntersectionObserver' in window) {
    var parSection = {};
    var cibles = [];
    liens.forEach(function (lien) {
      var section = document.querySelector(lien.getAttribute('href'));
      if (section) { parSection[section.id] = lien; cibles.push(section); }
    });
    var veille = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (entree) {
        var lien = parSection[entree.target.id];
        if (!lien || !entree.isIntersecting) { return; }
        liens.forEach(function (l) { l.removeAttribute('data-actif'); });
        lien.setAttribute('data-actif', 'oui');
        // La section lue se marque aussi : son titre se souligne.
        cibles.forEach(function (c) { c.removeAttribute('data-lu'); });
        entree.target.setAttribute('data-lu', 'oui');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    cibles.forEach(function (c) { veille.observe(c); });
  }

  /* ---------- Compteurs ---------- */
  function animerCompteur(element) {
    var cible = parseInt(element.getAttribute('data-valeur'), 10);
    if (isNaN(cible)) { return; }
    if (sobre) { element.textContent = String(cible); return; }
    var duree = 1300;
    var depart = null;
    window.setTimeout(function () { element.dataset.fini = '1'; element.textContent = String(cible); }, duree + 500);
    function pas(temps) {
      if (element.dataset.fini) { return; }
      if (depart === null) { depart = temps; }
      var avance = Math.min((temps - depart) / duree, 1);
      var adouci = 1 - Math.pow(1 - avance, 3);
      element.textContent = String(Math.round(cible * adouci));
      if (avance < 1) { window.requestAnimationFrame(pas); }
    }
    window.requestAnimationFrame(pas);
  }

  /* ---------- Apparitions ---------- */
  var aReveler = Array.prototype.slice.call(document.querySelectorAll('.reveal, .parcours'));

  function reveler(element) {
    if (element.classList.contains('is-in')) { return; }
    element.classList.add('is-in');
    var compteurs = element.querySelectorAll('.compteur');
    for (var i = 0; i < compteurs.length; i++) { animerCompteur(compteurs[i]); }
  }
  function toutReveler() {
    for (var i = 0; i < aReveler.length; i++) { reveler(aReveler[i]); }
  }

  if (!('IntersectionObserver' in window)) {
    toutReveler();
  } else {
    var observateur = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (entree) {
        if (entree.isIntersecting) { reveler(entree.target); observateur.unobserve(entree.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });

    aReveler.forEach(function (element) {
      if (element.getBoundingClientRect().top < window.innerHeight * 0.92) { reveler(element); }
      else { observateur.observe(element); }
    });
    window.setTimeout(toutReveler, 5000);
  }

  /* ---------- Formulaire (maquette, sans envoi) ---------- */
  var formulaire = document.getElementById('formulaire-contact');
  var etat = document.getElementById('etat-formulaire');
  if (formulaire && etat) {
    formulaire.addEventListener('submit', function (e) {
      e.preventDefault();
      var nom = formulaire.elements.nom.value.trim();
      var contact = formulaire.elements.courriel.value.trim();
      var message = formulaire.elements.message.value.trim();
      if (!nom || !contact || !message) {
        etat.setAttribute('data-type', 'erreur');
        etat.textContent = 'Compl\u00e9tez votre nom, un moyen de vous joindre et votre message.';
        return;
      }
      etat.removeAttribute('data-type');
      etat.textContent = 'Maquette\u00a0: le message n\u2019est pas envoy\u00e9. Branchez ce formulaire sur la messagerie du centre.';
    });
  }

  window.__capeds = true;
  racine.setAttribute('data-js', 'oui');
})();
