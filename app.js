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
  //   choices: { "s1e1": "Alternative choisie" },   (exercice utilisé par défaut pour ce créneau)
  //   stamps:  { "AAAA-MM-JJ": 1734000000000 },     (dernière modification de chaque jour, pour la sauvegarde en ligne)
  //   choicesStamp: 1734000000000 }
  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : null;
      if (data && typeof data === "object" && data.logs) {
        data.choices = data.choices || {};
        data.stamps = data.stamps || {};
        data.choicesStamp = data.choicesStamp || 0;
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
    return { logs: {}, choices: {}, stamps: {}, choicesStamp: 0 };
  }
  var db = load();

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); }
    catch (e) { alert("Impossible d'enregistrer (stockage plein ou bloqué)."); }
  }
  // Enregistre une modification faite par l'utilisateur, puis la sauvegarde en ligne
  function changed(date) {
    if (date) db.stamps[date] = Date.now(); else db.choicesStamp = Date.now();
    save();
    Cloud.schedule();
  }

  /* ---------- Sauvegarde en ligne (Google Apps Script de l'utilisateur) ----------
     Les données restent d'abord sur le téléphone. Si une adresse de sauvegarde est
     configurée, une copie est envoyée à chaque modification vers le Google Drive de
     l'utilisateur, d'où part aussi le récapitulatif PDF du dimanche. Fusion jour par
     jour : pour chaque date, la version modifiée le plus récemment l'emporte. */
  function mergeData(a, b) {
    a = a || {}; b = b || {};
    var la = a.logs || {}, lb = b.logs || {}, sa = a.stamps || {}, sb = b.stamps || {};
    var out = { logs: {}, stamps: {}, choices: {}, choicesStamp: 0 };
    var dates = {};
    [la, lb, sa, sb].forEach(function (o) { Object.keys(o).forEach(function (d) { dates[d] = 1; }); });
    Object.keys(dates).forEach(function (d) {
      var ta = sa[d] || 0, tb = sb[d] || 0;
      var useB = tb > ta || (tb === ta && !la[d] && lb[d]);
      var src = useB ? lb : la;
      if (src[d] && Object.keys(src[d]).length) out.logs[d] = JSON.parse(JSON.stringify(src[d]));
      if (ta || tb) out.stamps[d] = Math.max(ta, tb);
    });
    var cb = (b.choicesStamp || 0) > (a.choicesStamp || 0);
    out.choices = JSON.parse(JSON.stringify((cb ? b.choices : a.choices) || {}));
    out.choicesStamp = Math.max(a.choicesStamp || 0, b.choicesStamp || 0);
    return out;
  }

  var Cloud = (function () {
    var URL_KEY = STORAGE_KEY + "-sauvegarde-url", LAST_KEY = STORAGE_KEY + "-sauvegarde-derniere";
    var timer = null, busy = false, again = false, dirty = false, status = "";
    function enabled() { return !!PROGRAM.cloudBackup; }
    function url() { try { return localStorage.getItem(URL_KEY) || ""; } catch (e) { return ""; } }
    function summary() {
      var sessions = {};
      Object.keys(PROGRAM.sessions).forEach(function (k) {
        var s = PROGRAM.sessions[k];
        sessions[k] = { title: s.title, exercises: s.exercises.map(function (ex) { return { id: ex.id, name: ex.name, sets: ex.sets }; }) };
      });
      return { appName: PROGRAM.appName, sessions: sessions, week: PROGRAM.week };
    }
    function payload() { return JSON.stringify({ app: PROGRAM.appName, program: summary(), data: db }); }
    function setStatus(t) { status = t; var n = document.getElementById("cloud-status"); if (n) n.textContent = t; }
    function lastText() {
      var t = +localStorage.getItem(LAST_KEY);
      if (!t) return "jamais";
      var d = new Date(t);
      return fmtDate(keyOf(d)) + " à " + pad(d.getHours()) + "h" + pad(d.getMinutes());
    }
    function sync() {
      if (!enabled() || !url()) return Promise.resolve(false);
      if (busy) { again = true; return Promise.resolve(false); }
      busy = true; dirty = false;
      setStatus("Sauvegarde en cours…");
      return fetch(url(), { method: "POST", body: payload(), headers: { "Content-Type": "text/plain;charset=utf-8" } })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) || "réponse invalide");
          var before = JSON.stringify(db.logs);
          var m = mergeData(db, res.data);
          db.logs = m.logs; db.stamps = m.stamps; db.choices = m.choices; db.choicesStamp = m.choicesStamp;
          save();
          localStorage.setItem(LAST_KEY, String(Date.now()));
          setStatus("Sauvegardé en ligne — " + lastText());
          if (JSON.stringify(db.logs) !== before && currentWeek !== null) renderHome(currentWeek);
          return true;
        })
        .catch(function () {
          dirty = true;
          setStatus("Pas de connexion — sauvegarde en attente (dernière : " + lastText() + ")");
          return false;
        })
        .then(function (ok) {
          busy = false;
          if (again) { again = false; sync(); }
          return ok;
        });
    }
    function schedule() {
      if (!enabled() || !url()) return;
      dirty = true;
      clearTimeout(timer);
      timer = setTimeout(sync, 3000);
    }
    // Quand l'appli passe en arrière-plan, on envoie tout de suite ce qui reste
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden" && dirty && url() && navigator.sendBeacon) {
        clearTimeout(timer);
        if (navigator.sendBeacon(url(), new Blob([payload()], { type: "text/plain;charset=utf-8" }))) dirty = false;
      } else if (document.visibilityState === "visible") sync();
    });
    window.addEventListener("online", function () { if (dirty) sync(); });

    function panel() {
      if (!enabled()) return null;
      var box = el("section", { cls: "cloud" });
      var on = !!url();
      box.appendChild(el("h2", { text: on ? "☁️ Sauvegarde en ligne activée" : "⚠️ Sauvegarde en ligne non activée" }));
      box.appendChild(el("p", { id: "cloud-status", cls: "cloud-status", text: on
        ? (status || "Dernière sauvegarde : " + lastText())
        : "Tes saisies ne sont que sur ce téléphone. Active la sauvegarde pour ne jamais les perdre et recevoir le récap PDF du dimanche." }));
      var form = el("div", { cls: "cloud-form" + (on ? " hidden" : "") });
      var input = el("input", { type: "url", placeholder: "https://script.google.com/macros/s/…/exec", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
      input.value = url();
      var msg = el("p", { cls: "cloud-msg" });
      form.appendChild(input);
      form.appendChild(el("button", { type: "button", cls: "cloud-btn", text: "Activer la sauvegarde", onclick: function () {
        var u = input.value.trim();
        if (!/^https:\/\/script\.google(usercontent)?\.com\/.+/.test(u)) { msg.textContent = "Colle l'adresse de l'appli web Google (elle commence par https://script.google.com/…)."; return; }
        msg.textContent = "Connexion…";
        var old = url();
        localStorage.setItem(URL_KEY, u);
        sync().then(function (ok) {
          if (ok) { msg.textContent = ""; renderHome(currentWeek || 0); }
          else { if (old) localStorage.setItem(URL_KEY, old); else localStorage.removeItem(URL_KEY); msg.textContent = "Échec : vérifie l'adresse et ta connexion, puis réessaie."; }
        });
      } }));
      if (on) form.appendChild(el("button", { type: "button", cls: "cloud-link", text: "Désactiver", onclick: function () {
        if (confirm("Désactiver la sauvegarde en ligne sur ce téléphone ? (Les données déjà sauvegardées restent sur ton Google Drive.)")) {
          localStorage.removeItem(URL_KEY); renderHome(currentWeek || 0);
        }
      } }));
      form.appendChild(msg);
      box.appendChild(form);
      var links = el("p", { cls: "cloud-links" });
      if (on) {
        links.appendChild(el("button", { type: "button", cls: "cloud-link", text: "Sauvegarder maintenant", onclick: function () { sync(); } }));
        links.appendChild(el("button", { type: "button", cls: "cloud-link", text: "Modifier l'adresse", onclick: function () { form.classList.toggle("hidden"); } }));
      }
      links.appendChild(el("a", { cls: "cloud-link", href: "sauvegarde/", text: "Comment l'activer ?" }));
      box.appendChild(links);
      return box;
    }
    return { sync: sync, schedule: schedule, panel: panel };
  })();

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
    app.appendChild(el("header", { cls: "top" }, [
      el("h1", { text: PROGRAM.appName }),
      el("p", { cls: "sub", text: "Aujourd'hui : " + fmtDate(today) })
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
    var cp = Cloud.panel();
    if (cp) app.appendChild(cp);
    window.scrollTo(0, 0);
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
      if (e) { e.name = n; db.stamps[date] = Date.now(); }
      changed(null);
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
    var last = historyFor(name).filter(function (h) { return h.date < date; })[0];
    card.appendChild(el("p", { cls: "last", text: last
      ? "Dernière fois (" + fmtDate(last.date) + ") : " + setsText(fmt, last.sets)
      : "Dernière fois : —" }));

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
      changed(date);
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
  Cloud.sync();

  /* ---------- Service worker ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("service-worker.js", { updateViaCache: "none" })
        .then(function (reg) { reg.update(); })
        .catch(function () {});
    });
  }
})();


