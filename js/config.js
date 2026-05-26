/* ============================================================
   BLOOMI — config.js
   Configuration des exercices et paramètres de l'application.
   Ce fichier est le seul à modifier pour changer les exercices.
============================================================ */

/**
 * Configuration globale de l'application.
 * Modifiable par l'admin ou directement ici.
 */
const APP_CONFIG = {
  /* Nombre de questions par session (modifiable dans l'admin) */
  questionsPerSession: 10,

  /* Sons activés par défaut */
  soundsEnabled: true,

  /* Délai avant passage à la question suivante (ms) */
  nextQuestionDelay: 1400,

  /* Délai d'affichage du flash de feedback (ms) */
  flashDuration: 900,

  /* Nombre de taps sur le logo pour ouvrir l'admin */
  adminTapCount: 5,

  /* Combo : nombre de bonnes réponses consécutives pour déclencher l'effet */
  comboThreshold: 3,
};

/**
 * Configuration des exercices de mathématiques.
 *
 * Chaque niveau définit les plages de nombres générés.
 * - min / max : bornes des opérandes (premier nombre)
 * - maxB      : borne du second opérande (si différent)
 * - tables    : tables concernées (multiplication seulement)
 *
 * Pour ajouter un nouveau type d'exercice :
 * 1. Ajouter une entrée ici avec les 3 niveaux
 * 2. Gérer la génération dans exercises.js > Exercises._generate()
 */
const MATH_CONFIG = {

  addition: {
    easy: {
      /* Nombres de 1 à 10 */
      minA: 1, maxA: 9,
      minB: 1, maxB: 9,
      /* Résultat toujours ≤ 10 */
      maxResult: 10,
    },
    medium: {
      minA: 2, maxA: 20,
      minB: 2, maxB: 20,
      maxResult: 40,
    },
    hard: {
      minA: 10, maxA: 50,
      minB: 10, maxB: 50,
      maxResult: 100,
    },
  },

  subtraction: {
    easy: {
      /* Grand ≥ petit, résultat toujours positif */
      minA: 2, maxA: 10,
      minResult: 0,
    },
    medium: {
      minA: 5,  maxA: 20,
      minResult: 0,
    },
    hard: {
      minA: 15, maxA: 50,
      minResult: 0,
    },
  },

  multiplication: {
    easy: {
      /* Tables 1, 2, 5, 10 × [1..5] */
      tables:  [1, 2, 5, 10],
      minMult: 1, maxMult: 5,
    },
    medium: {
      /* Tables 2, 3, 4 × [1..10] */
      tables:  [2, 3, 4],
      minMult: 1, maxMult: 10,
    },
    hard: {
      /* Tables 6, 7, 8, 9 × [1..10] */
      tables:  [6, 7, 8, 9],
      minMult: 1, maxMult: 10,
    },
  },

};

/**
 * Messages d'encouragement affichés selon le score final.
 * Chaque seuil correspond à un pourcentage de bonnes réponses.
 */
const RESULT_MESSAGES = [
  { minPercent: 100, title: "PARFAIT ! 🎉",     subtitle: "Tu as tout réussi ! Incroyable !", stars: 3 },
  { minPercent:  80, title: "EXCELLENT ! 🌟",   subtitle: "Vraiment très bien joué !",       stars: 3 },
  { minPercent:  70, title: "SUPER ! 👏",        subtitle: "Tu t'en sors très bien !",        stars: 2 },
  { minPercent:  50, title: "BIEN ! 😊",         subtitle: "Continue comme ça, tu progresses !", stars: 1 },
  { minPercent:  30, title: "COURAGE ! 💪",      subtitle: "On peut encore s'améliorer !",    stars: 1 },
  { minPercent:   0, title: "ON RÉESSAIE ? 🤗", subtitle: "La prochaine fois sera mieux !",  stars: 0 },
];

/**
 * Messages de la mascotte affichés sur l'écran d'accueil.
 * Un message aléatoire est choisi à chaque visite.
 */
const MASCOT_GREETINGS = [
  "Salut ! Je suis <strong>Lumi</strong> ! 👋",
  "Prête pour les maths ? 🔢",
  "Aujourd'hui tu vas être championne ! 🏆",
  "On s'entraîne ensemble ! 💪",
  "Les maths, c'est amusant ! 😄",
  "Quelle belle journée pour apprendre ! 🌟",
];

/**
 * Messages affichés lors d'une bonne réponse.
 */
const CORRECT_MESSAGES = [
  "Bravo ! 🎉",
  "Super ! ⭐",
  "Excellent ! 🌟",
  "Parfait ! 💫",
  "C'est ça ! 🎊",
  "Génial ! 🚀",
  "Ouiii ! 🙌",
  "Tu es forte ! 💪",
];

/**
 * Messages affichés lors d'une mauvaise réponse.
 */
const WRONG_MESSAGES = [
  "Presque ! La bonne réponse était",
  "Pas tout à fait ! C'était",
  "Continue ! La réponse était",
  "Ne t'inquiète pas ! C'était",
];

/**
 * Émojis de combo affichés selon le nombre de bonnes réponses d'affilée.
 */
const COMBO_MESSAGES = {
  3:  "🔥 Combo x3 !",
  4:  "🔥🔥 Combo x4 !",
  5:  "⚡ x5 INCROYABLE !",
  6:  "⚡⚡ x6 CHAMPION !",
  7:  "💫 x7 LÉGENDAIRE !",
};
