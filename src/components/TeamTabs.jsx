import React, { useState } from 'react';
import { Plus, X, Edit2, Check } from 'lucide-react';
import { useSimulator } from '../context/SimulatorContext';
import { useTheme } from '../context/ThemeContext';
import { TEAM_COLORS } from '../utils/constants';

export default function TeamTabs() {
  const { state, addTeam, removeTeam, setActiveTeam, updateTeam } = useSimulator();
  const { isDark } = useTheme();
  const { teams, activeTeamId } = state;

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  const startEdit = (team) => {
    setEditingId(team.id);
    setEditName(team.name);
  };

  const saveEdit = (teamId) => {
    if (editName.trim()) {
      updateTeam(teamId, { name: editName.trim() });
    }
    setEditingId(null);
  };

  return (
    <div className={`rounded-xl p-4 mb-6 shadow-lg transition-colors ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
      <div className="flex items-center gap-3 overflow-x-auto pb-3">
        {teams.map((team) => (
          <div
            key={team.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all min-w-fit ${
              activeTeamId === team.id
                ? isDark
                  ? 'bg-slate-700 ring-2 shadow-md'
                  : 'bg-slate-100 ring-2 shadow-md'
                : isDark
                  ? 'bg-slate-700/30 hover:bg-slate-700/50'
                  : 'bg-slate-50 hover:bg-slate-100'
            }`}
            style={{
              ringColor: activeTeamId === team.id ? team.color : 'transparent',
            }}
            onClick={() => setActiveTeam(team.id)}
          >
            <div
              className="w-4 h-4 rounded-full flex-shrink-0"
              style={{ backgroundColor: team.color }}
            />

            {editingId === team.id ? (
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveEdit(team.id)}
                className={`px-3 py-1 rounded-lg text-sm w-28 focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                  isDark ? 'bg-slate-600 text-white' : 'bg-white text-slate-800 border border-slate-300'
                }`}
                autoFocus
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span className={`text-sm whitespace-nowrap font-medium ${isDark ? 'text-white' : 'text-slate-700'}`}>{team.name}</span>
            )}

            <div className="flex items-center gap-2">
              {editingId === team.id ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    saveEdit(team.id);
                  }}
                  className={`p-1.5 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-600' : 'hover:bg-slate-200'}`}
                >
                  <Check className="w-4 h-4 text-green-500" />
                </button>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    startEdit(team);
                  }}
                  className={`p-1.5 rounded-lg opacity-50 hover:opacity-100 transition-all ${isDark ? 'hover:bg-slate-600' : 'hover:bg-slate-200'}`}
                >
                  <Edit2 className={`w-4 h-4 ${isDark ? 'text-white' : 'text-slate-600'}`} />
                </button>
              )}

              {teams.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeTeam(team.id);
                  }}
                  className="p-1.5 hover:bg-red-500/20 rounded-lg opacity-50 hover:opacity-100 transition-all"
                >
                  <X className="w-4 h-4 text-red-500" />
                </button>
              )}
            </div>
          </div>
        ))}

        {teams.length < 6 && (
          <button
            onClick={addTeam}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-colors border-2 border-dashed ${
              isDark
                ? 'bg-slate-700/50 hover:bg-slate-700 border-slate-600 hover:border-slate-500 text-white'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-300 hover:border-slate-400 text-slate-600'
            }`}
          >
            <Plus className="w-5 h-5" />
            <span className="text-sm font-medium">Ajouter équipe</span>
          </button>
        )}
      </div>

      {/* Sélecteur de couleur pour l'équipe active */}
      {activeTeamId && (
        <div className={`flex items-center gap-3 mt-3 pt-3 border-t ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
          <span className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Couleur :</span>
          <div className="flex gap-2">
            {TEAM_COLORS.map((color) => {
              const activeTeam = teams.find((t) => t.id === activeTeamId);
              return (
                <button
                  key={color}
                  onClick={() => updateTeam(activeTeamId, { color })}
                  className={`w-7 h-7 rounded-full transition-all ${
                    activeTeam?.color === color
                      ? isDark
                        ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800 scale-110'
                        : 'ring-2 ring-slate-800 ring-offset-2 ring-offset-white scale-110'
                      : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: color }}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
