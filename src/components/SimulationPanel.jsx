import React from 'react';
import { Shuffle, List, Gamepad2 } from 'lucide-react';
import { useSimulator } from '../context/SimulatorContext';
import { useTheme } from '../context/ThemeContext';
import { POSITION_LABELS, SCENARIOS, INPUT_MODES, SPLIT_CONFIG } from '../utils/constants';
import { formatNumber } from '../utils/calculations';

export default function SimulationPanel() {
  const {
    state,
    activeTeam,
    setTeamPosition,
    setAllPositions,
    setTeamGames,
    setTeamExpense,
    setInputMode,
  } = useSimulator();
  const { isDark } = useTheme();
  const { numSplits, inputMode } = state;

  if (!activeTeam) return null;

  const applyScenario = (scenarioKey) => {
    const scenario = SCENARIOS[scenarioKey];
    const positions = scenario.positions(numSplits);
    setAllPositions(activeTeam.id, positions);
  };

  const randomizeAll = () => {
    if (inputMode === INPUT_MODES.GAMES) {
      const newGamesData = Array(numSplits).fill(null).map(() => ({
        gamesWon: Math.floor(Math.random() * (SPLIT_CONFIG.totalGames + 1)),
        bosWon: Math.floor(Math.random() * (SPLIT_CONFIG.totalBOs + 1)),
      }));
      newGamesData.forEach(g => {
        g.bosWon = Math.min(g.bosWon, Math.floor(g.gamesWon / 2) + 1);
      });
      setTeamGames(activeTeam.id, 0, newGamesData[0].gamesWon, newGamesData[0].bosWon);
      for (let i = 1; i < numSplits; i++) {
        setTeamGames(activeTeam.id, i, newGamesData[i].gamesWon, newGamesData[i].bosWon);
      }
    } else {
      const positions = Array(numSplits)
        .fill(0)
        .map(() => Math.floor(Math.random() * 6) + 1);
      setAllPositions(activeTeam.id, positions);
    }
  };

  return (
    <div className={`rounded-xl p-5 shadow-lg transition-colors ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
      <div className="flex items-center justify-between mb-5">
        <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>Simulation</h2>
        <button
          onClick={randomizeAll}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
            isDark ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <Shuffle className="w-4 h-4" />
          Aléatoire
        </button>
      </div>

      {/* Toggle Mode de saisie */}
      <div className={`mb-5 p-4 rounded-lg ${isDark ? 'bg-slate-700/30' : 'bg-slate-100'}`}>
        <p className={`text-xs mb-3 font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Mode de saisie :</p>
        <div className="flex gap-2">
          <button
            onClick={() => setInputMode(INPUT_MODES.POSITION)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              inputMode === INPUT_MODES.POSITION
                ? 'bg-blue-600 text-white'
                : isDark
                  ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <List className="w-4 h-4" />
            Position
          </button>
          <button
            onClick={() => setInputMode(INPUT_MODES.GAMES)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              inputMode === INPUT_MODES.GAMES
                ? 'bg-green-600 text-white'
                : isDark
                  ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            Victoires
          </button>
        </div>
      </div>

      {/* Scénarios rapides - Seulement en mode position */}
      {inputMode === INPUT_MODES.POSITION && (
        <div className={`mb-5 p-4 rounded-lg ${isDark ? 'bg-slate-700/30' : 'bg-slate-100'}`}>
          <p className={`text-xs mb-3 font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Scénarios prédéfinis :</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(SCENARIOS).map(([key, scenario]) => (
              <button
                key={key}
                onClick={() => applyScenario(key)}
                className={`px-3 py-2 rounded-lg text-xs transition-colors border ${
                  isDark
                    ? 'bg-slate-700 hover:bg-slate-600 border-slate-600 hover:border-slate-500 text-white'
                    : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
                title={scenario.description}
              >
                {scenario.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sélection par split */}
      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {inputMode === INPUT_MODES.POSITION ? (
          activeTeam.positions.map((position, index) => (
            <div key={index} className={`p-3 rounded-lg ${
              isDark ? 'bg-slate-700/30' : 'bg-slate-100'
            }`}>
              <div className="flex items-center gap-4">
                <span className={`text-sm w-16 font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Split {index + 1}</span>
                <select
                  value={position}
                  onChange={(e) => setTeamPosition(activeTeam.id, index, Number(e.target.value))}
                  className={`flex-1 px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 cursor-pointer ${
                    isDark
                      ? 'bg-slate-700 border-slate-600 text-white'
                      : 'bg-white border-slate-300 text-slate-800'
                  }`}
                >
                  {Object.entries(POSITION_LABELS).map(([pos, label]) => (
                    <option key={pos} value={pos}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <label className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Dépense:</label>
                <input
                  type="number"
                  min="0"
                  step={1000}
                  value={activeTeam.expenses?.[index] || 0}
                  onChange={(e) => setTeamExpense(activeTeam.id, index, Math.max(0, Number(e.target.value)))}
                  placeholder="0"
                  className={`w-28 px-3 py-1.5 border rounded-lg text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 ${
                    isDark
                      ? 'bg-slate-700 border-slate-600 text-white'
                      : 'bg-white border-slate-300 text-slate-800'
                  }`}
                />
                {(activeTeam.expenses?.[index] || 0) > 0 && (
                  <span className="text-xs text-amber-500">-{formatNumber(activeTeam.expenses[index])}</span>
                )}
              </div>
            </div>
          ))
        ) : (
          activeTeam.gamesData?.map((games, index) => (
            <div key={index} className={`p-4 rounded-lg ${isDark ? 'bg-slate-700/30' : 'bg-slate-100'}`}>
              <div className="flex items-center justify-between mb-3">
                <span className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Split {index + 1}</span>
                <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Max: {SPLIT_CONFIG.totalGames} games, {SPLIT_CONFIG.totalBOs} BOs
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Games gagnées</label>
                  <input
                    type="number"
                    min="0"
                    max={SPLIT_CONFIG.totalGames}
                    value={games?.gamesWon ?? 5}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(SPLIT_CONFIG.totalGames, Number(e.target.value)));
                      setTeamGames(activeTeam.id, index, val, games?.bosWon ?? 2);
                    }}
                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 ${
                      isDark
                        ? 'bg-slate-700 border-slate-600 text-white'
                        : 'bg-white border-slate-300 text-slate-800'
                    }`}
                  />
                </div>
                <div>
                  <label className={`block text-xs mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>BOs gagnés</label>
                  <input
                    type="number"
                    min="0"
                    max={SPLIT_CONFIG.totalBOs}
                    value={games?.bosWon ?? 2}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(SPLIT_CONFIG.totalBOs, Number(e.target.value)));
                      setTeamGames(activeTeam.id, index, games?.gamesWon ?? 5, val);
                    }}
                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 ${
                      isDark
                        ? 'bg-slate-700 border-slate-600 text-white'
                        : 'bg-white border-slate-300 text-slate-800'
                    }`}
                  />
                </div>
              </div>
              <div className={`mt-2 text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                Primes: {formatNumber((games?.gamesWon ?? 5) * 15000)} (games) + {formatNumber((games?.bosWon ?? 2) * 12000)} (BOs) = {formatNumber(((games?.gamesWon ?? 5) * 15000) + ((games?.bosWon ?? 2) * 12000))}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <label className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Dépense:</label>
                <input
                  type="number"
                  min="0"
                  step={1000}
                  value={activeTeam.expenses?.[index] || 0}
                  onChange={(e) => setTeamExpense(activeTeam.id, index, Math.max(0, Number(e.target.value)))}
                  placeholder="0"
                  className={`w-28 px-3 py-1.5 border rounded-lg text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 ${
                    isDark
                      ? 'bg-slate-700 border-slate-600 text-white'
                      : 'bg-white border-slate-300 text-slate-800'
                  }`}
                />
                {(activeTeam.expenses?.[index] || 0) > 0 && (
                  <span className="text-xs text-amber-500">-{formatNumber(activeTeam.expenses[index])}</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
