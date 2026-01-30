import React from 'react';
import { useSimulator } from '../context/SimulatorContext';
import { useTheme } from '../context/ThemeContext';
import { formatMoney, formatMoneyWithSign } from '../utils/calculations';
import { POSITION_LABELS } from '../utils/constants';

export default function DetailTable() {
  const { activeSimulation } = useSimulator();
  const { isDark } = useTheme();

  if (!activeSimulation) return null;

  const { splits } = activeSimulation;

  return (
    <div className={`rounded-xl p-6 overflow-x-auto shadow-lg transition-colors ${
      isDark ? 'bg-slate-800' : 'bg-white'
    }`}>
      <h2 className={`text-lg font-semibold mb-6 ${isDark ? 'text-white' : 'text-slate-800'}`}>Détail par Split</h2>

      <table className="w-full text-sm">
        <thead>
          <tr className={`border-b-2 ${isDark ? 'text-slate-400 border-slate-600' : 'text-slate-500 border-slate-200'}`}>
            <th className="text-left py-4 px-4 font-semibold">Split</th>
            <th className="text-left py-4 px-4 font-semibold">Position</th>
            <th className="text-right py-4 px-4 font-semibold">Budget Début</th>
            <th className="text-right py-4 px-4 font-semibold">Masse Sal.</th>
            <th className="text-right py-4 px-4 font-semibold">Dépense</th>
            <th className="text-right py-4 px-4 font-semibold">Revenus</th>
            <th className="text-right py-4 px-4 font-semibold">LT / RS</th>
            <th className="text-right py-4 px-4 font-semibold">Budget Fin</th>
            <th className="text-center py-4 px-4 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {splits.map((split, index) => (
            <tr
              key={split.split}
              className={`border-b transition-colors ${
                isDark ? 'border-slate-700/50 hover:bg-slate-700/30' : 'border-slate-100 hover:bg-slate-50'
              } ${split.restructuration ? (isDark ? 'bg-red-900/20' : 'bg-red-50') : ''} ${
                index % 2 === 0 ? (isDark ? 'bg-slate-800/50' : 'bg-slate-50/50') : ''
              }`}
            >
              <td className={`py-4 px-4 font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}>
                <span className={`px-3 py-1 rounded-lg ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>S{split.split}</span>
              </td>
              <td className="py-4 px-4">
                <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                  {split.gamesData
                    ? `${split.gamesData.gamesWon}G / ${split.gamesData.bosWon}BO (${POSITION_LABELS[split.position]})`
                    : POSITION_LABELS[split.position]
                  }
                </span>
              </td>
              <td className={`py-4 px-4 text-right font-mono ${isDark ? 'text-white' : 'text-slate-800'}`}>
                {formatMoney(split.budgetStart)}
              </td>
              <td className="py-4 px-4 text-right font-mono text-red-500">
                -{formatMoney(split.masseSalariale)}
                {split.joueurLibere && (
                  <span className="text-xs text-orange-500 block mt-1">
                    (T{split.joueurLibere.tour} libéré)
                  </span>
                )}
              </td>
              <td className="py-4 px-4 text-right font-mono">
                {split.expense > 0 ? (
                  <span className="text-amber-500">-{formatMoney(split.expense)}</span>
                ) : (
                  <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>-</span>
                )}
              </td>
              <td className="py-4 px-4 text-right font-mono text-green-500">
                +{formatMoney(split.revenues.total)}
                <span className={`text-xs block mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  ({formatMoney(split.revenues.revenusGarantis)} + {formatMoney(split.revenues.matchPrimes + split.revenues.positionPrimes)})
                </span>
              </td>
              <td className="py-4 px-4 text-right font-mono">
                {split.luxuryTax > 0 && (
                  <span className="text-purple-500">
                    -{formatMoney(split.luxuryTax)} LT
                  </span>
                )}
                {split.revenues.revenueSharing > 0 && (
                  <span className="text-blue-500 block">
                    +{formatMoney(split.revenues.revenueSharing)} RS
                  </span>
                )}
                {split.creditTresorerie > 0 && (
                  <span className="text-orange-500 block">
                    +{formatMoney(split.creditTresorerie)} Crédit
                  </span>
                )}
                {split.luxuryTax === 0 && split.revenues.revenueSharing === 0 && split.creditTresorerie === 0 && (
                  <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>-</span>
                )}
              </td>
              <td className={`py-4 px-4 text-right font-mono font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                {formatMoney(split.budgetEnd)}
                <span
                  className={`text-xs block mt-1 ${
                    split.variation >= 0 ? 'text-green-500' : 'text-red-500'
                  }`}
                >
                  {formatMoneyWithSign(split.variation)}
                </span>
              </td>
              <td className="py-4 px-4 text-center">
                <span
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-xl text-xl ${
                    split.status.color === 'green'
                      ? 'bg-green-500/20'
                      : split.status.color === 'yellow'
                      ? 'bg-yellow-500/20'
                      : split.status.color === 'orange'
                      ? 'bg-orange-500/20'
                      : 'bg-red-500/20'
                  }`}
                  title={split.status.label}
                >
                  {split.status.emoji}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
