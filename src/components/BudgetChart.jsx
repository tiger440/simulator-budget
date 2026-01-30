import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
} from 'recharts';
import { useSimulator } from '../context/SimulatorContext';
import { useTheme } from '../context/ThemeContext';
import { formatMoney, formatMoneyFull, calculateSalaryFloor } from '../utils/calculations';
import { BUDGET_STATUS } from '../utils/constants';

function CustomTooltip({ active, payload, label, isDark }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className={`border rounded-lg p-3 shadow-xl ${
      isDark ? 'bg-slate-800 border-slate-600' : 'bg-white border-slate-200'
    }`}>
      <p className={`text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
        {label === 0 ? 'Départ' : `Split ${label}`}
      </p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2 text-sm">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>{entry.name}:</span>
          <span className="font-semibold" style={{ color: entry.color }}>
            {formatMoneyFull(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function BudgetChart() {
  const { simulations, state, activeSimulation } = useSimulator();
  const { isDark } = useTheme();
  const { parameters } = state;

  // Masse salariale de l'équipe active pour le floor
  const activeMasseSalariale = activeSimulation?.masseSalariale || 380000;

  // Préparer les données pour le graphique
  const chartData = [];
  const numSplits = simulations[0]?.splits.length || 0;

  for (let i = 0; i < numSplits; i++) {
    const dataPoint = { split: i + 1 };
    simulations.forEach((sim) => {
      dataPoint[`team_${sim.teamId}`] = sim.splits[i]?.budgetEnd || 0;
    });
    chartData.push(dataPoint);
  }

  // Ajouter le point de départ
  const startPoint = { split: 0 };
  simulations.forEach((sim) => {
    startPoint[`team_${sim.teamId}`] = parameters.budgetInitial;
  });
  chartData.unshift(startPoint);

  const maxBudget = Math.max(
    parameters.budgetInitial,
    ...chartData.flatMap((d) =>
      Object.entries(d)
        .filter(([k]) => k.startsWith('team_'))
        .map(([, v]) => v)
    )
  );

  const gridColor = isDark ? '#334155' : '#e2e8f0';
  const axisColor = isDark ? '#475569' : '#cbd5e1';
  const textColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div className={`rounded-xl p-6 shadow-lg transition-colors ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
      <h2 className={`text-lg font-semibold mb-6 ${isDark ? 'text-white' : 'text-slate-800'}`}>Évolution du Budget</h2>

      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            {/* Zones de couleur pour le statut */}
            <ReferenceArea
              y1={BUDGET_STATUS.COMFORTABLE.min}
              y2={maxBudget * 1.1}
              fill="#22c55e"
              fillOpacity={0.05}
            />
            <ReferenceArea
              y1={BUDGET_STATUS.ATTENTION.min}
              y2={BUDGET_STATUS.COMFORTABLE.min}
              fill="#eab308"
              fillOpacity={0.05}
            />
            <ReferenceArea
              y1={BUDGET_STATUS.DANGER.min}
              y2={BUDGET_STATUS.ATTENTION.min}
              fill="#f97316"
              fillOpacity={0.05}
            />
            <ReferenceArea
              y1={0}
              y2={BUDGET_STATUS.DANGER.min}
              fill="#ef4444"
              fillOpacity={0.1}
            />

            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />

            <XAxis
              dataKey="split"
              tick={{ fill: textColor, fontSize: 12 }}
              axisLine={{ stroke: axisColor }}
              tickFormatter={(v) => (v === 0 ? 'Départ' : `S${v}`)}
            />

            <YAxis
              tick={{ fill: textColor, fontSize: 12 }}
              axisLine={{ stroke: axisColor }}
              tickFormatter={formatMoney}
              domain={[0, 'auto']}
            />

            <Tooltip content={<CustomTooltip isDark={isDark} />} />

            {/* Lignes de référence */}
            <ReferenceLine
              y={calculateSalaryFloor(activeMasseSalariale, parameters.revenusGarantis)}
              stroke="#ef4444"
              strokeDasharray="5 5"
              label={{
                value: `Floor (${formatMoney(calculateSalaryFloor(activeMasseSalariale, parameters.revenusGarantis))})`,
                fill: '#ef4444',
                fontSize: 10,
                position: 'right',
              }}
            />
            <ReferenceLine
              y={parameters.salaryCap.cap}
              stroke="#3b82f6"
              strokeDasharray="5 5"
              label={{
                value: 'Cap',
                fill: '#3b82f6',
                fontSize: 10,
                position: 'right',
              }}
            />

            {/* Lignes pour chaque équipe */}
            {simulations.map((sim) => (
              <Line
                key={sim.teamId}
                type="monotone"
                dataKey={`team_${sim.teamId}`}
                name={sim.teamName}
                stroke={sim.teamColor}
                strokeWidth={2}
                dot={{ fill: sim.teamColor, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, strokeWidth: 2 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Légende */}
      <div className={`flex flex-wrap gap-6 mt-6 pt-4 border-t justify-center ${
        isDark ? 'border-slate-700' : 'border-slate-200'
      }`}>
        {simulations.map((sim) => (
          <div key={sim.teamId} className={`flex items-center gap-3 px-3 py-2 rounded-lg ${
            isDark ? 'bg-slate-700/30' : 'bg-slate-100'
          }`}>
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: sim.teamColor }}
            />
            <span className={`text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{sim.teamName}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
