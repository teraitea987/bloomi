/* ============================================================
   BLOOMI — ui.js
   Toutes les interactions visuelles : mascotte, feedback,
   confettis, modals, animations, mise à jour du DOM.
============================================================ */

const UI = (() => {

  /* ── SVG Mascotte (Lumi) ──────────────────────────────── */

  /**
   * Retourne le SVG de Lumi en chaîne.
   * Réutilisé sur plusieurs écrans.
   */
  function getMascotSVG(size = 'normal') {
    return `
    <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Lumi la mascotte étoile">
      <defs>
        <radialGradient id="sg" cx="50%" cy="40%" r="55%">
          <stop offset="0%"   stop-color="#FEF08A"/>
          <stop offset="100%" stop-color="#FBBF24"/>
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      <!-- Ombre douce -->
      <ellipse cx="102" cy="174" rx="52" ry="9" fill="#D97706" opacity="0.18"/>

      <!-- Corps étoile -->
      <path d="M100 22 L120 74 L174 74 L130 108 L148 160 L100 126 L52 160 L70 108 L26 74 L80 74 Z"
            fill="url(#sg)" stroke="#F59E0B" stroke-width="2.5" filter="url(#glow)"/>

      <!-- Blancs des yeux -->
      <ellipse cx="80"  cy="91" rx="14" ry="16" fill="white"/>
      <ellipse cx="120" cy="91" rx="14" ry="16" fill="white"/>

      <!-- Pupilles -->
      <circle cx="82"  cy="93" r="9" fill="#1E1B4B"/>
      <circle cx="122" cy="93" r="9" fill="#1E1B4B"/>

      <!-- Reflets (brillance) -->
      <circle cx="86"  cy="89" r="3.5" fill="white"/>
      <circle cx="126" cy="89" r="3.5" fill="white"/>

      <!-- Joues roses -->
      <ellipse cx="65"  cy="108" rx="11" ry="8" fill="#FDA4AF" opacity="0.65"/>
      <ellipse cx="135" cy="108" rx="11" ry="8" fill="#FDA4AF" opacity="0.65"/>

      <!-- Sourire -->
      <path d="M82 116 Q100 132 118 116"
            stroke="#1E1B4B" stroke-width="3.5" fill="none" stroke-linecap="round"/>

      <!-- Petites étincelles autour -->
      <circle cx="28"  cy="44" r="3"   fill="#FEF08A" opacity="0.8"/>
      <circle cx="172" cy="44" r="3"   fill="#FEF08A" opacity="0.8"/>
      <circle cx="22"  cy="118" r="2"  fill="#FEF08A" opacity="0.6"/>
      <circle cx="178" cy="118" r="2"  fill="#FEF08A" opacity="0.6"/>
      <circle cx="100" cy="10" r="2.5" fill="#FEF08A" opacity="0.7"/>
    </svg>`;
  }

  /**
   * Injecte le SVG de la mascotte dans tous les conteneurs prévus.
   */
  function injectMascots() {
    const slots = [
      'mascot-svg-home',
      'mascot-svg-type',
      'mascot-svg-result',
    ];
    slots.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = getMascotSVG();
    });
  }

  /* ── Mise à jour du compteur d'étoiles ───────────────── */

  function updateStarCount() {
    const data = Progress.getData();
    const num  = document.getElementById('stars-total-num');
    if (num) num.textContent = data.totalStars;

    const resultTotal = document.getElementById('result-total-stars');
    if (resultTotal) resultTotal.textContent = data.totalStars;
  }

  /* ── Message de la mascotte (accueil) ────────────────── */

  function randomGreeting() {
    const bubble = document.getElementById('home-bubble');
    if (!bubble) return;
    const msg = MASCOT_GREETINGS[Math.floor(Math.random() * MASCOT_GREETINGS.length)];
    bubble.innerHTML = msg;
  }

  /* ── Transitions entre écrans ────────────────────────── */

  /**
   * Affiche un écran et masque tous les autres.
   * @param {string} screenId - ID sans le préfixe "screen-"
   */
  function showScreen(screenId) {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(s => {
      if (s.id === `screen-${screenId}`) {
        s.classList.add('active');
        s.classList.remove('leaving');
      } else if (s.classList.contains('active')) {
        s.classList.add('leaving');
        s.classList.remove('active');
        /* Nettoyer la classe après l'animation */
        setTimeout(() => s.classList.remove('leaving'), 450);
      }
    });
  }

  /* ── Exercice : afficher une question ────────────────── */

  /**
   * Affiche la question courante et les 4 boutons de réponse.
   * @param {{ text, options }} question
   * @param {number} index  - numéro (0-based)
   * @param {number} total
   */
  function renderQuestion(question, index, total) {
    /* Label numéro */
    const numEl = document.getElementById('question-num');
    if (numEl) numEl.textContent = `Question ${index + 1}`;

    /* Texte question */
    const textEl = document.getElementById('question-text');
    if (textEl) {
      textEl.textContent = question.text;
      textEl.closest('.question-card')?.classList.remove('question-new');
      /* Force reflow pour relancer l'animation */
      void textEl.closest('.question-card')?.offsetWidth;
      textEl.closest('.question-card')?.classList.add('question-new');
    }

    /* Barre de progression */
    const fill  = document.getElementById('progress-fill');
    const label = document.getElementById('progress-label');
    if (fill)  fill.style.width  = `${(index / total) * 100}%`;
    if (label) label.textContent = `${index + 1} / ${total}`;

    /* Attribut ARIA */
    const wrap = document.getElementById('progress-wrap');
    if (wrap) wrap.setAttribute('aria-valuenow', index + 1);

    /* Boutons réponse */
    const grid = document.getElementById('answers-grid');
    if (!grid) return;

    grid.innerHTML = '';
    question.options.forEach((value, i) => {
      const btn = document.createElement('button');
      btn.className     = `answer-btn answer-appear-${i + 1}`;
      btn.textContent   = value;
      btn.dataset.value = value;
      btn.setAttribute('aria-label', `Réponse ${value}`);
      btn.addEventListener('click', () => App.onAnswer(value));
      grid.appendChild(btn);
    });

    /* Masquer le feedback inline */
    const fb = document.getElementById('inline-feedback');
    if (fb) fb.classList.add('hidden');

    /* Masquer le combo si pas de combo courant */
    const combo = document.getElementById('combo-badge');
    if (combo) combo.classList.add('hidden');
  }

  /* ── Feedback après réponse ──────────────────────────── */

  /**
   * Anime les boutons et affiche le feedback.
   * @param {boolean} isCorrect
   * @param {number}  correctVal  - valeur correcte
   * @param {number}  selectedVal - valeur choisie
   * @param {number}  combo       - streak actuel
   */
  function showAnswerFeedback(isCorrect, correctVal, selectedVal, combo) {
    const grid = document.getElementById('answers-grid');
    if (!grid) return;

    /* Désactiver tous les boutons */
    grid.querySelectorAll('.answer-btn').forEach(btn => {
      btn.disabled = true;
      const val = parseInt(btn.dataset.value, 10);

      if (val === correctVal) {
        btn.classList.add(isCorrect ? 'correct' : 'reveal');
      }
      if (!isCorrect && val === selectedVal) {
        btn.classList.add('wrong');
      }
    });

    /* Message inline sous les boutons */
    const fb    = document.getElementById('inline-feedback');
    const emoji = document.getElementById('feedback-emoji');
    const msg   = document.getElementById('feedback-msg');
    if (fb && emoji && msg) {
      if (isCorrect) {
        emoji.textContent = '✅';
        msg.textContent   = CORRECT_MESSAGES[Math.floor(Math.random() * CORRECT_MESSAGES.length)];
        fb.className      = 'inline-feedback is-good';
      } else {
        emoji.textContent = '❌';
        const wrongPhrase = WRONG_MESSAGES[Math.floor(Math.random() * WRONG_MESSAGES.length)];
        msg.textContent   = `${wrongPhrase} ${correctVal}`;
        fb.className      = 'inline-feedback is-bad';
      }
    }

    /* Badge combo (3+) */
    if (isCorrect && combo >= APP_CONFIG.comboThreshold) {
      const comboBadge = document.getElementById('combo-badge');
      if (comboBadge) {
        const comboMsg = COMBO_MESSAGES[combo] || `🔥 Combo x${combo} !`;
        comboBadge.textContent = comboMsg;
        comboBadge.classList.remove('hidden');
        /* Forcer la ré-animation */
        void comboBadge.offsetWidth;
        comboBadge.style.animation = 'none';
        void comboBadge.offsetWidth;
        comboBadge.style.animation = '';
        comboBadge.classList.add('combo-badge');
      }
      Sounds.combo();
    }

    /* Score live */
    updateLiveScore();
  }

  /**
   * Met à jour le compteur de score en cours d'exercice.
   */
  function updateLiveScore() {
    const state = Exercises.getState();
    if (!state) return;
    const chip = document.getElementById('score-chip');
    const num  = document.getElementById('live-score');
    if (num) num.textContent = state.score;
    if (chip) {
      chip.classList.remove('score-pop');
      void chip.offsetWidth;
      chip.classList.add('score-pop');
    }
  }

  /* ── Écran résultats ─────────────────────────────────── */

  /**
   * Remplit l'écran de résultats avec les données de fin de session.
   * @param {{ title, subtitle, score, total, stars }} result
   */
  function renderResult(result) {
    /* Titre et sous-titre */
    const titleEl    = document.getElementById('result-title');
    const subtitleEl = document.getElementById('result-subtitle');
    if (titleEl)    titleEl.textContent    = result.title;
    if (subtitleEl) subtitleEl.textContent = result.subtitle;

    /* Score */
    const scoreEl = document.getElementById('result-score');
    if (scoreEl) {
      scoreEl.textContent = '0';
      _animateCounter(scoreEl, 0, result.score, 700);
    }

    /* Total étoiles */
    updateStarCount();

    /* Étoiles gagnées (1, 2 ou 3) */
    const starsRow = document.getElementById('stars-earned-row');
    if (starsRow) {
      starsRow.innerHTML = '';
      for (let i = 1; i <= 3; i++) {
        const s = document.createElement('div');
        s.className = 'star-earned' + (i > result.stars ? ' dim' : '');
        s.setAttribute('aria-label', i <= result.stars ? 'Étoile gagnée' : 'Étoile non gagnée');
        s.textContent = '⭐';
        starsRow.appendChild(s);
      }
      /* Animer chaque étoile avec un léger délai */
      starsRow.querySelectorAll('.star-earned:not(.dim)').forEach((star, i) => {
        setTimeout(() => {
          star.classList.add('visible', 'star-appear');
        }, 200 + i * 200);
      });
      starsRow.querySelectorAll('.star-earned.dim').forEach((star, i) => {
        setTimeout(() => star.classList.add('visible'), 700);
      });
    }

    /* Confettis si score élevé */
    if (result.stars >= 2) {
      setTimeout(() => launchConfetti(result.stars === 3 ? 80 : 40), 300);
    }

    /* Son de fin */
    Sounds.complete(result.stars);
  }

  /**
   * Anime un compteur de 0 vers une valeur cible.
   */
  function _animateCounter(el, from, to, duration) {
    const start = performance.now();
    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(from + (to - from) * _easeOut(progress));
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function _easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  /* ── Confettis ───────────────────────────────────────── */

  const CONFETTI_COLORS = [
    '#8B5CF6','#F97316','#FBBF24','#22C55E',
    '#EF4444','#EC4899','#3B82F6','#14B8A6',
  ];

  /**
   * Lance des confettis animés CSS depuis le haut de l'écran.
   * @param {number} count - nombre de confettis
   */
  function launchConfetti(count = 50) {
    const zone = document.getElementById('confetti-zone');
    if (!zone) return;
    zone.innerHTML = '';

    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';

      const color  = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      const left   = Math.random() * 100;
      const delay  = Math.random() * 1.2;
      const dur    = 2.5 + Math.random() * 2;
      const size   = 6 + Math.random() * 8;
      const rotate = Math.random() * 360;

      /* L'animation complète est définie en inline pour garantir la durée et le délai */
      piece.style.cssText = `
        left: ${left}%;
        top: -20px;
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation: confettiFall ${dur}s ${delay}s linear both;
      `;

      zone.appendChild(piece);
    }
  }

  /* ── Modals ──────────────────────────────────────────── */

  function openModal(modalId) {
    const modal   = document.getElementById(modalId);
    const overlay = document.getElementById('modal-overlay');
    if (modal)   modal.classList.remove('hidden');
    if (overlay) overlay.classList.remove('hidden');
  }

  function closeModal() {
    document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  /* ── Admin : statistiques ────────────────────────────── */

  function renderAdminStats() {
    const stats   = Progress.getStats();
    const settings = Progress.getSettings();
    const container = document.getElementById('admin-stats');
    if (!container) return;

    container.innerHTML = `
      <div class="admin-stat-item">
        <div class="admin-stat-val">${stats.totalStars}</div>
        <div class="admin-stat-label">⭐ Étoiles</div>
      </div>
      <div class="admin-stat-item">
        <div class="admin-stat-val">${stats.totalSessions}</div>
        <div class="admin-stat-label">🎮 Sessions</div>
      </div>
      <div class="admin-stat-item">
        <div class="admin-stat-val">${stats.totalCorrect}</div>
        <div class="admin-stat-label">✅ Bonnes rép.</div>
      </div>
      <div class="admin-stat-item">
        <div class="admin-stat-val">${stats.accuracy}%</div>
        <div class="admin-stat-label">🎯 Précision</div>
      </div>
    `;

    /* Remplir les contrôles */
    const qCountEl = document.getElementById('admin-q-count');
    if (qCountEl) qCountEl.textContent = settings.questionsPerSession;

    const soundsToggle = document.getElementById('admin-sounds');
    if (soundsToggle) soundsToggle.checked = settings.soundsEnabled;
  }

  /* ── Animation de la mascotte ────────────────────────── */

  /**
   * Joue une animation sur la mascotte de l'écran actif.
   * @param {'happy' | 'sad'} emotion
   */
  function animateMascot(emotion) {
    const slots = ['mascot-svg-home', 'mascot-svg-type'];
    slots.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (emotion === 'happy') {
        el.style.animation = 'mascotCheer 0.6s ease both';
      } else {
        el.style.animation = 'mascotSad 0.5s ease both';
      }
      setTimeout(() => {
        el.style.animation = 'mascotFloat 3.5s ease-in-out infinite';
      }, 700);
    });
  }

  /* API publique */
  return {
    getMascotSVG,
    injectMascots,
    updateStarCount,
    randomGreeting,
    showScreen,
    renderQuestion,
    showAnswerFeedback,
    updateLiveScore,
    renderResult,
    launchConfetti,
    openModal,
    closeModal,
    renderAdminStats,
    animateMascot,
  };

})();
