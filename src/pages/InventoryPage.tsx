import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { Boxes, Layers, Ruler, Plus, Upload, Download, Check, Trash2, Search, Minus, Pencil, X, ChevronDown } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';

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

  const handleExportExcel = () => {
    const data = gears.map((g) => ({
      Teeth: g.teeth,
      Quantity: g.quantity,
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    const safeName = (activeInventory?.name ?? 'Gear_Inventory').replace(/[^a-zA-Z0-9_-]+/g, '_');
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Gear Inventory');
    XLSX.writeFile(workbook, `${safeName}.xlsx`);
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
      {/* Inventory Switcher Bar */}
      <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        {inventoryAction === 'none' ? (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <label
                htmlFor="active-inventory-select"
                className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1AA] whitespace-nowrap"
              >
                Inventory
              </label>
              <div className="relative">
                <select
                  id="active-inventory-select"
                  value={activeInventory?.id ?? ''}
                  onChange={(e) => setActiveInventory(e.target.value)}
                  className="appearance-none rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#18181B] pl-3 pr-9 py-1.5 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3] transition-all cursor-pointer"
                >
                  {inventories.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.name} ({inv.gears.length} sizes)
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="flex items-center gap-0.5 pl-1 border-l border-black/[0.08] dark:border-white/[0.08]">
                <button
                  type="button"
                  title="Rename inventory"
                  aria-label="Rename inventory"
                  onClick={() => {
                    setInventoryNameInput(activeInventory?.name ?? '');
                    setInventoryAction('rename');
                  }}
                  className="p-1.5 rounded-lg text-[#6E6E73] dark:text-[#A1A1AA] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title={inventories.length <= 1 ? 'Cannot delete the only inventory' : 'Delete inventory'}
                  aria-label="Delete inventory"
                  disabled={inventories.length <= 1}
                  onClick={() => setInventoryAction('delete')}
                  className="p-1.5 rounded-lg text-[#6E6E73] dark:text-[#A1A1AA] hover:text-[#D70015] dark:hover:text-[#FF453A] hover:bg-[#FF3B30]/10 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-[#6E6E73] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setInventoryNameInput('');
                setInventoryAction('create');
              }}
              className="btn-glass px-4 py-1.5"
            >
              <Plus className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">New</span>
            </button>
          </>
        ) : inventoryAction === 'delete' ? (
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <span className="text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
              Delete <span className="font-semibold">"{activeInventory?.name}"</span>? This cannot be undone.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmDeleteInventory}
                className="btn-glass-danger px-3.5 py-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
              <button
                type="button"
                onClick={() => setInventoryAction('none')}
                className="btn-glass-secondary px-3 py-1.5"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleInventoryNameSubmit} className="flex flex-wrap items-center gap-2 w-full">
            <span className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1AA] whitespace-nowrap">
              {inventoryAction === 'create'
                ? 'New inventory name (copies current gears):'
                : 'Rename inventory:'}
            </span>
            <input
              type="text"
              autoFocus
              value={inventoryNameInput}
              onChange={(e) => setInventoryNameInput(e.target.value)}
              placeholder="e.g. Machine #2 Set"
              className="flex-1 min-w-[160px] rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#18181B] px-3 py-1.5 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3]"
            />
            <button
              type="submit"
              className="btn-glass px-3.5 py-1.5"
            >
              <Check className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">{inventoryAction === 'create' ? 'Create' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInventoryAction('none');
                setInventoryNameInput('');
              }}
              className="btn-glass-secondary px-3 py-1.5"
            >
              <X className="w-3.5 h-3.5" />
              Cancel
            </button>
          </form>
        )}
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <Boxes className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" />
            Unique Sizes
          </div>
          <div className="mt-1 text-lg sm:text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums tracking-tight">
            {gears.length}
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <Layers className="w-3.5 h-3.5 text-[#34C759] dark:text-[#30D158]" />
            Total Gears
          </div>
          <div className="mt-1 text-lg sm:text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums tracking-tight">
            {totalPhysicalGears}
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <Ruler className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1AA]" />
            Tooth Range
          </div>
          <div className="mt-1 text-lg sm:text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums tracking-tight">
            {toothRange}
          </div>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] p-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <form onSubmit={handleAdd} className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <label htmlFor="inv-teeth" className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
              Teeth
            </label>
            <input
              id="inv-teeth"
              name="teeth"
              type="number"
              min="10"
              value={newTeeth}
              onChange={(e) => setNewTeeth(e.target.value)}
              className="w-20 rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#18181B] px-2.5 py-1.5 text-sm font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3]"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <label htmlFor="inv-qty" className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
              Qty
            </label>
            <input
              id="inv-qty"
              name="quantity"
              type="number"
              min="1"
              value={newQuantity}
              onChange={(e) => setNewQuantity(e.target.value)}
              className="w-16 rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#18181B] px-2.5 py-1.5 text-sm font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3]"
            />
          </div>

          <button
            type="submit"
            className="btn-glass px-4 py-1.5"
          >
            <Plus className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">Add Gear</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <label className="btn-glass-secondary">
            <Upload className="w-3.5 h-3.5" />
            Import Excel
            <input type="file" accept=".xlsx, .xls, .csv" onChange={handleImportExcel} className="hidden" />
          </label>

          <button
            type="button"
            onClick={handleExportExcel}
            className="btn-glass-secondary"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="btn-glass px-4 py-1.5"
          >
            <Check className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">{saved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="flex-1 rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] overflow-hidden flex flex-col min-h-[320px] md:min-h-0 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="px-4 py-2.5 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#141416] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Gear Inventory
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-black/[0.05] dark:bg-white/[0.08] text-[#1D1D1F] dark:text-[#E4E4E7]">
              {filteredGears.length}
            </span>
          </div>

          <div className="relative w-40 sm:w-52">
            <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter teeth..."
              aria-label="Filter gears by tooth count"
              className="w-full pl-8 pr-2.5 py-1 rounded-lg border border-black/[0.1] dark:border-white/[0.1] bg-[#F5F5F7] dark:bg-[#18181B] text-xs font-mono text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead className="sticky top-0 z-10 bg-[#F5F5F7] dark:bg-[#141416] border-b border-black/[0.06] dark:border-white/[0.08] text-[10px] uppercase tracking-wider text-[#6E6E73] dark:text-[#71717A] font-sans font-semibold">
              <tr>
                <th className="py-2.5 px-4 sm:px-6">Tooth Size</th>
                <th className="py-2.5 px-4 sm:px-6">Quantity in Stock</th>
                <th className="py-2.5 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.05]">
              {filteredGears.map((g) => (
                <tr
                  key={g.teeth}
                  className="transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.03]"
                >
                  <td className="py-2.5 px-4 sm:px-6">
                    <span className="inline-flex items-center justify-center min-w-[56px] px-2.5 py-1 rounded-lg bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.06] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] font-semibold text-xs tabular-nums">
                      {g.teeth}T
                    </span>
                  </td>
                  <td className="py-2.5 px-4 sm:px-6">
                    <div className="inline-flex items-center rounded-lg border border-black/[0.1] dark:border-white/[0.1] bg-[#F5F5F7] dark:bg-[#18181B] overflow-hidden">
                      <button
                        type="button"
                        aria-label={`Decrease quantity for ${g.teeth}T gear`}
                        onClick={() => updateGearQuantity(g.teeth, Math.max(1, g.quantity - 1))}
                        className="px-2 py-1.5 hover:bg-black/[0.06] dark:hover:bg-white/[0.08] text-[#1D1D1F] dark:text-[#E4E4E7] transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-10 text-center font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">
                        {g.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity for ${g.teeth}T gear`}
                        onClick={() => updateGearQuantity(g.teeth, g.quantity + 1)}
                        className="px-2 py-1.5 hover:bg-black/[0.06] dark:hover:bg-white/[0.08] text-[#1D1D1F] dark:text-[#E4E4E7] transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-2.5 px-4 sm:px-6 text-right">
                    <button
                      type="button"
                      onClick={() => deleteGear(g.teeth)}
                      className="btn-glass-danger"
                    >
                      <Trash2 className="w-3 h-3" />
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
