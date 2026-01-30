import React, { useState } from 'react';
import { ChevronDown, ChevronRight, HelpCircle } from 'lucide-react';
import { useSimulator } from '../context/SimulatorContext';
import { useTheme } from '../context/ThemeContext';
import { formatNumber, calculateSalaryFloor } from '../utils/calculations';

function NumberInput({ label, value, onChange, min = 0, step = 1000, tooltip, isDark }) {
  return (
    <div className={`flex items-center justify-between py-3 px-3 rounded-lg mb-2 ${
      isDark ? 'bg-slate-700/30' : 'bg-slate-100'
    }`}>
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <label className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{label}</label>
        {tooltip && (
          <div className="group relative">
            <HelpCircle className={`w-4 h-4 cursor-help ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
            <div className={`absolute left-6 top-0 w-64 p-3 rounded-lg text-xs opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 shadow-xl border ${
              isDark ? 'bg-slate-900 text-slate-300 border-slate-700' : 'bg-white text-slate-600 border-slate-200'
            }`}>
              {tooltip}
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <span className={`text-xs font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          {formatNumber(value)}
        </span>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          min={min}
          step={step}
          className={`w-28 px-3 py-2 border rounded-lg text-right text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 ${
            isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-300 text-slate-800'
          }`}
        />
      </div>
    </div>
  );
}

function CollapsibleSection({ title, children, defaultOpen = false, isDark }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`border-t pt-4 mt-4 ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-full py-2 px-3 text-left rounded-lg transition-colors ${
          isDark ? 'hover:bg-slate-700/50' : 'hover:bg-slate-100'
        }`}
      >
        <span className={`text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{title}</span>
        {isOpen ? (
          <ChevronDown className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
        ) : (
          <ChevronRight className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
        )}
      </button>
      {isOpen && <div className="mt-3 space-y-1">{children}</div>}
    </div>
  );
}

export default function ParametersPanel() {
  const { state, setParameters, setNumSplits, activeSimulation } = useSimulator();
  const { isDark } = useTheme();
  const { parameters, numSplits } = state;

  // Masse salariale de l'équipe active pour le calcul du floor
  const activeMasseSalariale = activeSimulation?.masseSalariale || 380000;

  const updatePrime = (key, value) => {
    setParameters({
      primes: { ...parameters.primes, [key]: value },
    });
  };

  const updateSalaryCap = (key, value) => {
    setParameters({
      salaryCap: { ...parameters.salaryCap, [key]: value },
    });
  };

  const updateRevenueSharing = (key, value) => {
    setParameters({
      revenueSharing: { ...parameters.revenueSharing, [key]: value },
    });
  };

  return (
    <div className={`rounded-xl p-5 h-fit shadow-lg transition-colors ${
      isDark ? 'bg-slate-800' : 'bg-white'
    }`}>
      <div className="mb-6">
        <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>Paramètres Globaux</h2>
        <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Ces paramètres s'appliquent à toutes les équipes
        </p>
      </div>

      {/* Nombre de splits */}
      <div className={`mb-6 p-4 rounded-lg ${isDark ? 'bg-slate-700/30' : 'bg-slate-100'}`}>
        <label className={`text-sm block mb-3 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          Nombre de Splits: <span className={`font-bold text-lg ${isDark ? 'text-white' : 'text-slate-800'}`}>{numSplits}</span>
        </label>
        <input
          type="range"
          min="1"
          max="20"
          value={numSplits}
          onChange={(e) => setNumSplits(Number(e.target.value))}
          className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-blue-500 ${
            isDark ? 'bg-slate-600' : 'bg-slate-300'
          }`}
        />
        <div className={`flex justify-between text-xs mt-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          <span>1</span>
          <span>20</span>
        </div>
      </div>

      {/* Paramètres de base */}
      <NumberInput
        label="Budget Initial"
        value={parameters.budgetInitial}
        onChange={(v) => setParameters({ budgetInitial: v })}
        tooltip="Budget disponible au début de la simulation (hors effectif initial)"
        isDark={isDark}
      />

      <NumberInput
        label="Revenus Garantis"
        value={parameters.revenusGarantis}
        onChange={(v) => setParameters({ revenusGarantis: v })}
        tooltip="Montant garanti reçu par chaque équipe à chaque split (droits TV, sponsors)"
        isDark={isDark}
      />

      {/* Primes */}
      <CollapsibleSection title="Primes de Match" isDark={isDark}>
        <NumberInput
          label="Prime par Game"
          value={parameters.primes.game}
          onChange={(v) => updatePrime('game', v)}
          tooltip="Montant gagné pour chaque game remportée"
          isDark={isDark}
        />
        <NumberInput
          label="Prime par BO"
          value={parameters.primes.bo}
          onChange={(v) => updatePrime('bo', v)}
          tooltip="Montant gagné pour chaque BO remporté"
          isDark={isDark}
        />
        <NumberInput
          label="Prime Champion"
          value={parameters.primes.champion}
          onChange={(v) => updatePrime('champion', v)}
          tooltip="Bonus pour le 1er du classement"
          isDark={isDark}
        />
        <NumberInput
          label="Prime 2ème"
          value={parameters.primes.second}
          onChange={(v) => updatePrime('second', v)}
          tooltip="Bonus pour le 2ème du classement"
          isDark={isDark}
        />
        <NumberInput
          label="Prime 3ème"
          value={parameters.primes.third}
          onChange={(v) => updatePrime('third', v)}
          tooltip="Bonus pour le 3ème du classement"
          isDark={isDark}
        />
      </CollapsibleSection>

      {/* Salary Cap */}
      <CollapsibleSection title="Salary Cap" isDark={isDark}>
        <NumberInput
          label="Hard Cap"
          value={parameters.salaryCap.hardCap}
          onChange={(v) => updateSalaryCap('hardCap', v)}
          tooltip="Plafond absolu de masse salariale, impossible à dépasser"
          isDark={isDark}
        />
        <NumberInput
          label="Luxury Tax Line"
          value={parameters.salaryCap.luxuryLine}
          onChange={(v) => updateSalaryCap('luxuryLine', v)}
          tooltip="Seuil au-delà duquel la Luxury Tax s'applique"
          isDark={isDark}
        />
        <NumberInput
          label="Salary Cap"
          value={parameters.salaryCap.cap}
          onChange={(v) => updateSalaryCap('cap', v)}
          tooltip="Plafond 'souple' standard, dépassable via exceptions"
          isDark={isDark}
        />
        <div className={`flex items-center justify-between py-3 px-3 rounded-lg mb-2 ${
          isDark ? 'bg-slate-700/30' : 'bg-slate-100'
        }`}>
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <label className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Salary Floor</label>
            <div className="group relative">
              <HelpCircle className={`w-4 h-4 cursor-help ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              <div className={`absolute left-6 top-0 w-64 p-3 rounded-lg text-xs opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 shadow-xl border ${
                isDark ? 'bg-slate-900 text-slate-300 border-slate-700' : 'bg-white text-slate-600 border-slate-200'
              }`}>
                Formule: (masse salariale + revenus garantis) / (masse salariale × 0.75) × 100
              </div>
            </div>
          </div>
          <span className={`font-mono text-sm font-semibold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
            {formatNumber(calculateSalaryFloor(activeMasseSalariale, parameters.revenusGarantis))} €
          </span>
        </div>
        <div className={`flex items-center justify-between py-2 px-3 rounded-lg mb-2 ${
          isDark ? 'bg-slate-700/20' : 'bg-slate-50'
        }`}>
          <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Masse salariale équipe</span>
          <span className={`text-xs font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {formatNumber(activeMasseSalariale)}
          </span>
        </div>
      </CollapsibleSection>

      {/* Revenue Sharing */}
      <CollapsibleSection title="Revenue Sharing" isDark={isDark}>
        <NumberInput
          label="6ème place"
          value={parameters.revenueSharing.sixth}
          onChange={(v) => updateRevenueSharing('sixth', v)}
          tooltip="Montant reçu par l'équipe 6ème"
          isDark={isDark}
        />
        <NumberInput
          label="5ème place"
          value={parameters.revenueSharing.fifth}
          onChange={(v) => updateRevenueSharing('fifth', v)}
          tooltip="Montant reçu par l'équipe 5ème"
          isDark={isDark}
        />
        <NumberInput
          label="4ème place"
          value={parameters.revenueSharing.fourth}
          onChange={(v) => updateRevenueSharing('fourth', v)}
          tooltip="Montant reçu par l'équipe 4ème"
          isDark={isDark}
        />
      </CollapsibleSection>
    </div>
  );
}
