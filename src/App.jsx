import React, { useState } from 'react';
import { IrrigationProvider, useIrrigation } from './context/IrrigationContext';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import DashboardPage from './pages/DashboardPage';
import PlantMonitoringPage from './pages/PlantMonitoringPage';
import IrrigationControlPage from './pages/IrrigationControlPage';
import AnalyticsPage from './pages/AnalyticsPage';
import AlertsPage from './pages/AlertsPage';
import SettingsPage from './pages/SettingsPage';

function AppShell() {
  const { activePage } = useIrrigation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'monitoring':
        return <PlantMonitoringPage />;
      case 'control':
        return <IrrigationControlPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f8f5] text-slate-900">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderPage()}
        </main>
        <footer className="border-t border-emerald-100 bg-white/70 px-4 sm:px-8 py-3 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Smart Irrigation System · IoT Intelligent Plant Monitoring (Demo Mode)
          </span>
          <span className="text-emerald-700 font-medium">
            ESP32 REST Architecture Ready
          </span>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <IrrigationProvider>
      <AppShell />
    </IrrigationProvider>
  );
}
