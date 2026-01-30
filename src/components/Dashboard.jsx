import React from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, DollarSign, Gift, CreditCard } from 'lucide-react';
import { useSimulator } from '../context/SimulatorContext';
import { useTheme } from '../context/ThemeContext';
import { formatMoney, formatMoneyWithSign } from '../utils/calculations';

function MetricCard({ title, value, subtitle, icon: Icon, color, trend, isDark }) {
  const colorClasses = {
    green: 'border-green-500 bg-green-500/10',
    yellow: 'border-yellow-500 bg-yellow-500/10',
    orange: 'border-orange-500 bg-orange-500/10',
    red: 'border-red-500 bg-red-500/10',
    blue: 'border-blue-500 bg-blue-500/10',
    purple: 'border-purple-500 bg-purple-500/10',
  };

  const textColorClasses = {
    green: 'text-green-500',
    yellow: 'text-yellow-500',
    orange: 'text-orange-500',
    red: 'text-red-500',
    blue: 'text-blue-500',
    purple: 'text-purple-500',
  };

  return (
    <div className={`rounded-xl border-2 p-5 ${colorClasses[color]} card-hover shadow-lg transition-colors ${
      isDark ? '' : 'bg-white'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <span className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{title}</span>
        <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${textColorClasses[color]}`} />
        </div>
      </div>
      <div className="flex items-end gap-3">
        <span className={`text-3xl font-bold ${textColorClasses[color]}`}>{value}</span>
        {trend !== undefined && (
          <span className={`text-sm flex items-center pb-1 ${trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {trend >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
            {formatMoneyWithSign(trend)}
          </span>
        )}
      </div>
      {subtitle && <span className={`text-xs mt-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{subtitle}</span>}
    </div>
  );
}

export default function Dashboard() {
  const { activeSimulation, activeTeam } = useSimulator();
  const { isDark } = useTheme();

  if (!activeSimulation) return null;

  const { summary, splits } = activeSimulation;
  const lastSplit = splits[splits.length - 1];
  const budgetStatus = lastSplit.status;

  const statusColorMap = {
    green: 'green',
    yellow: 'yellow',
    orange: 'orange',
    red: 'red',
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 mb-8">
      <MetricCard
        title="Budget Actuel"
        value={formatMoney(summary.budgetFinal)}
        subtitle={`${budgetStatus.emoji} ${budgetStatus.label}`}
        icon={DollarSign}
        color={statusColorMap[budgetStatus.color]}
        trend={summary.variationMoyenne}
        isDark={isDark}
      />

      <MetricCard
        title="Variation Moyenne"
        value={formatMoneyWithSign(summary.variationMoyenne)}
        subtitle="par split"
        icon={summary.variationMoyenne >= 0 ? TrendingUp : TrendingDown}
        color={summary.variationMoyenne >= 0 ? 'green' : 'red'}
        isDark={isDark}
      />

      <MetricCard
        title="Splits Avant Crise"
        value={summary.splitsAvantCrise ?? '∞'}
        subtitle={summary.splitsAvantCrise ? 'restructuration imminente' : 'situation stable'}
        icon={AlertTriangle}
        color={summary.splitsAvantCrise ? (summary.splitsAvantCrise <= 2 ? 'red' : 'orange') : 'green'}
        isDark={isDark}
      />

      <MetricCard
        title="Luxury Tax Payée"
        value={formatMoney(summary.totalLuxuryTax)}
        subtitle="total cumulé"
        icon={CreditCard}
        color={summary.totalLuxuryTax > 0 ? 'purple' : 'blue'}
        isDark={isDark}
      />

      <MetricCard
        title="Revenue Sharing"
        value={formatMoney(summary.totalRevenueSharing)}
        subtitle="total reçu"
        icon={Gift}
        color="blue"
        isDark={isDark}
      />
    </div>
  );
}
