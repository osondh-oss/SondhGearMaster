import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { useAppStore } from '../stores/useAppStore';

export const InventoryPage: React.FC = () => {
  const { gears, addGear, deleteGear, updateGearQuantity, importGears } = useAppStore();

  const [newTeeth, setNewTeeth] = useState<string>('24');
  const [newQuantity, setNewQuantity] = useState<string>('1');
  const [saved, setSaved] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const t = parseInt(newTeeth, 10);
    const q = parseInt(newQuantity, 10);
    if (t > 0 && q > 0) {
      addGear(t, q);
    }
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExportExcel = () => {
    const data = gears.map((g) => ({
      Teeth: g.teeth,
      Quantity: g.quantity,
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Gear Inventory');
    XLSX.writeFile(workbook, 'Gear_Inventory.xlsx');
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
          importGears(imported);
        }
      } catch (err) {
        alert('Failed to parse file. Ensure columns are named Teeth and Quantity.');
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="max-w-3xl mx-auto h-full flex flex-col space-y-3 overflow-hidden font-mono text-xs select-none">
      {/* Top Toolbar */}
      <div className="bg-[#111827] border border-white/10 rounded-xl p-3 shadow-glass flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <label className="text-slate-300 font-semibold text-xs">Teeth:</label>
            <input
              type="number"
              min="10"
              value={newTeeth}
              onChange={(e) => setNewTeeth(e.target.value)}
              className="w-16 bg-[#0B1020] border border-slate-700/80 rounded-lg px-2 py-1.5 text-base sm:text-sm text-white font-bold focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <label className="text-slate-300 font-semibold text-xs">Qty:</label>
            <input
              type="number"
              min="1"
              value={newQuantity}
              onChange={(e) => setNewQuantity(e.target.value)}
              className="w-14 bg-[#0B1020] border border-slate-700/80 rounded-lg px-2 py-1.5 text-base sm:text-sm text-white font-bold focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors text-xs"
          >
            Add
          </button>
        </form>

        <div className="flex items-center justify-end gap-2">
          <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold transition-colors cursor-pointer text-xs">
            Import Excel
            <input type="file" accept=".xlsx, .xls, .csv" onChange={handleImportExcel} className="hidden" />
          </label>

          <button
            onClick={handleExportExcel}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold transition-colors text-xs"
          >
            Export
          </button>

          <button
            onClick={handleSave}
            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors text-xs"
          >
            {saved ? 'Saved ✓' : 'Save'}
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="flex-1 bg-[#111827] border border-white/10 rounded-xl overflow-hidden shadow-glass flex flex-col min-h-0">
        <div className="px-4 py-2 bg-slate-900/80 border-b border-white/10 flex items-center justify-between text-xs font-mono shrink-0">
          <span className="text-slate-300 font-bold">Gear Inventory ({gears.length} Sizes)</span>
        </div>

        <div className="flex-1 overflow-y-auto -webkit-overflow-scrolling-touch">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead className="sticky top-0 bg-[#0B1020] text-slate-400 uppercase text-[10px] z-10 border-b border-white/10">
              <tr>
                <th className="py-2.5 px-4 sm:px-6">Teeth</th>
                <th className="py-2.5 px-4 sm:px-6">Quantity</th>
                <th className="py-2.5 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {gears.map((g) => (
                <tr key={g.teeth} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-4 sm:px-6 text-blue-400 font-bold text-sm">{g.teeth}T</td>
                  <td className="py-2.5 px-4 sm:px-6">
                    <input
                      type="number"
                      min="1"
                      value={g.quantity}
                      onChange={(e) => updateGearQuantity(g.teeth, parseInt(e.target.value, 10) || 1)}
                      className="w-16 bg-[#0B1020] border border-slate-700/80 rounded px-2 py-1 text-center text-white font-bold focus:outline-none text-base sm:text-xs"
                    />
                  </td>
                  <td className="py-2.5 px-4 sm:px-6 text-right">
                    <button
                      onClick={() => deleteGear(g.teeth)}
                      className="px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold text-[11px]"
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
