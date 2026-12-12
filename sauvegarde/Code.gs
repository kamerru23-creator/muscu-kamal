/**
 * Kamass — sauvegarde en ligne et récapitulatif PDF du dimanche.
 *
 * Ce script tourne gratuitement sur TON compte Google (Google Apps Script).
 * Il ne dépend ni de Claude, ni d'aucun abonnement :
 *   - il reçoit une copie de tes saisies à chaque modification dans l'appli
 *     et la range dans ton Google Drive (dossier « Kamass – sauvegardes »),
 *     avec une copie datée par jour (gardée 180 jours) ;
 *   - chaque dimanche vers 21h, il t'envoie par mail le récap PDF de la semaine.
 *
 * Installation : voir la page « Comment l'activer ? » dans l'appli.
 */

var EMAIL = "baghyour.kamal@gmail.com";        // destinataire du récap
var DOSSIER = "Kamass – sauvegardes";
var FICHIER = "kamass-donnees.json";
var JOURS_DE_COPIES = 180;

/* ---------- Réception des données envoyées par l'appli ---------- */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var body = JSON.parse(e.postData.contents);
    var stored = lire_();
    var merged = fusion_(stored.data, body.data);
    var out = { data: merged, program: body.program || stored.program, maj: new Date().toISOString() };
    ecrire_(out);
    return json_({ ok: true, data: merged });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* Ouvrir l'adresse dans un navigateur affiche simplement l'état de la sauvegarde. */
function doGet() {
  var s = lire_();
  var n = Object.keys((s.data && s.data.logs) || {}).length;
  return ContentService.createTextOutput(
    "Sauvegarde Kamass active. Jours enregistrés : " + n + ". Dernière mise à jour : " + (s.maj || "jamais") + ".");
}

/* Pour chaque date, la version modifiée le plus récemment l'emporte (même règle que dans l'appli). */
function fusion_(a, b) {
  a = a || {}; b = b || {};
  var la = a.logs || {}, lb = b.logs || {}, sa = a.stamps || {}, sb = b.stamps || {};
  var out = { logs: {}, stamps: {}, choices: {}, choicesStamp: 0 };
  var dates = {};
  [la, lb, sa, sb].forEach(function (o) { Object.keys(o).forEach(function (d) { dates[d] = 1; }); });
  Object.keys(dates).forEach(function (d) {
    var ta = sa[d] || 0, tb = sb[d] || 0;
    var useB = tb > ta || (tb === ta && !la[d] && lb[d]);
    var src = useB ? lb : la;
    if (src[d] && Object.keys(src[d]).length) out.logs[d] = src[d];
    if (ta || tb) out.stamps[d] = Math.max(ta, tb);
  });
  var cb = (b.choicesStamp || 0) > (a.choicesStamp || 0);
  out.choices = (cb ? b.choices : a.choices) || {};
  out.choicesStamp = Math.max(a.choicesStamp || 0, b.choicesStamp || 0);
  return out;
}

/* ---------- Récapitulatif du dimanche ---------- */
function recapHebdo() { envoyerRecap_(false); }

function envoyerRecap_(test) {
  var tz = Session.getScriptTimeZone();
  var now = new Date();
  var y = +Utilities.formatDate(now, tz, "yyyy"), m = +Utilities.formatDate(now, tz, "MM"), d = +Utilities.formatDate(now, tz, "dd");
  var dow = +Utilities.formatDate(now, tz, "u"); // 1 = lundi … 7 = dimanche
  var lundi = Date.UTC(y, m - 1, d) - (dow - 1) * 864e5;
  var jours = [];
  for (var i = 0; i < 7; i++) jours.push(new Date(lundi + i * 864e5));
  var cle = function (dt) { return Utilities.formatDate(dt, "UTC", "yyyy-MM-dd"); };

  var s = lire_();
  var html = recapHtml_(s.data || {}, s.program || {}, jours.map(cle));
  var titre = "Kamass — semaine du " + jourLong_(jours[0]) + " au " + jourLong_(jours[6]);
  var pdf = Utilities.newBlob(html, "text/html", "recap.html").getAs("application/pdf")
    .setName("Kamass-recap-" + cle(jours[0]) + ".pdf");
  var lien = "";
  try { lien = ScriptApp.getService().getUrl() || ""; } catch (e) {}
  MailApp.sendEmail({
    to: EMAIL,
    subject: (test ? "[Test] " : "") + titre,
    htmlBody: "<p>Salut Kamal,</p><p>Voici le récapitulatif de ta semaine en pièce jointe (PDF).</p>" +
      "<p>Toutes tes saisies sont sauvegardées dans ton Google Drive, dossier « " + DOSSIER + " ».</p>" +
      (lien ? "<p style='color:#888;font-size:12px'>Adresse de ta sauvegarde (à recoller dans l'appli si besoin) :<br>" + lien + "</p>" : ""),
    attachments: [pdf]
  });
}

var JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
function jourLong_(dt) { return dt.getUTCDate() + " " + MOIS[dt.getUTCMonth()] + " " + dt.getUTCFullYear(); }
function esc_(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function aValeur_(x) { return x && (x.kg || x.reps || x.sec); }
function serie_(x) {
  if (!aValeur_(x)) return "—";
  if (x.sec) return esc_(x.sec) + " s";
  return esc_(x.kg || "?") + " kg × " + esc_(x.reps || "?");
}

function recapHtml_(data, program, cles) {
  var logs = data.logs || {}, sessions = program.sessions || {}, week = program.week || [];
  var faites = 0, prevues = 0, corps = "";
  cles.forEach(function (k, i) {
    var p = k.split("-"), dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    var jour = JOURS[i] + " " + dt.getUTCDate() + " " + MOIS[dt.getUTCMonth()];
    var prevue = week[i] && week[i].session;
    if (prevue) prevues++;
    var logJour = logs[k] || {};
    // Séances avec des saisies ce jour-là (déduites de l'identifiant « s1e3 » → séance s1)
    var faitesJour = {};
    Object.keys(logJour).forEach(function (slot) {
      var e = logJour[slot], sets = Array.isArray(e) ? e : (e && e.sets) || [];
      if (sets.some(aValeur_)) faitesJour[slot.replace(/e\d+$/, "")] = 1;
    });
    var ids = Object.keys(faitesJour).sort();
    if (!ids.length) {
      corps += "<h2>" + jour + " — " + (prevue ? esc_((sessions[prevue] || {}).title || prevue) : "Repos") + "</h2>" +
        (prevue ? "<p class='vide'>Séance non enregistrée.</p>" : "");
      return;
    }
    ids.forEach(function (sid) {
      faites++;
      var se = sessions[sid] || { title: sid, exercises: [] };
      var exs = se.exercises.slice();
      Object.keys(logJour).forEach(function (slot) {
        if (slot.indexOf(sid + "e") === 0 && !exs.some(function (x) { return x.id === slot; })) exs.push({ id: slot, name: slot });
      });
      var max = 2;
      exs.forEach(function (x) {
        var e = logJour[x.id], n = (Array.isArray(e) ? e : (e && e.sets) || []).length;
        max = Math.max(max, n, x.sets || 0);
      });
      var th = "<tr><th>Exercice</th>";
      for (var j = 1; j <= max; j++) th += "<th>S" + j + "</th>";
      var rows = "";
      exs.forEach(function (x) {
        var e = logJour[x.id], sets = Array.isArray(e) ? e : (e && e.sets) || [];
        var nom = (e && e.name) || x.name;
        rows += "<tr><td class='ex'>" + esc_(nom) + (nom !== x.name ? "<br><span class='alt'>alternative à : " + esc_(x.name) + "</span>" : "") + "</td>";
        for (var j = 0; j < max; j++) rows += "<td>" + serie_(sets[j]) + "</td>";
        rows += "</tr>";
      });
      corps += "<h2>" + jour + " — " + esc_(se.title) + "</h2><table>" + th + "</tr>" + rows + "</table>";
    });
  });
  var d0 = cles[0].split("-"), d6 = cles[6].split("-");
  return "<html><head><meta charset='utf-8'><style>" +
    "body{font-family:Arial,Helvetica,sans-serif;color:#111;font-size:11px;margin:24px}" +
    "h1{font-size:20px;margin:0}.sub{color:#666;margin:4px 0 14px}" +
    "h2{font-size:13px;margin:16px 0 6px;padding:4px 8px;background:#ff7a2f;color:#fff;border-radius:4px}" +
    "table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:5px 6px;text-align:center}" +
    "th{background:#f3f3f3}td.ex{text-align:left;width:38%}.alt{color:#888;font-size:9px}.vide{color:#999;margin:0 0 0 8px}" +
    "</style></head><body>" +
    "<h1>Kamass — Récapitulatif de la semaine</h1>" +
    "<p class='sub'>Du " + +d0[2] + " " + MOIS[+d0[1] - 1] + " au " + +d6[2] + " " + MOIS[+d6[1] - 1] + " " + d6[0] +
    " · Séances enregistrées : " + faites + " / " + prevues + "</p>" + corps + "</body></html>";
}

/* ---------- Installation (à lancer UNE fois, depuis l'éditeur) ---------- */
function installer() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "recapHebdo") ScriptApp.deleteTrigger(t);
  });
  var b = function () { return ScriptApp.newTrigger("recapHebdo").timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(21); };
  try { b().nearMinute(0).create(); } catch (e) { b().create(); }
  dossier_();
  envoyerRecap_(true); // mail de test immédiat avec le PDF de la semaine en cours
}

/* ---------- Stockage dans Google Drive ---------- */
function dossier_() {
  var it = DriveApp.getFoldersByName(DOSSIER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(DOSSIER);
}
function lire_() {
  var it = dossier_().getFilesByName(FICHIER);
  if (!it.hasNext()) return {};
  try { return JSON.parse(it.next().getBlob().getDataAsString("UTF-8")); } catch (e) { return {}; }
}
function ecrire_(obj) {
  var f = dossier_(), txt = JSON.stringify(obj);
  var it = f.getFilesByName(FICHIER);
  if (it.hasNext()) it.next().setContent(txt); else f.createFile(FICHIER, txt, "application/json");
  // Copie datée du jour (une par jour, remplacée au fil de la journée)
  var nom = "kamass-" + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd") + ".json";
  var c = f.getFilesByName(nom);
  if (c.hasNext()) c.next().setContent(txt);
  else {
    f.createFile(nom, txt, "application/json");
    var limite = Date.now() - JOURS_DE_COPIES * 864e5, all = f.getFiles();
    while (all.hasNext()) {
      var x = all.next();
      if (/^kamass-\d{4}-\d{2}-\d{2}\.json$/.test(x.getName()) && x.getDateCreated().getTime() < limite) x.setTrashed(true);
    }
  }
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
