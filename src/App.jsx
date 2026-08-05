import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Dashboard from './components/Dashboard';
import CalendarHeatmap from './components/CalendarHeatmap';
import PropTracker from './components/PropTracker';
import GoalsTracker from './components/GoalsTracker';
import Settings from './pages/Settings';
import PsychologyDashboard from './components/PsychologyDashboard';
import RecycleBin from './components/RecycleBin';
import ExportImport from './components/ExportImport';
import TradeModal from './components/TradeModal';
import AccountManager from './components/AccountManager';
import EmptyState from './components/EmptyState';
import Toast from './components/Toast';
import { useToast } from './hooks/useToast';

function AppInner() {
  const { activeAccount, trades, loading, refreshTrades } = useApp();
  const [view, setView] = useState('dashboard');
  const [tradeModalOpen, setTradeModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editTrade, setEditTrade] = useState(null);
  const { toasts, addToast, removeToast } = useToast();

  const openTrade = (prefillDate) => { setEditTrade(null); setTradeModalOpen(true); };
  const openEdit = (trade) => { setEditTrade(trade); setTradeModalOpen(true); };

  const renderView = () => {
    if (loading) return <div className="flex items-center justify-center h-[60vh] text-slate-500">Loading...</div>;
    if (!activeAccount) return <EmptyState onRecord={openTrade} />;
    switch (view) {
      case 'dashboard': return <Dashboard onOpenTrade={openTrade} onEditTrade={openEdit} />;
      case 'calendar': return <CalendarHeatmap onOpenTrade={openTrade} />;
      case 'propTracker': return <PropTracker />;
      case 'goalsTracker': return <GoalsTracker />;
      case 'settings': return <Settings />;
      case 'psychology': return <PsychologyDashboard />;
      case 'recycleBin': return <RecycleBin onRestore={refreshTrades} />;
      case 'export': return <ExportImport mode="export" />;
      case 'import': return <ExportImport mode="import" />;
      case 'exportCsv': return <ExportImport mode="exportCsv" />;
      default: return <Dashboard onOpenTrade={openTrade} onEditTrade={openEdit} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0B0E14]">
      <Navbar currentView={view} setCurrentView={setView} onOpenTrade={openTrade} onOpenAccounts={() => setAccountModalOpen(true)} />
      <main className="flex-1">
        {renderView()}
      </main>
      <Footer />
      {tradeModalOpen && <TradeModal onClose={() => { setTradeModalOpen(false); setEditTrade(null); }} editTrade={editTrade} />}
      {accountModalOpen && <AccountManager onClose={() => setAccountModalOpen(false)} />}
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
