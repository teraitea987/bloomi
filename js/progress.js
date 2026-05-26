/* ============================================================
   BLOOMI — progress.js
   Gestion des progrès via localStorage.
   Toutes les données de l'enfant sont stockées localement.
============================================================ */

const Progress = (() => {

  const STORAGE_KEY = 'bloomi_progress_v1';

  /* Structure par défaut si aucune donnée enregistrée */
  const DEFAULT_DATA = {
    totalStars:    0,    /* étoiles cumulées toutes sessions confondues */
    totalSessions: 0,    /* nombre total de sessions terminées */
    totalCorrect:  0,    /* total de bonnes réponses */
    totalQuestions: 0,   /* total de questions répondues */
    sessions: [],        /* historique des 20 dernières sessions */
    settings: {
      questionsPerSession: 10,
      soundsEnabled: true,
    },
  };

  /* Données en mémoire (chargées depuis localStorage au démarrage) */
  let _data = null;

  /**
   * Charge les données depuis localStorage.
   * Appelé une seule fois au démarrage par App.init().
   */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        /* Fusion avec la structure par défaut au cas où des champs manquent */
        _data = Object.assign({}, DEFAULT_DATA, JSON.parse(raw));
        /* S'assurer que settings est complet */
        _data.settings = Object.assign({}, DEFAULT_DATA.settings, _data.settings);
      } else {
        _data = JSON.parse(JSON.stringify(DEFAULT_DATA));
      }
    } catch (e) {
      /* En cas d'erreur (données corrompues), réinitialiser */
      console.warn('Bloomi: impossible de lire les données, réinitialisation.', e);
      _data = JSON.parse(JSON.stringify(DEFAULT_DATA));
    }

    /* Synchroniser APP_CONFIG avec les paramètres sauvegardés */
    APP_CONFIG.questionsPerSession = _data.settings.questionsPerSession;
    APP_CONFIG.soundsEnabled       = _data.settings.soundsEnabled;
  }

  /**
   * Persiste les données en localStorage.
   */
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(_data));
    } catch (e) {
      console.warn('Bloomi: impossible de sauvegarder les données.', e);
    }
  }

  /**
   * Ajoute des étoiles au total.
   * @param {number} count - nombre d'étoiles à ajouter
   */
  function addStars(count) {
    _data.totalStars += count;
    save();
  }

  /**
   * Enregistre une session terminée.
   * @param {Object} result - { type, level, score, total, stars, duration }
   */
  function addSession(result) {
    _data.totalSessions   += 1;
    _data.totalCorrect    += result.score;
    _data.totalQuestions  += result.total;
    _data.totalStars      += result.stars;

    /* Garder seulement les 20 dernières sessions */
    _data.sessions.unshift({
      ...result,
      date: new Date().toISOString(),
    });
    if (_data.sessions.length > 20) _data.sessions.pop();

    save();
  }

  /**
   * Retourne les données de progression (copie en lecture).
   */
  function getData() {
    return _data;
  }

  /**
   * Retourne uniquement les réglages.
   */
  function getSettings() {
    return _data.settings;
  }

  /**
   * Met à jour un paramètre de réglage.
   * @param {string} key
   * @param {*} value
   */
  function setSetting(key, value) {
    _data.settings[key] = value;
    /* Synchroniser avec APP_CONFIG */
    if (key === 'questionsPerSession') APP_CONFIG.questionsPerSession = value;
    if (key === 'soundsEnabled')       APP_CONFIG.soundsEnabled       = value;
    save();
  }

  /**
   * Remet tous les progrès à zéro (garde les réglages).
   */
  function reset() {
    const savedSettings = Object.assign({}, _data.settings);
    _data = JSON.parse(JSON.stringify(DEFAULT_DATA));
    _data.settings = savedSettings;
    save();
  }

  /**
   * Retourne un objet de stats formatées pour l'admin.
   */
  function getStats() {
    const accuracy = _data.totalQuestions > 0
      ? Math.round((_data.totalCorrect / _data.totalQuestions) * 100)
      : 0;

    return {
      totalStars:    _data.totalStars,
      totalSessions: _data.totalSessions,
      totalCorrect:  _data.totalCorrect,
      accuracy:      accuracy,
    };
  }

  /* API publique */
  return { load, save, addStars, addSession, getData, getSettings, setSetting, reset, getStats };

})();
