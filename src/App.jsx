import React from 'react';
import { SimulatorProvider } from './context/SimulatorContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Dashboard from './components/Dashboard';
import ParametersPanel from './components/ParametersPanel';
import RosterPanel from './components/RosterPanel';
import SimulationPanel from './components/SimulationPanel';
import BudgetChart from './components/BudgetChart';
import DetailTable from './components/DetailTable';
import AlertsPanel from './components/AlertsPanel';
import TeamTabs from './components/TeamTabs';
import ExportImport from './components/ExportImport';
import HistoryPanel from './components/HistoryPanel';
import { DollarSign, Sun, Moon } from 'lucide-react';

function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded-lg transition-colors bg-slate-700 hover:bg-slate-600 dark:bg-slate-700 dark:hover:bg-slate-600"
      title={isDark ? 'Mode clair' : 'Mode sombre'}
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-yellow-400" />
      ) : (
        <Moon className="w-5 h-5 text-slate-300" />
      )}
    </button>
  );
}

function AppContent() {
  const { isDark } = useTheme();

  return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-slate-900' : 'bg-slate-100'}`}>
      {/* Header */}
      <header className={`border-b sticky top-0 z-40 shadow-lg transition-colors ${
        isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
      }`}>
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg">
                <DollarSign className="w-7 h-7 text-slate-900" />
              </div>
              <div>
                <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                  L.C.He$$ Budget Simulator
                </h1>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Simulateur budgétaire inspiré NBA
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <ExportImport />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-6 py-8">
        {/* Team Tabs */}
        <TeamTabs />

        {/* Dashboard */}
        <Dashboard />

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column - Parameters & Roster */}
          <div className="lg:col-span-3 space-y-8">
            <ParametersPanel />
            <RosterPanel />
          </div>

          {/* Center Column - Chart & Table */}
          <div className="lg:col-span-6 space-y-8">
            <BudgetChart />
            <DetailTable />
          </div>

          {/* Right Column - Simulation & Alerts */}
          <div className="lg:col-span-3 space-y-8">
            <SimulationPanel />
            <AlertsPanel />
          </div>
        </div>

        {/* Footer */}
        <footer className={`mt-16 pt-8 border-t text-center text-sm transition-colors ${
          isDark ? 'border-slate-700 text-slate-500' : 'border-slate-300 text-slate-500'
        }`}>
          <p className="text-base">
            L.C.He$$ Budget Simulator v1.0
          </p>
          <p className={`mt-2 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
            Système inspiré NBA (Salary Cap, Luxury Tax, Revenue Sharing) - Créé pour le championnat L.C.He$$
          </p>
        </footer>
      </main>

      {/* Modals */}
      <HistoryPanel />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SimulatorProvider>
        <AppContent />
      </SimulatorProvider>
    </ThemeProvider>
  );
}
