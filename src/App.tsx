import React, { useState, useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { IndexCalculator } from './pages/IndexCalculator';
import { DiffCalculator } from './pages/DiffCalculator';
import { InventoryPage } from './pages/InventoryPage';
import { useAppStore } from './stores/useAppStore';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('index');
  const { theme } = useAppStore();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [theme]);

  return (
    <div
      className={`h-screen w-screen flex flex-col font-sans overflow-hidden selection:bg-blue-600 selection:text-white transition-colors duration-200 ${
        theme === 'dark' ? 'bg-[#0B1020] text-slate-100' : 'bg-slate-100 text-slate-900'
      }`}
    >
      {/* Top Header Branding */}
      <Header />

      {/* Main View Area */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Desktop Left Sidebar Navigation */}
        <Sidebar activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab)} />

        {/* Central Calculation Viewport */}
        <main className="flex-1 overflow-hidden p-2.5 sm:p-4">
          {activeTab === 'index' && <IndexCalculator />}
          {activeTab === 'differential' && <DiffCalculator />}
          {activeTab === 'inventory' && <InventoryPage />}
        </main>
      </div>

      {/* Phone Mobile Bottom Navigation */}
      <MobileNav activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab)} />
    </div>
  );
}

export default App;
