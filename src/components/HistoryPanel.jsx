import React from 'react';
import { X, Upload, Trash2, Clock } from 'lucide-react';
import { useSimulator } from '../context/SimulatorContext';
import { useTheme } from '../context/ThemeContext';
import { formatMoneyFull } from '../utils/calculations';

export default function HistoryPanel() {
  const { state, toggleHistory, loadFromHistory, deleteFromHistory } = useSimulator();
  const { isDark } = useTheme();
  const { history, showHistory } = state;

  if (!showHistory) return null;

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl ${
        isDark ? 'bg-slate-800' : 'bg-white'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-4 border-b ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
          <h2 className={`text-lg font-semibold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
            <Clock className="w-5 h-5" />
            Historique des Simulations
          </h2>
          <button
            onClick={toggleHistory}
            className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}
          >
            <X className={`w-5 h-5 ${isDark ? 'text-white' : 'text-slate-600'}`} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {history.length === 0 ? (
            <div className={`text-center py-12 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Aucune simulation sauvegardée</p>
              <p className="text-sm mt-2">
                Utilisez le bouton "Sauvegarder" pour enregistrer vos simulations
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-lg p-4 transition-colors ${
                    isDark ? 'bg-slate-700/50 hover:bg-slate-700' : 'bg-slate-100 hover:bg-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className={`font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}>{item.name}</h3>
                      <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {formatDate(item.timestamp)}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className={`text-xs px-2 py-1 rounded ${isDark ? 'bg-slate-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
                          {item.numSplits} splits
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${isDark ? 'bg-slate-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
                          {item.teams.length} équipe(s)
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${isDark ? 'bg-slate-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
                          Budget: {formatMoneyFull(item.parameters.budgetInitial)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => loadFromHistory(item.id)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded text-sm text-white transition-colors"
                      >
                        <Upload className="w-4 h-4" />
                        Charger
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Supprimer cette simulation ?')) {
                            deleteFromHistory(item.id);
                          }
                        }}
                        className="p-1.5 hover:bg-red-500/20 rounded transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {history.length > 0 && (
          <div className={`p-4 border-t flex justify-between items-center ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
            <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {history.length} simulation(s) sauvegardée(s)
            </span>
            <button
              onClick={() => {
                if (confirm('Supprimer tout l\'historique ?')) {
                  history.forEach((item) => deleteFromHistory(item.id));
                }
              }}
              className="text-sm text-red-500 hover:text-red-400 transition-colors"
            >
              Tout supprimer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
