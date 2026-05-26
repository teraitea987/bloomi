/* ============================================================
   BLOOMI — app.js
   Contrôleur principal : navigation, état global, boucle de jeu.
   Chargé en dernier après tous les autres modules.
============================================================ */

const App = (() => {

  /* ── État global ──────────────────────────────────────── */

  let _state = {
    screen:    'welcome',   /* écran courant */
    subject:   null,        /* 'math' */
    mathType:  null,        /* 'addition' | 'subtraction' | 'multiplication' | 'mixed' */
    level:     null,        /* 'easy' | 'medium' | 'hard' */
    adminTaps: 0,           /* compteur de taps sur le logo pour accès admin */
    waiting:   false,       /* true pendant le délai entre questions */
  };

  /* ── Initialisation ───────────────────────────────────── */

  function init() {
    /* Charger les progrès depuis localStorage */
    Progress.load();

    /* Injecter les SVG de la mascotte */
    UI.injectMascots();

    /* Message aléatoire de bienvenue */
    UI.randomGreeting();

    /* Mettre à jour l'affichage des étoiles */
    UI.updateStarCount();

    /* Brancher tous les événements */
    _bindEvents();

    /* Afficher l'écran d'accueil */
    navigate('welcome');

    console.log('🌟 Bloomi démarré !');
  }

  /* ── Navigation ───────────────────────────────────────── */

  /**
   * Navigue vers un écran.
   * @param {string} screenId - identifiant sans "screen-"
   */
  function navigate(screenId) {
    _state.screen = screenId;
    Sounds.click();
    UI.showScreen(screenId);

    /* Actions spécifiques à l'arrivée sur un écran */
    if (screenId === 'welcome') {
      UI.randomGreeting();
      UI.updateStarCount();
    }
    if (screenId === 'admin') {
      UI.renderAdminStats();
    }
  }

  /* ── Sélection matière / type / niveau ────────────────── */

  function selectSubject(subject) {
    _state.subject = subject;
    Sounds.click();
    if (subject === 'math') navigate('math-type');
  }

  function selectMathType(type) {
    _state.mathType = type;
    Sounds.click();
    navigate('level');
  }

  function selectLevel(level) {
    _state.level = level;
    Sounds.click();
    _startSession();
  }

  /* ── Session d'exercices ──────────────────────────────── */

  function _startSession() {
    /* Réinitialiser le score live */
    const liveScore = document.getElementById('live-score');
    if (liveScore) liveScore.textContent = '0';

    /* Démarrer la session via Exercises */
    Exercises.startSession(_state.subject, _state.mathType, _state.level);

    /* Naviguer vers l'écran exercice */
    navigate('exercise');
    _state.waiting = false;

    /* Afficher la première question */
    _showCurrentQuestion();
  }

  function _showCurrentQuestion() {
    const q     = Exercises.currentQuestion();
    const state = Exercises.getState();
    if (!q || !state) return;
    UI.renderQuestion(q, state.index, state.total);
  }

  /**
   * Appelé quand l'enfant tape sur une réponse.
   * @param {number} selectedValue
   */
  function onAnswer(selectedValue) {
    /* Éviter les doubles clics pendant le délai */
    if (_state.waiting) return;
    _state.waiting = true;

    /* Valider la réponse */
    const { isCorrect, correct, combo } = Exercises.answer(selectedValue);

    /* Son */
    if (isCorrect) {
      Sounds.correct();
    } else {
      Sounds.wrong();
    }

    /* Animation de la mascotte */
    UI.animateMascot(isCorrect ? 'happy' : 'sad');

    /* Feedback visuel sur les boutons */
    UI.showAnswerFeedback(isCorrect, correct, selectedValue, combo);

    /* Attendre avant la question suivante */
    setTimeout(() => {
      const hasNext = Exercises.nextQuestion();
      if (hasNext) {
        _showCurrentQuestion();
        _state.waiting = false;
      } else {
        _endSession();
      }
    }, APP_CONFIG.nextQuestionDelay);
  }

  function _endSession() {
    const result = Exercises.getResult();
    if (!result) return;

    /* Sauvegarder dans Progress */
    Progress.addSession(result);

    /* Mettre à jour l'affichage */
    UI.renderResult(result);

    /* Naviguer vers l'écran résultats */
    navigate('result');
    _state.waiting = false;
  }

  /* ── Rejouer / Quitter ────────────────────────────────── */

  function playAgain() {
    Sounds.click();
    _startSession();
  }

  function confirmExit() {
    Sounds.click();
    UI.openModal('modal-exit');
  }

  function exitToHome() {
    UI.closeModal();
    navigate('welcome');
  }

  /* ── Admin (accès secret : 5 taps sur le logo) ─────────── */

  function _handleAdminTap() {
    _state.adminTaps++;
    if (_state.adminTaps >= APP_CONFIG.adminTapCount) {
      _state.adminTaps = 0;
      navigate('admin');
    }
    /* Réinitialiser le compteur après 2 secondes sans tap */
    clearTimeout(_adminTapTimer);
    _adminTapTimer = setTimeout(() => { _state.adminTaps = 0; }, 2000);
  }

  let _adminTapTimer = null;

  /* ── Gestion des événements ───────────────────────────── */

  function _bindEvents() {

    /* ── Accueil ── */
    _on('btn-play',           'click', () => navigate('subject'));
    _on('logo-tap-zone',      'click', _handleAdminTap);

    /* ── Matières ── */
    _on('back-from-subject',  'click', () => navigate('welcome'));
    _on('card-math',          'click', () => selectSubject('math'));

    /* ── Type maths ── */
    _on('back-from-math-type','click', () => navigate('subject'));
    _on('type-addition',      'click', () => selectMathType('addition'));
    _on('type-subtraction',   'click', () => selectMathType('subtraction'));
    _on('type-multiplication','click', () => selectMathType('multiplication'));
    _on('type-mixed',         'click', () => selectMathType('mixed'));

    /* ── Niveau ── */
    _on('back-from-level',    'click', () => navigate('math-type'));
    _on('level-easy',         'click', () => selectLevel('easy'));
    _on('level-medium',       'click', () => selectLevel('medium'));
    _on('level-hard',         'click', () => selectLevel('hard'));

    /* ── Exercice ── */
    _on('btn-exit',           'click', confirmExit);

    /* ── Résultats ── */
    _on('btn-replay',         'click', playAgain);
    _on('btn-home',           'click', () => navigate('welcome'));

    /* ── Admin ── */
    _on('back-from-admin',    'click', () => navigate('welcome'));
    _on('stepper-minus',      'click', () => Admin.changeQuestionsCount(-1));
    _on('stepper-plus',       'click', () => Admin.changeQuestionsCount(1));
    _on('admin-sounds',       'change', (e) => Admin.toggleSounds(e.target.checked));
    _on('btn-reset',          'click', () => UI.openModal('modal-reset'));

    /* ── Modals ── */
    _on('modal-exit-yes',     'click', exitToHome);
    _on('modal-exit-no',      'click', UI.closeModal);
    _on('modal-reset-yes',    'click', Admin.resetProgress);
    _on('modal-reset-no',     'click', UI.closeModal);
    _on('modal-overlay',      'click', UI.closeModal);

    /* Empêcher le zoom double-tap sur mobile */
    document.addEventListener('touchend', e => {
      if (e.target.tagName === 'BUTTON') e.preventDefault();
    }, { passive: false });
  }

  /** Raccourci pour addEventListener avec ID. */
  function _on(id, event, handler) {
    const el = document.getElementById(id);
    if (el) el.addEventListener(event, handler);
  }

  /* API publique */
  return {
    init,
    navigate,
    selectSubject,
    selectMathType,
    selectLevel,
    onAnswer,
    playAgain,
    confirmExit,
    exitToHome,
  };

})();


/* ── Module Admin ─────────────────────────────────────────── */
const Admin = (() => {

  function changeQuestionsCount(delta) {
    const current = APP_CONFIG.questionsPerSession;
    const next    = Math.min(20, Math.max(5, current + delta));
    Progress.setSetting('questionsPerSession', next);
    const el = document.getElementById('admin-q-count');
    if (el) el.textContent = next;
    Sounds.click();
  }

  function toggleSounds(enabled) {
    Progress.setSetting('soundsEnabled', enabled);
    APP_CONFIG.soundsEnabled = enabled;
  }

  function resetProgress() {
    UI.closeModal();
    Progress.reset();
    UI.updateStarCount();
    UI.renderAdminStats();
    /* Petit feedback visuel */
    const btn = document.getElementById('btn-reset');
    if (btn) {
      btn.textContent = '✅ Effacé !';
      setTimeout(() => { btn.textContent = 'Effacer tous les progrès'; }, 2000);
    }
  }

  return { changeQuestionsCount, toggleSounds, resetProgress };

})();


/* ── Démarrage ────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', App.init);
