import React from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, calculateWinRate } from '../utils/helpers';

export default function Dashboard({ onOpenTrade }) {
  const { trades, activeAccount, deleteTrade } = useApp();
  const accountTrades = (trades || []).filter(t => t.accountId === activeAccount?.id && !t.isDeleted);
  
  const totalPnL = accountTrades.reduce((sum, t) => sum + (Number(t.pnl) || 0), 0);
  const winRate = calculateWinRate(accountTrades);
  const winningTrades = accountTrades.filter(t => Number(t.pnl) > 0);
  const losingTrades = accountTrades.filter(t => Number(t.pnl) < 0);
  
  const grossProfit = winningTrades.reduce((sum, t) => sum + Number(t.pnl), 0);
  const grossLoss = Math.abs(losingTrades.reduce((sum, t) => sum + Number(t.pnl), 0));
  const profitFactor = grossLoss === 0 ? (grossProfit > 0 ? '∞' : '0.00') : (grossProfit / grossLoss).toFixed(2);
  const currentBalance = (activeAccount?.balance || 100000) + totalPnL;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#121721] border border-slate-800 p-5 rounded-2xl">
        <div>
          <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">Active Portfolio / Account</div>
          <h1 className="text-xl font-bold text-white mt-0.5">{activeAccount?.name || 'Main Account'}</h1>
          <div className="text-xs text-slate-500 mt-1">Type: {activeAccount?.type || 'Standard'}</div>
        </div>
        <button onClick={() => onOpenTrade()} className="px-4 py-2.5 rounded-xl bg-[#E5B83A] text-[#0B0E14] text-xs font-bold hover:bg-[#d4a832] transition shadow-lg shadow-[#E5B83A]/10">
          + Log Trade Entry
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#121721] border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-medium">Current Balance</div>
          <div className="text-2xl font-bold text-white font-mono mt-1">{formatCurrency(currentBalance)}</div>
          <div className={`text-xs mt-1 font-mono ${totalPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>Net: {totalPnL >= 0 ? '+' : ''}{formatCurrency(totalPnL)}</div>
        </div>
        <div className="bg-[#121721] border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-medium">Win Rate</div>
          <div className="text-2xl font-bold text-white font-mono mt-1">{winRate}%</div>
          <div className="text-xs text-slate-500 mt-1">{winningTrades.length} Wins / {losingTrades.length} Losses</div>
        </div>
        <div className="bg-[#121721] border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-medium">Profit Factor</div>
          <div className="text-2xl font-bold text-white font-mono mt-1">{profitFactor}</div>
          <div className="text-xs text-slate-500 mt-1">Gross Profit / Loss Ratio</div>
        </div>
        <div className="bg-[#121721] border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-medium">Total Trades Logged</div>
          <div className="text-2xl font-bold text-white font-mono mt-1">{accountTrades.length}</div>
          <div className="text-xs text-slate-500 mt-1">Active Account Records</div>
        </div>
      </div>

      <div className="bg-[#121721] border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">Recent Execution History</h2>
          <span className="text-xs text-slate-400 font-mono">Showing last {Math.min(accountTrades.length, 10)} trades</span>
        </div>
        {accountTrades.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">No trades logged for this account yet. Click "+ Log Trade Entry" to start recording.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] text-slate-400 uppercase font-mono">
                  <th className="py-3 px-4">Date / Time</th>
                  <th className="py-3 px-4">Instrument</th>
                  <th className="py-3 px-4">Session</th>
                  <th className="py-3 px-4">Direction</th>
                  <th className="py-3 px-4">Risk ($)</th>
                  <th className="py-3 px-4">PnL ($)</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-xs font-mono">
                {accountTrades.slice(0, 10).map(t => (
                  <tr key={t.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4 text-slate-300">{t.date} {t.time}</td>
                    <td className="py-3 px-4 text-white font-bold">{t.symbol}</td>
                    <td className="py-3 px-4 text-slate-400">{t.session}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.direction === 'Buy' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>{t.direction}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-400">{formatCurrency(t.riskAmount)}</td>
                    <td className={`py-3 px-4 font-bold ${Number(t.pnl) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{Number(t.pnl) >= 0 ? '+' : ''}{formatCurrency(t.pnl)}</td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => deleteTrade(t.id)} className="text-slate-500 hover:text-red-400 text-xs transition" title="Delete Trade">✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
