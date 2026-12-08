/* Muscu Kamal — logique de l'appli.
   Les saisies sont stockées dans localStorage sous STORAGE_KEY, totalement
   séparées du programme (program.js) : modifier le code ne les efface jamais. */
(function () {
  "use strict";

  var STORAGE_KEY = "kamal-muscu-v1";

  /* ---------- Stockage ---------- */
  // Structure : { logs: { "AAAA-MM-JJ": { "s1e1": [ {kg:"80", reps:"8"}, … ] } } }
  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : null;
      if (data && typeof data === "object" && data.logs) return data;
    } catch (e) { /* données illisibles : on ne les écrase pas */ }
    return { logs: {} };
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
  // Toutes les séances passées où l'exercice a des valeurs, plus récentes d'abord
  function historyFor(ex) {
    return Object.keys(db.logs).sort().reverse().filter(function (d) {
      var s = db.logs[d][ex.id];
      return s && s.some(hasValue);
    }).map(function (d) { return { date: d, sets: db.logs[d][ex.id] }; });
  }

  var app = document.getElementById("app");

  /* ---------- Écran d'accueil ---------- */
  function renderHome() {
    var ti = todayIndex();
    app.innerHTML = "";
    app.appendChild(el("header", { cls: "top" }, [
      el("h1", { text: "Muscu Kamal" }),
      el("p", { cls: "sub", text: "Aujourd'hui : " + fmtDate(todayKey()) })
    ]));
    var list = el("ul", { cls: "week" });
    PROGRAM.week.forEach(function (w, i) {
      var s = w.session ? PROGRAM.sessions[w.session] : null;
      var isToday = i === ti;
      var done = s && db.logs[todayKey()] && isToday &&
        s.exercises.some(function (ex) { var v = db.logs[todayKey()][ex.id]; return v && v.some(hasValue); });
      var content = [
        el("span", { cls: "day", text: w.day + (isToday ? " · aujourd'hui" : "") }),
        el("span", { cls: "title", text: s ? s.title : "Repos" })
      ];
      if (done) content.push(el("span", { cls: "badge", text: "en cours" }));
      var item = s
        ? el("a", { cls: "card" + (isToday ? " today" : ""), href: "#/" + w.session }, content)
        : el("div", { cls: "card rest" + (isToday ? " today" : "") }, content);
      list.appendChild(el("li", null, [item]));
    });
    app.appendChild(list);
    window.scrollTo(0, 0);
  }

  /* ---------- Écran séance ---------- */
  function renderSession(sid) {
    var s = PROGRAM.sessions[sid];
    if (!s) { location.hash = "#/"; return; }
    var date = todayKey(); // séance rattachée à la date du jour (figée à l'ouverture)
    app.innerHTML = "";
    app.appendChild(el("header", { cls: "top bar" }, [
      el("a", { cls: "back", href: "#/", text: "‹ Semaine" }),
      el("h1", { text: s.title }),
      el("p", { cls: "sub", text: "Séance du " + fmtDate(date) + " — sauvegarde automatique" })
    ]));

    s.exercises.forEach(function (ex, idx) {
      var saved = (db.logs[date] && db.logs[date][ex.id]) || [];
      var card = el("section", { cls: "ex" });

      card.appendChild(el("h2", { text: (idx + 1) + ". " + ex.name }));
      card.appendChild(el("p", { cls: "meta" }, [
        el("span", { cls: "pill", text: ex.scheme }),
        el("span", { cls: "pill", text: "Repos " + ex.rest })
      ]));
      card.appendChild(el("details", { cls: "tip" }, [
        el("summary", { text: "Consigne" }),
        el("p", { text: ex.tip })
      ]));

      // Lignes de séries
      var grid = el("div", { cls: "sets" });
      for (var i = 0; i < ex.sets; i++) {
        var optional = ex.optional && i >= ex.sets - ex.optional;
        var v = saved[i] || {};
        var row = el("div", { cls: "set" + (optional ? " opt" : "") }, [
          el("span", { cls: "n", text: "S" + (i + 1) + (optional ? "*" : "") })
        ]);
        if (ex.timed) {
          row.appendChild(field(date, ex, i, "sec", v.sec, "numeric", "sec"));
        } else {
          row.appendChild(field(date, ex, i, "kg", v.kg, "decimal", "kg"));
          row.appendChild(field(date, ex, i, "reps", v.reps, "numeric", "reps"));
        }
        grid.appendChild(row);
      }
      card.appendChild(grid);
      if (ex.optional) card.appendChild(el("p", { cls: "note", text: "* série optionnelle" }));

      // Dernière performance (séance antérieure à aujourd'hui)
      var hist = historyFor(ex);
      var last = hist.filter(function (h) { return h.date < date; })[0];
      card.appendChild(el("p", { cls: "last", text: last
        ? "Dernière fois (" + fmtDate(last.date) + ") : " + setsText(ex, last.sets)
        : "Dernière fois : —" }));

      // Historique (lecture seule)
      var histBox = el("div", { cls: "hist", hidden: "" });
      var btn = el("button", { cls: "hist-btn", type: "button", text: "Historique", onclick: function () {
        if (histBox.hasAttribute("hidden")) {
          histBox.innerHTML = "";
          var h = historyFor(ex);
          if (!h.length) histBox.appendChild(el("p", { text: "Aucune séance enregistrée." }));
          h.forEach(function (e) {
            histBox.appendChild(el("p", null, [
              el("b", { text: fmtDate(e.date) }), document.createTextNode("  " + setsText(ex, e.sets))
            ]));
          });
          histBox.removeAttribute("hidden");
        } else histBox.setAttribute("hidden", "");
      } });
      card.appendChild(btn);
      card.appendChild(histBox);
      app.appendChild(card);
    });

    app.appendChild(el("section", { cls: "ex cardio" }, [
      el("h2", { text: "Fin de séance" }),
      el("p", { text: PROGRAM.cardio })
    ]));
    window.scrollTo(0, 0);
  }

  function field(date, ex, i, key, value, mode, label) {
    var input = el("input", {
      type: "text", inputmode: mode, autocomplete: "off",
      pattern: mode === "numeric" ? "[0-9]*" : "[0-9]*[.,]?[0-9]*",
      "aria-label": label + " série " + (i + 1)
    });
    input.value = value || "";
    input.addEventListener("input", function () {
      var val = input.value.trim().replace(".", ",");
      var day = db.logs[date] || (db.logs[date] = {});
      var sets = day[ex.id] || (day[ex.id] = []);
      while (sets.length <= i) sets.push({});
      if (val === "") delete sets[i][key]; else sets[i][key] = val;
      // Nettoyage des entrées vides
      while (sets.length && !hasValue(sets[sets.length - 1])) sets.pop();
      if (!sets.length) delete day[ex.id];
      if (!Object.keys(day).length) delete db.logs[date];
      save();
    });
    return el("label", { cls: "f" }, [input, el("span", { text: label })]);
  }

  /* ---------- Routage ---------- */
  function route() {
    var m = location.hash.match(/^#\/(s\d)$/);
    if (m) renderSession(m[1]); else renderHome();
  }
  window.addEventListener("hashchange", route);
  // Au retour dans l'appli (ex. le lendemain), on rafraîchit l'accueil
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && !/^#\/s\d$/.test(location.hash)) renderHome();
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


