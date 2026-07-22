import React, { useState } from 'react';
import { FileSpreadsheet, FileText, Download, Printer, ShieldCheck, Sparkles } from 'lucide-react';
import { useHistoryStore } from '../stores/useHistoryStore';
import { generateEngineeringPDFReport } from '../utils/exportUtils';

export const ReportGenerator: React.FC = () => {
  const { history } = useHistoryStore();
  const [selectedHistoryId, setSelectedHistoryId] = useState<string>(history[0]?.id || '');
  const [operatorNotes, setOperatorNotes] = useState('Cut with single start metric hob tool. Verified pitch error tolerances DIN 3962 Class 6.');

  const selectedRecord = history.find((h) => h.id === selectedHistoryId) || history[0];

  const handleGeneratePDF = () => {
    if (!selectedRecord) return;
    generateEngineeringPDFReport(
      selectedRecord.results,
      selectedRecord.results[0] || null,
      selectedRecord.title,
      operatorNotes
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-amber-400" />
            <h2 className="text-xl font-extrabold text-white">Engineering Report Generator</h2>
            <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-mono">
              SHOP PRINT & PDF ENGINE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Generate official Sondh Engineering Works calculation reports and machine operator sheets.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Config Panel */}
        <div className="bg-[#111827] border border-white/10 rounded-16 p-5 shadow-glass space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Report Configuration</h3>

          {/* Select Calculation Record */}
          <div className="space-y-1 text-xs">
            <label className="text-slate-300 font-medium">Select Calculation Log Record</label>
            {history.length > 0 ? (
              <select
                value={selectedHistoryId}
                onChange={(e) => setSelectedHistoryId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none font-mono"
              >
                {history.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.title} ({new Date(h.createdAt).toLocaleDateString()})
                  </option>
                ))}
              </select>
            ) : (
              <div className="p-3 bg-slate-900 rounded-xl text-slate-500 italic">
                No calculation history available. Perform a calculation first.
              </div>
            )}
          </div>

          {/* Operator Notes */}
          <div className="space-y-1 text-xs">
            <label className="text-slate-300 font-medium">Shop Floor Operator Notes</label>
            <textarea
              rows={4}
              value={operatorNotes}
              onChange={(e) => setOperatorNotes(e.target.value)}
              placeholder="Enter quality control, hob tool specification, or machine operator instructions..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:outline-none"
            />
          </div>

          <button
            onClick={handleGeneratePDF}
            disabled={!selectedRecord}
            className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-xs transition-all shadow-glow flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" /> Download PDF Report Sheet
          </button>
        </div>

        {/* Right 2 Cols: Live Report Preview Simulation */}
        <div className="lg:col-span-2 bg-[#111827] border border-white/10 rounded-16 p-6 shadow-glass space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-400" />
              <h3 className="text-sm font-bold text-slate-200">PDF Report Document Live Preview</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">DIN 3962 Standard Sheet</span>
          </div>

          {/* Mock Document Sheet */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 text-slate-200 space-y-4 font-sans text-xs">
            {/* Sondh Engineering Works Banner */}
            <div className="flex items-center justify-between pb-4 border-b border-blue-500/30">
              <div>
                <h1 className="text-lg font-extrabold text-blue-400">SONDH ENGINEERING WORKS</h1>
                <p className="text-[10px] text-slate-400 font-mono">Sondh GearMaster Pro — Precision Hobbing Division</p>
              </div>
              <div className="text-right text-[11px] font-mono text-slate-400">
                <div>Date: {new Date().toLocaleDateString()}</div>
                <div className="text-emerald-400 font-bold">APPROVED DOC</div>
              </div>
            </div>

            {selectedRecord ? (
              <div className="space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-white">{selectedRecord.title}</h2>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                    Machine: {selectedRecord.results[0]?.machineName || 'Pfauter P400'} | Inventory: {selectedRecord.results[0]?.inventoryUsedName || 'Workshop Main'}
                  </p>
                </div>

                {/* Recommended Combo Box */}
                {selectedRecord.results[0] && (
                  <div className="p-4 bg-slate-900 border border-blue-500/30 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold uppercase text-blue-400">Recommended Gear Train Solution</span>
                    <div className="text-sm font-mono font-bold text-white">
                      {selectedRecord.results[0].gearC
                        ? `Gear A = ${selectedRecord.results[0].gearA}T  |  Gear B = ${selectedRecord.results[0].gearB}T  |  Gear C = ${selectedRecord.results[0].gearC}T  |  Gear D = ${selectedRecord.results[0].gearD}T`
                        : `Gear A = ${selectedRecord.results[0].gearA}T  |  Gear B = ${selectedRecord.results[0].gearB}T`}
                    </div>
                    <div className="text-[11px] font-mono text-cyan-400 pt-1">
                      Ratio = {selectedRecord.results[0].calculatedValue.toFixed(8)} | Error = {selectedRecord.results[0].errorPercentage.toFixed(6)}%
                    </div>
                  </div>
                )}

                {operatorNotes && (
                  <div className="p-3 bg-slate-900/60 rounded-lg text-slate-300 italic text-[11px]">
                    Note: {operatorNotes}
                  </div>
                )}

                <div className="text-[10px] text-slate-500 font-mono text-center pt-2">
                  Generated autonomously by Sondh GearMaster Pro Calculation Algorithm.
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500">
                No calculation record selected. Run a calculation to view the PDF layout.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
