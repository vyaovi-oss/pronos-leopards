/* =========================================================
   CONFIG : c'est la SEULE partie à modifier
   ========================================================= */
var CONFIG = {
  code: "FAPRONO",   // code promo 1xBet RDC
  lien: "https://reffpa.com/L?tag=d_6513264m_97c_&site=6513264&ad=97",  // lien affilié dédié à ce site
  googleId: "GTM-59JJBSLR",      // ID Google (G-XXXXXXX ou GTM-XXXXXXX) – laisser vide pour l'instant
  banniereOrdi: "/img/banniere-ordi.gif",
  banniereMobile: "/img/banniere-mobile.gif",
  whatsapp: "https://whatsapp.com/channel/0029Vb8ndj9GufIrQJ6QW42e"  // lien de la chaîne WhatsApp (laisser vide pour cacher les boutons)
};
/* ========================================================= */

(function () {
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function txt(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function suivre(nom) { if (window.gtag) window.gtag("event", nom, { page: location.pathname }); }

  // 1. Code promo partout où il y a data-code
  $$("[data-code]").forEach(function (el) { el.textContent = CONFIG.code; });

  // 2. Liens affiliés (data-aff)
  $$("a[data-aff]").forEach(function (a) {
    a.href = CONFIG.lien;
    a.target = "_blank";
    a.rel = "sponsored nofollow noopener";
    a.addEventListener("click", function () { suivre("clic_affilie"); });
  });

  // 3. Boutons copier (data-copier)
  $$("[data-copier]").forEach(function (b) {
    b.addEventListener("click", function () {
      var fini = function () {
        var avant = b.textContent;
        b.textContent = "Code copié ✓";
        setTimeout(function () { b.textContent = avant; }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(CONFIG.code).then(fini, fini);
      else fini();
      suivre("copie_code");
    });
  });

  // 4. Bannières : placées partout où il y a <div class="pub"></div>
  //    (dans la colonne de droite, "pub-petite" = toujours la petite bannière)
  function banniere(zone) {
    var petite = zone.classList.contains("pub-petite");
    zone.innerHTML =
      '<a href="' + txt(CONFIG.lien) + '" target="_blank" rel="sponsored nofollow noopener">' +
      (petite
        ? '<img src="' + txt(CONFIG.banniereMobile) + '" alt="1xBet RDC – code promo ' + txt(CONFIG.code) + '" loading="lazy">'
        : '<picture><source media="(max-width:700px)" srcset="' + txt(CONFIG.banniereMobile) + '">' +
          '<img src="' + txt(CONFIG.banniereOrdi) + '" alt="1xBet RDC – code promo ' + txt(CONFIG.code) + '" loading="lazy"></picture>') +
      "</a><small>Publicité · 18+</small>";
    zone.querySelector("img").onerror = function () { zone.innerHTML = ""; };
    zone.querySelector("a").addEventListener("click", function () { suivre("clic_banniere"); });
  }
  $$(".pub").forEach(banniere);

  // 4 bis. Chaîne WhatsApp : bloc dans la colonne + bouton flottant
  if (CONFIG.whatsapp) {
    var ico = '<svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.8 1.2 3.2 1.4 3.5 2.4 3.6 5.8 5c2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.5s.3-1.4.2-1.5-.2-.3-.5-.4z"/></svg>';
    var col = document.querySelector(".colonne .ticket");
    if (col) {
      var b = document.createElement("a");
      b.className = "wa-bloc"; b.href = CONFIG.whatsapp; b.target = "_blank"; b.rel = "noopener";
      b.innerHTML = ico + "<span><b>Rejoindre la chaîne WhatsApp</b><br>Pronos et actu des Léopards chaque jour</span>";
      b.addEventListener("click", function () { suivre("clic_whatsapp"); });
      col.parentNode.insertBefore(b, col.nextSibling);
    }
    var f = document.createElement("a");
    f.className = "wa-flottant"; f.href = CONFIG.whatsapp; f.target = "_blank"; f.rel = "noopener";
    f.setAttribute("aria-label", "Rejoindre la chaîne WhatsApp");
    f.innerHTML = ico + "<span>Chaîne WhatsApp</span>";
    f.addEventListener("click", function () { suivre("clic_whatsapp"); });
    document.body.appendChild(f);
  }

  // 5. Menu mobile
  var mb = document.querySelector(".menu-btn");
  if (mb) mb.addEventListener("click", function () { document.querySelector(".entete").classList.toggle("ouvert"); });

  // 6. Année du pied de page
  $$("[data-annee]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // 7. Contenus du panneau /admin (data/site.json)
  var conteneurs = $$("[data-liste]");
  if (conteneurs.length) {
    fetch("/data/site.json?v=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (d) { conteneurs.forEach(function (c) { afficher(c, d || {}); }); })
      .catch(function () { conteneurs.forEach(function (c) { afficher(c, {}); }); });
  }

  function videMsg(c, msg) { c.innerHTML = '<p class="vide">' + msg + "</p>"; }

  function afficher(c, d) {
    var type = c.getAttribute("data-liste");
    var max = parseInt(c.getAttribute("data-max") || "0", 10);

    if (type === "pronostics") {
      var liste = d.pronostics || [];
      var dessiner = function (l) {
        if (max) l = l.slice(0, max);
        if (!l.length) return videMsg(c, "Les prochains pronostics arrivent bientôt.");
        c.innerHTML = '<ul class="pronos">' + l.map(function (p, i) {
          return (i > 0 && i % 3 === 0 ? '<li class="pub-li"><div class="pub"></div></li>' : "") + "<li>" +
            '<div class="quand">' + txt(p.date) + "<br>" + txt(p.competition) + "</div>" +
            '<div class="affiche">' + txt(p.match) + "</div>" +
            '<div class="choix">' + txt(p.choix) + (p.cote ? " <small>· cote " + txt(p.cote) + "</small>" : "") + "</div>" +
            '<p class="pourquoi">' + txt(p.analyse) + "</p></li>";
        }).join("") + "</ul>";
        c.querySelectorAll(".pub").forEach(banniere);
      };
      var zf = document.querySelector("[data-filtres]");
      if (zf && liste.length) {
        var comps = [];
        liste.forEach(function (p) { if (p.competition && comps.indexOf(p.competition) < 0) comps.push(p.competition); });
        zf.innerHTML = ['<button class="actif" data-f="">Tout</button>'].concat(comps.map(function (x) {
          return '<button data-f="' + txt(x) + '">' + txt(x) + "</button>";
        })).join("");
        $$("[data-filtres] button").forEach(function (b) {
          b.onclick = function () {
            $$("[data-filtres] button").forEach(function (o) { o.classList.remove("actif"); });
            b.classList.add("actif");
            var f = b.getAttribute("data-f");
            dessiner(f ? liste.filter(function (p) { return p.competition === f; }) : liste);
          };
        });
      }
      dessiner(liste);
      return;
    }

    // Tableaux simples
    var tables = {
      "leopards-avenir": { src: "leopards", filtre: function (m) { return !m.score; },
        cols: [["date", "Date"], ["match", "Match"], ["competition", "Compétition"], ["lieu", "Lieu"]],
        vide: "Le prochain match des Léopards sera ajouté ici." },
      "leopards-resultats": { src: "leopards", filtre: function (m) { return !!m.score; },
        cols: [["date", "Date"], ["match", "Match"], ["score", "Score"], ["competition", "Compétition"]],
        vide: "Les résultats seront ajoutés ici." },
      "diaspora": { src: "diaspora", cols: [["joueur", "Joueur"], ["club", "Club"], ["championnat", "Championnat"], ["actu", "Dernière actu"]],
        vide: "La liste des joueurs arrive bientôt." },
      "linafoot": { src: "linafoot", cols: [["journee", "Journée"], ["match", "Match"], ["score", "Score"]],
        vide: "Les résultats de la Linafoot arrivent bientôt." }
    };
    var t = tables[type];
    if (!t) return;
    var lignes = (d[t.src] || []).filter(t.filtre || function () { return true; });
    if (max) lignes = lignes.slice(0, max);
    if (!lignes.length) return videMsg(c, t.vide);
    c.innerHTML = '<div class="defile"><table class="tableau"><thead><tr>' +
      t.cols.map(function (k) { return "<th>" + k[1] + "</th>"; }).join("") + "</tr></thead><tbody>" +
      lignes.map(function (l) {
        return "<tr>" + t.cols.map(function (k) { return "<td>" + txt(l[k[0]]) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
  }

  // 8. Google (seulement si googleId est rempli)
  if (CONFIG.googleId) {
    var gtm = CONFIG.googleId.indexOf("GTM-") === 0;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    if (gtm) window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    else { window.gtag("js", new Date()); window.gtag("config", CONFIG.googleId); }
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/" + (gtm ? "gtm.js" : "gtag/js") + "?id=" + CONFIG.googleId;
    document.head.appendChild(s);
  }
})();
