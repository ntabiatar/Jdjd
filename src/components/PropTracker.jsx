import React from 'react';
import { useApp } from '../context/AppContext';
import { computeMetrics } from '../utils/calculations';
import { formatCurrency } from '../utils/helpers';

export default function PropTracker() {
  const { activeAccount, trades } = useApp();
  const metrics = computeMetrics(trades, activeAccount);
  const balance = (activeAccount?.balance || 0) + metrics.netPnL;
  const initial = activeAccount?.balance || 100000;
  const profitTarget = initial * 1.1;
  const dailyLossLimit = initial * 0.95;
  const maxDrawdown = initial * 0.9;

  const progress = Math.min(Math.max(((balance - initial) / (profitTarget - initial)) * 100, 0), 100);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-24">
      <h1 className="text-2xl font-bold text-white mb-6">Prop Firm Tracker</h1>
      {activeAccount ? (
        <div className="space-y-4">
          <div className="bg-[#121721] border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-white">{activeAccount.name}</h2>
                <p className="text-sm text-slate-400">{activeAccount.broker} · {activeAccount.type}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{formatCurrency(balance)}</div>
                <div className={`text-sm ${metrics.netPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{metrics.netPnL >= 0 ? '+' : ''}{formatCurrency(metrics.netPnL)}</div>
              </div>
            </div>
            <div className="w-full bg-[#0B0E14] rounded-full h-3 mb-2">
              <div className="bg-[#E5B83A] h-3 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Initial: {formatCurrency(initial)}</span>
              <span>Target: {formatCurrency(profitTarget)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-[#121721] border border-slate-800 rounded-xl p-4 text-center">
              <div className="text-xs text-slate-500 mb-1">Daily Loss Limit</div>
              <div className="text-sm font-bold text-red-400">{formatCurrency(dailyLossLimit)}</div>
            </div>
            <div className="bg-[#121721] border border-slate-800 rounded-xl p-4 text-center">
              <div className="text-xs text-slate-500 mb-1">Max Drawdown</div>
              <div className="text-sm font-bold text-red-400">{formatCurrency(maxDrawdown)}</div>
            </div>
            <div className="bg-[#121721] border border-slate-800 rounded-xl p-4 text-center">
              <div className="text-xs text-slate-500 mb-1">Trades</div>
              <div className="text-sm font-bold text-white">{metrics.totalTrades}</div>
            </div>
            <div className="bg-[#121721] border border-slate-800 rounded-xl p-4 text-center">
              <div className="text-xs text-slate-500 mb-1">Win Rate</div>
              <div className="text-sm font-bold text-emerald-400">{metrics.winRate.toFixed(1)}%</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-slate-500">Select an account to view prop firm tracking.</div>
      )}
    </div>
  );
}
