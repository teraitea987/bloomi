/* ============================================================
   BLOOMI — exercises.js
   Génération des exercices, gestion de la session de jeu.
============================================================ */

const Exercises = (() => {

  /* ── État de la session courante ──────────────────────── */
  let _session = null;

  /*
   * Structure d'une session :
   * {
   *   subject:   'math',
   *   type:      'addition' | 'subtraction' | 'multiplication' | 'mixed',
   *   level:     'easy' | 'medium' | 'hard',
   *   questions: [ { text, a, b, op, correct, options: [num, num, num, num] }, ... ],
   *   index:     0,          // question courante
   *   score:     0,          // bonnes réponses
   *   combo:     0,          // streak de bonnes réponses
   *   answers:   [],         // historique { correct: bool, selected, expected }
   *   startTime: Date.now(),
   * }
   */

  /* ── Utilitaires ──────────────────────────────────────── */

  /** Entier aléatoire entre min et max inclus. */
  function _rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /** Mélange un tableau en place (Fisher-Yates). */
  function _shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /** Choisit un élément aléatoire dans un tableau. */
  function _pick(arr) {
    return arr[_rand(0, arr.length - 1)];
  }

  /* ── Génération d'une question ────────────────────────── */

  /**
   * Génère une question pour un type et un niveau donnés.
   * @param {string} type  - 'addition' | 'subtraction' | 'multiplication'
   * @param {string} level - 'easy' | 'medium' | 'hard'
   * @returns {{ text, a, b, op, correct, options }}
   */
  function _generate(type, level) {
    const cfg = MATH_CONFIG[type][level];
    let a, b, correct, op, text;

    switch (type) {

      case 'addition': {
        /* S'assurer que a + b ≤ maxResult */
        do {
          a = _rand(cfg.minA, cfg.maxA);
          b = _rand(cfg.minB, cfg.maxB);
        } while (a + b > cfg.maxResult);
        correct = a + b;
        op      = '+';
        text    = `${a} + ${b} = ?`;
        break;
      }

      case 'subtraction': {
        /* Grand nombre en premier, résultat toujours ≥ 0 */
        a = _rand(cfg.minA, cfg.maxA);
        b = _rand(0, a);  /* b ≤ a garanti */
        correct = a - b;
        op      = '−';
        text    = `${a} − ${b} = ?`;
        break;
      }

      case 'multiplication': {
        const table = _pick(cfg.tables);
        const mult  = _rand(cfg.minMult, cfg.maxMult);
        /* Mettre la table en premier (plus naturel) */
        a = table;
        b = mult;
        correct = a * b;
        op      = '×';
        text    = `${a} × ${b} = ?`;
        break;
      }

      default:
        throw new Error(`Type inconnu : ${type}`);
    }

    return {
      text,
      a, b, op,
      correct,
      options: _buildOptions(correct, type, level),
    };
  }

  /**
   * Génère les 4 options de réponse (une correcte + 3 distracteurs).
   * Les distracteurs sont proches du résultat pour rester crédibles.
   */
  function _buildOptions(correct, type, level) {
    const wrong = new Set();

    /* Stratégie : offsets autour de la bonne réponse */
    const pool = [];
    for (let off = 1; off <= 10; off++) {
      if (correct - off >= 0) pool.push(correct - off);
      pool.push(correct + off);
    }
    _shuffle(pool);

    for (const v of pool) {
      if (wrong.size >= 3) break;
      if (v !== correct && v >= 0) wrong.add(v);
    }

    /* Compléter si nécessaire */
    let extra = 1;
    while (wrong.size < 3) {
      const v = correct + extra * 11;
      if (!wrong.has(v)) wrong.add(v);
      extra++;
    }

    return _shuffle([correct, ...[...wrong].slice(0, 3)]);
  }

  /* ── Session ──────────────────────────────────────────── */

  /**
   * Démarre une nouvelle session.
   * @param {string} subject - 'math'
   * @param {string} type    - 'addition' | 'subtraction' | 'multiplication' | 'mixed'
   * @param {string} level   - 'easy' | 'medium' | 'hard'
   */
  function startSession(subject, type, level) {
    const total     = APP_CONFIG.questionsPerSession;
    const questions = [];

    const types = type === 'mixed'
      ? ['addition', 'subtraction', 'multiplication']
      : [type];

    for (let i = 0; i < total; i++) {
      const t = _pick(types);
      questions.push(_generate(t, level));
    }

    _session = {
      subject,
      type,
      level,
      questions,
      index:     0,
      score:     0,
      combo:     0,
      answers:   [],
      startTime: Date.now(),
    };

    return _session;
  }

  /**
   * Retourne la question courante.
   */
  function currentQuestion() {
    if (!_session) return null;
    return _session.questions[_session.index] || null;
  }

  /**
   * Valide la réponse sélectionnée.
   * @param {number} selected - valeur de l'option choisie
   * @returns {{ isCorrect, correct, combo }}
   */
  function answer(selected) {
    const q = currentQuestion();
    if (!q) return null;

    const isCorrect = selected === q.correct;

    if (isCorrect) {
      _session.score++;
      _session.combo++;
    } else {
      _session.combo = 0;
    }

    _session.answers.push({
      correct:  isCorrect,
      selected: selected,
      expected: q.correct,
    });

    return {
      isCorrect,
      correct: q.correct,
      combo:   _session.combo,
    };
  }

  /**
   * Passe à la question suivante.
   * @returns {boolean} - true s'il reste des questions, false si session terminée
   */
  function nextQuestion() {
    if (!_session) return false;
    _session.index++;
    return _session.index < _session.questions.length;
  }

  /**
   * Retourne le résumé de fin de session.
   */
  function getResult() {
    if (!_session) return null;

    const total   = _session.questions.length;
    const score   = _session.score;
    const percent = Math.round((score / total) * 100);
    const duration = Math.round((Date.now() - _session.startTime) / 1000);

    /* Trouver le message de résultat correspondant */
    const msg = RESULT_MESSAGES.find(m => percent >= m.minPercent)
             || RESULT_MESSAGES[RESULT_MESSAGES.length - 1];

    return {
      subject:  _session.subject,
      type:     _session.type,
      level:    _session.level,
      score,
      total,
      percent,
      stars:    msg.stars,
      title:    msg.title,
      subtitle: msg.subtitle,
      duration,
    };
  }

  /**
   * Retourne l'état courant (index, score, combo, total).
   */
  function getState() {
    if (!_session) return null;
    return {
      index:   _session.index,
      total:   _session.questions.length,
      score:   _session.score,
      combo:   _session.combo,
      subject: _session.subject,
      type:    _session.type,
      level:   _session.level,
    };
  }

  /* API publique */
  return {
    startSession,
    currentQuestion,
    answer,
    nextQuestion,
    getResult,
    getState,
  };

})();
