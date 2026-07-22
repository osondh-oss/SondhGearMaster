import React, { useState } from 'react';
import {
  Code2,
  Plus,
  Trash2,
  Copy,
  Star,
  CheckCircle2,
  AlertCircle,
  Play,
  RotateCcw,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useFormulaStore } from '../stores/useFormulaStore';
import { evaluateFormula } from '../engine/evaluator';
import { Formula } from '../types';

export const FormulaBuilder: React.FC = () => {
  const { formulas, addFormula, deleteFormula, toggleFavorite } = useFormulaStore();

  // Builder State
  const [tokens, setTokens] = useState<string[]>(['(', 'A', '×', 'C', ')', '÷', '(', 'B', '×', 'D', ')']);
  const [formulaName, setFormulaName] = useState('');
  const [formulaCategory, setFormulaCategory] = useState<'index' | 'differential' | 'custom'>('index');
  const [formulaDescription, setFormulaDescription] = useState('');
  const [testContext, setTestContext] = useState<Record<string, number>>({
    A: 24,
    B: 40,
    C: 60,
    D: 90,
    N: 53,
    K: 24,
    M: 3.0,
    Helix: 15.5,
    Starts: 1,
  });

  // Library state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Build formula string from tokens
  const currentExpression = tokens.join(' ');

  // Evaluate expression in real-time
  const evalResult = evaluateFormula(currentExpression, testContext);

  const handleAddToken = (token: string) => {
    setTokens((prev) => [...prev, token]);
  };

  const handleRemoveLastToken = () => {
    setTokens((prev) => prev.slice(0, -1));
  };

  const handleClearTokens = () => {
    setTokens([]);
  };

  const handleSaveFormula = () => {
    if (!formulaName.trim() || tokens.length === 0) return;

    addFormula({
      name: formulaName.trim(),
      category: formulaCategory,
      expression: currentExpression,
      description: formulaDescription.trim() || 'Custom user constructed gear ratio formula',
      isFavorite: false,
    });

    setFormulaName('');
    setFormulaDescription('');
  };

  const handleCopyExpression = (f: Formula) => {
    navigator.clipboard.writeText(f.expression);
    setCopiedId(f.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredFormulas = formulas.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.expression.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'all' || f.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Code2 className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-extrabold text-white">Visual Formula Builder & Library</h2>
            <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">
              AST MATH ENGINE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Construct custom gear ratio expressions using interactive block palettes and validate syntax in real-time.
          </p>
        </div>
      </div>

      {/* Main Canvas & Palette Builder Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Canvas */}
        <div className="lg:col-span-2 space-y-4">
          {/* Formula Canvas Box */}
          <div className="bg-[#111827] border border-white/10 rounded-16 p-5 shadow-glass space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-sm font-bold text-slate-200">Interactive Expression Canvas</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRemoveLastToken}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700"
                >
                  Backspace ⌫
                </button>
                <button
                  onClick={handleClearTokens}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-xs text-rose-400 border border-rose-500/30"
                >
                  Clear Canvas
                </button>
              </div>
            </div>

            {/* Canvas Display */}
            <div className="min-h-24 p-4 bg-[#0B1020] border border-slate-800 rounded-xl flex flex-wrap items-center gap-2 overflow-x-auto">
              {tokens.length > 0 ? (
                tokens.map((token, idx) => (
                  <span
                    key={idx}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border shadow-sm transition-transform hover:scale-105 ${
                      'ABCD'.includes(token)
                        ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                        : 'NKMLS'.includes(token)
                        ? 'bg-cyan-600/20 border-cyan-500/40 text-cyan-300'
                        : '+-×÷^'.includes(token)
                        ? 'bg-amber-600/20 border-amber-500/40 text-amber-300'
                        : 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300'
                    }`}
                  >
                    {token}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500 italic">
                  Canvas empty. Click variable or operator blocks below to assemble your formula.
                </span>
              )}
            </div>

            {/* Real-time Syntax & Value Validation */}
            <div className="flex items-center justify-between p-3 bg-slate-900/90 border border-slate-800 rounded-xl text-xs font-mono">
              <div className="flex items-center gap-2">
                {evalResult.error ? (
                  <>
                    <AlertCircle className="w-4 h-4 text-amber-400" />
                    <span className="text-amber-400">Syntax Note: {evalResult.error}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Valid Expression Syntax</span>
                  </>
                )}
              </div>

              <div className="text-slate-300">
                Live Calculated Output: <strong className="text-cyan-400 font-bold text-sm">{evalResult.value.toFixed(8)}</strong>
              </div>
            </div>

            {/* Token Block Palettes */}
            <div className="space-y-3 pt-2">
              {/* Variables */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gear & Input Variables</span>
                <div className="flex flex-wrap gap-2">
                  {['A', 'B', 'C', 'D', 'N', 'K', 'M', 'Helix', 'Lead', 'Starts'].map((varToken) => (
                    <button
                      key={varToken}
                      onClick={() => handleAddToken(varToken)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-blue-600/30 text-blue-300 border border-slate-700 hover:border-blue-500/40 text-xs font-mono font-bold transition-all shadow-sm"
                    >
                      + {varToken}
                    </button>
                  ))}
                </div>
              </div>

              {/* Operators & Math Functions */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Operators & Functions</span>
                <div className="flex flex-wrap gap-2">
                  {['+', '-', '×', '÷', '^', '(', ')', 'sin', 'cos', 'sqrt'].map((opToken) => (
                    <button
                      key={opToken}
                      onClick={() => handleAddToken(opToken)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-600/30 text-amber-300 border border-slate-700 hover:border-amber-500/40 text-xs font-mono font-bold transition-all shadow-sm"
                    >
                      {opToken}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Save Formula Card */}
          <div className="bg-[#111827] border border-white/10 rounded-16 p-5 shadow-glass space-y-4">
            <h3 className="text-sm font-bold text-slate-200">Save Custom Formula to Library</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Formula Name</label>
                <input
                  type="text"
                  value={formulaName}
                  onChange={(e) => setFormulaName(e.target.value)}
                  placeholder="e.g. Pfauter Prime Gear Shift"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Category</label>
                <select
                  value={formulaCategory}
                  onChange={(e) => setFormulaCategory(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none"
                >
                  <option value="index">Index Calculator Formula</option>
                  <option value="differential">Differential Calculator Formula</option>
                  <option value="custom">Custom Utility Formula</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Description / Engineering Notes</label>
              <input
                type="text"
                value={formulaDescription}
                onChange={(e) => setFormulaDescription(e.target.value)}
                placeholder="Optional description or machine applicability notes"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              onClick={handleSaveFormula}
              disabled={!formulaName.trim() || tokens.length === 0}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs transition-all shadow-glow flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Save Formula to Library
            </button>
          </div>
        </div>

        {/* Right Col: Test Environment & Variable Editor */}
        <div className="space-y-4">
          <div className="bg-[#111827] border border-white/10 rounded-16 p-5 shadow-glass space-y-4">
            <h3 className="text-sm font-bold text-slate-200">Variable Test Values</h3>
            <p className="text-xs text-slate-400">Set dummy values to test formula numerical outputs</p>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {Object.entries(testContext).map(([key, val]) => (
                <div key={key} className="flex items-center justify-between p-2 bg-slate-900 rounded-xl text-xs">
                  <span className="font-mono font-bold text-blue-400">{key}</span>
                  <input
                    type="number"
                    step="any"
                    value={val}
                    onChange={(e) =>
                      setTestContext((prev) => ({ ...prev, [key]: parseFloat(e.target.value) || 0 }))
                    }
                    className="w-24 bg-slate-950 border border-slate-800 rounded px-2 py-1 font-mono text-right text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Formula Library Section */}
      <div className="bg-[#111827] border border-white/10 rounded-16 p-5 shadow-glass space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/10">
          <div>
            <h3 className="text-sm font-bold text-slate-200">Formula Library</h3>
            <p className="text-xs text-slate-400">Registered system preset and user custom formulas</p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search formulas..."
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none"
            />

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="index">Index Formulas</option>
              <option value="differential">Differential Formulas</option>
              <option value="custom">Custom Formulas</option>
            </select>
          </div>
        </div>

        {/* Formula Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFormulas.map((f) => (
            <div
              key={f.id}
              className="p-4 bg-slate-900/80 border border-slate-800 hover:border-blue-500/40 rounded-16 space-y-3 transition-all group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-100 group-hover:text-blue-400 transition-colors">
                    {f.name}
                  </h4>
                  <span className="text-[10px] uppercase font-mono text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20">
                    {f.category}
                  </span>
                </div>

                <button
                  onClick={() => toggleFavorite(f.id)}
                  className="text-slate-500 hover:text-amber-400"
                >
                  <Star className={`w-4 h-4 ${f.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                </button>
              </div>

              <div className="p-2 bg-[#0B1020] rounded-lg border border-slate-800 font-mono text-xs text-emerald-400 font-bold overflow-x-auto">
                {f.expression}
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">{f.description}</p>

              <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px]">
                <span className="text-slate-500 font-mono">v{f.version}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyExpression(f)}
                    className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200"
                    title="Copy Expression"
                  >
                    {copiedId === f.id ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>

                  {!f.isSystem && (
                    <button
                      onClick={() => deleteFormula(f.id)}
                      className="p-1 rounded hover:bg-rose-500/20 text-rose-400"
                      title="Delete Formula"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
