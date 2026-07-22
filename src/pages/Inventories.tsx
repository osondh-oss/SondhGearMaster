import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { useInventoryStore } from '../stores/useInventoryStore';

export const Inventories: React.FC = () => {
  const {
    inventories,
    activeInventoryId,
    selectInventory,
    addGearToActive,
    deleteGearFromActive,
    updateGearQuantityInActive,
    getActiveInventory,
    importGearsToActive,
  } = useInventoryStore();

  const activeInventory = getActiveInventory();

  // Add Gear Form State
  const [newTeeth, setNewTeeth] = useState<string>('24');
  const [newQuantity, setNewQuantity] = useState<string>('1');
  const [savedNotification, setSavedNotification] = useState<boolean>(false);

  const handleAddGear = (e: React.FormEvent) => {
    e.preventDefault();
    const t = parseInt(newTeeth, 10);
    const q = parseInt(newQuantity, 10);
    if (t > 0 && q > 0) {
      addGearToActive(t, q);
    }
  };

  const handleSave = () => {
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 2000);
  };

  const handleExportExcel = () => {
    const data = (activeInventory.gears || []).map((g) => ({
      Teeth: g.teeth,
      Quantity: g.quantity,
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Gear Inventory');
    XLSX.writeFile(workbook, `${activeInventory.name.replace(/\s+/g, '_')}_Inventory.xlsx`);
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json<any>(worksheet);

        const imported = json
          .map((row) => ({
            teeth: parseInt(row.Teeth || row.teeth || row.Z, 10),
            quantity: parseInt(row.Quantity || row.quantity || row.Qty || 1, 10),
          }))
          .filter((g) => !isNaN(g.teeth) && g.teeth > 0 && !isNaN(g.quantity) && g.quantity > 0);

        if (imported.length > 0) {
          importGearsToActive(imported);
        }
      } catch (err) {
        alert('Failed to parse Excel file. Ensure file contains Teeth and Quantity columns.');
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pt-4 select-none">
      {/* Top Header & Inventory Selector */}
      <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <label className="text-xs font-semibold text-slate-400 block mb-1">Active Gear Inventory</label>
          <select
            value={activeInventoryId}
            onChange={(e) => selectInventory(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-base font-bold text-emerald-400 focus:outline-none cursor-pointer"
          >
            {inventories.map((inv) => (
              <option key={inv.id} value={inv.id} className="bg-[#111827] text-white">
                {inv.name}
              </option>
            ))}
          </select>
        </div>

        {/* Action Buttons Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer">
            Import Excel
            <input type="file" accept=".xlsx, .xls, .csv" onChange={handleImportExcel} className="hidden" />
          </label>

          <button
            onClick={handleExportExcel}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
          >
            Export Excel
          </button>

          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition-all shadow-sm"
          >
            {savedNotification ? 'Saved ✓' : 'Save'}
          </button>
        </div>
      </div>

      {/* Add Gear Simple Toolbar */}
      <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 shadow-sm">
        <form onSubmit={handleAddGear} className="flex flex-col sm:flex-row items-end gap-3">
          <div className="space-y-1 flex-1">
            <label className="text-xs font-semibold text-slate-300">Teeth Count (Z)</label>
            <input
              type="number"
              min="10"
              max="200"
              value={newTeeth}
              onChange={(e) => setNewTeeth(e.target.value)}
              placeholder="e.g. 24"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none"
            />
          </div>

          <div className="space-y-1 flex-1">
            <label className="text-xs font-semibold text-slate-300">Quantity</label>
            <input
              type="number"
              min="1"
              max="50"
              value={newQuantity}
              onChange={(e) => setNewQuantity(e.target.value)}
              placeholder="e.g. 1"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors"
          >
            Add Gear
          </button>
        </form>
      </div>

      {/* Gear List Simple Table */}
      <div className="bg-[#111827] border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
          <span className="text-slate-300 font-bold">Gear Inventory List</span>
          <span className="text-slate-400">
            Total Unique Sizes: <strong className="text-emerald-400">{(activeInventory.gears || []).length}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-mono">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950 text-slate-400 font-semibold uppercase text-xs">
                <th className="py-3.5 px-6">Teeth</th>
                <th className="py-3.5 px-6">Quantity</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {(activeInventory.gears || []).map((gear) => (
                <tr key={gear.teeth} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-6 text-blue-400 font-bold text-base">{gear.teeth}T</td>
                  <td className="py-3.5 px-6">
                    <input
                      type="number"
                      min="1"
                      value={gear.quantity}
                      onChange={(e) => {
                        const q = parseInt(e.target.value, 10) || 1;
                        updateGearQuantityInActive(gear.teeth, q);
                      }}
                      className="w-20 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1 text-white font-bold text-center focus:outline-none focus:border-blue-500"
                    />
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <button
                      onClick={() => deleteGearFromActive(gear.teeth)}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-semibold text-xs transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
