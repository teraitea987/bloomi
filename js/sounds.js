/* ============================================================
   BLOOMI — sounds.js
   Sons générés par Web Audio API (aucun fichier externe).
   Tous les sons sont synthétisés à la volée avec des oscillateurs.
============================================================ */

const Sounds = (() => {

  let _ctx = null; /* AudioContext partagé */

  /**
   * Crée (ou retourne) le contexte audio.
   * Sur mobile, le contexte doit être créé depuis un geste utilisateur.
   */
  function _getCtx() {
    if (!_ctx) {
      try {
        _ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        console.warn('Bloomi Sounds: Web Audio API non disponible.');
        return null;
      }
    }
    /* Reprendre si suspendu (politique autoplay navigateurs) */
    if (_ctx.state === 'suspended') _ctx.resume();
    return _ctx;
  }

  /**
   * Joue une note unique.
   * @param {number}  freq      - fréquence en Hz
   * @param {number}  startTime - AudioContext.currentTime
   * @param {number}  duration  - durée en secondes
   * @param {string}  type      - type d'oscillateur : sine | square | triangle | sawtooth
   * @param {number}  volume    - gain de 0 à 1
   */
  function _note(freq, startTime, duration, type = 'sine', volume = 0.18) {
    const ctx = _getCtx();
    if (!ctx) return;

    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type      = type;
    osc.frequency.setValueAtTime(freq, startTime);

    /* Enveloppe : attaque rapide, décroissance douce */
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  /**
   * Son de clic léger (bouton).
   */
  function click() {
    if (!APP_CONFIG.soundsEnabled) return;
    const ctx = _getCtx();
    if (!ctx) return;
    _note(880, ctx.currentTime, 0.08, 'sine', 0.1);
  }

  /**
   * Son de bonne réponse : arpège ascendant joyeux (Do-Mi-Sol-Do).
   */
  function correct() {
    if (!APP_CONFIG.soundsEnabled) return;
    const ctx = _getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; /* C5-E5-G5-C6 */
    notes.forEach((freq, i) => {
      _note(freq, t + i * 0.09, 0.25, 'sine', 0.16);
    });
  }

  /**
   * Son de mauvaise réponse : descente triste.
   */
  function wrong() {
    if (!APP_CONFIG.soundsEnabled) return;
    const ctx = _getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    _note(311.13, t,        0.18, 'sine', 0.15); /* Eb4 */
    _note(261.63, t + 0.18, 0.30, 'sine', 0.12); /* C4 */
  }

  /**
   * Son de combo (3 bonnes d'affilée) : étincelles rapides.
   */
  function combo() {
    if (!APP_CONFIG.soundsEnabled) return;
    const ctx = _getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const sparks = [1046.5, 1318.5, 1567.98, 2093]; /* C6-E6-G6-C7 */
    sparks.forEach((freq, i) => {
      _note(freq, t + i * 0.055, 0.12, 'triangle', 0.12);
    });
  }

  /**
   * Son de fin de session réussie : fanfare courte.
   */
  function complete(stars) {
    if (!APP_CONFIG.soundsEnabled) return;
    const ctx = _getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;

    if (stars >= 3) {
      /* Fanfare triomphante */
      const melody = [
        [523.25, 0],   [659.25, 0.12], [783.99, 0.24],
        [1046.5, 0.36],[783.99, 0.50], [1046.5, 0.60],
        [1318.5, 0.72],
      ];
      melody.forEach(([freq, delay]) => {
        _note(freq, t + delay, 0.22, 'sine', 0.18);
      });
    } else if (stars >= 1) {
      /* Mélodie encourageante */
      const melody = [523.25, 659.25, 783.99, 659.25, 783.99];
      melody.forEach((freq, i) => {
        _note(freq, t + i * 0.12, 0.20, 'sine', 0.15);
      });
    } else {
      /* Mélodie douce de consolation */
      _note(440, t,        0.25, 'sine', 0.12);
      _note(392, t + 0.25, 0.30, 'sine', 0.10);
    }
  }

  /* API publique */
  return { click, correct, wrong, combo, complete };

})();
