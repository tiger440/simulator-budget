import React from 'react';
import { AlertTriangle, AlertCircle, Info, XCircle } from 'lucide-react';
import { useSimulator } from '../context/SimulatorContext';
import { useTheme } from '../context/ThemeContext';

const alertStyles = {
  error: {
    bg: 'bg-red-500/10',
    border: 'border-red-500/50',
    text: 'text-red-500',
    icon: XCircle,
  },
  warning: {
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/50',
    text: 'text-orange-500',
    icon: AlertTriangle,
  },
  info: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/50',
    text: 'text-blue-500',
    icon: Info,
  },
};

export default function AlertsPanel() {
  const { activeSimulation } = useSimulator();
  const { isDark } = useTheme();

  if (!activeSimulation || !activeSimulation.alerts.length) return null;

  const { alerts } = activeSimulation;

  // Grouper par type
  const errorAlerts = alerts.filter((a) => a.type === 'error');
  const warningAlerts = alerts.filter((a) => a.type === 'warning');
  const infoAlerts = alerts.filter((a) => a.type === 'info');

  return (
    <div className={`rounded-xl p-5 shadow-lg transition-colors ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
      <h2 className={`text-lg font-semibold mb-5 flex items-center gap-3 ${isDark ? 'text-white' : 'text-slate-800'}`}>
        <div className="w-10 h-10 bg-yellow-500/20 rounded-xl flex items-center justify-center">
          <AlertCircle className="w-5 h-5 text-yellow-500" />
        </div>
        Alertes & Avertissements
      </h2>

      <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
        {errorAlerts.map((alert, index) => {
          const style = alertStyles[alert.type];
          const Icon = style.icon;
          return (
            <div
              key={`error-${index}`}
              className={`flex items-start gap-4 p-4 rounded-xl border-2 ${style.bg} ${style.border}`}
            >
              <Icon className={`w-5 h-5 ${style.text} flex-shrink-0 mt-0.5`} />
              <span className={`text-sm ${style.text} leading-relaxed`}>{alert.message}</span>
            </div>
          );
        })}

        {warningAlerts.map((alert, index) => {
          const style = alertStyles[alert.type];
          const Icon = style.icon;
          return (
            <div
              key={`warning-${index}`}
              className={`flex items-start gap-4 p-4 rounded-xl border-2 ${style.bg} ${style.border}`}
            >
              <Icon className={`w-5 h-5 ${style.text} flex-shrink-0 mt-0.5`} />
              <span className={`text-sm ${style.text} leading-relaxed`}>{alert.message}</span>
            </div>
          );
        })}

        {infoAlerts.map((alert, index) => {
          const style = alertStyles[alert.type];
          const Icon = style.icon;
          return (
            <div
              key={`info-${index}`}
              className={`flex items-start gap-4 p-4 rounded-xl border-2 ${style.bg} ${style.border}`}
            >
              <Icon className={`w-5 h-5 ${style.text} flex-shrink-0 mt-0.5`} />
              <span className={`text-sm ${style.text} leading-relaxed`}>{alert.message}</span>
            </div>
          );
        })}

        {alerts.length === 0 && (
          <div className={`text-center py-8 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            Aucune alerte pour cette simulation
          </div>
        )}
      </div>
    </div>
  );
}
