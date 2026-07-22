import React, { useState } from 'react';
import { Cpu, Plus, Trash2, Edit2, Layers, CheckCircle2, X } from 'lucide-react';
import { useMachineStore } from '../stores/useMachineStore';
import { MachineProfile } from '../types';

export const MachineProfiles: React.FC = () => {
  const { machines, selectedMachineId, selectMachine, addMachine, deleteMachine } = useMachineStore();
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [model, setModel] = useState('');
  const [indexConstant, setIndexConstant] = useState<number>(24);
  const [diffConstant, setDiffConstant] = useState<number>(9.549296);
  const [indexFormula, setIndexFormula] = useState('(A * C) / (B * D) = 24 / N');
  const [diffFormula, setDiffFormula] = useState('(A * C) / (B * D) = (9.549296 * sin(Helix)) / (M * S)');
  const [notes, setNotes] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addMachine({
      name: name.trim(),
      manufacturer: manufacturer.trim() || 'Generic',
      model: model.trim() || 'Standard',
      indexConstant,
      differentialConstant: diffConstant,
      indexFormula,
      differentialFormula: diffFormula,
      notes,
    });

    setName('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-extrabold text-white">Machine Profiles Library</h2>
            <span className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded font-mono">
              PRESET & CUSTOM HOBBERS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Configure machine parameters, indexing constants, and default formulas.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-glow flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Machine Profile
        </button>
      </div>

      {/* Machine Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {machines.map((m) => {
          const isSelected = m.id === selectedMachineId;
          return (
            <div
              key={m.id}
              className={`p-5 rounded-16 border transition-all flex flex-col justify-between space-y-4 shadow-glass ${
                isSelected
                  ? 'bg-blue-600/10 border-blue-500/50 ring-1 ring-blue-500/30'
                  : 'bg-[#111827] border-white/10 hover:border-slate-700'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-100">{m.name}</h3>
                    <p className="text-xs text-slate-400">{m.manufacturer} — {m.model}</p>
                  </div>

                  {isSelected && (
                    <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded text-[10px] font-mono font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> ACTIVE
                    </span>
                  )}
                </div>

                <div className="pt-2 grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2 bg-slate-900/90 rounded-lg border border-slate-800">
                    <span className="text-slate-500 text-[10px] uppercase block">Index K</span>
                    <span className="text-blue-400 font-bold text-sm">{m.indexConstant}</span>
                  </div>

                  <div className="p-2 bg-slate-900/90 rounded-lg border border-slate-800">
                    <span className="text-slate-500 text-[10px] uppercase block">Diff K</span>
                    <span className="text-cyan-400 font-bold text-sm">{m.differentialConstant}</span>
                  </div>
                </div>

                <div className="space-y-1 pt-1 text-[11px] font-mono">
                  <div className="text-slate-400">Index Formula:</div>
                  <div className="p-2 bg-[#0B1020] rounded border border-slate-800 text-emerald-400 truncate">
                    {m.indexFormula}
                  </div>

                  <div className="text-slate-400 pt-1">Diff Formula:</div>
                  <div className="p-2 bg-[#0B1020] rounded border border-slate-800 text-amber-400 truncate">
                    {m.differentialFormula}
                  </div>
                </div>

                {m.notes && <p className="text-[11px] text-slate-400 italic pt-1">{m.notes}</p>}
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                <button
                  onClick={() => selectMachine(m.id)}
                  disabled={isSelected}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                >
                  {isSelected ? 'Selected' : 'Set Active'}
                </button>

                {machines.length > 1 && (
                  <button
                    onClick={() => deleteMachine(m.id)}
                    className="p-1.5 rounded hover:bg-rose-500/20 text-rose-400 transition-colors"
                    title="Delete Profile"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSubmit}
            className="bg-[#111827] border border-white/15 rounded-2xl w-full max-w-lg p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-sm font-bold text-white">Add New Machine Profile</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Machine Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Pfauter P400"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Manufacturer</label>
                <input
                  type="text"
                  value={manufacturer}
                  onChange={(e) => setManufacturer(e.target.value)}
                  placeholder="e.g. Pfauter"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Model</label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g. P400 Universal"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Index Constant (K)</label>
                <input
                  type="number"
                  step="any"
                  value={indexConstant}
                  onChange={(e) => setIndexConstant(parseFloat(e.target.value) || 24)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-cyan-400 font-mono focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Differential Constant (K)</label>
                <input
                  type="number"
                  step="any"
                  value={diffConstant}
                  onChange={(e) => setDiffConstant(parseFloat(e.target.value) || 9.549296)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-cyan-400 font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <label className="text-slate-300 font-medium">Index Formula String</label>
              <input
                type="text"
                value={indexFormula}
                onChange={(e) => setIndexFormula(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none"
              />
            </div>

            <div className="space-y-1 text-xs">
              <label className="text-slate-300 font-medium">Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
              >
                Save Machine Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
