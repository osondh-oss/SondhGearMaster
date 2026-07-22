import React, { useState } from 'react';
import { Settings, Download, Upload, RotateCcw, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useMachineStore } from '../stores/useMachineStore';
import { useInventoryStore } from '../stores/useInventoryStore';
import { useFormulaStore } from '../stores/useFormulaStore';
import { useHistoryStore } from '../stores/useHistoryStore';

export const SettingsPage: React.FC = () => {
  const { decimalPrecision, animationSpeed, updateSettings } = useSettingsStore();
  const { machines, resetToDefaults: resetMachines } = useMachineStore();
  const { inventories, resetToDefaults: resetInventories } = useInventoryStore();
  const { resetToDefaults: resetFormulas } = useFormulaStore();
  const { history, clearHistory } = useHistoryStore();

  const [backupSuccess, setBackupSuccess] = useState(false);

  const handleExportDatabaseBackup = () => {
    const backupData = {
      app: 'Sondh GearMaster Pro',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      machines,
      inventories,
      history,
    };

    const jsonStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `Sondh_GearMaster_Backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setBackupSuccess(true);
    setTimeout(() => setBackupSuccess(false), 3000);
  };

  const handleResetAllData = () => {
    if (confirm('Are you sure you want to reset all machine profiles, gear inventories, and formulas to factory defaults?')) {
      resetMachines();
      resetInventories();
      resetFormulas();
      clearHistory();
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-6 h-6 text-slate-400" />
            <h2 className="text-xl font-extrabold text-white">System Settings & Database</h2>
            <span className="text-xs bg-slate-800 text-slate-400 border border-slate-700 px-2 py-0.5 rounded font-mono">
              PREFERENCES
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Configure application preferences, math precision, and perform full JSON database backups.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Preference Settings Card */}
        <div className="bg-[#111827] border border-white/10 rounded-16 p-5 shadow-glass space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Calculation & Display Preferences</h3>

          {/* Decimal Precision */}
          <div className="space-y-1 text-xs">
            <label className="text-slate-300 font-medium">Decimal Precision Display</label>
            <select
              value={decimalPrecision}
              onChange={(e) => updateSettings({ decimalPrecision: parseInt(e.target.value, 10) })}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none font-mono"
            >
              <option value={4}>4 Decimals (0.0001)</option>
              <option value={6}>6 Decimals (0.000001) [Recommended]</option>
              <option value={8}>8 Decimals (0.00000001) [Ultra Precision]</option>
            </select>
          </div>

          {/* Animation Speed */}
          <div className="space-y-1 text-xs">
            <label className="text-slate-300 font-medium">SVG Drivetrain Animation Speed</label>
            <select
              value={animationSpeed}
              onChange={(e) => updateSettings({ animationSpeed: e.target.value as any })}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none"
            >
              <option value="normal">Normal Speed</option>
              <option value="fast">Fast Speed</option>
              <option value="off">Disabled Animations</option>
            </select>
          </div>
        </div>

        {/* Database Backup & Restore Card */}
        <div className="bg-[#111827] border border-white/10 rounded-16 p-5 shadow-glass space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Database Backup & Management</h3>
          <p className="text-xs text-slate-400">
            Export a full JSON backup of your custom machine profiles, gear inventory sets, and history.
          </p>

          <div className="flex flex-col gap-2 pt-2">
            <button
              onClick={handleExportDatabaseBackup}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-glow flex items-center justify-center gap-2"
            >
              {backupSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" /> Database Backup Saved!
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" /> Export Full Database Backup (JSON)
                </>
              )}
            </button>

            <button
              onClick={handleResetAllData}
              className="mt-4 px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold text-xs transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Restore Factory Defaults
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
