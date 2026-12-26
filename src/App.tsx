import { useState, useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { IndexCalculator } from './pages/IndexCalculator';
import { DiffCalculator } from './pages/DiffCalculator';
import { HelixAngleCalculator } from './pages/HelixAngleCalculator';
import { AdvancedGearCalculator } from './pages/AdvancedGearCalculator';
import { InventoryPage } from './pages/InventoryPage';
import { useAppStore } from './stores/useAppStore';
import { AppTab } from './types';

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('index');
  const { theme } = useAppStore();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }

    const themeColor = theme === 'dark' ? '#111113' : '#F5F5F7';
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute('content', themeColor);
    });
  }, [theme]);

  return (
    <div className="h-[100dvh] w-screen flex flex-col font-sans overflow-hidden selection:bg-[#0071E3] selection:text-white transition-colors duration-200 bg-[#F5F5F7] dark:bg-[#09090B] text-[#1D1D1F] dark:text-[#F5F5F7]">
      {/* Top Header Branding */}
      <Header />

      {/* Main View Area */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Desktop Left Sidebar Navigation */}
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Central Calculation Viewport */}
        <main className="flex-1 overflow-y-auto md:overflow-hidden p-2.5 sm:p-4 overscroll-contain">
          <ErrorBoundary key={activeTab}>
            {activeTab === 'index' && <IndexCalculator />}
            {activeTab === 'differential' && <DiffCalculator />}
            {activeTab === 'helix' && <HelixAngleCalculator />}
            {activeTab === 'advanced-gear' && <AdvancedGearCalculator />}
            {activeTab === 'inventory' && <InventoryPage />}
          </ErrorBoundary>
        </main>
      </div>

      {/* Phone Mobile Bottom Navigation */}
      <MobileNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

export default App;
