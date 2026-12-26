import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Boxes, Layers, Ruler, Plus, Upload, Download, Check, Trash2, Search, Minus, Pencil, X, ChevronDown } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';

interface FileExportPlugin {
  shareFile(options: { fileName: string; base64: string; mimeType: string }): Promise<void>;
}

const FileExport = registerPlugin<FileExportPlugin>('FileExport');

export const InventoryPage: React.FC = () => {
  const {
    inventories,
    activeInventoryId,
    setActiveInventory,
    createInventory,
    renameInventory,
    deleteInventory,
    addGear,
    deleteGear,
    updateGearQuantity,
    importGears,
  } = useAppStore();

  const activeInventory = useMemo(
    () => inventories.find((inv) => inv.id === activeInventoryId) ?? inventories[0],
    [inventories, activeInventoryId]
  );
  const gears = activeInventory?.gears ?? [];

  const [newTeeth, setNewTeeth] = useState<string>('24');
  const [newQuantity, setNewQuantity] = useState<string>('1');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [saved, setSaved] = useState(false);

  const [inventoryAction, setInventoryAction] = useState<'none' | 'create' | 'rename' | 'delete'>('none');
  const [inventoryNameInput, setInventoryNameInput] = useState<string>('');

  const filteredGears = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return gears;
    return gears.filter((g) => g.teeth.toString().includes(q));
  }, [gears, searchQuery]);

  const totalPhysicalGears = useMemo(
    () => gears.reduce((sum, g) => sum + g.quantity, 0),
    [gears]
  );

  const toothRange = useMemo(() => {
    if (gears.length === 0) return '—';
    const min = gears[0].teeth;
    const max = gears[gears.length - 1].teeth;
    return `${min}T – ${max}T`;
  }, [gears]);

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

  const handleInventoryNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inventoryNameInput.trim();
    if (!trimmed) return;
    if (inventoryAction === 'create') {
      createInventory(trimmed);
    } else if (inventoryAction === 'rename' && activeInventory) {
      renameInventory(activeInventory.id, trimmed);
    }
    setInventoryAction('none');
    setInventoryNameInput('');
  };

  const handleConfirmDeleteInventory = () => {
    if (!activeInventory || inventories.length <= 1) return;
    deleteInventory(activeInventory.id);
    setInventoryAction('none');
  };

  const handleExportExcel = async () => {
    const data = gears.map((g) => ({
      Teeth: g.teeth,
      Quantity: g.quantity,
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    const safeName = (activeInventory?.name ?? 'Gear_Inventory').replace(/[^a-zA-Z0-9_-]+/g, '_');
    const fileName = `${safeName}.xlsx`;
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Gear Inventory');

    if (Capacitor.isNativePlatform()) {
      try {
        const base64 = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });
        await FileExport.shareFile({
          fileName,
          base64,
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
      } catch (err) {
        console.error('Export failed:', err);
        window.alert('Unable to export file. Please try again.');
      }
      return;
    }

    XLSX.writeFile(workbook, fileName);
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
        const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);

        const imported = json
          .map((row) => ({
            teeth: parseInt(String(row.Teeth ?? row.teeth ?? row.Z ?? ''), 10),
            quantity: parseInt(String(row.Quantity ?? row.quantity ?? row.Qty ?? 1), 10),
          }))
          .filter((g) => !isNaN(g.teeth) && g.teeth > 0 && !isNaN(g.quantity) && g.quantity > 0);

        if (imported.length > 0) {
          importGears(imported);
        }
      } catch {
        alert('Failed to parse file. Ensure columns are named Teeth and Quantity.');
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="max-w-5xl mx-auto min-h-full md:h-full flex flex-col gap-2.5 sm:gap-3 md:overflow-hidden pb-4 md:pb-0">
      {/* Inventory Switcher Bar — single clean row on mobile */}
      <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-3 py-2.5 shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        {inventoryAction === 'none' ? (
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <select
                id="active-inventory-select"
                aria-label="Active inventory"
                value={activeInventory?.id ?? ''}
                onChange={(e) => setActiveInventory(e.target.value)}
                className="appearance-none w-full h-9 rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-[#F5F5F7] dark:bg-[#1C1C1F] pl-3 pr-8 text-xs sm:text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3] transition-all cursor-pointer truncate"
              >
                {inventories.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.name} ({inv.gears.length} sizes)
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                title="Rename inventory"
                aria-label="Rename inventory"
                onClick={() => {
                  setInventoryNameInput(activeInventory?.name ?? '');
                  setInventoryAction('rename');
                }}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#6E6E73] dark:text-[#A1A1AA] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] active:scale-95 transition-all"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                title={inventories.length <= 1 ? 'Cannot delete the only inventory' : 'Delete inventory'}
                aria-label="Delete inventory"
                disabled={inventories.length <= 1}
                onClick={() => setInventoryAction('delete')}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#6E6E73] dark:text-[#A1A1AA] hover:text-[#D70015] dark:hover:text-[#FF453A] hover:bg-[#FF3B30]/10 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="New inventory"
                aria-label="New inventory"
                onClick={() => {
                  setInventoryNameInput('');
                  setInventoryAction('create');
                }}
                className="h-9 px-3 rounded-xl inline-flex items-center gap-1 bg-[#0071E3] dark:bg-[#2997FF] text-white text-xs font-semibold hover:brightness-105 active:scale-95 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>
          </div>
        ) : inventoryAction === 'delete' ? (
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <span className="text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
              Delete <span className="font-semibold">"{activeInventory?.name}"</span>?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmDeleteInventory}
                className="h-8 px-3 rounded-lg bg-[#FF3B30] text-white text-xs font-semibold hover:brightness-105 active:scale-95 transition-all"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setInventoryAction('none')}
                className="h-8 px-3 rounded-lg bg-[#F5F5F7] dark:bg-[#1C1C1F] text-[#1D1D1F] dark:text-[#E4E4E7] text-xs font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleInventoryNameSubmit} className="flex items-center gap-2 w-full">
            <input
              type="text"
              autoFocus
              value={inventoryNameInput}
              onChange={(e) => setInventoryNameInput(e.target.value)}
              placeholder={inventoryAction === 'create' ? 'New inventory name...' : 'Rename inventory...'}
              className="flex-1 min-w-0 h-9 rounded-xl border border-black/[0.1] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#1C1C1F] px-3 text-base sm:text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3]"
            />
            <button
              type="submit"
              className="h-9 px-3 rounded-xl bg-[#0071E3] dark:bg-[#2997FF] text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              {inventoryAction === 'create' ? 'Create' : 'Save'}
            </button>
            <button
              type="button"
              aria-label="Cancel"
              onClick={() => {
                setInventoryAction('none');
                setInventoryNameInput('');
              }}
              className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1F] text-[#6E6E73] dark:text-[#A1A1AA] flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>

      {/* Compact KPI Metrics Row */}
      <div className="grid grid-cols-3 gap-2 shrink-0">
        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-3 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <Boxes className="w-3 h-3 text-[#0071E3] dark:text-[#2997FF] shrink-0" />
            <span className="truncate">Sizes</span>
          </div>
          <div className="mt-0.5 text-base sm:text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">
            {gears.length}
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-3 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <Layers className="w-3 h-3 text-[#34C759] dark:text-[#30D158] shrink-0" />
            <span className="truncate">Total</span>
          </div>
          <div className="mt-0.5 text-base sm:text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">
            {totalPhysicalGears}
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-3 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <Ruler className="w-3 h-3 text-[#6E6E73] dark:text-[#A1A1AA] shrink-0" />
            <span className="truncate">Range</span>
          </div>
          <div className="mt-0.5 text-sm sm:text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums truncate">
            {toothRange}
          </div>
        </div>
      </div>

      {/* Add Gear + Clean Utility Bar */}
      <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] p-3 flex flex-col gap-2.5 shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <div className="flex-1 min-w-0 flex items-center gap-1.5 rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.06] dark:border-white/[0.08] px-2.5 h-10">
            <label htmlFor="inv-teeth" className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA] shrink-0">
              Teeth
            </label>
            <input
              id="inv-teeth"
              name="teeth"
              type="number"
              min="10"
              value={newTeeth}
              onChange={(e) => setNewTeeth(e.target.value)}
              className="w-full min-w-0 bg-transparent text-base sm:text-sm font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none tabular-nums"
            />
          </div>

          <div className="w-24 shrink-0 flex items-center gap-1.5 rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.06] dark:border-white/[0.08] px-2.5 h-10">
            <label htmlFor="inv-qty" className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA] shrink-0">
              Qty
            </label>
            <input
              id="inv-qty"
              name="quantity"
              type="number"
              min="1"
              value={newQuantity}
              onChange={(e) => setNewQuantity(e.target.value)}
              className="w-full min-w-0 bg-transparent text-base sm:text-sm font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none tabular-nums"
            />
          </div>

          <button
            type="submit"
            className="h-10 px-4 rounded-xl inline-flex items-center gap-1.5 bg-[#0071E3] dark:bg-[#2997FF] text-white text-xs font-semibold hover:brightness-105 active:scale-95 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </form>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.06]">
          <label className="h-9 rounded-xl inline-flex items-center justify-center gap-1.5 bg-[#F5F5F7] dark:bg-[#1C1C1F] text-[#1D1D1F] dark:text-[#E4E4E7] text-xs font-medium border border-black/[0.06] dark:border-white/[0.08] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] active:scale-95 transition-all cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1AA]" />
            Import
            <input type="file" accept=".xlsx, .xls, .csv" onChange={handleImportExcel} className="hidden" />
          </label>

          <button
            type="button"
            onClick={handleExportExcel}
            className="h-9 rounded-xl inline-flex items-center justify-center gap-1.5 bg-[#F5F5F7] dark:bg-[#1C1C1F] text-[#1D1D1F] dark:text-[#E4E4E7] text-xs font-medium border border-black/[0.06] dark:border-white/[0.08] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] active:scale-95 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1AA]" />
            Export
          </button>

          <button
            type="button"
            onClick={handleSave}
            className={`h-9 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold border active:scale-95 transition-all ${
              saved
                ? 'bg-[#34C759]/15 text-[#1B8A3A] dark:text-[#30D158] border-[#34C759]/30'
                : 'bg-[#F5F5F7] dark:bg-[#1C1C1F] text-[#1D1D1F] dark:text-[#E4E4E7] border-black/[0.06] dark:border-white/[0.08] hover:bg-black/[0.05] dark:hover:bg-white/[0.08]'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="flex-1 rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] overflow-hidden flex flex-col min-h-[300px] md:min-h-0 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="px-3.5 py-2.5 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#141416] flex items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2 shrink-0">
            <h2 className="text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Gears
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-black/[0.05] dark:bg-white/[0.08] text-[#1D1D1F] dark:text-[#E4E4E7]">
              {filteredGears.length}
            </span>
          </div>

          <div className="relative flex-1 max-w-[180px] sm:max-w-[210px]">
            <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter teeth..."
              aria-label="Filter gears by tooth count"
              className="w-full h-8 pl-8 pr-2.5 rounded-lg border border-black/[0.08] dark:border-white/[0.1] bg-[#F5F5F7] dark:bg-[#18181B] text-base sm:text-xs font-mono text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead className="sticky top-0 z-10 bg-[#F5F5F7] dark:bg-[#141416] border-b border-black/[0.06] dark:border-white/[0.08] text-[10px] uppercase tracking-wider text-[#6E6E73] dark:text-[#71717A] font-sans font-semibold">
              <tr>
                <th className="py-2 px-3.5 sm:px-6">Tooth</th>
                <th className="py-2 px-3.5 sm:px-6">Quantity</th>
                <th className="py-2 px-3.5 sm:px-6 text-right w-14"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.05]">
              {filteredGears.map((g) => (
                <tr
                  key={g.teeth}
                  className="transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                >
                  <td className="py-2 px-3.5 sm:px-6">
                    <span className="inline-flex items-center justify-center min-w-[50px] px-2.5 py-1 rounded-lg bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.05] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] font-semibold text-xs tabular-nums">
                      {g.teeth}T
                    </span>
                  </td>
                  <td className="py-2 px-3.5 sm:px-6">
                    <div className="inline-flex items-center rounded-lg border border-black/[0.08] dark:border-white/[0.1] bg-[#F5F5F7] dark:bg-[#18181B] overflow-hidden">
                      <button
                        type="button"
                        aria-label={`Decrease quantity for ${g.teeth}T gear`}
                        onClick={() => updateGearQuantity(g.teeth, Math.max(1, g.quantity - 1))}
                        className="px-2.5 py-1.5 hover:bg-black/[0.06] dark:hover:bg-white/[0.08] text-[#1D1D1F] dark:text-[#E4E4E7] transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-9 text-center font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">
                        {g.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity for ${g.teeth}T gear`}
                        onClick={() => updateGearQuantity(g.teeth, g.quantity + 1)}
                        className="px-2.5 py-1.5 hover:bg-black/[0.06] dark:hover:bg-white/[0.08] text-[#1D1D1F] dark:text-[#E4E4E7] transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-2 px-3.5 sm:px-6 text-right">
                    <button
                      type="button"
                      aria-label={`Delete ${g.teeth}T gear`}
                      title={`Delete ${g.teeth}T`}
                      onClick={() => deleteGear(g.teeth)}
                      className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#86868B] dark:text-[#71717A] hover:text-[#D70015] dark:hover:text-[#FF453A] hover:bg-[#FF3B30]/10 active:scale-95 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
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
