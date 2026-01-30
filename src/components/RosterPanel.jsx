import React from 'react';
import { Users, RotateCcw, TrendingUp, TrendingDown } from 'lucide-react';
import { useSimulator } from '../context/SimulatorContext';
import { useTheme } from '../context/ThemeContext';
import { PLAYER_CONFIG, calculateRosterSalary } from '../utils/constants';
import { formatMoney, formatMoneyFull } from '../utils/calculations';

export default function RosterPanel() {
  const { activeTeam, activeSimulation, updatePlayerSalary, resetPlayerSalary, resetAllSalaries } = useSimulator();
  const { isDark } = useTheme();

  if (!activeTeam || !activeTeam.roster) return null;

  const roster = activeTeam.roster;
  const totalSalary = calculateRosterSalary(roster);
  const baseTotalSalary = Object.values(PLAYER_CONFIG).reduce((sum, p) => sum + p.baseSalary, 0);
  const salaryDiff = totalSalary - baseTotalSalary;

  return (
    <div className={`rounded-xl p-5 shadow-lg transition-colors ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
      <div className="flex items-center justify-between mb-5">
        <h2 className={`text-lg font-semibold flex items-center gap-3 ${isDark ? 'text-white' : 'text-slate-800'}`}>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-indigo-500/20' : 'bg-indigo-100'}`}>
            <Users className="w-5 h-5 text-indigo-500" />
          </div>
          Effectif
        </h2>
        <button
          onClick={() => resetAllSalaries(activeTeam.id)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
            isDark
              ? 'bg-slate-700 hover:bg-slate-600 text-slate-300'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
          }`}
          title="Réinitialiser tous les salaires"
        >
          <RotateCcw className="w-4 h-4" />
          Réinitialiser
        </button>
      </div>

      {/* Résumé masse salariale */}
      <div className={`mb-5 p-4 rounded-lg ${isDark ? 'bg-slate-700/30' : 'bg-slate-100'}`}>
        <div className="flex items-center justify-between">
          <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Masse salariale totale</span>
          <div className="flex items-center gap-2">
            <span className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
              {formatMoneyFull(totalSalary)}
            </span>
            {salaryDiff !== 0 && (
              <span className={`text-sm flex items-center ${salaryDiff > 0 ? 'text-red-500' : 'text-green-500'}`}>
                {salaryDiff > 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                {salaryDiff > 0 ? '+' : ''}{formatMoneyFull(salaryDiff)}
              </span>
            )}
          </div>
        </div>
        <div className={`text-xs mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          Base: {formatMoneyFull(baseTotalSalary)}
        </div>
      </div>

      {/* Liste des joueurs */}
      <div className="space-y-3">
        {roster.map((player) => {
          const config = PLAYER_CONFIG[player.tour];
          const baseSalary = config.baseSalary;
          const diff = player.salary - baseSalary;
          const diffPercent = Math.round((diff / baseSalary) * 100);

          return (
            <div
              key={player.id}
              className={`p-4 rounded-lg ${isDark ? 'bg-slate-700/30' : 'bg-slate-50'}`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    player.tour === 1 ? 'bg-yellow-500/20 text-yellow-500' :
                    player.tour <= 3 ? 'bg-blue-500/20 text-blue-500' :
                    'bg-slate-500/20 text-slate-400'
                  }`}>
                    T{player.tour}
                  </span>
                  <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-700'}`}>
                    {player.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {diff !== 0 && (
                    <span className={`text-xs ${diff > 0 ? 'text-red-500' : 'text-green-500'}`}>
                      {diff > 0 ? '+' : ''}{diffPercent}%
                    </span>
                  )}
                  <button
                    onClick={() => resetPlayerSalary(activeTeam.id, player.id)}
                    className={`p-1 rounded transition-colors ${
                      isDark ? 'hover:bg-slate-600' : 'hover:bg-slate-200'
                    }`}
                    title={`Réinitialiser à ${formatMoneyFull(baseSalary)}`}
                  >
                    <RotateCcw className={`w-3 h-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={Math.round(baseSalary * 0.5)}
                  max={Math.round(baseSalary * 2)}
                  step={5000}
                  value={player.salary}
                  onChange={(e) => updatePlayerSalary(activeTeam.id, player.id, Number(e.target.value))}
                  className={`flex-1 h-2 rounded-lg appearance-none cursor-pointer accent-indigo-500 ${
                    isDark ? 'bg-slate-600' : 'bg-slate-300'
                  }`}
                />
                <input
                  type="number"
                  value={player.salary}
                  onChange={(e) => updatePlayerSalary(activeTeam.id, player.id, Math.max(0, Number(e.target.value)))}
                  step={5000}
                  className={`w-24 px-2 py-1 text-right text-sm rounded border focus:outline-none focus:ring-1 focus:ring-indigo-500 ${
                    isDark
                      ? 'bg-slate-700 border-slate-600 text-white'
                      : 'bg-white border-slate-300 text-slate-800'
                  }`}
                />
              </div>

              <div className={`flex justify-between mt-2 text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                <span>Min: {formatMoneyFull(Math.round(baseSalary * 0.5))}</span>
                <span>Base: {formatMoneyFull(baseSalary)}</span>
                <span>Max: {formatMoneyFull(Math.round(baseSalary * 2))}</span>
              </div>

              {/* Durée du contrat */}
              <div className={`mt-2 text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                Durée contrat: {config.contractLength} split{config.contractLength > 1 ? 's' : ''}
              </div>
            </div>
          );
        })}
      </div>

      {/* Info */}
      <div className={`mt-4 p-3 rounded-lg text-xs ${isDark ? 'bg-slate-700/20 text-slate-400' : 'bg-slate-50 text-slate-500'}`}>
        <p>Ajuste les salaires en fonction des performances de chaque joueur.</p>
        <p className="mt-1">Les modifications affectent la simulation pour cette équipe.</p>
      </div>
    </div>
  );
}
