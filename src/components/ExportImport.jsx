import React, { useRef } from 'react';
import { Download, Upload, Save, History } from 'lucide-react';
import { useSimulator } from '../context/SimulatorContext';
import { useTheme } from '../context/ThemeContext';

export default function ExportImport() {
  const { state, importConfig, saveToHistory, toggleHistory } = useSimulator();
  const { isDark } = useTheme();
  const fileInputRef = useRef(null);

  const exportConfig = () => {
    const config = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      parameters: state.parameters,
      teams: state.teams,
      numSplits: state.numSplits,
      inputMode: state.inputMode,
    };

    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lchess-simulation-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const config = JSON.parse(e.target?.result);
        importConfig(config);
      } catch (error) {
        alert('Erreur lors de l\'import du fichier. Vérifiez le format JSON.');
        console.error('Import error:', error);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleSaveToHistory = () => {
    const name = prompt('Nom de la simulation :', `Simulation ${state.history.length + 1}`);
    if (name !== null) {
      saveToHistory(name || `Simulation ${state.history.length + 1}`);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleSaveToHistory}
        className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm text-white transition-colors"
        title="Sauvegarder dans l'historique"
      >
        <Save className="w-4 h-4" />
        <span className="hidden sm:inline">Sauvegarder</span>
      </button>

      <button
        onClick={toggleHistory}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors relative ${
          isDark
            ? 'bg-slate-700 hover:bg-slate-600 text-white'
            : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
        }`}
        title="Voir l'historique"
      >
        <History className="w-4 h-4" />
        <span className="hidden sm:inline">Historique</span>
        {state.history.length > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full text-xs flex items-center justify-center text-white">
            {state.history.length}
          </span>
        )}
      </button>

      <div className={`w-px h-6 ${isDark ? 'bg-slate-600' : 'bg-slate-300'}`} />

      <button
        onClick={exportConfig}
        className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm text-white transition-colors"
        title="Exporter en JSON"
      >
        <Download className="w-4 h-4" />
        <span className="hidden sm:inline">Exporter</span>
      </button>

      <button
        onClick={() => fileInputRef.current?.click()}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
          isDark
            ? 'bg-slate-700 hover:bg-slate-600 text-white'
            : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
        }`}
        title="Importer depuis JSON"
      >
        <Upload className="w-4 h-4" />
        <span className="hidden sm:inline">Importer</span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImport}
        className="hidden"
      />
    </div>
  );
}
