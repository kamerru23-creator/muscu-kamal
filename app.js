/* Logique commune aux applis Kamass et PozziPrime (nom et clé de stockage dans program.js).
   Les saisies sont stockées dans localStorage sous STORAGE_KEY, totalement
   séparées du programme (program.js) : modifier le code ne les efface jamais. */
(function () {
  "use strict";

  // Clé définie dans program.js — ne jamais la changer : ce serait perdre les saisies.
  var STORAGE_KEY = PROGRAM.storageKey;

  /* ---------- Stockage ---------- */
  // Structure :
  // { logs:    { "AAAA-MM-JJ": { "s1e1": { name: "Exercice fait", sets: [ {kg:"80", reps:"8"}, … ] } } },
  //   choices: { "s1e1": "Alternative choisie" } }   (exercice utilisé par défaut pour ce créneau)
  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : null;
      if (data && typeof data === "object" && data.logs) {
        data.choices = data.choices || {};
        // Ancien format (tableau de séries sans nom d'exercice) : conversion sans perte
        var names = {};
        Object.keys(PROGRAM.sessions).forEach(function (k) {
          PROGRAM.sessions[k].exercises.forEach(function (ex) { names[ex.id] = ex.name; });
        });
        Object.keys(data.logs).forEach(function (d) {
          Object.keys(data.logs[d]).forEach(function (slot) {
            var v = data.logs[d][slot];
            if (Array.isArray(v)) data.logs[d][slot] = { name: names[slot] || slot, sets: v };
          });
        });
        return data;
      }
    } catch (e) {
      // Données illisibles : on les met de côté avant toute nouvelle écriture
      try { localStorage.setItem(STORAGE_KEY + "-illisible-" + Date.now(), localStorage.getItem(STORAGE_KEY)); } catch (e2) {}
    }
    return { logs: {}, choices: {} };
  }
  var db = load();

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); }
    catch (e) { alert("Impossible d'enregistrer (stockage plein ou bloqué)."); }
  }
  // Demande au navigateur de ne pas purger le stockage
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(function () {});
  }

  /* ---------- Dates ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function todayIndex() { return (new Date().getDay() + 6) % 7; } // Lundi = 0
  var DAYS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
  function fmtDate(key) {
    var p = key.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return DAYS[d.getDay()] + " " + p[2] + "/" + p[1] + "/" + p[0].slice(2);
  }

  /* ---------- Helpers ---------- */
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "cls") n.className = attrs[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function hasValue(set) {
    return set && ((set.kg && set.kg !== "") || (set.reps && set.reps !== "") || (set.sec && set.sec !== ""));
  }
  function setsText(ex, sets) {
    return sets.filter(hasValue).map(function (s) {
      if (ex.timed) return (s.sec || "?") + " s";
      return (s.kg || "?") + " kg × " + (s.reps || "?");
    }).join("  ·  ");
  }
  // Exercice effectivement fait pour un créneau à une date donnée
  function entryOf(date, ex) { var d = db.logs[date]; return d && d[ex.id]; }
  function nameFor(date, ex) {
    var e = entryOf(date, ex);
    return (e && e.name) || db.choices[ex.id] || ex.name;
  }
  // Toutes les séances où cet exercice (par son nom) a des valeurs, plus récentes d'abord
  function historyFor(name) {
    var out = [];
    Object.keys(db.logs).sort().reverse().forEach(function (d) {
      var day = db.logs[d];
      Object.keys(day).forEach(function (slot) {
        var e = day[slot];
        if (e && e.name === name && e.sets && e.sets.some(hasValue)) out.push({ date: d, sets: e.sets });
      });
    });
    return out;
  }
  function isTimedName(name) { return name === "Gainage" || name === "Planche"; }
  function isTimed(ex, name) { return name === ex.name ? !!ex.timed || isTimedName(name) : isTimedName(name); }

  var app = document.getElementById("app");

  /* ---------- Écran d'accueil (semaines défilables) ---------- */
  function keyOf(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseKey(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function mondayOf(d) { var m = new Date(d.getFullYear(), d.getMonth(), d.getDate()); m.setDate(m.getDate() - (m.getDay() + 6) % 7); return m; }
  // Décalage (en semaines) entre la semaine d'une date et la semaine actuelle
  function weekOffsetOf(key) { return Math.round((mondayOf(parseKey(key)) - mondayOf(new Date())) / 6048e5); }
  var MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  function hasSessionData(dateKey, sid) {
    var day = db.logs[dateKey];
    return !!day && PROGRAM.sessions[sid].exercises.some(function (ex) { var v = day[ex.id]; return v && v.sets && v.sets.some(hasValue); });
  }

  function renderHome(offset) {
    offset = offset || 0;
    var today = todayKey();
    var monday = mondayOf(new Date());
    monday.setDate(monday.getDate() + offset * 7);
    var sunday = new Date(monday); sunday.setDate(sunday.getDate() + 6);
    var label = offset === 0 ? "Cette semaine" : offset === -1 ? "Semaine dernière" : offset === 1 ? "Semaine prochaine"
      : (offset < 0 ? "Il y a " + (-offset) + " semaines" : "Dans " + offset + " semaines");

    app.innerHTML = "";
    var now = new Date();
    var JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
    var todayPlan = PROGRAM.week[todayIndex()];
    var todaySession = todayPlan.session ? PROGRAM.sessions[todayPlan.session] : null;
    if (PROGRAM.logo) app.appendChild(el("header", { cls: "hero-logo" }, [
      el("img", { src: PROGRAM.logo, alt: PROGRAM.appName })
    ]));
    else app.appendChild(el("header", { cls: "hero" }, [
      el("div", { cls: "brand" }, [
        el("img", { cls: "logo", src: "icon-180.png", alt: "" }),
        el("h1", { text: PROGRAM.appName })
      ]),
      el("div", { cls: "today-box" }, [
        el("span", { cls: "today-label", text: "Aujourd'hui" }),
        el("span", { cls: "today-date", text: JOURS[now.getDay()] + " " + now.getDate() + " " + MONTHS[now.getMonth()] }),
        el("span", { cls: "today-plan" + (todaySession ? "" : " rest"),
          text: todaySession ? todaySession.title.split(" — ")[0] : "Repos" })
      ])
    ]));
    app.appendChild(el("nav", { cls: "weeknav" }, [
      el("a", { cls: "wbtn", href: "#/w/" + (offset - 1), "aria-label": "Semaine précédente", text: "‹" }),
      el("div", { cls: "wlabel" }, [
        el("b", { text: label }),
        el("span", { text: monday.getDate() + " " + MONTHS[monday.getMonth()] + " – " + sunday.getDate() + " " + MONTHS[sunday.getMonth()] + " " + sunday.getFullYear() })
      ]),
      el("a", { cls: "wbtn", href: "#/w/" + (offset + 1), "aria-label": "Semaine suivante", text: "›" })
    ]));
    if (offset !== 0) app.appendChild(el("a", { cls: "back-today", href: "#/", text: "Revenir à cette semaine" }));

    var list = el("ul", { cls: "week" });
    PROGRAM.week.forEach(function (w, i) {
      var d = new Date(monday); d.setDate(d.getDate() + i);
      var dk = keyOf(d);
      var s = w.session ? PROGRAM.sessions[w.session] : null;
      var isToday = dk === today;
      var content = [
        el("span", { cls: "day", text: w.day + " " + d.getDate() + " " + MONTHS[d.getMonth()] + (isToday ? " · aujourd'hui" : "") }),
        el("span", { cls: "title", text: s ? s.title : "Repos" })
      ];
      if (s && hasSessionData(dk, w.session)) content.push(el("span", { cls: "badge", text: dk < today ? "faite" : "en cours" }));
      var item = s
        ? el("a", { cls: "card" + (isToday ? " today" : ""), href: "#/" + w.session + "/" + dk }, content)
        : el("div", { cls: "card rest" + (isToday ? " today" : "") }, content);
      list.appendChild(el("li", null, [item]));
    });
    app.appendChild(list);
    app.appendChild(transferPanel());
    window.scrollTo(0, 0);
  }

  /* ---------- Transfert des saisies vers une autre icône / un autre téléphone ---------- */
  var MARK = "MUSCU-DONNEES:";
  function transferPanel() {
    var box = el("details", { cls: "transfer" });
    box.appendChild(el("summary", { text: "Transférer mes données" }));
    var msg = el("p", { cls: "tr-msg" });
    var area = el("textarea", { rows: "3", placeholder: "Colle ici les données copiées depuis l'autre icône…", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
    box.appendChild(el("p", { cls: "tr-help", text: "1. Dans l'ancienne icône : « Copier mes données ». 2. Dans la nouvelle : colle-les ci-dessous puis « Importer ». Rien n'est effacé : seules les saisies manquantes sont ajoutées." }));
    box.appendChild(el("button", { type: "button", cls: "tr-btn", text: "Copier mes données", onclick: function () {
      // Encodé en hexadécimal (0-9, a-f) : insensible aux majuscules/minuscules et aux guillemets
      var txt = MARK + toHex(JSON.stringify(db));
      var n = Object.keys(db.logs).length;
      function ok() { msg.textContent = "✓ Copié (" + n + " jour" + (n > 1 ? "s" : "") + " de séances). Ouvre la nouvelle icône et colle."; }
      function fallback() { area.value = txt; area.focus(); area.select(); try { document.execCommand("copy"); ok(); } catch (e) { msg.textContent = "Sélectionne le texte et copie-le."; } }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fallback); else fallback();
    } }));
    box.appendChild(area);
    box.appendChild(el("button", { type: "button", cls: "tr-btn", text: "Importer", onclick: function () {
      var data = decodeTransfer(area.value);
      if (data === "lien") { msg.textContent = "Tu as collé un lien, pas tes données. Retourne dans l'ancienne icône, touche « Copier mes données », puis reviens coller ici sans rien copier entre-temps."; return; }
      if (data === "vide") { msg.textContent = "La case est vide : appuie longuement dedans puis « Coller »."; return; }
      if (!data) {
        var v = area.value.trim();
        var odd = v.replace(/[A-Za-z0-9+\/=:\-\s]/g, "");
        msg.textContent = "Données illisibles (" + v.length + " caractères, début : « " + v.slice(0, 25) + "… »" +
          (odd ? ", caractères inattendus : " + odd.slice(0, 10).split("").map(function (ch) { return "U+" + ch.charCodeAt(0).toString(16).toUpperCase(); }).join(" ") : "") +
          "). Ferme et rouvre l'ancienne icône, puis recopie.";
        return;
      }
      if (!data || typeof data !== "object" || !data.logs) { msg.textContent = "Ce ne sont pas des données de l'appli."; return; }
      var added = 0;
      Object.keys(data.logs).forEach(function (d) {
        Object.keys(data.logs[d] || {}).forEach(function (slot) {
          var v = data.logs[d][slot];
          if (Array.isArray(v)) v = { name: slotName(slot), sets: v };
          if (!v || !v.sets) return;
          var day = db.logs[d] || (db.logs[d] = {});
          if (!day[slot]) { day[slot] = v; added++; }
        });
      });
      Object.keys(data.choices || {}).forEach(function (k) { if (!db.choices[k]) db.choices[k] = data.choices[k]; });
      save();
      area.value = "";
      renderHome(currentWeek || 0);
      alert(added ? "✓ " + added + " exercice" + (added > 1 ? "s" : "") + " importé" + (added > 1 ? "s" : "") + "." : "Rien de nouveau à importer : tout était déjà là.");
    } }));
    box.appendChild(msg);
    return box;
  }
  function toHex(str) {
    var bytes = unescape(encodeURIComponent(str)), out = "";
    for (var i = 0; i < bytes.length; i++) out += (bytes.charCodeAt(i) < 16 ? "0" : "") + bytes.charCodeAt(i).toString(16);
    return out;
  }
  function fromHex(hex) {
    var bytes = "";
    for (var i = 0; i < hex.length; i += 2) bytes += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
    return decodeURIComponent(escape(bytes));
  }
  // Lecture tolérante : hexadécimal (actuel), base64 (version précédente) ou JSON (première version).
  // Le repère est cherché sans tenir compte des majuscules ; espaces et caractères invisibles sont ignorés.
  function decodeTransfer(raw) {
    var t = String(raw || "").trim();
    if (!t) return "vide";
    var i = t.toUpperCase().indexOf(MARK);
    if (i >= 0) {
      t = t.slice(i + MARK.length);
      var k = t.toUpperCase().indexOf(MARK); // collé deux fois : on garde le premier exemplaire
      if (k >= 0) t = t.slice(0, k);
    } else if (/^https?:\/\//i.test(t)) return "lien";
    var c = t.replace(/[\s\u200B-\u200D\u2060\uFEFF]+/g, "");
    if (/^[0-9a-f]+$/i.test(c) && c.length % 2 === 0) {
      try { return JSON.parse(fromHex(c.toLowerCase())); } catch (e) {}
    }
    var b = c.replace(/[^A-Za-z0-9+/=_-]/g, "").replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
    while (b.length % 4) b += "=";
    try { return JSON.parse(decodeURIComponent(escape(atob(b)))); } catch (e) {}
    var j = t.replace(/[\u201C\u201D\u201E\u00AB\u00BB\u2033]/g, '"').replace(/[\u2018\u2019]/g, "'");
    var a = j.indexOf("{"), z = j.lastIndexOf("}");
    if (a >= 0 && z > a) { try { return JSON.parse(j.slice(a, z + 1)); } catch (e) {} }
    return null;
  }
  function slotName(slot) {
    var n = slot;
    Object.keys(PROGRAM.sessions).forEach(function (k) {
      PROGRAM.sessions[k].exercises.forEach(function (ex) { if (ex.id === slot) n = ex.name; });
    });
    return n;
  }

  // Balayage gauche/droite sur l'accueil pour changer de semaine
  (function () {
    var x0 = null, y0 = 0;
    document.addEventListener("touchstart", function (e) {
      if (currentWeek === null) return;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if (x0 === null || currentWeek === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        var o = currentWeek + (dx < 0 ? 1 : -1);
        location.hash = o === 0 ? "#/" : "#/w/" + o;
      }
    }, { passive: true });
  })();

  /* ---------- Écran séance ---------- */
  function renderSession(sid, date) {
    var s = PROGRAM.sessions[sid];
    if (!s) { location.hash = "#/"; return; }
    date = date || todayKey(); // séance rattachée au jour choisi (aujourd'hui par défaut)
    var wo = weekOffsetOf(date);
    app.innerHTML = "";
    app.appendChild(el("header", { cls: "top bar" }, [
      el("a", { cls: "back", href: wo === 0 ? "#/" : "#/w/" + wo, text: "‹ Semaine" }),
      el("h1", { text: s.title }),
      el("p", { cls: "sub", text: "Séance du " + fmtDate(date) + " — sauvegarde automatique" })
    ]));

    s.exercises.forEach(function (ex, idx) { app.appendChild(exerciseCard(date, ex, idx)); });
    if (PROGRAM.cardio) app.appendChild(el("section", { cls: "ex cardio" }, [
      el("h2", { text: "Fin de séance" }),
      el("p", { text: PROGRAM.cardio })
    ]));
    window.scrollTo(0, 0);
  }

  function exerciseCard(date, ex, idx) {
    var name = nameFor(date, ex);
    var timed = isTimed(ex, name);
    var entry = entryOf(date, ex);
    var saved = (entry && entry.sets) || [];
    var card = el("section", { cls: "ex" });

    card.appendChild(el("h2", { text: (idx + 1) + ". " + name }));
    if (name !== ex.name) card.appendChild(el("p", { cls: "swapped", text: "Alternative — programme : " + ex.name }));

    // Bouton « Alternatives » : un menu natif (roue iOS) superposé au bouton
    var sel = el("select", { "aria-label": "Choisir une alternative" });
    var og0 = el("optgroup", { label: "Programme" });
    og0.appendChild(el("option", { value: ex.name, text: ex.name }));
    sel.appendChild(og0);
    var groups = PROGRAM.alternatives.slice().sort(function (x, y) {
      return (y.group === ex.group) - (x.group === ex.group);
    });
    groups.forEach(function (g) {
      var og = el("optgroup", { label: g.group });
      g.exercises.forEach(function (n) { og.appendChild(el("option", { value: n, text: n })); });
      sel.appendChild(og);
    });
    sel.value = name;
    if (sel.value !== name) sel.selectedIndex = 0;
    sel.addEventListener("change", function () {
      var n = sel.value;
      if (n === ex.name) delete db.choices[ex.id]; else db.choices[ex.id] = n;
      var e = entryOf(date, ex);
      if (e) e.name = n;
      save();
      card.replaceWith(exerciseCard(date, ex, idx));
    });
    card.appendChild(el("p", { cls: "meta" }, [
      el("span", { cls: "pill", text: ex.scheme || ex.sets + " séries" }),
      ex.rest ? el("span", { cls: "pill", text: "Repos " + ex.rest }) : null,
      el("span", { cls: "alt" }, [el("span", { cls: "pill alt-btn", text: "Alternatives ⇄" }), sel])
    ]));
    if (ex.tip && name === ex.name) card.appendChild(el("details", { cls: "tip" }, [
      el("summary", { text: "Consigne" }),
      el("p", { text: ex.tip })
    ]));

    var grid = el("div", { cls: "sets" });
    for (var i = 0; i < ex.sets; i++) {
      var v = saved[i] || {};
      var optional = ex.optional && i >= ex.sets - ex.optional;
      var row = el("div", { cls: "set" + (optional ? " opt" : "") }, [el("span", { cls: "n", text: "S" + (i + 1) + (optional ? "*" : "") })]);
      if (timed) row.appendChild(field(date, ex, i, "sec", v.sec, "numeric", "sec", name));
      else {
        row.appendChild(field(date, ex, i, "kg", v.kg, "decimal", "kg", name));
        row.appendChild(field(date, ex, i, "reps", v.reps, "numeric", "reps", name));
      }
      grid.appendChild(row);
    }
    card.appendChild(grid);
    if (ex.optional) card.appendChild(el("p", { cls: "note", text: "* série optionnelle" }));

    var fmt = { timed: timed };
    if (PROGRAM.showLast !== false) { // ligne « Dernière fois » (désactivée dans Kamass)
      var last = historyFor(name).filter(function (h) { return h.date < date; })[0];
      card.appendChild(el("p", { cls: "last", text: last
        ? "Dernière fois (" + fmtDate(last.date) + ") : " + setsText(fmt, last.sets)
        : "Dernière fois : —" }));
    }

    var histBox = el("div", { cls: "hist", hidden: "" });
    card.appendChild(el("button", { cls: "hist-btn", type: "button", text: "Historique", onclick: function () {
      if (histBox.hasAttribute("hidden")) {
        histBox.innerHTML = "";
        var h = historyFor(name);
        if (!h.length) histBox.appendChild(el("p", { text: "Aucune séance enregistrée." }));
        h.forEach(function (e) {
          histBox.appendChild(el("p", null, [
            el("b", { text: fmtDate(e.date) }), document.createTextNode("  " + setsText(fmt, e.sets))
          ]));
        });
        histBox.removeAttribute("hidden");
      } else histBox.setAttribute("hidden", "");
    } }));
    card.appendChild(histBox);
    return card;
  }

  function field(date, ex, i, key, value, mode, label, name) {
    var input = el("input", {
      type: "text", inputmode: mode, autocomplete: "off",
      pattern: mode === "numeric" ? "[0-9]*" : "[0-9]*[.,]?[0-9]*",
      "aria-label": label + " série " + (i + 1)
    });
    input.value = value || "";
    input.addEventListener("input", function () {
      var val = input.value.trim().replace(".", ",");
      var day = db.logs[date] || (db.logs[date] = {});
      var entry = day[ex.id] || (day[ex.id] = { name: name, sets: [] });
      var sets = entry.sets;
      while (sets.length <= i) sets.push({});
      if (val === "") delete sets[i][key]; else sets[i][key] = val;
      while (sets.length && !hasValue(sets[sets.length - 1])) sets.pop();
      if (!sets.length) delete day[ex.id];
      if (!Object.keys(day).length) delete db.logs[date];
      save();
    });
    return el("label", { cls: "f" }, [input, el("span", { text: label })]);
  }

  /* ---------- Routage ---------- */
  // #/  ·  #/w/-1 (semaine décalée)  ·  #/s1 (aujourd'hui)  ·  #/s1/2026-12-07
  var currentWeek = 0; // null quand une séance est ouverte
  function route() {
    var h = location.hash;
    var m = h.match(/^#\/(s\d)(?:\/(\d{4}-\d{2}-\d{2}))?$/);
    if (m) { currentWeek = null; renderSession(m[1], m[2]); return; }
    var w = h.match(/^#\/w\/(-?\d+)$/);
    currentWeek = w ? parseInt(w[1], 10) : 0;
    renderHome(currentWeek);
  }
  window.addEventListener("hashchange", route);
  // Au retour dans l'appli (ex. le lendemain), on rafraîchit l'accueil
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && currentWeek !== null) renderHome(currentWeek);
  });
  // Si une autre instance a modifié les données
  window.addEventListener("storage", function (e) { if (e.key === STORAGE_KEY) db = load(); });
  route();

  /* ---------- Service worker ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("service-worker.js", { updateViaCache: "none" })
        .then(function (reg) { reg.update(); })
        .catch(function () {});
    });
  }
})();


