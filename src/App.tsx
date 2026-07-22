import React, { useState } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { IndexCalculator } from './pages/IndexCalculator';
import { DiffCalculator } from './pages/DiffCalculator';
import { InventoryPage } from './pages/InventoryPage';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('index');

  return (
    <div className="h-screen w-screen bg-[#0B1020] text-slate-100 flex flex-col font-sans overflow-hidden selection:bg-blue-600 selection:text-white">
      {/* Top Header Branding */}
      <Header />

      {/* Main View Area with Left Sidebar Navigation */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Modern Left Sidebar Navigation */}
        <Sidebar activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab)} />

        {/* Central Calculation Viewport */}
        <main className="flex-1 overflow-hidden p-4">
          {activeTab === 'index' && <IndexCalculator />}
          {activeTab === 'differential' && <DiffCalculator />}
          {activeTab === 'inventory' && <InventoryPage />}
        </main>
      </div>
    </div>
  );
}

export default App;
