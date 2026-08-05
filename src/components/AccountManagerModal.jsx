import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/helpers';

export default function AccountManagerModal({ isOpen, onClose }) {
  const { accounts, setAccounts, activeAccount, setActiveAccount, trades } = useApp();
  const [isCreating, setIsCreating] = useState(false);
  const [newAccount, setNewAccount] = useState({
    name: '',
    balance: '100000',
    type: 'Prop Firm Challenge',
    target: '10000',
    maxDrawdown: '10000'
  });

  if (!isOpen) return null;

  const handleCreateAccount = (e) => {
    e.preventDefault();
    if (!newAccount.name.trim()) return;

    const created = {
      id: Date.now(),
      name: newAccount.name.trim(),
      balance: Number(newAccount.balance) || 100000,
      type: newAccount.type,
      target: Number(newAccount.target) || 0,
      maxDrawdown: Number(newAccount.maxDrawdown) || 0,
    };

    setAccounts(prev => [...prev, created]);
    setActiveAccount(created);
    setNewAccount({ name: '', balance: '100000', type: 'Prop Firm Challenge', target: '10000', maxDrawdown: '10000' });
    setIsCreating(false);
  };

  // Calculate net PnL per account
  const getAccountPnL = (accountId) => {
    return (trades || [])
      .filter(t => t.accountId === accountId && !t.isDeleted)
      .reduce((sum, t) => sum + (Number(t.pnl) || 0), 0);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-[#121721] border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E5B83A]" />
              Account Manager
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage parallel trading accounts and capital allocations
            </p>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xl p-1 rounded-lg hover:bg-slate-800 transition"
          >
            ×
          </button>
        </div>

        {!isCreating ? (
          <div className="space-y-4">
            {/* Account List */}
            <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
              {accounts.map(acc => {
                const isActive = activeAccount?.id === acc.id;
                const netPnL = getAccountPnL(acc.id);
                const currentBalance = (acc.balance || 0) + netPnL;

                return (
                  <div 
                    key={acc.id}
                    onClick={() => setActiveAccount(acc)}
                    className={`p-4 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                      isActive 
                        ? 'bg-[#E5B83A]/10 border-[#E5B83A]/50 shadow-lg shadow-[#E5B83A]/5' 
                        : 'bg-[#0B0E14] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold text-sm">{acc.name}</span>
                        {isActive && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[#E5B83A] text-[#0B0E14] font-bold">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 font-mono">
                        Initial: {formatCurrency(acc.balance)} · Type: {acc.type || 'Standard'}
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <div className="text-sm font-bold text-white">
                        {formatCurrency(currentBalance)}
                      </div>
                      <div className={`text-xs ${netPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {netPnL >= 0 ? '+' : ''}{formatCurrency(netPnL)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Create Button Trigger */}
            <div className="pt-2 border-t border-slate-800">
              <button
                onClick={() => setIsCreating(true)}
                className="w-full py-2.5 rounded-lg bg-[#E5B83A] text-[#0B0E14] text-xs font-bold hover:bg-[#d4a832] transition shadow-md shadow-[#E5B83A]/10"
              >
                + Create New Account
              </button>
            </div>
          </div>
        ) : (
          /* Create Account Form */
          <form onSubmit={handleCreateAccount} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Account Name</label>
              <input 
                type="text"
                placeholder="e.g., FTMO 50k Challenge #2"
                value={newAccount.name}
                onChange={e => setNewAccount({ ...newAccount, name: e.target.value })}
                className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5B83A]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Initial Balance ($)</label>
                <input 
                  type="number"
                  value={newAccount.balance}
                  onChange={e => setNewAccount({ ...newAccount, balance: e.target.value })}
                  className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5B83A] font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Account Type</label>
                <select
                  value={newAccount.type}
                  onChange={e => setNewAccount({ ...newAccount, type: e.target.value })}
                  className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5B83A]"
                >
                  <option value="Prop Firm Challenge">Prop Firm Challenge</option>
                  <option value="Prop Firm Funded">Prop Firm Funded</option>
                  <option value="Personal Live">Personal Live</option>
                  <option value="Demo / Backtest">Demo / Backtest</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Profit Target ($)</label>
                <input 
                  type="number"
                  value={newAccount.target}
                  onChange={e => setNewAccount({ ...newAccount, target: e.target.value })}
                  className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5B83A] font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Max Drawdown Limit ($)</label>
                <input 
                  type="number"
                  value={newAccount.maxDrawdown}
                  onChange={e => setNewAccount({ ...newAccount, maxDrawdown: e.target.value })}
                  className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5B83A] font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button 
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition"
              >
                Back
              </button>
              <button 
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#E5B83A] text-[#0B0E14] text-xs font-bold hover:bg-[#d4a832] transition shadow-lg shadow-[#E5B83A]/10"
              >
                Save Account
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
