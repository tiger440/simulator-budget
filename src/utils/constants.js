// Valeurs par défaut du système budgétaire L.C.He$$

// Configuration des matchs par split
export const SPLIT_CONFIG = {
  totalGames: 30, // Nombre total de games par split (5 BO3 = 10 games max)
  totalBOs: 30,    // Nombre total de BO par split
};

// Modes de saisie
export const INPUT_MODES = {
  POSITION: 'position',
  GAMES: 'games',
};

// Configuration des joueurs par tour de draft
export const PLAYER_CONFIG = {
  1: { baseSalary: 100000, contractLength: 10, label: 'Tour 1' },
  2: { baseSalary: 80000, contractLength: 10, label: 'Tour 2' },
  3: { baseSalary: 80000, contractLength: 10, label: 'Tour 3' },
  4: { baseSalary: 60000, contractLength: 10, label: 'Tour 4' },
  5: { baseSalary: 60000, contractLength: 10, label: 'Tour 5' },
};

// Créer un effectif par défaut (5 joueurs)
export const createDefaultRoster = () => [
  { id: 1, tour: 1, salary: PLAYER_CONFIG[1].baseSalary, contractRemaining: PLAYER_CONFIG[1].contractLength, name: 'Joueur T1' },
  { id: 2, tour: 2, salary: PLAYER_CONFIG[2].baseSalary, contractRemaining: PLAYER_CONFIG[2].contractLength, name: 'Joueur T2' },
  { id: 3, tour: 3, salary: PLAYER_CONFIG[3].baseSalary, contractRemaining: PLAYER_CONFIG[3].contractLength, name: 'Joueur T3' },
  { id: 4, tour: 4, salary: PLAYER_CONFIG[4].baseSalary, contractRemaining: PLAYER_CONFIG[4].contractLength, name: 'Joueur T4' },
  { id: 5, tour: 5, salary: PLAYER_CONFIG[5].baseSalary, contractRemaining: PLAYER_CONFIG[5].contractLength, name: 'Joueur T5' },
];

// Calculer la masse salariale totale d'un roster
export const calculateRosterSalary = (roster) => {
  return roster.reduce((total, player) => total + player.salary, 0);
};

export const DEFAULT_PARAMETERS = {
  budgetInitial: 1000000,
  revenusGarantis: 0,
  masseSalariale: 380000,

  primes: {
    game: 15000,
    bo: 12000,
    champion: 100000,
    second: 40000,
    third: 20000,
  },

  salaryCap: {
    hardCap: 1000000,
    luxuryLine: 570001,
    cap: 570000,
    floor: 285000,
    floorPercentage: 52, // Paramètre x pour la formule du floor dynamique
  },

  luxuryTaxRates: [
    { threshold: 30000, rate: 1.5 },  // 0-30k au-dessus
    { threshold: 100000, rate: 2 }, // 60k-100k au-dessus
  ],

  revenueSharing: {
    sixth: 40000,
    fifth: 35000,
    fourth: 25000,
  },

  // Estimation des performances par classement
  performanceByPosition: {
    1: { games: 9, bos: 5 },
    2: { games: 8, bos: 4 },
    3: { games: 6, bos: 3 },
    4: { games: 5, bos: 2 },
    5: { games: 3, bos: 1 },
    6: { games: 2, bos: 1 },
  },
};

export const POSITION_LABELS = {
  1: '1er - Champion',
  2: '2ème',
  3: '3ème',
  4: '4ème',
  5: '5ème',
  6: '6ème - Lanterne',
};

export const POSITION_COLORS = {
  1: '#FFD700', // Gold
  2: '#C0C0C0', // Silver
  3: '#CD7F32', // Bronze
  4: '#6366f1', // Purple
  5: '#8b5cf6', // Violet
  6: '#ef4444', // Red
};

export const BUDGET_STATUS = {
  COMFORTABLE: { min: 500000, color: 'green', label: 'Confortable', emoji: '🟢' },
  ATTENTION: { min: 300000, color: 'yellow', label: 'Attention', emoji: '🟡' },
  DANGER: { min: 150000, color: 'orange', label: 'Danger', emoji: '🟠' },
  CRITICAL: { min: 0, color: 'red', label: 'Critique', emoji: '🔴' },
};

export const SCENARIOS = {
  champion: {
    name: '🏆 Champion',
    description: '1er à chaque split',
    positions: (splits) => Array(splits).fill(1),
  },
  lantern: {
    name: '📉 Lanterne Rouge',
    description: '6ème à chaque split',
    positions: (splits) => Array(splits).fill(6),
  },
  middle: {
    name: '📊 Milieu de Tableau',
    description: 'Alternance 3ème-4ème',
    positions: (splits) => Array(splits).fill(0).map((_, i) => i % 2 === 0 ? 4 : 3),
  },
  yoyo: {
    name: '🎢 Yo-Yo',
    description: 'Alternance haut/bas',
    positions: (splits) => Array(splits).fill(0).map((_, i) => [6, 2, 5, 3, 4, 1][i % 6]),
  },
  random: {
    name: '🎲 Aléatoire',
    description: 'Position tirée au sort',
    positions: (splits) => Array(splits).fill(0).map(() => Math.floor(Math.random() * 6) + 1),
  },
};

export const TEAM_COLORS = [
  '#3b82f6', // Blue
  '#ef4444', // Red
  '#22c55e', // Green
  '#f59e0b', // Amber
  '#8b5cf6', // Purple
  '#ec4899', // Pink
];
