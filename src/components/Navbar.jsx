import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export default function Navbar({ currentView, setCurrentView, onOpenTrade, onOpenAccounts }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dataOpen, setDataOpen] = useState(false);
  const { accounts, activeAccount, setActiveAccount } = useApp();
  const dataRef = useRef(null);

  useEffect(() => {
    const close = (e) => { if (dataRef.current && !dataRef.current.contains(e.target)) setDataOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const navLink = (view, label) => (
    <button key={view} onClick={() => { setCurrentView(view); setMenuOpen(false); }}
      className={`block w-full text-left md:w-auto px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentView === view ? 'text-[#E5B83A] bg-[#121721]' : 'text-slate-300 hover:text-white hover:bg-[#121721]'}`}>
      {label}
    </button>
  );

  return (
    <nav className="sticky top-0 z-50 bg-[#0B0E14]/95 backdrop-blur border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2.5 min-w-0 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
            <div className="w-8 h-8 rounded-md bg-[#E5B83A] flex items-center justify-center text-[#0B0E14] font-bold text-sm shrink-0">K</div>
            <span className="text-white font-bold text-lg tracking-tight truncate hidden sm:block">Khoiban Trade Hub</span>
          </div>
          <div className="hidden md:flex items-center gap-1 min-w-0">
            {navLink('dashboard', 'Dashboard')}
            {navLink('calendar', 'Calendar')}
            {navLink('psychology', 'Psychology')}
            {navLink('propTracker', 'Prop Tracker')}
            {navLink('goalsTracker', 'Goals Tracker')}
            {navLink('settings', 'Settings')}
            <div className="relative ml-2 shrink-0" ref={dataRef}>
              <button onClick={() => setDataOpen(!dataOpen)} className="px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white hover:bg-[#121721] flex items-center gap-1">
                Data
                <svg className={`w-4 h-4 transition-transform ${dataOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              {dataOpen && (
                <div className="absolute right-0 mt-2 w-40 rounded-md bg-[#121721] border border-slate-700 shadow-lg py-1 z-50">
                  <button onClick={() => { setDataOpen(false); setCurrentView('export'); }} className="block w-full text-left px-4 py-2 text-xs text-slate-300 hover:text-white hover:bg-[#1a2030]">Export JSON</button>
                  <button onClick={() => { setDataOpen(false); setCurrentView('import'); }} className="block w-full text-left px-4 py-2 text-xs text-slate-300 hover:text-white hover:bg-[#1a2030]">Import JSON</button>
                  <button onClick={() => { setDataOpen(false); setCurrentView('exportCsv'); }} className="block w-full text-left px-4 py-2 text-xs text-slate-300 hover:text-white hover:bg-[#1a2030]">Export CSV</button>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            {accounts.length > 0 && activeAccount && (
              <select value={activeAccount.id} onChange={(e) => { const acc = accounts.find(a => String(a.id) === String(e.target.value)); if (acc) setActiveAccount(acc); }}
                className="hidden sm:block bg-[#121721] border border-slate-700 text-slate-200 text-xs rounded-md px-2.5 py-1.5 focus:outline-none focus:border-[#E5B83A] max-w-[140px] font-mono">
                {accounts.map(a => (<option key={a.id} value={a.id}>{a.name}</option>))}
              </select>
            )}
            <button onClick={onOpenTrade} className="hidden sm:inline-flex items-center gap-1 px-3 py-2 rounded-md bg-[#E5B83A] text-[#0B0E14] text-xs font-bold hover:bg-[#d4a832] transition-colors shrink-0">+ Log Trade</button>
            <button onClick={onOpenAccounts} className="hidden sm:inline-flex items-center gap-1 px-3 py-2 rounded-md border border-slate-600 text-slate-300 text-xs font-medium hover:bg-[#121721] transition-colors shrink-0">Accounts</button>
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-md text-slate-300 hover:bg-[#121721]">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
          </div>
        </div>
      </div>
      {menuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0B0E14] px-4 pt-3 pb-4 space-y-2">
          {accounts.length > 0 && activeAccount && (
            <select value={activeAccount.id} onChange={(e) => { const acc = accounts.find(a => String(a.id) === String(e.target.value)); if (acc) setActiveAccount(acc); }}
              className="w-full bg-[#121721] border border-slate-700 text-slate-200 text-xs rounded-md px-3 py-2 focus:outline-none focus:border-[#E5B83A]">
              {accounts.map(a => (<option key={a.id} value={a.id}>{a.name}</option>))}
            </select>
          )}
          {navLink('dashboard', 'Dashboard')}
          {navLink('calendar', 'Calendar')}
          {navLink('psychology', 'Psychology')}
          {navLink('propTracker', 'Prop Tracker')}
          {navLink('goalsTracker', 'Goals Tracker')}
          {navLink('settings', 'Settings')}
          <div className="border-t border-slate-800 my-2" />
          <button onClick={() => { setCurrentView('export'); setMenuOpen(false); }} className="block w-full text-left px-3 py-2 text-xs text-slate-300">Export JSON</button>
          <button onClick={() => { setCurrentView('import'); setMenuOpen(false); }} className="block w-full text-left px-3 py-2 text-xs text-slate-300">Import JSON</button>
          <button onClick={() => { setCurrentView('exportCsv'); setMenuOpen(false); }} className="block w-full text-left px-3 py-2 text-xs text-slate-300">Export CSV</button>
          <div className="border-t border-slate-800 my-2" />
          <button onClick={() => { onOpenTrade(); setMenuOpen(false); }} className="block w-full text-center px-3 py-2 text-xs font-bold bg-[#E5B83A] text-[#0B0E14] rounded-md">+ Log Trade</button>
          <button onClick={() => { onOpenAccounts(); setMenuOpen(false); }} className="block w-full text-center px-3 py-2 text-xs border border-slate-700 text-slate-300 rounded-md">Account Manager</button>
        </div>
      )}
    </nav>
  );
}
