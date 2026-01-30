import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { DEFAULT_PARAMETERS, TEAM_COLORS, INPUT_MODES, createDefaultRoster, calculateRosterSalary, PLAYER_CONFIG } from '../utils/constants';
import { simulateMultipleSplits, generateAlerts } from '../utils/calculations';

const SimulatorContext = createContext(null);

// Génère les données de games par défaut pour un split
const createDefaultGamesData = () => ({
  gamesWon: 5,
  bosWon: 2,
});

const initialState = {
  // Paramètres globaux
  parameters: { ...DEFAULT_PARAMETERS },

  // Mode de saisie actuel (position ou games)
  inputMode: INPUT_MODES.POSITION,

  // Équipes (multi-équipes)
  teams: [
    {
      id: 1,
      name: 'Équipe 1',
      color: TEAM_COLORS[0],
      positions: [4, 4, 4, 4, 4], // 5 splits par défaut
      gamesData: Array(5).fill(null).map(() => createDefaultGamesData()),
      roster: createDefaultRoster(), // 5 joueurs avec salaires individuels
      expenses: Array(5).fill(0), // Dépenses par split
    },
  ],
  activeTeamId: 1,

  // Nombre de splits
  numSplits: 5,

  // Historique
  history: [],

  // UI State
  showScenarios: false,
  showHistory: false,
  showRoster: false,
  compareMode: false,
  compareSimulationId: null,
};

function simulatorReducer(state, action) {
  switch (action.type) {
    case 'SET_PARAMETERS':
      return { ...state, parameters: { ...state.parameters, ...action.payload } };

    case 'SET_INPUT_MODE':
      return { ...state, inputMode: action.payload };

    case 'SET_NUM_SPLITS': {
      const numSplits = action.payload;
      return {
        ...state,
        numSplits,
        teams: state.teams.map(team => ({
          ...team,
          positions: adjustPositionsLength(team.positions, numSplits),
          gamesData: adjustGamesDataLength(team.gamesData, numSplits),
          expenses: adjustExpensesLength(team.expenses, numSplits),
        })),
      };
    }

    case 'SET_TEAM_GAMES': {
      const { teamId, splitIndex, gamesWon, bosWon } = action.payload;
      return {
        ...state,
        teams: state.teams.map(team =>
          team.id === teamId
            ? {
                ...team,
                gamesData: team.gamesData.map((g, i) =>
                  i === splitIndex ? { gamesWon, bosWon } : g
                ),
              }
            : team
        ),
      };
    }

    case 'SET_ALL_GAMES': {
      const { teamId, gamesData } = action.payload;
      return {
        ...state,
        teams: state.teams.map(team =>
          team.id === teamId ? { ...team, gamesData } : team
        ),
      };
    }

    case 'SET_TEAM_POSITION': {
      const { teamId, splitIndex, position } = action.payload;
      return {
        ...state,
        teams: state.teams.map(team =>
          team.id === teamId
            ? {
                ...team,
                positions: team.positions.map((p, i) =>
                  i === splitIndex ? position : p
                ),
              }
            : team
        ),
      };
    }

    case 'SET_ALL_POSITIONS': {
      const { teamId, positions } = action.payload;
      return {
        ...state,
        teams: state.teams.map(team =>
          team.id === teamId ? { ...team, positions } : team
        ),
      };
    }

    case 'SET_TEAM_EXPENSE': {
      const { teamId, splitIndex, expense } = action.payload;
      return {
        ...state,
        teams: state.teams.map(team =>
          team.id === teamId
            ? {
                ...team,
                expenses: (team.expenses || []).map((e, i) =>
                  i === splitIndex ? expense : e
                ),
              }
            : team
        ),
      };
    }

    case 'SET_ALL_EXPENSES': {
      const { teamId, expenses } = action.payload;
      return {
        ...state,
        teams: state.teams.map(team =>
          team.id === teamId ? { ...team, expenses } : team
        ),
      };
    }

    // Actions pour la gestion du roster
    case 'UPDATE_PLAYER_SALARY': {
      const { teamId, playerId, salary } = action.payload;
      return {
        ...state,
        teams: state.teams.map(team =>
          team.id === teamId
            ? {
                ...team,
                roster: team.roster.map(player =>
                  player.id === playerId ? { ...player, salary } : player
                ),
              }
            : team
        ),
      };
    }

    case 'UPDATE_PLAYER': {
      const { teamId, playerId, updates } = action.payload;
      return {
        ...state,
        teams: state.teams.map(team =>
          team.id === teamId
            ? {
                ...team,
                roster: team.roster.map(player =>
                  player.id === playerId ? { ...player, ...updates } : player
                ),
              }
            : team
        ),
      };
    }

    case 'RESET_PLAYER_SALARY': {
      const { teamId, playerId } = action.payload;
      return {
        ...state,
        teams: state.teams.map(team =>
          team.id === teamId
            ? {
                ...team,
                roster: team.roster.map(player =>
                  player.id === playerId
                    ? { ...player, salary: PLAYER_CONFIG[player.tour].baseSalary }
                    : player
                ),
              }
            : team
        ),
      };
    }

    case 'RESET_ALL_SALARIES': {
      const { teamId } = action.payload;
      return {
        ...state,
        teams: state.teams.map(team =>
          team.id === teamId
            ? {
                ...team,
                roster: team.roster.map(player => ({
                  ...player,
                  salary: PLAYER_CONFIG[player.tour].baseSalary,
                })),
              }
            : team
        ),
      };
    }

    case 'ADD_TEAM': {
      const newId = Math.max(...state.teams.map(t => t.id)) + 1;
      if (state.teams.length >= 6) return state;
      return {
        ...state,
        teams: [
          ...state.teams,
          {
            id: newId,
            name: `Équipe ${newId}`,
            color: TEAM_COLORS[state.teams.length % TEAM_COLORS.length],
            positions: Array(state.numSplits).fill(4),
            gamesData: Array(state.numSplits).fill(null).map(() => createDefaultGamesData()),
            roster: createDefaultRoster(),
            expenses: Array(state.numSplits).fill(0),
          },
        ],
        activeTeamId: newId,
      };
    }

    case 'REMOVE_TEAM': {
      if (state.teams.length <= 1) return state;
      const newTeams = state.teams.filter(t => t.id !== action.payload);
      return {
        ...state,
        teams: newTeams,
        activeTeamId: newTeams[0].id,
      };
    }

    case 'SET_ACTIVE_TEAM':
      return { ...state, activeTeamId: action.payload };

    case 'UPDATE_TEAM': {
      const { teamId, updates } = action.payload;
      return {
        ...state,
        teams: state.teams.map(team =>
          team.id === teamId ? { ...team, ...updates } : team
        ),
      };
    }

    case 'SAVE_TO_HISTORY': {
      const simulation = action.payload;
      const newHistory = [
        {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          name: simulation.name || `Simulation ${state.history.length + 1}`,
          parameters: { ...state.parameters },
          teams: state.teams.map(t => ({ ...t, roster: [...t.roster] })),
          numSplits: state.numSplits,
          inputMode: state.inputMode,
        },
        ...state.history.slice(0, 19), // Garder les 20 dernières
      ];
      return { ...state, history: newHistory };
    }

    case 'LOAD_FROM_HISTORY': {
      const saved = state.history.find(h => h.id === action.payload);
      if (!saved) return state;
      return {
        ...state,
        parameters: { ...saved.parameters },
        teams: saved.teams.map(t => ({ ...t, roster: t.roster ? [...t.roster] : createDefaultRoster() })),
        numSplits: saved.numSplits,
        inputMode: saved.inputMode || INPUT_MODES.POSITION,
        showHistory: false,
      };
    }

    case 'DELETE_FROM_HISTORY':
      return {
        ...state,
        history: state.history.filter(h => h.id !== action.payload),
      };

    case 'IMPORT_CONFIG': {
      const config = action.payload;
      return {
        ...state,
        parameters: { ...DEFAULT_PARAMETERS, ...config.parameters },
        teams: config.teams?.map(t => ({
          ...t,
          roster: t.roster || createDefaultRoster(),
        })) || state.teams,
        numSplits: config.numSplits || state.numSplits,
        inputMode: config.inputMode || state.inputMode,
      };
    }

    case 'TOGGLE_SCENARIOS':
      return { ...state, showScenarios: !state.showScenarios };

    case 'TOGGLE_HISTORY':
      return { ...state, showHistory: !state.showHistory };

    case 'TOGGLE_ROSTER':
      return { ...state, showRoster: !state.showRoster };

    case 'SET_COMPARE_MODE':
      return { ...state, compareMode: action.payload };

    case 'SET_COMPARE_SIMULATION':
      return { ...state, compareSimulationId: action.payload };

    default:
      return state;
  }
}

function adjustPositionsLength(positions, newLength) {
  if (positions.length === newLength) return positions;
  if (positions.length < newLength) {
    return [...positions, ...Array(newLength - positions.length).fill(4)];
  }
  return positions.slice(0, newLength);
}

function adjustGamesDataLength(gamesData, newLength) {
  if (!gamesData) {
    return Array(newLength).fill(null).map(() => createDefaultGamesData());
  }
  if (gamesData.length === newLength) return gamesData;
  if (gamesData.length < newLength) {
    return [...gamesData, ...Array(newLength - gamesData.length).fill(null).map(() => createDefaultGamesData())];
  }
  return gamesData.slice(0, newLength);
}

function adjustExpensesLength(expenses, newLength) {
  if (!expenses) {
    return Array(newLength).fill(0);
  }
  if (expenses.length === newLength) return expenses;
  if (expenses.length < newLength) {
    return [...expenses, ...Array(newLength - expenses.length).fill(0)];
  }
  return expenses.slice(0, newLength);
}

export function SimulatorProvider({ children }) {
  const [state, dispatch] = useReducer(simulatorReducer, initialState);

  // Charger l'historique depuis localStorage
  useEffect(() => {
    const saved = localStorage.getItem('lchess-simulator-history');
    if (saved) {
      try {
        const history = JSON.parse(saved);
        dispatch({ type: 'IMPORT_CONFIG', payload: { history } });
      } catch (e) {
        console.error('Failed to load history:', e);
      }
    }
  }, []);

  // Sauvegarder l'historique dans localStorage
  useEffect(() => {
    localStorage.setItem('lchess-simulator-history', JSON.stringify(state.history));
  }, [state.history]);

  // Calculer les simulations pour toutes les équipes
  const simulations = state.teams.map(team => {
    // Utiliser positions ou gamesData selon le mode
    const dataForSimulation = state.inputMode === INPUT_MODES.GAMES
      ? team.gamesData
      : team.positions;

    // Calculer la masse salariale depuis le roster de l'équipe
    const teamMasseSalariale = calculateRosterSalary(team.roster || []);

    // Créer des paramètres personnalisés avec la masse salariale de l'équipe
    const teamParams = {
      ...state.parameters,
      masseSalariale: teamMasseSalariale,
    };

    const result = simulateMultipleSplits(dataForSimulation, teamParams, team.expenses || []);
    return {
      teamId: team.id,
      teamName: team.name,
      teamColor: team.color,
      inputMode: state.inputMode,
      masseSalariale: teamMasseSalariale,
      expenses: team.expenses || [],
      roster: team.roster,
      ...result,
      alerts: generateAlerts(result),
    };
  });

  const activeTeam = state.teams.find(t => t.id === state.activeTeamId);
  const activeSimulation = simulations.find(s => s.teamId === state.activeTeamId);

  const value = {
    state,
    dispatch,
    simulations,
    activeTeam,
    activeSimulation,

    // Actions raccourcies
    setParameters: (params) => dispatch({ type: 'SET_PARAMETERS', payload: params }),
    setNumSplits: (num) => dispatch({ type: 'SET_NUM_SPLITS', payload: num }),
    setInputMode: (mode) => dispatch({ type: 'SET_INPUT_MODE', payload: mode }),
    setTeamPosition: (teamId, splitIndex, position) =>
      dispatch({ type: 'SET_TEAM_POSITION', payload: { teamId, splitIndex, position } }),
    setAllPositions: (teamId, positions) =>
      dispatch({ type: 'SET_ALL_POSITIONS', payload: { teamId, positions } }),
    setTeamGames: (teamId, splitIndex, gamesWon, bosWon) =>
      dispatch({ type: 'SET_TEAM_GAMES', payload: { teamId, splitIndex, gamesWon, bosWon } }),
    setAllGames: (teamId, gamesData) =>
      dispatch({ type: 'SET_ALL_GAMES', payload: { teamId, gamesData } }),
    setTeamExpense: (teamId, splitIndex, expense) =>
      dispatch({ type: 'SET_TEAM_EXPENSE', payload: { teamId, splitIndex, expense } }),
    setAllExpenses: (teamId, expenses) =>
      dispatch({ type: 'SET_ALL_EXPENSES', payload: { teamId, expenses } }),

    // Actions pour le roster
    updatePlayerSalary: (teamId, playerId, salary) =>
      dispatch({ type: 'UPDATE_PLAYER_SALARY', payload: { teamId, playerId, salary } }),
    updatePlayer: (teamId, playerId, updates) =>
      dispatch({ type: 'UPDATE_PLAYER', payload: { teamId, playerId, updates } }),
    resetPlayerSalary: (teamId, playerId) =>
      dispatch({ type: 'RESET_PLAYER_SALARY', payload: { teamId, playerId } }),
    resetAllSalaries: (teamId) =>
      dispatch({ type: 'RESET_ALL_SALARIES', payload: { teamId } }),

    addTeam: () => dispatch({ type: 'ADD_TEAM' }),
    removeTeam: (teamId) => dispatch({ type: 'REMOVE_TEAM', payload: teamId }),
    setActiveTeam: (teamId) => dispatch({ type: 'SET_ACTIVE_TEAM', payload: teamId }),
    updateTeam: (teamId, updates) =>
      dispatch({ type: 'UPDATE_TEAM', payload: { teamId, updates } }),
    saveToHistory: (name) => dispatch({ type: 'SAVE_TO_HISTORY', payload: { name } }),
    loadFromHistory: (id) => dispatch({ type: 'LOAD_FROM_HISTORY', payload: id }),
    deleteFromHistory: (id) => dispatch({ type: 'DELETE_FROM_HISTORY', payload: id }),
    importConfig: (config) => dispatch({ type: 'IMPORT_CONFIG', payload: config }),
    toggleScenarios: () => dispatch({ type: 'TOGGLE_SCENARIOS' }),
    toggleHistory: () => dispatch({ type: 'TOGGLE_HISTORY' }),
    toggleRoster: () => dispatch({ type: 'TOGGLE_ROSTER' }),
  };

  return (
    <SimulatorContext.Provider value={value}>
      {children}
    </SimulatorContext.Provider>
  );
}

export function useSimulator() {
  const context = useContext(SimulatorContext);
  if (!context) {
    throw new Error('useSimulator must be used within a SimulatorProvider');
  }
  return context;
}
