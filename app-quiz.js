/* ===== Linux Revision App — quiz, exam, example ===== */
(function () {
  'use strict';
  var L = window.LRA;
  if (!L) return;
  var QUIZ = window.QUIZ || [];
  var CHAPTERS = window.CHAPTERS || [];
  var EXAMS = window.EXAMS || [];
  var EXAMPLE_IDS = window.EXAMPLE_IDS || [];

  var quizState = null;
  var quizFilter = 'all';
  var quizCount = 10;
  var examState = null;
  var examTimer = null;
  var exampleState = null;

  function qLetter(i) { return L.letter(i); }
  function chapterOf(id) { return L.findChapter(id); }
  function fmtTime(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  function presentQuestion(q) {
    var order = L.shuffle([0, 1, 2, 3]);
    return { id: q.id, ch: q.ch, q: q.q, exp: q.exp, opts: order.map(function (i) { return q.opts[i]; }), ans: order.indexOf(q.ans) };
  }
  function presentAt(q, target) {
    var order = [0, 1, 2, 3];
    var cur = q.ans;
    var tmp = order[target];
    order[target] = order[cur];
    order[cur] = tmp;
    return { id: q.id, ch: q.ch, q: q.q, exp: q.exp, opts: order.map(function (i) { return q.opts[i]; }), ans: order.indexOf(q.ans) };
  }
  var EXAMPLE_POS = [1, 3, 0, 2, 2, 0, 3, 1, 0, 2, 3, 1, 2, 0, 1, 3, 3, 1, 0, 2];

  /* ================= QCM TRAINING ================= */
  function renderQCM() {
    if (quizState && quizState.finished) return quizResult();
    if (quizState) return quizQuestion();
    return quizSetup();
  }

  function quizSetup() {
    var total = QUIZ.length;
    var pool = quizFilter === 'all' ? QUIZ : QUIZ.filter(function (q) { return q.ch === quizFilter; });
    var out = [];
    out.push(L.pageHead('Entraînement QCM', 'Testez-vous <span class="hl">sans pression</span>', 'Chaque question propose 4 choix, une correction immédiate et une explication. Choisissez un chapitre ou mélangez tout le programme.'));
    out.push('<div class="quiz-setup"><div class="card">');
    out.push('<div class="qset-head"><div><h2 style="font-size:21px;margin-bottom:4px">Configurer la session</h2><div class="small muted">' + total + ' questions dans la banque · ' + pool.length + ' disponibles</div></div><span class="stamp ' + (quizFilter === 'all' ? 'blue' : 'pink') + '">' + (quizFilter === 'all' ? 'Tout' : chapterOf(quizFilter).title) + '</span></div>');
    out.push('<div class="field" style="margin-top:16px"><label>Chapitre</label><div class="chips">');
    out.push('<button type="button" class="fchip ' + (quizFilter === 'all' ? 'active' : '') + '" data-quiz-filter="all">Tout (' + total + ')</button>');
    CHAPTERS.forEach(function (c) {
      var n = QUIZ.filter(function (q) { return q.ch === c.id; }).length;
      out.push('<button type="button" class="fchip ' + (quizFilter === c.id ? 'active' : '') + '" data-quiz-filter="' + c.id + '">' + c.icon + ' ' + c.title + ' (' + n + ')</button>');
    });
    out.push('</div></div>');
    out.push('<div class="qconfig"><div class="field"><label>Nombre de questions</label><select id="quizCount">');
    [10, 20, 30, 'all'].forEach(function (n) {
      out.push('<option value="' + n + '"' + (String(quizCount) === String(n) ? ' selected' : '') + '>' + (n === 'all' ? 'Toutes les questions (' + pool.length + ')' : n + ' questions') + '</option>');
    });
    out.push('</select></div><div class="field"><label>Mode</label><div class="mode-pill">✅ Correction immédiate + explication</div></div></div>');
    out.push('<button class="btn btn-primary btn-lg" data-quiz-start style="margin-top:14px">Commencer l’entraînement →</button>');
    out.push('<p class="tiny muted" style="margin-top:10px">Les questions sont mélangées à chaque session. Le résultat est enregistré dans votre progression.</p>');
    out.push('</div><div class="card"><h3 style="font-size:17px">Banque par chapitre</h3><div class="bank-list">');
    CHAPTERS.forEach(function (c) {
      var n = QUIZ.filter(function (q) { return q.ch === c.id; }).length;
      var p = total ? Math.round(n / total * 100) : 0;
      out.push('<div class="bank-row"><span>' + c.icon + ' ' + c.title + '</span><div class="bar"><i style="width:' + p + '%"></i></div><b>' + n + '</b></div>');
    });
    out.push('</div><div class="callout tip" style="margin-top:14px"><span class="callout-ico">💡</span><div>Répondez sans regarder l’explication, puis corrigez. En cas d’erreur, lisez l’explication et retentez la question.</div></div></div></div>');
    return out.join('');
  }

  function startQuiz() {
    var pool = quizFilter === 'all' ? QUIZ.slice() : QUIZ.filter(function (q) { return q.ch === quizFilter; });
    pool = L.shuffle(pool).map(presentQuestion);
    var n = quizCount === 'all' ? pool.length : Math.min(parseInt(quizCount, 10), pool.length);
    if (!n) { L.toast('Aucune question pour cette sélection'); return; }
    quizState = { pool: pool.slice(0, n), idx: 0, selected: null, checked: false, correct: 0, answers: [], finished: false, filter: quizFilter, count: quizCount };
    L.render();
  }

  function quizQuestion() {
    var st = quizState, q = st.pool[st.idx];
    var total = st.pool.length;
    var ch = chapterOf(q.ch);
    var pct = Math.round(st.idx / total * 100);
    var out = [];
    out.push('<div class="quiz-top"><div><div class="eyebrow">Entraînement QCM</div><div class="small muted">' + (st.filter === 'all' ? 'Tous les chapitres' : ch.title) + '</div></div><div class="quiz-counter"><b>' + (st.idx + 1) + '</b> / ' + total + '</div></div>');
    out.push('<div class="quiz-bar"><i style="width:' + pct + '%"></i></div>');
    out.push('<div class="q-card">');
    out.push('<div class="q-meta"><span class="chip" style="border-color:' + ch.color + '">' + ch.icon + ' ' + ch.title + '</span><span class="tiny muted">Question #' + (st.idx + 1) + '</span></div>');
    out.push('<div class="q-text">' + q.q + '</div><div class="options">');
    q.opts.forEach(function (op, i) {
      var cls = 'option';
      if (st.checked) {
        if (i === q.ans) cls += ' correct';
        else if (i === st.selected) cls += ' wrong';
        else cls += ' dim';
      } else if (i === st.selected) cls += ' selected';
      out.push('<button type="button" class="' + cls + '" data-quiz-opt="' + i + '"><span class="opt-letter">' + qLetter(i) + '</span><span class="opt-text">' + op + '</span></button>');
    });
    out.push('</div>');
    if (st.checked) {
      var ok = st.selected === q.ans;
      out.push('<div class="feedback ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '✅ Correct !' : '❌ Incorrect. Bonne réponse : ' + qLetter(q.ans)) + '</b><div>' + q.exp + '</div></div>');
    }
    out.push('<div class="q-actions">');
    if (!st.checked) out.push('<button class="btn btn-primary" data-quiz-check>Vérifier la réponse</button>');
    else out.push('<button class="btn btn-primary" data-quiz-next>' + (st.idx + 1 >= total ? 'Voir le résultat →' : 'Question suivante →') + '</button>');
    out.push('<button class="btn btn-sm" data-quiz-abort>Quitter</button>');
    out.push('</div></div>');
    out.push('<div class="tiny muted center" style="margin-top:12px">' + (st.checked ? 'L’explication est ci-dessus. Prenez votre temps.' : 'Choisissez une réponse. La correction s’affichera ensuite.') + '</div>');
    return out.join('');
  }

  function checkQuiz() {
    var st = quizState;
    if (!st || st.checked) return;
    if (st.selected == null) { L.toast('Choisissez d’abord une réponse'); return; }
    var q = st.pool[st.idx];
    var ok = st.selected === q.ans;
    st.checked = true;
    if (ok) st.correct++;
    st.answers.push({ q: q, pick: st.selected, ok: ok });
    var stats = L.progress.quiz[q.ch] || { seen: 0, correct: 0 };
    stats.seen++;
    if (ok) stats.correct++;
    L.progress.quiz[q.ch] = stats;
    L.saveProgress();
    L.render();
  }

  function nextQuiz() {
    var st = quizState;
    if (!st) return;
    if (st.idx + 1 >= st.pool.length) { st.finished = true; L.render(); return; }
    st.idx++;
    st.selected = null;
    st.checked = false;
    L.render();
  }

  function quizResult() {
    var st = quizState;
    var total = st.pool.length;
    var pct = Math.round(st.correct / total * 100);
    var msg = pct >= 80 ? 'Excellent, vous êtes prêt !' : (pct >= 60 ? 'Bien, mais revoyez les erreurs.' : 'Relisez le chapitre avant l’examen.');
    var wrong = st.answers.filter(function (a) { return !a.ok; });
    var out = [];
    out.push('<div class="result-hero fade-in"><div class="big-ring" style="--p:' + pct + '"><span>' + pct + '%</span></div>');
    out.push('<div><div class="eyebrow">Résultat de l’entraînement</div><h1 style="font-size:34px;margin:4px 0">' + st.correct + ' / ' + total + '</h1>');
    out.push('<p class="lead" style="margin-bottom:10px">' + msg + '</p>');
    out.push('<div class="row"><button class="btn btn-primary" data-quiz-retry>Refaire la même session</button><button class="btn" data-quiz-setup>Changer les réglages</button></div></div></div>');
    if (wrong.length) {
      out.push('<div class="section-head"><h2>Erreurs à revoir</h2><span class="chip coral">' + wrong.length + '</span></div>');
      wrong.forEach(function (a) {
        var ch = chapterOf(a.q.ch);
        out.push('<div class="wrong-card"><div class="q-meta"><span class="chip">' + ch.icon + ' ' + ch.title + '</span></div><div class="q-text" style="font-size:16px">' + a.q.q + '</div>');
        out.push('<div class="ans-line bad">Votre réponse : ' + qLetter(a.pick) + ') ' + a.q.opts[a.pick] + '</div>');
        out.push('<div class="ans-line good">Bonne réponse : ' + qLetter(a.q.ans) + ') ' + a.q.opts[a.q.ans] + '</div>');
        out.push('<div class="explain">' + a.q.exp + '</div></div>');
      });
    } else {
      out.push('<div class="card dashed center" style="margin-top:18px"><div style="font-size:40px">🎉</div><h3>Aucune erreur, parfait !</h3><p class="muted">Passez à l’examen blanc pour confirmer.</p><a class="btn btn-primary" href="#/exam">Examen blanc · 25 questions</a></div>');
    }
    return out.join('');
  }

  /* ================= EXAM ================= */
  function buildExamPool(n) {
    var groups = CHAPTERS.map(function (c) { return L.shuffle(QUIZ.filter(function (q) { return q.ch === c.id; })); });
    var picked = [];
    groups.forEach(function (g) { if (g[0]) picked.push(g[0]); if (g[1]) picked.push(g[1]); });
    var rest = [];
    groups.forEach(function (g) { rest = rest.concat(g.slice(2)); });
    rest = L.shuffle(rest);
    while (picked.length < n && rest.length) picked.push(rest.pop());
    return L.shuffle(picked).slice(0, n);
  }

  function findExam(id) {
 for (var i = 0; i < EXAMS.length; i++) { if (EXAMS[i].id === id) return EXAMS[i]; }
 return null;
 }
 function examQuestions(exam) {
 var byId = {};
 QUIZ.forEach(function (q) { byId[q.id] = q; });
 return exam.questions.map(function (id) { return byId[id]; }).filter(Boolean);
 }
 function pad2(n) { return n < 10 ? '0' + n : '' + n; }
 function startExam(paperId) {
 var exam = findExam(paperId);
 var pool = exam ? examQuestions(exam) : buildExamPool(25);
 examState = {
 paper: exam ? exam.id : null,
 paperNum: exam ? EXAMS.indexOf(exam) + 1 : 0,
 paperTitle: exam ? exam.title : 'Sujet aléatoire',
 pool: pool.map(presentQuestion),
 idx: 0,
 answers: {},
 flags: {},
 remaining: (exam && exam.duration ? exam.duration : 30) * 60,
 submitted: false,
 result: null
 };
 startTimer();
 L.render();
 }
 function startTimer() {
    stopTimer();
    examTimer = setInterval(function () {
      if (!examState || examState.submitted) { stopTimer(); return; }
      examState.remaining--;
      var el = document.getElementById('examTimer');
      if (el) el.textContent = fmtTime(Math.max(0, examState.remaining));
      if (examState.remaining <= 0) { stopTimer(); submitExam(true); }
    }, 1000);
  }
  function stopTimer() { if (examTimer) { clearInterval(examTimer); examTimer = null; } }

  function renderExam() {
    if (examState && examState.submitted) return examResult();
    if (examState) return examActive();
    return examSetup();
  }

  function examSetup() {
 var out = [];
 var accents = ['teal', 'coral', 'violet', 'orange', 'blue', 'pink'];
 out.push(L.pageHead('Examen blanc', '21 sujets <span class="hl">pour vous tester</span>', 'Chaque sujet contient 25 questions, 30 minutes et une correction détaillée. Choisissez un examen ou laissez le hasard composer le vôtre.'));
 out.push('<div class="exam-library-hero card">');
 out.push('<div class="exam-library-copy"><div class="stamp pink">Banque d’examens</div><h2>21 examens blancs</h2><p>Des sujets complets qui couvrent les 11 chapitres, avec des questions différentes d’un examen à l’autre. Le mode aléatoire crée un nouveau mélange à chaque lancement.</p></div>');
 out.push('<div class="exam-library-action"><button class="btn btn-primary btn-lg" data-exam-start="random">🎲 Sujet aléatoire</button><span class="tiny muted">25 questions · 30 minutes · 60 % pour réussir</span></div>');
 out.push('</div>');
 out.push('<div class="exam-library-heading"><div><h2>Choisir un sujet</h2><p class="small muted">Cliquez sur un sujet pour démarrer. Vous pourrez revenir à la banque après la correction.</p></div><span class="chip">21 sujets disponibles</span></div>');
 out.push('<div class="exam-paper-grid">');
 EXAMS.forEach(function (exam, i) {
 var shortTitle = exam.title.replace(/^Examen\s+\d+\s+—\s*/, '');
 out.push('<article class="exam-paper-card accent-' + accents[i % accents.length] + '">');
 out.push('<div class="exam-paper-top"><span class="exam-paper-num">Sujet ' + pad2(i + 1) + '</span><span class="exam-paper-count">25 QCM</span></div>');
 out.push('<h3>' + shortTitle + '</h3><p>' + exam.desc + '</p>');
 out.push('<div class="exam-paper-meta"><span>⏱ 30 min</span><span>📚 11 chapitres</span></div>');
 out.push('<div class="exam-paper-foot"><span class="tiny muted">Correction détaillée</span><button class="btn btn-sm exam-paper-btn" data-exam-start="' + exam.id + '">Commencer →</button></div>');
 out.push('</article>');
 });
 out.push('</div>');
 out.push('<div class="exam-library-foot card dashed"><div class="exam-foot-item"><b>25 questions</b><span>Un mélange équilibré sur les 11 chapitres.</span></div><div class="exam-foot-item"><b>30 minutes</b><span>Chronomètre réel, comme le jour J.</span></div><div class="exam-foot-item"><b>Correction</b><span>Résultat par chapitre et explications.</span></div></div>');
 return out.join('');
 }
 function examActive() {
    var st = examState;
    var q = st.pool[st.idx];
    var out = [];
    out.push('<div class="exam-top"><div><div class="eyebrow">Examen blanc · ' + (st.paperNum ? 'Sujet ' + pad2(st.paperNum) : 'Sujet aléatoire') + '</div><div class="small muted">' + (st.paperTitle || 'Toutes les questions') + ' · Répondez à toutes les questions avant la remise</div></div>');
    out.push('<div class="exam-clock"><span>⏱</span><b id="examTimer">' + fmtTime(st.remaining) + '</b></div>');
    out.push('<div class="exam-count">Répondues <b id="examAnswered">' + Object.keys(st.answers).length + '</b> / ' + st.pool.length + '</div></div>');
    out.push('<div class="exam-layout"><div id="examQuestion">' + examQuestionHTML() + '</div>');
    out.push('<aside class="exam-side"><div class="card"><h4>Carte des questions</h4><div class="exam-nav" id="examNav">' + examNavHTML() + '</div>');
    out.push('<div class="exam-legend"><span><i class="dot answered"></i>Répondue</span><span><i class="dot current"></i>Actuelle</span><span><i class="dot flagged"></i>Marquée</span></div>');
    out.push('<button class="btn btn-coral" data-exam-submit style="margin-top:12px">Remettre l’examen</button>');
    out.push('<button class="btn btn-sm" data-exam-quit style="margin-top:7px">Quitter sans rendre</button></div></aside></div>');
    return out.join('');
  }

  function examQuestionHTML() {
    var st = examState, q = st.pool[st.idx];
    var ch = chapterOf(q.ch);
    var pick = st.answers[q.id];
    var flagged = !!st.flags[q.id];
    var out = [];
    out.push('<div class="q-card exam-q"><div class="q-meta"><span class="chip" style="border-color:' + ch.color + '">' + ch.icon + ' ' + ch.title + '</span><span class="q-num-badge">Question ' + (st.idx + 1) + '</span><button class="flag-btn ' + (flagged ? 'on' : '') + '" data-exam-flag>' + (flagged ? '🚩 Marquée' : '⚐ Marquer') + '</button></div>');
    out.push('<div class="q-text">' + q.q + '</div><div class="options">');
    q.opts.forEach(function (op, i) {
      out.push('<button type="button" class="option ' + (pick === i ? 'selected' : '') + '" data-exam-opt="' + i + '"><span class="opt-letter">' + qLetter(i) + '</span><span class="opt-text">' + op + '</span></button>');
    });
    out.push('</div><div class="q-actions"><button class="btn" data-exam-prev' + (st.idx === 0 ? ' disabled' : '') + '>← Précédente</button>');
    out.push('<button class="btn btn-primary" data-exam-next>' + (st.idx + 1 >= st.pool.length ? 'Dernière question' : 'Suivante →') + '</button></div></div>');
    return out.join('');
  }

  function examNavHTML() {
    var st = examState;
    var out = [];
    st.pool.forEach(function (q, i) {
      var cls = 'exam-dot';
      if (st.answers[q.id] != null) cls += ' answered';
      if (i === st.idx) cls += ' current';
      if (st.flags[q.id]) cls += ' flagged';
      out.push('<button type="button" class="' + cls + '" data-exam-go="' + i + '">' + (i + 1) + '</button>');
    });
    return out.join('');
  }

  function examSelect(i) {
    var st = examState;
    if (!st || st.submitted) return;
    var q = st.pool[st.idx];
    st.answers[q.id] = i;
    var wrap = document.getElementById('examQuestion');
    if (wrap) {
      wrap.querySelectorAll('[data-exam-opt]').forEach(function (b) {
        b.classList.toggle('selected', parseInt(b.getAttribute('data-exam-opt'), 10) === i);
      });
    }
    var cnt = document.getElementById('examAnswered');
    if (cnt) cnt.textContent = Object.keys(st.answers).length;
    var nav = document.getElementById('examNav');
    if (nav) nav.innerHTML = examNavHTML();
  }
  function examGo(i) {
    if (!examState) return;
    if (i < 0 || i >= examState.pool.length) return;
    examState.idx = i;
    var w = document.getElementById('examQuestion');
    if (w) w.innerHTML = examQuestionHTML();
    var nav = document.getElementById('examNav');
    if (nav) nav.innerHTML = examNavHTML();
    var top = document.querySelector('.exam-top');
    if (top) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function examFlag() {
    var st = examState;
    if (!st) return;
    var q = st.pool[st.idx];
    if (st.flags[q.id]) delete st.flags[q.id]; else st.flags[q.id] = true;
    var w = document.getElementById('examQuestion');
    if (w) w.innerHTML = examQuestionHTML();
    var nav = document.getElementById('examNav');
    if (nav) nav.innerHTML = examNavHTML();
  }
  function submitExam(auto) {
    var st = examState;
    if (!st || st.submitted) return;
    var answered = Object.keys(st.answers).length;
    if (!auto) {
      var msg = answered < st.pool.length ? ('Vous n’avez pas répondu à ' + (st.pool.length - answered) + ' question(s). Remettre quand même ?') : 'Remettre l’examen et voir le résultat ?';
      if (!confirm(msg)) return;
    }
    stopTimer();
    var correct = 0;
    var byCh = {};
    st.pool.forEach(function (q) {
      if (!byCh[q.ch]) byCh[q.ch] = { total: 0, correct: 0 };
      byCh[q.ch].total++;
      if (st.answers[q.id] === q.ans) { correct++; byCh[q.ch].correct++; }
    });
    var pct = Math.round(correct / st.pool.length * 100);
    st.submitted = true;
    st.result = { correct: correct, total: st.pool.length, pct: pct, byCh: byCh, answered: answered };
    L.progress.exams.push({ date: new Date().toLocaleDateString('fr-FR') + ' ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), score: correct, total: st.pool.length, pct: pct, paper: st.paperNum || 0, paperId: st.paper || null, paperTitle: st.paperTitle || '' });
    if (L.progress.exams.length > 30) L.progress.exams.shift();
    L.saveProgress();
    L.render();
  }
  function examResult() {
    var st = examState, r = st.result;
    var pass = r.pct >= 60;
    var out = [];
    out.push('<div class="result-hero fade-in"><div class="big-ring" style="--p:' + r.pct + ';--ring:' + (pass ? 'var(--green)' : 'var(--coral)') + '"><span>' + r.pct + '%</span></div>');
    out.push('<div><div class="stamp ' + (pass ? 'teal' : 'pink') + '">' + (pass ? 'Réussi' : 'Échec') + '</div>');
    out.push('<div class="small muted" style="font-weight:700;margin-top:6px">' + (st.paperNum ? 'Sujet ' + pad2(st.paperNum) : 'Sujet aléatoire') + ' · ' + (st.paperTitle || 'Examen blanc') + '</div>');
 out.push('<h1 style="font-size:34px;margin:8px 0 4px">' + r.correct + ' / ' + r.total + '</h1>');
    out.push('<p class="lead" style="margin-bottom:10px">' + (pass ? 'Score supérieur à 60 %. Continuez et revoyez les erreurs.' : 'Score inférieur à 60 %. Revoyez les chapitres faibles et recommencez.') + '</p>');
    out.push('<div class="row"><button class="btn btn-primary" data-exam-new>Choisir un autre sujet</button><a class="btn" href="#/progress">Voir ma progression</a></div></div></div>');
    out.push('<div class="grid grid-2" style="margin-top:18px"><div class="card"><h3 style="font-size:17px">Par chapitre</h3>');
    CHAPTERS.forEach(function (c) {
      var b = r.byCh[c.id];
      if (!b) return;
      var p = Math.round(b.correct / b.total * 100);
      out.push('<div class="bar-row"><span>' + c.title + '</span><div class="bar"><i style="width:' + p + '%"></i></div><span>' + b.correct + '/' + b.total + '</span></div>');
    });
    out.push('</div><div class="card"><h3 style="font-size:17px">Résumé</h3>');
    out.push('<div class="sc-row"><span>Répondues</span><b>' + r.answered + ' / ' + r.total + '</b></div>');
    out.push('<div class="sc-row"><span>Correctes</span><b>' + r.correct + '</b></div>');
    out.push('<div class="sc-row"><span>Fausses</span><b>' + (r.answered - r.correct) + '</b></div>');
    out.push('<div class="sc-row"><span>Sans réponse</span><b>' + (r.total - r.answered) + '</b></div>');
    out.push('<div class="callout ' + (pass ? 'tip' : 'warn') + '" style="margin-top:12px"><span class="callout-ico">' + (pass ? '🎯' : '📚') + '</span><div>' + (pass ? 'Passez au sujet type pour voir le format papier.' : 'Revenez aux chapitres faibles et faites une série de 10 questions.') + '</div></div></div></div>');
    out.push('<div class="section-head"><h2>Correction complète</h2><span class="chip">25 questions</span></div><div class="review-list">');
    st.pool.forEach(function (q, i) {
      var pick = st.answers[q.id];
      var ok = pick === q.ans;
      out.push('<details class="review-item ' + (ok ? 'ok' : 'bad') + '"><summary><span class="ri-ico">' + (ok ? '✓' : '✗') + '</span><span class="ri-q">' + (i + 1) + '. ' + L.stripHtml(q.q) + '</span></summary><div class="ri-body">');
      out.push('<div class="ans-line ' + (ok ? 'good' : 'bad') + '">Votre réponse : ' + (pick == null ? '<i>Sans réponse</i>' : qLetter(pick) + ') ' + q.opts[pick]) + '</div>');
      if (!ok) out.push('<div class="ans-line good">Bonne réponse : ' + qLetter(q.ans) + ') ' + q.opts[q.ans] + '</div>');
      out.push('<div class="explain">' + q.exp + '</div></div></details>');
    });
    out.push('</div>');
    return out.join('');
  }

  /* ================= EXAMPLE PAPER ================= */
  function exampleQuestions() {
    var qs = [];
    EXAMPLE_IDS.forEach(function (id) { var q = QUIZ.filter(function (x) { return x.id === id; })[0]; if (q) qs.push(q); });
    if (!qs.length) qs = QUIZ.slice(0, 20);
    return qs.map(function (q, i) { return presentAt(q, EXAMPLE_POS[i % EXAMPLE_POS.length]); });
  }
  function getExampleState() {
    if (!exampleState) exampleState = { answers: {}, submitted: false };
    return exampleState;
  }
  function renderExample() {
    var st = getExampleState();
    var qs = exampleQuestions();
    var out = [];
    out.push(L.pageHead('Sujet type', 'Une copie <span class="hl">comme à l’examen</span>', '20 questions QCM, dans l’ordre, sans mélange. Répondez, remettez, puis consultez la correction. Imprimable pour réviser sur papier.'));
    out.push('<div class="paper-actions"><button class="btn btn-primary btn-sm" data-example-submit>' + (st.submitted ? 'Recorriger' : 'Remettre et corriger') + '</button>');
    out.push('<button class="btn btn-sm" data-example-print>🖨 Imprimer</button>');
    out.push('<button class="btn btn-sm" data-example-reset>Effacer les réponses</button>');
    out.push('<span class="tiny muted">' + (st.submitted ? 'Copie corrigée — la correction est sous chaque question.' : 'Choisissez une réponse à chaque question, puis remettez la copie.') + '</span></div>');

    if (st.submitted) {
      var correct = 0;
      qs.forEach(function (q) { if (st.answers[q.id] === q.ans) correct++; });
      var pct = Math.round(correct / qs.length * 100);
      out.push('<div class="paper-result"><b>' + correct + ' / ' + qs.length + '</b><span>=' + pct + '%</span><div>' + (pct >= 60 ? 'Réussi ✅' : 'À revoir 📚') + '</div></div>');
    }

    out.push('<div class="paper-sheet">');
    out.push('<div class="paper-head"><div><div class="paper-univ">Université — Faculté des Sciences</div><h1>Examen de Linux Administration</h1><div class="paper-sub">QCM · RHEL 10 · Durée 45 min · Sans documents</div></div><div class="paper-meta"><div>Nom: ........................</div><div>Note: ....... / 20</div></div></div>');
    out.push('<div class="paper-info"><span>20 questions</span><span>4 choix par question</span><span>Une seule réponse</span></div>');
    qs.forEach(function (q, i) {
      var pick = st.answers[q.id];
      var out2 = [];
      out2.push('<div class="eq" id="eq-' + q.id + '"><div class="eq-head"><span class="eq-num">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span><span class="eq-ch">' + (chapterOf(q.ch) ? chapterOf(q.ch).title : '') + '</span></div>');
      out2.push('<div class="eq-q">' + q.q + '</div><div class="eq-opts">');
      q.opts.forEach(function (op, oi) {
        var cls = 'eq-opt';
        if (st.submitted) {
          if (oi === q.ans) cls += ' correct';
          else if (oi === pick) cls += ' wrong';
        } else if (oi === pick) cls += ' selected';
        out2.push('<button type="button" class="' + cls + '" data-example-opt="' + q.id + ':' + oi + '"' + (st.submitted ? ' disabled' : '') + '><b>' + qLetter(oi) + ')</b> ' + op + '</button>');
      });
      out2.push('</div>');
      if (st.submitted) {
        var ok = pick === q.ans;
        out2.push('<div class="eq-exp ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? '✅ Correct' : '❌ Faux — bonne réponse : ' + qLetter(q.ans)) + '</b><div>' + q.exp + '</div></div>');
      }
      out2.push('</div>');
      out.push(out2.join(''));
    });
    out.push('<div class="paper-foot">— Fin de la copie —</div>');
    if (st.submitted) {
      out.push('<div class="answer-key"><h3>Corrigé</h3><div class="key-grid">');
      qs.forEach(function (q, i) { out.push('<span><b>' + (i + 1) + '</b> ' + qLetter(q.ans) + '</span>'); });
      out.push('</div></div>');
    }
    out.push('</div>');
    return out.join('');
  }

  /* ================= ROUTE HOOKS ================= */
  L.onRoute = function (view) {
    if (view !== 'qcm') quizState = null;
    if (view !== 'exam') { stopTimer(); examState = null; }
    if (view !== 'example') exampleState = null;
  };
  L.afterRoute = function (r) {
    if (r.view === 'exam' && examState && !examState.submitted) {
      var el = document.getElementById('examTimer');
      if (el) el.textContent = fmtTime(Math.max(0, examState.remaining));
    }
  };
  L.renderQCM = renderQCM;
  L.renderExam = renderExam;
  L.renderExample = renderExample;

  /* ================= EVENTS ================= */
  document.addEventListener('click', function (e) {
    var t = e.target;

    var qf = t.closest('[data-quiz-filter]');
    if (qf) { quizFilter = qf.getAttribute('data-quiz-filter'); quizState = null; L.render(); return; }
    if (t.closest('[data-quiz-start]')) { startQuiz(); return; }
    var qo = t.closest('[data-quiz-opt]');
    if (qo && quizState && !quizState.checked) {
      quizState.selected = parseInt(qo.getAttribute('data-quiz-opt'), 10);
      L.render();
      return;
    }
    if (t.closest('[data-quiz-check]')) { checkQuiz(); return; }
    if (t.closest('[data-quiz-next]')) { nextQuiz(); return; }
    if (t.closest('[data-quiz-abort]')) { if (confirm('Quitter l’entraînement ?')) { quizState = null; L.render(); } return; }
    if (t.closest('[data-quiz-retry]')) { var f = quizState.filter, c = quizState.count; quizFilter = f; quizCount = c; quizState = null; startQuiz(); return; }
    if (t.closest('[data-quiz-setup]')) { quizState = null; L.render(); return; }

    var es = t.closest('[data-exam-start]');
 if (es) { startExam(es.getAttribute('data-exam-start')); return; }
    var eo = t.closest('[data-exam-opt]');
    if (eo) { examSelect(parseInt(eo.getAttribute('data-exam-opt'), 10)); return; }
    var eg = t.closest('[data-exam-go]');
    if (eg) { examGo(parseInt(eg.getAttribute('data-exam-go'), 10)); return; }
    if (t.closest('[data-exam-prev]')) { examGo(examState.idx - 1); return; }
    if (t.closest('[data-exam-next]')) { if (examState.idx + 1 < examState.pool.length) examGo(examState.idx + 1); else L.toast('C’est la dernière question. Vérifiez puis remettez.'); return; }
    if (t.closest('[data-exam-flag]')) { examFlag(); return; }
    if (t.closest('[data-exam-submit]')) { submitExam(false); return; }
    if (t.closest('[data-exam-quit]')) { if (confirm('Quitter sans rendre ? Vos réponses seront perdues.')) { stopTimer(); examState = null; L.render(); } return; }
    if (t.closest('[data-exam-new]')) { examState = null; L.render(); return; }

    var xo = t.closest('[data-example-opt]');
    if (xo) {
      var st = getExampleState();
      if (st.submitted) return;
      var parts = xo.getAttribute('data-example-opt').split(':');
      st.answers[parts[0]] = parseInt(parts[1], 10);
      var wrap = xo.closest('.eq');
      if (wrap) {
        wrap.querySelectorAll('.eq-opt').forEach(function (b) { b.classList.remove('selected'); });
        xo.classList.add('selected');
      }
      return;
    }
    if (t.closest('[data-example-submit]')) {
      var s = getExampleState();
      if (!s.submitted) {
        var unanswered = exampleQuestions().filter(function (q) { return s.answers[q.id] == null; }).length;
        if (unanswered && !confirm('Vous n’avez pas répondu à ' + unanswered + ' question(s). Valider quand même ?')) return;
        s.submitted = true;
      } else { s.submitted = false; }
      L.render();
      return;
    }
    if (t.closest('[data-example-print]')) { window.print(); return; }
    if (t.closest('[data-example-reset]')) { exampleState = { answers: {}, submitted: false }; L.render(); return; }
  });

  document.addEventListener('change', function (e) {
    if (e.target.id === 'quizCount') { quizCount = e.target.value; }
  });
})();
