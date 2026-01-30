import { DEFAULT_PARAMETERS, BUDGET_STATUS, SPLIT_CONFIG } from './constants';

/**
 * Calcule les primes de match basées sur la position (mode position)
 */
export function calculateMatchPrimes(position, params = DEFAULT_PARAMETERS) {
  const perf = params.performanceByPosition[position];
  const gamePrimes = perf.games * params.primes.game;
  const boPrimes = perf.bos * params.primes.bo;
  return gamePrimes + boPrimes;
}

/**
 * Calcule les primes de match basées sur les résultats de games (mode games)
 */
export function calculateMatchPrimesFromGames(gamesWon, bosWon, params = DEFAULT_PARAMETERS) {
  const gamePrimes = gamesWon * params.primes.game;
  const boPrimes = bosWon * params.primes.bo;
  return gamePrimes + boPrimes;
}

/**
 * Estime la position au classement basée sur les victoires de games
 */
export function estimatePositionFromGames(gamesWon, totalGames = SPLIT_CONFIG.totalGames) {
  const winRate = gamesWon / totalGames;

  if (winRate >= 0.9) return 1;      // 90%+ -> Champion
  if (winRate >= 0.75) return 2;     // 75-89% -> 2ème
  if (winRate >= 0.55) return 3;     // 55-74% -> 3ème
  if (winRate >= 0.40) return 4;     // 40-54% -> 4ème
  if (winRate >= 0.25) return 5;     // 25-39% -> 5ème
  return 6;                           // <25% -> 6ème
}

/**
 * Calcule les primes de classement
 */
export function calculatePositionPrimes(position, params = DEFAULT_PARAMETERS) {
  switch (position) {
    case 1: return params.primes.champion;
    case 2: return params.primes.second;
    case 3: return params.primes.third;
    default: return 0;
  }
}

/**
 * Calcule le revenue sharing reçu
 */
export function calculateRevenueSharing(position, params = DEFAULT_PARAMETERS) {
  switch (position) {
    case 6: return params.revenueSharing.sixth;
    case 5: return params.revenueSharing.fifth;
    case 4: return params.revenueSharing.fourth;
    default: return 0;
  }
}

/**
 * Calcule la Luxury Tax
 */
export function calculateLuxuryTax(masseSalariale, params = DEFAULT_PARAMETERS) {
  const { luxuryLine } = params.salaryCap;

  if (masseSalariale <= luxuryLine) {
    return 0;
  }

  const excess = masseSalariale - luxuryLine;
  let tax = 0;
  let remainingExcess = excess;

  for (let i = 0; i < params.luxuryTaxRates.length; i++) {
    const { threshold, rate } = params.luxuryTaxRates[i];
    const prevThreshold = i > 0 ? params.luxuryTaxRates[i - 1].threshold : 0;
    const bracketSize = threshold - prevThreshold;

    if (remainingExcess <= 0) break;

    const taxableInBracket = Math.min(remainingExcess, bracketSize);
    tax += taxableInBracket * rate;
    remainingExcess -= taxableInBracket;
  }

  return Math.round(tax);
}

/**
 * Calcule le Salary Floor dynamiquement (en euros)
 * Formule: ((masseSalariale + revenusGarantis) / (masseSalariale × 0.75)) × 100 × 1000
 * @param {number} masseSalariale - La masse salariale de l'équipe
 * @param {number} revenusGarantis - Les revenus garantis (défaut: 0)
 * @returns {number} - Le floor calculé en euros
 */
export function calculateSalaryFloor(masseSalariale, revenusGarantis = 0) {
  if (!masseSalariale || masseSalariale <= 0) return 0;
  const ratio = (masseSalariale + revenusGarantis) / (masseSalariale * 0.75);
  return Math.round(ratio * 100 * 1000);
}

/**
 * Calcule le total des revenus pour un split
 * @param {number|object} positionOrGames - Position (1-6) ou objet {gamesWon, bosWon}
 */
export function calculateTotalRevenues(positionOrGames, params = DEFAULT_PARAMETERS) {
  let matchPrimes, position;

  if (typeof positionOrGames === 'object' && positionOrGames !== null) {
    // Mode games: calcul direct depuis les victoires
    const { gamesWon, bosWon } = positionOrGames;
    matchPrimes = calculateMatchPrimesFromGames(gamesWon, bosWon, params);
    position = estimatePositionFromGames(gamesWon);
  } else {
    // Mode position: estimation des victoires depuis la position
    position = positionOrGames;
    matchPrimes = calculateMatchPrimes(position, params);
  }

  const positionPrimes = calculatePositionPrimes(position, params);
  const revenueSharing = calculateRevenueSharing(position, params);

  return {
    revenusGarantis: params.revenusGarantis,
    matchPrimes,
    positionPrimes,
    revenueSharing,
    total: params.revenusGarantis + matchPrimes + positionPrimes + revenueSharing,
  };
}

/**
 * Détermine le statut budgétaire
 */
export function getBudgetStatus(budget) {
  if (budget >= BUDGET_STATUS.COMFORTABLE.min) return BUDGET_STATUS.COMFORTABLE;
  if (budget >= BUDGET_STATUS.ATTENTION.min) return BUDGET_STATUS.ATTENTION;
  if (budget >= BUDGET_STATUS.DANGER.min) return BUDGET_STATUS.DANGER;
  return BUDGET_STATUS.CRITICAL;
}

/**
 * Simule un split complet
 * @param {number} budgetStart - Budget de départ
 * @param {number|object} positionOrGames - Position (1-6) ou objet {gamesWon, bosWon}
 * @param {number} masseSalariale - Masse salariale
 * @param {object} params - Paramètres
 * @param {number} expense - Dépense additionnelle pour ce split (défaut: 0)
 */
export function simulateSplit(budgetStart, positionOrGames, masseSalariale, params = DEFAULT_PARAMETERS, expense = 0) {
  const revenues = calculateTotalRevenues(positionOrGames, params);
  const luxuryTax = calculateLuxuryTax(masseSalariale, params);

  // Déterminer la position pour le statut et autres calculs
  let position;
  let gamesData = null;
  if (typeof positionOrGames === 'object' && positionOrGames !== null) {
    gamesData = positionOrGames;
    position = estimatePositionFromGames(positionOrGames.gamesWon);
  } else {
    position = positionOrGames;
  }

  let budgetEnd = budgetStart - masseSalariale + revenues.total - luxuryTax - expense;

  // Gestion du crédit de trésorerie
  let creditTresorerie = 0;
  let joueurLibere = null;
  let restructuration = false;

  // Si budget insuffisant pour payer les salaires
  if (budgetStart < masseSalariale) {
    restructuration = true;

    // Étape 1: Libérer le joueur le plus cher (Tour 1 = 100k)
    const joueursCouts = [100000, 80000, 80000, 60000, 60000]; // Tour 1-5
    let nouvelleMasse = masseSalariale;

    for (let i = 0; i < joueursCouts.length && budgetStart < nouvelleMasse; i++) {
      joueurLibere = { tour: i + 1, salaire: joueursCouts[i] };
      nouvelleMasse -= joueursCouts[i];
    }

    // Étape 2: Crédit de trésorerie si toujours insuffisant
    if (budgetStart < nouvelleMasse) {
      creditTresorerie = nouvelleMasse - budgetStart;
    }

    masseSalariale = nouvelleMasse;
    budgetEnd = budgetStart - masseSalariale + revenues.total - luxuryTax - expense + creditTresorerie;
  }

  // Plancher minimum
  const minBudget = 0; // Pas de budget négatif grâce au crédit
  budgetEnd = Math.max(budgetEnd, minBudget);

  return {
    budgetStart,
    budgetEnd,
    position,
    gamesData,
    masseSalariale,
    expense,
    revenues,
    luxuryTax,
    creditTresorerie,
    joueurLibere,
    restructuration,
    status: getBudgetStatus(budgetEnd),
    variation: budgetEnd - budgetStart,
  };
}

/**
 * Simule plusieurs splits
 * @param {Array} positionsOrGames - Array de positions (1-6) ou d'objets {gamesWon, bosWon}
 * @param {object} params - Paramètres
 * @param {Array} expenses - Array de dépenses par split (optionnel)
 */
export function simulateMultipleSplits(positionsOrGames, params = DEFAULT_PARAMETERS, expenses = []) {
  const results = [];
  let currentBudget = params.budgetInitial;
  let currentMasseSalariale = params.masseSalariale;
  let totalLuxuryTax = 0;
  let totalRevenueSharing = 0;
  let totalCreditTresorerie = 0;
  let totalExpenses = 0;

  for (let i = 0; i < positionsOrGames.length; i++) {
    const expense = expenses[i] || 0;
    const result = simulateSplit(currentBudget, positionsOrGames[i], currentMasseSalariale, params, expense);
    results.push({
      split: i + 1,
      ...result,
    });

    currentBudget = result.budgetEnd;
    totalLuxuryTax += result.luxuryTax;
    totalRevenueSharing += result.revenues.revenueSharing;
    totalCreditTresorerie += result.creditTresorerie;
    totalExpenses += expense;

    // Ajuster la masse salariale si restructuration
    if (result.joueurLibere) {
      currentMasseSalariale = result.masseSalariale;
    }
  }

  // Calculer les métriques globales
  const variationMoyenne = results.reduce((sum, r) => sum + r.variation, 0) / results.length;
  const splitsAvantCrise = results.findIndex(r => r.status.color === 'red' || r.restructuration);

  return {
    splits: results,
    summary: {
      budgetFinal: currentBudget,
      variationMoyenne: Math.round(variationMoyenne),
      splitsAvantCrise: splitsAvantCrise === -1 ? null : splitsAvantCrise + 1,
      totalLuxuryTax,
      totalRevenueSharing,
      totalCreditTresorerie,
      totalExpenses,
      restructurations: results.filter(r => r.restructuration).length,
    },
  };
}

/**
 * Génère les alertes basées sur la simulation
 */
export function generateAlerts(simulation) {
  const alerts = [];

  for (const split of simulation.splits) {
    if (split.restructuration) {
      alerts.push({
        type: 'error',
        split: split.split,
        message: `Split ${split.split}: Restructuration forcée${split.joueurLibere ? ` - Joueur Tour ${split.joueurLibere.tour} libéré (${formatMoney(split.joueurLibere.salaire)})` : ''}`,
      });
    }

    if (split.creditTresorerie > 0) {
      alerts.push({
        type: 'warning',
        split: split.split,
        message: `Split ${split.split}: Crédit de Trésorerie activé (${formatMoney(split.creditTresorerie)})`,
      });
    }

    if (split.luxuryTax > 0) {
      alerts.push({
        type: 'info',
        split: split.split,
        message: `Split ${split.split}: Luxury Tax applicable (${formatMoney(split.luxuryTax)})`,
      });
    }

    if (split.status.color === 'orange' && split.split > 1) {
      alerts.push({
        type: 'warning',
        split: split.split,
        message: `Split ${split.split}: Budget en zone de danger (${formatMoney(split.budgetEnd)})`,
      });
    }
  }

  // Alerte prévisionnelle
  if (simulation.summary.splitsAvantCrise !== null) {
    alerts.unshift({
      type: 'error',
      split: 0,
      message: `⚠️ Restructuration probable au Split ${simulation.summary.splitsAvantCrise}`,
    });
  }

  return alerts;
}

/**
 * Formate un nombre avec séparateurs de milliers (format français)
 * Ex: 100000 → "100 000"
 */
export function formatNumber(num) {
  if (num === null || num === undefined || isNaN(num)) return '0';
  return Math.round(num).toLocaleString('fr-FR');
}

/**
 * Formate un montant complet avec séparateurs (format français)
 * Ex: 100000 → "100 000 €"
 */
export function formatMoneyFull(amount, showCurrency = false) {
  const formatted = formatNumber(amount);
  return showCurrency ? `${formatted} €` : formatted;
}

/**
 * Formate un montant en k (abrégé)
 * Ex: 100000 → "100k"
 */
export function formatMoney(amount) {
  if (Math.abs(amount) >= 1000000) {
    return `${(amount / 1000000).toFixed(1)}M`;
  }
  return `${Math.round(amount / 1000)}k`;
}

/**
 * Formate un montant avec signe
 */
export function formatMoneyWithSign(amount) {
  const sign = amount >= 0 ? '+' : '';
  return `${sign}${formatMoney(amount)}`;
}

/**
 * Formate un montant complet avec signe (format français)
 * Ex: 50000 → "+50 000", -30000 → "-30 000"
 */
export function formatMoneyFullWithSign(amount) {
  const sign = amount >= 0 ? '+' : '';
  return `${sign}${formatNumber(amount)}`;
}
