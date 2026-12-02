/* ===== Linux Revision App — core ===== */
window.LRA = (function () {
  'use strict';

  var CHAPTERS = window.CHAPTERS || [];
  var LABS = window.LABS || [];
  var QUIZ = window.QUIZ || [];
  var MEMO = window.MEMO || [];
  var NUMBERS = window.NUMBERS || [];
  var COMPARE = window.COMPARE || [];
  var FLASHCARDS = window.FLASHCARDS || [];
  var STUDY_PLAN = window.STUDY_PLAN || [];
  var GLOSSARY = window.GLOSSARY || [];
  var app = document.getElementById('app');
  var KEY = 'linuxRevision.progress.v1';
  var THEME_KEY = 'linuxRevision.theme';
  var progress = loadProgress();
  var INDEX = [];
  var searchSel = -1;
  var memoCat = 'm-files';
  var fcIndex = 0;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function stripHtml(html) {
    var d = document.createElement('div');
    d.innerHTML = html || '';
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function shuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function letter(i) { return ['A', 'B', 'C', 'D'][i] || String(i + 1); }
  function findChapter(id) { for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].id === id) return CHAPTERS[i]; return null; }
  function findLab(id) { for (var i = 0; i < LABS.length; i++) if (LABS[i].id === id) return LABS[i]; return null; }
  function questionCount(ch) { return QUIZ.filter(function (q) { return q.ch === ch; }).length; }

  function loadProgress() {
    var p = { chapters: {}, labs: {}, quiz: {}, exams: [] };
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var x = JSON.parse(raw);
        if (x && typeof x === 'object') {
          p.chapters = x.chapters || {};
          p.labs = x.labs || {};
          p.quiz = x.quiz || {};
          p.exams = x.exams || [];
        }
      }
    } catch (e) {}
    return p;
  }
  function saveProgress() {
    try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch (e) {}
    updateSidebar();
  }
  function doneCount() {
    var n = 0;
    CHAPTERS.forEach(function (c) { if (progress.chapters[c.id]) n++; });
    LABS.forEach(function (l) { if (progress.labs[l.id]) n++; });
    return n;
  }
  function sidebarPct() {
    var total = CHAPTERS.length + LABS.length;
    return total ? Math.round(doneCount() / total * 100) : 0;
  }
  function updateSidebar() {
    var pct = sidebarPct();
    var ring = document.getElementById('sideRing');
    var txt = document.getElementById('sideRingTxt');
    var det = document.getElementById('sideProgressDetail');
    if (ring) ring.style.setProperty('--p', pct);
    if (txt) txt.textContent = pct + '%';
    if (det) det.textContent = doneCount() + ' / ' + (CHAPTERS.length + LABS.length) + ' terminés';
    var nc = document.getElementById('navChapters');
    var nl = document.getElementById('navLabs');
    if (nc) nc.textContent = CHAPTERS.length;
    if (nl) nl.textContent = LABS.length;
  }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast('Copié ✅'); }).catch(function () { fallback(); toast('Copié ✅'); });
    } else { fallback(); toast('Copié ✅'); }
  }

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var btn = document.getElementById('themeBtn');
    if (btn) { btn.textContent = t === 'dark' ? '☀️' : '🌙'; btn.title = t === 'dark' ? 'Thème clair' : 'Thème sombre'; }
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  }

  function pageHead(eyebrow, title, lead) {
    return '<div class="page-head fade-in">' +
      '<div class="eyebrow">' + eyebrow + '</div>' +
      '<h1 class="page-title">' + title + '</h1>' +
      (lead ? '<p class="lead">' + lead + '</p>' : '') +
      '</div>';
  }

  function qBadge(ch) {
    var n = questionCount(ch);
    return '<span class="chip">' + n + ' questions QCM</span>';
  }

  function chapterCard(c) {
    var done = !!progress.chapters[c.id];
    var stat = progress.quiz[c.id] || { seen: 0, correct: 0 };
    var total = questionCount(c.id);
    var pct = total ? Math.min(100, Math.round(stat.seen / total * 100)) : 0;
    var out = [];
    out.push('<a class="chapter-card" href="#/chapter/' + c.id + '" style="--accent:' + c.color + '">');
    out.push('<div class="cc-top"><span class="cc-num">CH ' + c.num + '</span><span class="cc-ico">' + c.icon + '</span></div>');
    out.push('<h3>' + c.title + '</h3>');
    out.push('<p class="cc-sub">' + (c.sub || '') + '</p>');
    out.push('<div class="cc-foot"><span>' + c.sections.length + ' sections</span><span>' + total + ' questions</span>');
    out.push(done ? '<span class="cc-done">Lu ✅</span>' : '<span>À lire</span>');
    out.push('</div><div class="mini-bar"><i style="width:' + pct + '%"></i></div></a>');
    return out.join('');
  }

  function labCard(l) {
    var done = !!progress.labs[l.id];
    return '<a class="lab-card" href="#/lab/' + l.id + '" style="--accent:' + l.color + '">' +
      '<div class="lc-top"><span class="lc-num">' + l.num + '</span><span class="chip">' + l.level + '</span></div>' +
      '<h3>' + l.title + '</h3><p>' + l.objective + '</p>' +
      '<div class="lc-foot"><span>' + l.time + '</span><span>' + (done ? 'Terminé ✅' : 'À faire 🧪') + '</span></div></a>';
  }

  /* ===== HOME ===== */
  function renderHome() {
var first = null;
for (var i = 0; i < CHAPTERS.length; i++) { if (!progress.chapters[CHAPTERS[i].id]) { first = CHAPTERS[i]; break; } }
var contTitle = first ? first.title : 'Révision terminée';
var contSub = first ? ('Chapitre ' + first.num + ' · ' + first.sections.length + ' sections · ' + qBadge(first.id).replace(/<[^>]+>/g, '') + ' à réviser') : 'Tous les chapitres sont lus : passez à l’examen blanc.';
var contHref = first ? '#/chapter/' + first.id : '#/exam';
var out = [];
out.push('<section class="hero fade-in">');
out.push('<div class="hero-tape"></div><div class="hero-grid"><div>');
out.push('<div class="hero-kicker">🎓 RHEL 10 · 17 PDF, 269 slides et 11 labs</div>');
out.push('<h1>Linux Admin-EAM<br><span class="hand">RHEL 10</span> <span class="mark">révision complète</span></h1>');
out.push('<p>Tout le programme dans une interface claire : cours structurés, commandes prêtes à copier, labs corrigés et QCM expliqués. Conçu pour réviser vite et répondre juste le jour de l’examen.</p>');
out.push('<div class="hero-actions"><a class="btn btn-primary" href="' + (first ? '#/chapter/' + first.id : '#/qcm') + '">' + (first ? 'Reprendre la révision' : 'Lancer les QCM') + ' →</a>');
out.push('<a class="btn" href="#/exam">21 examens blancs</a></div>');
out.push('<div class="hero-note">✍️ « Comprendre, pratiquer, retenir. »</div>');
out.push('</div><div class="hero-art"><div class="blob"></div>');
out.push('<div class="terminal-card"><div class="terminal-dots"><i></i><i></i><i></i></div>');
out.push('<div><span class="t-prompt">[root@servera ~]#</span> <span class="t-cmd">systemctl status sshd</span></div>');
out.push('<div class="t-out">● sshd.service - OpenSSH server daemon</div>');
out.push('<div class="t-out"> Loaded: loaded (/usr/lib/systemd/system/sshd.service)</div>');
out.push('<div class="t-out"> Active: <span style="color:#8be9c0">active (running)</span> since Tue</div>');
out.push('<div><span class="t-prompt">[root@servera ~]#</span> <span class="t-cursor"></span></div></div>');
out.push('</div></div></div>');
out.push('<div class="stats">');
out.push('<div class="stat"><b>' + CHAPTERS.length + '</b><span>chapitres</span></div>');
out.push('<div class="stat"><b>' + LABS.length + '</b><span>labs corrigés</span></div>');
out.push('<div class="stat"><b>' + QUIZ.length + '</b><span>questions QCM</span></div>');
 out.push('<div class="stat"><b>21</b><span>examens blancs</span></div>');
out.push('</div></section>');

out.push('<div class="home-grid"><div>');
out.push('<div class="continue-card"><div class="chapter-mini"><div class="num">' + (first ? first.num : '✓') + '</div><div><h3>' + contTitle + '</h3><p>' + contSub + '</p></div></div>');
out.push('<a class="btn btn-teal btn-sm" href="' + contHref + '">Continuer</a></div>');

out.push('<div class="section-head"><h2>Les chapitres</h2><a href="#/chapters">Tout voir →</a></div>');
out.push('<div class="chapter-grid">');
CHAPTERS.forEach(function (c) { out.push(chapterCard(c)); });
out.push('</div>');

out.push('<div class="section-head"><h2>Révision express</h2><a href="#/qcm">Se tester →</a></div>');
out.push('<div class="flashcard-wrap"><div class="flashcard" id="flashcard" data-fc="flip"></div>');
out.push('<div class="row" style="justify-content:space-between;margin-top:10px">');
out.push('<button class="btn btn-sm" data-fc="prev">← Précédente</button>');
out.push('<span class="tiny muted" id="fcCounter">1 / ' + FLASHCARDS.length + '</span>');
out.push('<button class="btn btn-sm" data-fc="next">Suivante →</button></div></div>');

out.push('</div><aside>');
out.push('<div class="card plan-card"><h3 style="font-size:17px;margin-bottom:4px">Plan sur 7 jours</h3>');
out.push('<p class="tiny muted" style="margin-bottom:8px">Un thème par jour, l’examen blanc le septième.</p>');
STUDY_PLAN.forEach(function (p) {
out.push('<div class="plan-day"><div class="d">' + p.d + '</div><div class="t"><b>' + p.t + '</b>' + p.s + '</div></div>');
});
out.push('</div>');
out.push('<div class="card dashed" style="margin-top:16px"><h3 style="font-size:16px">Méthode de révision</h3>');
out.push('<div class="checklist"><div class="check-item">Comprendre avant de mémoriser</div><div class="check-item">Taper chaque commande en lab</div><div class="check-item">Faire le QCM après chaque chapitre</div><div class="check-item">Revoir uniquement les erreurs</div></div>');
out.push('<a class="btn btn-sm" href="#/memo" style="margin-top:8px">Mémo commandes</a></div>');
out.push('</aside></div>');
return out.join('');
}

function updateFlashcard() {
var el = document.getElementById('flashcard');
if (!el || !FLASHCARDS.length) return;
var f = FLASHCARDS[fcIndex];
el.classList.remove('flipped');
el.innerHTML = '<span class="fc-tag">' + (findChapter(f.ch) ? findChapter(f.ch).title : 'Révision') + '</span>' +
'<div class="fc-q">' + f.q + '</div><div class="fc-a">' + f.a + '</div>' +
'<div class="fc-hint">Cliquez sur la carte pour voir la réponse</div>';
var cnt = document.getElementById('fcCounter');
if (cnt) cnt.textContent = (fcIndex + 1) + ' / ' + FLASHCARDS.length;
}

/* ===== CHAPTERS ===== */
function renderChapters() {
var out = [pageHead('Cours · 11 chapitres', 'Tout le programme <span class="hl">expliqué</span>', 'Organisé comme le cours : du shell jusqu’aux journaux. Chaque chapitre contient des exemples, des tableaux comparatifs et les pièges qui reviennent en QCM.')];
out.push('<div class="chapter-grid">');
CHAPTERS.forEach(function (c) { out.push(chapterCard(c)); });
out.push('</div>');
out.push('<div class="card dashed" style="margin-top:24px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span style="font-size:28px">🗺️</span><div style="flex:1"><strong>Vous ne savez pas par où commencer ?</strong><div class="small muted">Suivez le plan sur 7 jours depuis l’accueil, ou lancez directement un QCM pour repérer vos points faibles.</div></div><a class="btn btn-primary btn-sm" href="#/qcm">QCM rapide</a></div>');
return out.join('');
}

function renderChapter(id) {
var c = findChapter(id);
if (!c) return '<div class="card">Chapitre introuvable. <a class="inline" href="#/chapters">Retour aux cours</a></div>';
var idx = CHAPTERS.indexOf(c);
var prev = CHAPTERS[idx - 1], next = CHAPTERS[idx + 1];
var done = !!progress.chapters[c.id];
var out = [];
out.push('<div class="chapter-hero" style="--accent:' + c.color + '">');
out.push('<div class="ch-top"><span class="ch-num">' + c.num + '</span><span class="chip">' + c.source + '</span><span class="chip">⏱ ' + c.minutes + ' min</span></div>');
out.push('<h1>' + c.title + '</h1><p class="ch-sub">' + c.sub + '</p>');
out.push('<div class="ch-meta">' + qBadge(c.id) + '<span class="chip">' + c.sections.length + ' sections</span><span class="chip">' + c.cmds.length + ' commandes clés</span>');
out.push(done ? '<span class="chip teal">Lu ✅</span>' : '');
out.push('</div>');
out.push('<div class="toc">');
c.sections.forEach(function (s) { out.push('<button type="button" class="toc-link" data-scroll="' + s.id + '">' + s.title + '</button>'); });
out.push('</div></div>');

out.push('<div class="chapter-layout"><div class="chapter-body">');
c.sections.forEach(function (s, i) {
out.push('<section class="prose fade-in" id="' + s.id + '">');
out.push('<h2><span class="h-ico">' + ['📖', '🧭', '🗂️', '⌨️', '🧠', '🔗', '🎯', '🧪'][i % 8] + '</span>' + s.title + '</h2>');
out.push(s.html);
out.push('</section>');
});

out.push('<div class="prose"><h2><span class="h-ico">📌</span>L’essentiel à retenir</h2><div class="key-grid">');
c.key.forEach(function (k, i) { out.push('<div class="key-item"><span class="n">' + (i + 1) + '</span><span>' + k + '</span></div>'); });
out.push('</div>');
out.push('<h3>Commandes à connaître</h3><div class="table-wrap"><table><thead><tr><th>Commande</th><th>Rôle</th></tr></thead><tbody>');
c.cmds.forEach(function (cm) { out.push('<tr><td><code>' + esc(cm.c) + '</code></td><td>' + cm.d + '</td></tr>'); });
out.push('</tbody></table></div>');
out.push('<h3>Pièges fréquents en QCM</h3><div class="trap-list">');
c.traps.forEach(function (t) { out.push('<div class="trap"><span>⚠️</span><div>' + t + '</div></div>'); });
out.push('</div>');
out.push('<div class="callout exam"><span class="callout-ico">🎯</span><div><strong>À vous de jouer :</strong> ' + questionCount(c.id) + ' questions corrigées et expliquées pour ce chapitre. <a class="inline" href="#/qcm">Aller au QCM</a> et choisir « ' + c.title + ' ».</div></div>');
out.push('</div>');

out.push('<div class="chapter-nav">');
if (prev) out.push('<a href="#/chapter/' + prev.id + '"><span>← Précédent</span><b>' + prev.title + '</b></a>'); else out.push('<span></span>');
if (next) out.push('<a href="#/chapter/' + next.id + '"><span>Suivant →</span><b>' + next.title + '</b></a>');
out.push('</div></div>');

out.push('<aside><div class="side-card"><h4>Dans ce chapitre</h4>');
out.push('<div class="sc-row"><span>Source</span><b>' + c.source + '</b></div>');
out.push('<div class="sc-row"><span>Sections</span><b>' + c.sections.length + '</b></div>');
out.push('<div class="sc-row"><span>Questions QCM</span><b>' + questionCount(c.id) + '</b></div>');
out.push('<div class="sc-row"><span>Durée</span><b>' + c.minutes + ' min</b></div>');
out.push('<button class="btn ' + (done ? 'btn-teal' : 'btn-primary') + '" data-mark-chapter="' + c.id + '" style="margin-top:12px">' + (done ? '✅ Lu — marquer non lu' : 'Marquer comme lu') + '</button>');
out.push('<a class="btn btn-sm" href="#/qcm" style="margin-top:8px">Se tester sur ce chapitre</a>');
out.push('</div></aside></div>');
return out.join('');
}

/* ===== LABS ===== */
function renderLabs() {
var out = [pageHead('Labs · 11 ateliers', 'Des labs <span class="hl">corrigés pas à pas</span>', 'Chaque lab contient l’objectif, les étapes, les commandes et le résultat attendu. C’est le format qui alimente souvent les questions d’examen.')];
out.push('<div class="lab-grid">');
LABS.forEach(function (l) { out.push(labCard(l)); });
out.push('</div>');
return out.join('');
}

function renderLab(id) {
var l = findLab(id);
if (!l) return '<div class="card">Lab introuvable. <a class="inline" href="#/labs">Retour aux labs</a></div>';
var done = !!progress.labs[l.id];
var out = [];
out.push('<div class="chapter-hero" style="--accent:' + l.color + '"><div class="ch-top"><span class="ch-num">' + l.num + '</span><span class="chip">' + l.source + '</span></div>');
out.push('<h1>' + l.title + '</h1><p class="ch-sub">' + l.objective + '</p>');
out.push('<div class="ch-meta"><span class="chip">⏱ ' + l.time + '</span><span class="chip">' + l.level + '</span>' + (done ? '<span class="chip teal">Terminé ✅</span>' : '') + '</div></div>');
out.push('<div class="lab-meta"><div class="lm"><b>Objectif</b>' + l.objective + '</div><div class="lm"><b>Niveau</b>' + l.level + '</div><div class="lm"><b>Source</b>' + l.source + '</div></div>');
out.push('<div class="lab-steps">');
l.steps.forEach(function (s, i) {
out.push('<div class="step"><div class="step-head"><div class="step-num">' + (i + 1) + '</div><h3>' + s.t + '</h3></div>' + s.html + '</div>');
});
out.push('</div>');
out.push('<div class="grid grid-2" style="margin-top:18px"><div class="card"><h3 style="font-size:17px">✅ Résultat attendu</h3><div class="checklist">');
l.result.forEach(function (r) { out.push('<div class="check-item">' + r + '</div>'); });
out.push('</div></div><div class="card"><h3 style="font-size:17px">⌨️ Commandes du lab</h3><div class="row">');
l.cmds.forEach(function (cm) { out.push('<code style="margin:2px">' + esc(cm) + '</code>'); });
out.push('</div><button class="btn ' + (done ? 'btn-teal' : 'btn-primary') + '" data-mark-lab="' + l.id + '" style="margin-top:14px">' + (done ? '✅ Terminé — marquer à refaire' : 'Marquer le lab comme terminé') + '</button></div></div>');
out.push('<div class="chapter-nav" style="margin-top:18px"><a href="#/labs"><span>←</span><b>Tous les labs</b></a><a href="#/qcm"><span>Se tester</span><b>QCM</b></a></div>');
return out.join('');
}

/* ===== MEMO ===== */
function renderMemo() {
var out = [pageHead('Mémo commandes', 'La fiche <span class="hl">à relire</span>', 'Toutes les commandes importantes au même endroit, classées par thème. Changez d’onglet et copiez la commande dont vous avez besoin.')];
out.push('<div class="memo-tabs" id="memoTabs">');
MEMO.forEach(function (m) { out.push('<button type="button" data-memo-tab="' + m.id + '" class="' + (m.id === memoCat ? 'active' : '') + '">' + m.icon + ' ' + m.title + '</button>'); });
out.push('</div>');
out.push('<div id="memoSections">');
MEMO.forEach(function (m) {
out.push('<section class="memo-section ' + (m.id === memoCat ? 'active' : '') + '" data-memo-section="' + m.id + '">');
out.push('<div class="prose"><h2><span class="h-ico">' + m.icon + '</span>' + m.title + '</h2>');
out.push('<div class="table-wrap"><table><thead><tr><th>Commande</th><th>Ce qu’elle fait</th></tr></thead><tbody>');
m.rows.forEach(function (r) { out.push('<tr><td><code>' + esc(r[0]) + '</code></td><td>' + r[1] + '</td></tr>'); });
out.push('</tbody></table></div>');
out.push('<div class="callout tip"><span class="callout-ico">💡</span><div>' + m.notes.join('<br>') + '</div></div></div></section>');
});
out.push('</div>');

out.push('<div class="section-head"><h2>Les nombres à retenir</h2></div><div class="num-cards">');
NUMBERS.forEach(function (n) { out.push('<div class="num-card"><b>' + n.n + '</b><span>' + n.t + '</span></div>'); });
out.push('</div>');

out.push('<div class="section-head"><h2>Les confusions classiques</h2></div>');
out.push('<div class="table-wrap"><table class="compare"><thead><tr><th></th><th>Premier</th><th></th><th>Second</th></tr></thead><tbody>');
COMPARE.forEach(function (r) { out.push('<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>'); });
out.push('</tbody></table></div>');

out.push('<div class="section-head"><h2>Glossaire</h2></div><div class="glossary">');
GLOSSARY.forEach(function (g) { out.push('<div class="gloss"><b>' + g[0] + '</b>' + g[1] + '</div>'); });
out.push('</div>');
return out.join('');
}

/* ===== TOOLS ===== */
  function renderTools() {
    var out = [pageHead('Calculateurs', 'Calculer <span class="hl">sans se tromper</span>', 'Des outils rapides pour les questions chmod, umask, load average et CIDR. Modifiez une valeur, le résultat se met à jour.')];
    out.push('<div class="tool-grid">');

    out.push('<div class="tool-card"><h3>🔐 Calculateur chmod</h3><div class="tool-sub">Cochez r/w/x : le mode octal et symbolique s’affiche.</div>');
    out.push('<div class="special-row"><label><input type="checkbox" data-special="4"> SUID (4)</label><label><input type="checkbox" data-special="2"> SGID (2)</label><label><input type="checkbox" data-special="1"> Sticky (1)</label></div>');
    out.push('<div class="perm-grid">');
    [['u', 'Propriétaire'], ['g', 'Groupe'], ['o', 'Autres']].forEach(function (cls) {
      out.push('<div class="perm-col"><div class="pc-head">' + cls[1] + '</div>');
      ['r', 'w', 'x'].forEach(function (p) {
        out.push('<label><input type="checkbox" data-perm="' + cls[0] + '-' + p + '"' + (p === 'x' || p === 'r' || (cls[0] === 'u' && p === 'w') ? ' checked' : '') + '> ' + p + '</label>');
      });
      out.push('</div>');
    });
    out.push('</div><div class="calc-out" id="chmodOut"></div>');
    out.push('<div class="tiny muted" style="margin-top:6px">Valeurs par défaut : 755. Essayez 777, 644, 600 ou 2770.</div></div>');

    out.push('<div class="tool-card"><h3>🎭 Calculateur umask</h3><div class="tool-sub">Permissions finales d’un nouveau fichier ou dossier.</div>');
    out.push('<div class="field"><label>umask</label><input type="text" id="umaskInput" value="022" maxlength="4" inputmode="numeric"></div>');
    out.push('<div class="field"><label>Type</label><div class="seg" id="umaskType"><button type="button" data-utype="file" class="active">Fichier (666)</button><button type="button" data-utype="dir">Dossier (777)</button></div></div>');
    out.push('<div class="calc-out" id="umaskOut"></div></div>');

    out.push('<div class="tool-card"><h3>📈 Load average</h3><div class="tool-sub">Charge du système, comparée au nombre de CPU.</div>');
    out.push('<div class="field"><label>load</label><input type="number" id="loadInput" value="2.92" step="0.01" min="0"></div>');
    out.push('<div class="field"><label>Nombre de CPU</label><input type="number" id="cpuInput" value="4" step="1" min="1"></div>');
    out.push('<div class="calc-out" id="loadOut"></div><div class="meter"><i id="loadBar" style="width:0%;background:var(--teal)"></i></div>');
    out.push('<div class="tiny muted" style="margin-top:6px">&lt; 1 par CPU = confortable · 1–2 = saturé · &gt; 2 = surcharge.</div></div>');

    out.push('<div class="tool-card"><h3>🌐 Calculateur CIDR</h3><div class="tool-sub">Réseau, broadcast et hôtes utilisables.</div>');
    out.push('<div class="field"><label>IP/CIDR</label><input type="text" id="cidrInput" value="192.168.10.20/24" style="width:200px"></div>');
    out.push('<div class="calc-out" id="cidrOut"></div></div>');
    out.push('</div>');
    return out.join('');
  }

  function modeToSymbolic(mode, type) {
    var s = type === 'd' ? 'd' : '-';
    var bits = [0o400, 0o200, 0o100, 0o040, 0o020, 0o010, 0o004, 0o002, 0o001];
    var chars = ['r', 'w', 'x', 'r', 'w', 'x', 'r', 'w', 'x'];
    for (var i = 0; i < 9; i++) s += (mode & bits[i]) ? chars[i] : '-';
    return s;
  }
  function calcChmod() {
    var mode = 0;
    $$('[data-perm]').forEach(function (el) {
      if (!el.checked) return;
      var p = el.getAttribute('data-perm');
      var cls = p.charAt(0), bit = p.charAt(2);
      var base = { u: 0o700, g: 0o070, o: 0o007 }[cls];
      var v = { r: 0o400, w: 0o200, x: 0o100 }[bit];
      if (cls === 'g') v = { r: 0o040, w: 0o020, x: 0o010 }[bit];
      if (cls === 'o') v = { r: 0o004, w: 0o002, x: 0o001 }[bit];
      mode |= v;
    });
    var special = 0;
    $$('[data-special]').forEach(function (el) { if (el.checked) special |= parseInt(el.getAttribute('data-special'), 10); });
    mode |= special * 0o1000;
    var sym = modeToSymbolic(mode, '-');
    if (special & 4) sym = sym.substring(0, 3) + (sym.charAt(3) === 'x' ? 's' : 'S') + sym.substring(4);
    if (special & 2) sym = sym.substring(0, 6) + (sym.charAt(6) === 'x' ? 's' : 'S') + sym.substring(7);
    if (special & 1) sym = sym.substring(0, 9) + (sym.charAt(9) === 'x' ? 't' : 'T');
    var oct = mode.toString(8);
    while (oct.length < 3) oct = '0' + oct;
    var out = document.getElementById('chmodOut');
    if (out) out.innerHTML = '<span class="lbl">octal</span>chmod ' + oct + ' file<br><span class="lbl">symbolic</span>' + sym;
  }
  function calcUmask() {
    var input = document.getElementById('umaskInput');
    var out = document.getElementById('umaskOut');
    if (!input || !out) return;
    var val = input.value.trim();
    if (!/^[0-7]{1,4}$/.test(val)) { out.innerHTML = '<span class="lbl">Erreur</span>Entrez un nombre octal entre 0 et 777'; return; }
    var mask = parseInt(val, 8);
    var typeEl = document.querySelector('#umaskType button.active');
    var type = typeEl ? typeEl.getAttribute('data-utype') : 'file';
    var base = type === 'file' ? 0o666 : 0o777;
    var mode = base & (~mask & 0o777);
    var oct = mode.toString(8);
    while (oct.length < 3) oct = '0' + oct;
    out.innerHTML = '<span class="lbl">' + (type === 'file' ? 'Nouveau fichier' : 'Nouveau dossier') + '</span>' + oct + '  ' + modeToSymbolic(mode, type === 'file' ? '-' : 'd');
  }
  function calcLoad() {
    var l = parseFloat(document.getElementById('loadInput').value);
    var c = parseInt(document.getElementById('cpuInput').value, 10);
    var out = document.getElementById('loadOut');
    var bar = document.getElementById('loadBar');
    if (!out || !bar || isNaN(l) || isNaN(c) || c < 1) return;
    var per = l / c;
    var pct = Math.min(100, Math.round(per * 100));
    var color = per < 1 ? 'var(--green)' : (per < 2 ? 'var(--amber)' : 'var(--red)');
    var label = per < 1 ? 'confortable' : (per < 2 ? 'saturé' : 'surcharge');
    out.innerHTML = '<span class="lbl">Par CPU</span>' + per.toFixed(2) + '  (' + pct + '%)<br><span class="lbl">Lecture</span>' + l + ' ÷ ' + c + ' = ' + per.toFixed(2) + ' → ' + label;
    bar.style.width = pct + '%';
    bar.style.background = color;
  }
  function ipToStr(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); }
  function calcCidr() {
    var input = document.getElementById('cidrInput');
    var out = document.getElementById('cidrOut');
    if (!input || !out) return;
    var v = input.value.trim();
    var m = v.match(/^([0-9]{1,3}(?:\.[0-9]{1,3}){3})\/([0-9]|[12][0-9]|3[0-2])$/);
    if (!m) { out.innerHTML = '<span class="lbl">Erreur</span>Format attendu : 192.168.1.10/24'; return; }
    var parts = m[1].split('.').map(Number);
    var valid = parts.every(function (x) { return x >= 0 && x <= 255; });
    if (!valid) { out.innerHTML = '<span class="lbl">Erreur</span>Chaque octet doit être entre 0 et 255'; return; }
    var bits = parseInt(m[2], 10);
    var ip = (((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]) >>> 0;
    var mask = bits === 0 ? 0 : (0xFFFFFFFF << (32 - bits)) >>> 0;
    var net = (ip & mask) >>> 0;
    var bcast = (net | (~mask >>> 0)) >>> 0;
    var hosts = bits >= 31 ? 0 : Math.pow(2, 32 - bits) - 2;
    var first = bits >= 31 ? net : (net + 1) >>> 0;
    var last = bits >= 31 ? bcast : (bcast - 1) >>> 0;
    out.innerHTML = '<span class="lbl">mask</span>' + ipToStr(mask) + '  (/' + bits + ')<br>' +
      '<span class="lbl">network</span>' + ipToStr(net) + '<br>' +
      '<span class="lbl">broadcast</span>' + ipToStr(bcast) + '<br>' +
      '<span class="lbl">hosts</span>' + ipToStr(first) + ' – ' + ipToStr(last) + '  (' + hosts + ' adresses)';
  }
  function initTools() {
    $$('[data-perm], [data-special]').forEach(function (el) { el.addEventListener('change', calcChmod); });
    calcChmod();
    var u = document.getElementById('umaskInput');
    if (u) { u.addEventListener('input', calcUmask); calcUmask(); }
    $$('#umaskType button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#umaskType button').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        calcUmask();
      });
    });
    var l = document.getElementById('loadInput'), c = document.getElementById('cpuInput');
    if (l && c) { l.addEventListener('input', calcLoad); c.addEventListener('input', calcLoad); calcLoad(); }
    var ci = document.getElementById('cidrInput');
    if (ci) { ci.addEventListener('input', calcCidr); calcCidr(); }
  }

  /* ===== PROGRESS ===== */
  function renderProgress() {
var pct = sidebarPct();
var out = [pageHead('Ma progression', 'Où en êtes-vous <span class="hl">dans la révision</span> ?', 'Cette page enregistre les chapitres et labs terminés, ainsi que vos résultats aux QCM et aux examens blancs.')];
out.push('<div class="progress-grid"><div class="card center"><div class="big-ring" style="--p:' + pct + '"><span>' + pct + '%</span></div>');
out.push('<h2 style="font-size:19px;margin-top:12px">' + (pct === 100 ? 'Tout est terminé 🎉' : 'Continuez, c’est en bonne voie') + '</h2>');
out.push('<p class="small muted">' + doneCount() + ' / ' + (CHAPTERS.length + LABS.length) + ' éléments terminés</p></div>');
out.push('<div class="card"><h3 style="font-size:17px">Examens précédents</h3>');
if (!progress.exams.length) out.push('<p class="small muted">Aucun examen blanc pour le moment. <a class="inline" href="#/exam">Commencer maintenant</a>.</p>');
else {
progress.exams.slice().reverse().forEach(function (e) {
 out.push('<div class="history-item"><span title="' + (e.paperTitle || '') + '">' + (e.paper ? 'Sujet ' + (e.paper < 10 ? '0' : '') + e.paper + ' · ' : '') + e.date + '</span><b>' + e.score + '/' + e.total + '</b><span>' + e.pct + '%</span></div>');
});
}
out.push('</div></div>');

out.push('<div class="grid grid-2" style="margin-top:16px"><div class="card"><h3 style="font-size:17px">Chapitres</h3><div class="check-grid">');
CHAPTERS.forEach(function (c) {
out.push('<label><input type="checkbox" data-pch="' + c.id + '"' + (progress.chapters[c.id] ? ' checked' : '') + '> ' + c.num + ' · ' + c.title + '</label>');
});
out.push('</div></div><div class="card"><h3 style="font-size:17px">Labs</h3><div class="check-grid">');
LABS.forEach(function (l) {
out.push('<label><input type="checkbox" data-plab="' + l.id + '"' + (progress.labs[l.id] ? ' checked' : '') + '> ' + l.num + ' · ' + l.title + '</label>');
});
out.push('</div></div></div>');

out.push('<div class="card" style="margin-top:16px"><h3 style="font-size:17px">Progression QCM par chapitre</h3>');
CHAPTERS.forEach(function (c) {
var st = progress.quiz[c.id] || { seen: 0, correct: 0 };
var total = questionCount(c.id);
var p = total ? Math.round(st.seen / total * 100) : 0;
var acc = st.seen ? Math.round(st.correct / st.seen * 100) : 0;
out.push('<div class="bar-row"><span>' + c.title + '</span><div class="bar"><i style="width:' + p + '%"></i></div><span>' + st.seen + '/' + total + '</span></div>');
out.push('<div class="tiny muted" style="margin:-4px 0 6px 128px">Précision : ' + acc + '%</div>');
});
out.push('</div>');

out.push('<div class="card dashed" style="margin-top:16px;display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap"><div><strong>Recommencer à zéro ?</strong><div class="small muted">Toute la progression et les résultats enregistrés dans ce navigateur seront effacés.</div></div><button class="btn btn-coral btn-sm" id="resetProgress">Effacer la progression</button></div>');
return out.join('');
}

/* ===== SEARCH ===== */
  function addIndex(type, icon, title, desc, route, hay) {
    INDEX.push({ type: type, icon: icon, title: title, desc: desc || '', route: route, hay: (title + ' ' + desc + ' ' + (hay || '')).toLowerCase() });
  }
  function buildIndex() {
    INDEX = [];
    CHAPTERS.forEach(function (c) {
      addIndex('Cours', c.icon, c.title, c.sub, '#/chapter/' + c.id, c.key.join(' '));
      c.sections.forEach(function (s) { addIndex('Cours', '📖', s.title, c.title, '#/chapter/' + c.id, stripHtml(s.html)); });
      c.cmds.forEach(function (cm) { addIndex('Commande', '⌨️', cm.c, c.title, '#/chapter/' + c.id, cm.d); });
    });
    LABS.forEach(function (l) {
      addIndex('Lab', '🧪', l.title, l.objective, '#/lab/' + l.id, l.steps.map(function (s) { return s.t + ' ' + stripHtml(s.html); }).join(' '));
    });
    QUIZ.forEach(function (q) { addIndex('QCM', '✅', stripHtml(q.q), findChapter(q.ch) ? findChapter(q.ch).title : '', '#/qcm', stripHtml(q.exp) + ' ' + q.opts.join(' ')); });
    MEMO.forEach(function (m) {
      m.rows.forEach(function (r) { addIndex('Mémo', m.icon, r[0], m.title + ' — ' + r[1], '#/memo', ''); });
    });
    GLOSSARY.forEach(function (g) { addIndex('Glossaire', '📘', g[0], g[1], '#/memo', ''); });
  }
  function openSearch() {
    var modal = document.getElementById('searchModal');
    if (!modal) return;
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    var inp = document.getElementById('searchInput');
    if (inp) { inp.value = ''; inp.focus(); }
    renderSearch('');
  }
  function closeSearch() {
    var modal = document.getElementById('searchModal');
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
  }
  function renderSearch(q) {
    var box = document.getElementById('searchResults');
    if (!box) return;
    var query = (q || '').trim().toLowerCase();
    var list;
    if (!query) {
 list = INDEX.filter(function (x) { return x.type === 'Cours'; }).slice(0, 8);
 } else {
 var words = query.split(/\s+/);
 list = INDEX.map(function (x, i) {
 if (!words.every(function (w) { return x.hay.indexOf(w) !== -1; })) return null;
 var t = x.title.toLowerCase(), d = x.desc.toLowerCase(), s = 0;
 if (t === query) s += 1000;
 if (t.indexOf(query) !== -1) s += 260;
 words.forEach(function (w) {
 if (t.indexOf(w) !== -1) s += 90;
 if (d.indexOf(w) !== -1) s += 25;
 if (x.hay.indexOf(w) !== -1) s += 5;
 });
 return { x: x, s: s, i: i };
 }).filter(Boolean).sort(function (a, b) { return b.s - a.s || a.i - b.i; }).slice(0, 24).map(function (o) { return o.x; });
 }
 if (!list.length) { box.innerHTML = '<div class="sr-empty">Aucun résultat. Essayez « chmod », « fstab », « LVM » ou « signals ».</div>'; return; }
    var out = [];
    list.forEach(function (x, i) {
      out.push('<a class="sr-item' + (i === 0 ? ' sel' : '') + '" href="' + x.route + '" data-search-item>');
      out.push('<span class="sr-ico">' + x.icon + '</span><div><div class="sr-t">' + esc(x.title) + '</div><div class="sr-d">' + esc(x.desc).slice(0, 130) + '</div></div>');
      out.push('<span class="sr-type">' + x.type + '</span></a>');
    });
    box.innerHTML = out.join('');
    searchSel = 0;
  }
  function initSearch() {
    var btn = document.getElementById('searchBtn');
    var close = document.getElementById('searchClose');
    var inp = document.getElementById('searchInput');
    var modal = document.getElementById('searchModal');
    if (btn) btn.addEventListener('click', openSearch);
    if (close) close.addEventListener('click', closeSearch);
    if (inp) inp.addEventListener('input', function () { renderSearch(inp.value); });
    if (modal) modal.addEventListener('click', function (e) {
      if (e.target === modal) closeSearch();
      var item = e.target.closest('[data-search-item]');
      if (item) closeSearch();
    });
  }

  /* ===== ROUTER ===== */
  function parseRoute() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    if (!raw) return { view: 'home', id: null };
    var parts = raw.split('/');
    return { view: parts[0] || 'home', id: parts[1] || null };
  }
  function activeNav(view) {
    var map = { home: 'home', chapters: 'chapters', chapter: 'chapters', labs: 'labs', lab: 'labs', qcm: 'qcm', exam: 'exam', example: 'example', memo: 'memo', tools: 'tools', progress: 'progress' };
    var name = map[view] || 'home';
    $$('.nav a').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-nav') === name); });
  }
  function setCrumbs(view, id) {
    var el = document.getElementById('crumbs');
    if (!el) return;
    var parts = ['<a href="#/home">Accueil</a>'];
    if (view === 'chapter') {
      var c = findChapter(id);
      parts.push('<span class="sep">/</span><a href="#/chapters">Cours</a>');
      parts.push('<span class="sep">/</span><strong>' + (c ? c.title : '') + '</strong>');
      document.title = (c ? c.title : 'Chapitre') + ' — Linux Admin-EAM';
    } else if (view === 'chapters') {
      parts.push('<span class="sep">/</span><strong>Cours</strong>'); document.title = 'Cours — Linux Admin-EAM';
    } else if (view === 'labs') {
      parts.push('<span class="sep">/</span><strong>Labs</strong>'); document.title = 'Labs — Linux Admin-EAM';
    } else if (view === 'lab') {
      var l = findLab(id);
      parts.push('<span class="sep">/</span><a href="#/labs">Labs</a>');
      parts.push('<span class="sep">/</span><strong>' + (l ? l.title : '') + '</strong>');
      document.title = (l ? l.title : 'Lab') + ' — Linux Admin-EAM';
    } else {
      var labels = { home: 'Accueil', qcm: 'Entraînement QCM', exam: 'Examen blanc', example: 'Sujet type', memo: 'Mémo commandes', tools: 'Calculateurs', progress: 'Progression' };
      parts.push('<span class="sep">/</span><strong>' + (labels[view] || '') + '</strong>');
      document.title = (labels[view] || 'Linux Admin-EAM') + ' — Linux Admin-EAM';
    }
    el.innerHTML = parts.join('');
  }
  function render() {
    var r = parseRoute();
    if (LRA.onRoute) LRA.onRoute(r.view);
    var html = '';
    if (r.view === 'chapter') html = renderChapter(r.id);
    else if (r.view === 'chapters') html = renderChapters();
    else if (r.view === 'labs') html = renderLabs();
    else if (r.view === 'lab') html = renderLab(r.id);
    else if (r.view === 'memo') html = renderMemo();
    else if (r.view === 'tools') html = renderTools();
    else if (r.view === 'progress') html = renderProgress();
    else if (r.view === 'qcm' && LRA.renderQCM) html = LRA.renderQCM();
    else if (r.view === 'exam' && LRA.renderExam) html = LRA.renderExam();
    else if (r.view === 'example' && LRA.renderExample) html = LRA.renderExample();
    else html = renderHome();
    app.innerHTML = html;
    activeNav(r.view);
    setCrumbs(r.view, r.id);
    document.body.classList.remove('nav-open');
    var overlay = document.getElementById('overlay');
    if (overlay) overlay.setAttribute('aria-hidden', 'true');
    addCopyButtons();
    if (r.view === 'home') updateFlashcard();
    if (r.view === 'tools') initTools();
    if (LRA.afterRoute) LRA.afterRoute(r);
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }

  function addCopyButtons() {
    $$('.cmd').forEach(function (pre) {
      if (pre.querySelector('.copy-btn')) return;
      var code = pre.querySelector('code');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.textContent = 'Copier';
      btn.addEventListener('click', function () { copyText(code ? code.textContent : pre.textContent); });
      pre.appendChild(btn);
    });
  }

  /* ===== INIT ===== */
  function init() {
    var savedTheme = null;
    try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) {}
    if (!savedTheme) savedTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    applyTheme(savedTheme);
    updateSidebar();
    buildIndex();
    initSearch();

    var menu = document.getElementById('menuBtn');
    var overlay = document.getElementById('overlay');
    function closeNav() { document.body.classList.remove('nav-open'); if (menu) menu.setAttribute('aria-expanded', 'false'); if (overlay) overlay.setAttribute('aria-hidden', 'true'); }
    if (menu) menu.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (overlay) overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
    });
    if (overlay) overlay.addEventListener('click', closeNav);
    $$('.nav a').forEach(function (a) { a.addEventListener('click', closeNav); });

    var themeBtn = document.getElementById('themeBtn');
    if (themeBtn) themeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme');
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
      if (e.key === 'Escape') { closeSearch(); closeNav(); return; }
      if (!document.getElementById('searchModal').hidden) {
        var items = $$('#searchResults [data-search-item]');
        if (!items.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          searchSel = Math.max(0, Math.min(items.length - 1, searchSel + (e.key === 'ArrowDown' ? 1 : -1)));
          items.forEach(function (it, i) { it.classList.toggle('sel', i === searchSel); });
          items[searchSel].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Enter' && items[searchSel]) { e.preventDefault(); items[searchSel].click(); }
        return;
      }
      if (e.key === '/' && !/input|textarea|select/i.test((e.target.tagName || ''))) { e.preventDefault(); openSearch(); }
    });

    app.addEventListener('click', function (e) {
      var sc = e.target.closest('[data-scroll]');
      if (sc) {
        var target = document.getElementById(sc.getAttribute('data-scroll'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      var mc = e.target.closest('[data-mark-chapter]');
      if (mc) {
        var cid = mc.getAttribute('data-mark-chapter');
        progress.chapters[cid] = !progress.chapters[cid];
        saveProgress();
        mc.textContent = progress.chapters[cid] ? '✅ Lu — marquer non lu' : 'Marquer comme lu';
        mc.className = 'btn ' + (progress.chapters[cid] ? 'btn-teal' : 'btn-primary');
        toast(progress.chapters[cid] ? 'Chapitre enregistré ✅' : 'Chapitre marqué non lu');
        return;
      }
      var ml = e.target.closest('[data-mark-lab]');
      if (ml) {
        var lid = ml.getAttribute('data-mark-lab');
        progress.labs[lid] = !progress.labs[lid];
        saveProgress();
        ml.textContent = progress.labs[lid] ? '✅ Terminé — marquer à refaire' : 'Marquer le lab comme terminé';
        ml.className = 'btn ' + (progress.labs[lid] ? 'btn-teal' : 'btn-primary');
        toast(progress.labs[lid] ? 'Lab enregistré ✅' : 'Lab marqué à refaire');
        return;
      }
      var fc = e.target.closest('[data-fc]');
      if (fc) {
        var act = fc.getAttribute('data-fc');
        if (act === 'next') { fcIndex = (fcIndex + 1) % FLASHCARDS.length; updateFlashcard(); }
        else if (act === 'prev') { fcIndex = (fcIndex - 1 + FLASHCARDS.length) % FLASHCARDS.length; updateFlashcard(); }
        else { fc.classList.toggle('flipped'); }
        return;
      }
      var tab = e.target.closest('[data-memo-tab]');
      if (tab) {
        memoCat = tab.getAttribute('data-memo-tab');
        $$('#memoTabs button').forEach(function (b) { b.classList.toggle('active', b === tab); });
        $$('[data-memo-section]').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-memo-section') === memoCat); });
        return;
      }
      if (e.target.id === 'resetProgress') {
        if (confirm('Effacer toute la progression et les résultats enregistrés ?')) {
          try { localStorage.removeItem(KEY); } catch (err) {}
          location.reload();
        }
      }
    });

    app.addEventListener('change', function (e) {
      var pch = e.target.getAttribute('data-pch');
      var plab = e.target.getAttribute('data-plab');
      if (pch) { progress.chapters[pch] = e.target.checked; saveProgress(); renderPreserve(); return; }
      if (plab) { progress.labs[plab] = e.target.checked; saveProgress(); renderPreserve(); return; }
    });

    window.addEventListener('hashchange', render);
    if (!location.hash) { try { history.replaceState(null, '', '#/home'); } catch (e) {} }
    render();
  }
  function renderPreserve() {
    var y = window.scrollY;
    var r = parseRoute();
    var html = '';
    if (r.view === 'progress') html = renderProgress();
    else html = renderHome();
    app.innerHTML = html;
    addCopyButtons();
    if (r.view === 'progress') {
      // re-bind nothing; delegation handles changes
    }
    window.scrollTo(0, y);
  }

  return {
    init: init,
    render: render,
    $: $, $$: $$, esc: esc, stripHtml: stripHtml, shuffle: shuffle, letter: letter,
    toast: toast, saveProgress: saveProgress, updateSidebar: updateSidebar,
    findChapter: findChapter, findLab: findLab, questionCount: questionCount,
    progress: progress, pageHead: pageHead, addCopyButtons: addCopyButtons,
    getMemoCat: function () { return memoCat; }
  };
})();

document.addEventListener('DOMContentLoaded', function () { window.LRA.init(); });