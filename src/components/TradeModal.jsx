import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const INSTRUMENTS = ['Gold', 'US100', 'US30', 'EURUSD', 'GBPUSD', 'BTCUSD'];
const SESSIONS = ['London', 'New York', 'Asian', 'Overlap'];
const SETUP_TYPES = ['Break & Retest', 'Trend Continuation', 'Support/Resistance Rejection', 'Liquidity Sweep', 'Opening Range Breakout'];
const EMOTIONS_LIST = ['Confident', 'Disciplined', 'Patient', 'Focused', 'Fearful', 'Greedy', 'Anxious', 'FOMO'];
const MISTAKES_LIST = ['Revenge Trading', 'Overleveraged', 'Early Exit', 'Moved Stop', 'Chasing Price', 'None'];

export default function TradeModal({ isOpen, onClose, prefilledDate }) {
  const { addTrade, activeAccount } = useApp();

  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    time: '08:30',
    symbol: 'Gold',
    direction: 'Buy',
    session: 'London',
    setup: 'Break & Retest',
    riskAmount: '',
    pnl: '',
    preEmotions: [],
    duringEmotions: [],
    mistakeTags: [],
    notes: ''
  });

  // Sync prefilled date if provided from the calendar heatmap
  useEffect(() => {
    if (prefilledDate) {
      setForm(prev => ({ ...prev, date: prefilledDate }));
    }
  }, [prefilledDate]);

  if (!isOpen) return null;

  const toggleTag = (field, item) => {
    setForm(prev => {
      const list = prev[field];
      if (list.includes(item)) {
        return { ...prev, [field]: list.filter(i => i !== item) };
      } else {
        return { ...prev, [field]: [...list, item] };
      }
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.pnl || !form.riskAmount) return;

    addTrade({
      ...form,
      riskAmount: Number(form.riskAmount),
      pnl: Number(form.pnl),
      accountId: activeAccount?.id
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-[#121721] border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E5B83A]" />
              Log Trade Entry
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Account: <strong className="text-white font-mono">{activeAccount?.name || 'Default'}</strong>
            </p>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xl p-1 rounded-lg hover:bg-slate-800 transition"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Row 1: Date, Time, Symbol, Direction */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Date</label>
              <input 
                type="date" 
                value={form.date} 
                onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5B83A] font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Time</label>
              <input 
                type="time" 
                value={form.time} 
                onChange={e => setForm({ ...form, time: e.target.value })}
                className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5B83A] font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Instrument</label>
              <select 
                value={form.symbol} 
                onChange={e => setForm({ ...form, symbol: e.target.value })}
                className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5B83A]"
              >
                {INSTRUMENTS.map(ins => <option key={ins} value={ins}>{ins}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Direction</label>
              <div className="grid grid-cols-2 gap-1 bg-[#0B0E14] p-1 rounded-lg border border-slate-700">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, direction: 'Buy' })}
                  className={`py-1 text-xs rounded font-bold transition ${form.direction === 'Buy' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                >
                  Buy
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, direction: 'Sell' })}
                  className={`py-1 text-xs rounded font-bold transition ${form.direction === 'Sell' ? 'bg-red-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                >
                  Sell
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: Session, Setup, Risk, PnL */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Session</label>
              <select 
                value={form.session} 
                onChange={e => setForm({ ...form, session: e.target.value })}
                className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5B83A]"
              >
                {SESSIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Setup Type</label>
              <select 
                value={form.setup} 
                onChange={e => setForm({ ...form, setup: e.target.value })}
                className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5B83A]"
              >
                {SETUP_TYPES.map(st => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Risk Amount ($)</label>
              <input 
                type="number" 
                step="any"
                placeholder="0.00" 
                value={form.riskAmount} 
                onChange={e => setForm({ ...form, riskAmount: e.target.value })}
                className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5B83A] font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Net PnL ($)</label>
              <input 
                type="number" 
                step="any"
                placeholder="+/- 0.00" 
                value={form.pnl} 
                onChange={e => setForm({ ...form, pnl: e.target.value })}
                className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5B83A] font-mono"
                required
              />
            </div>
          </div>

          {/* Row 3: Pre-Execution Emotions */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">Pre-Execution Emotions</label>
            <div className="flex flex-wrap gap-1.5">
              {EMOTIONS_LIST.map(emo => {
                const active = form.preEmotions.includes(emo);
                return (
                  <button
                    key={emo}
                    type="button"
                    onClick={() => toggleTag('preEmotions', emo)}
                    className={`px-2.5 py-1 rounded-lg text-xs transition border ${active ? 'bg-[#E5B83A]/20 border-[#E5B83A] text-[#E5B83A] font-semibold' : 'bg-[#0B0E14] border-slate-800 text-slate-400 hover:border-slate-700'}`}
                  >
                    {emo}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 4: Mistake Tags */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">Mistake & Discipline Tags</label>
            <div className="flex flex-wrap gap-1.5">
              {MISTAKES_LIST.map(mistake => {
                const active = form.mistakeTags.includes(mistake);
                return (
                  <button
                    key={mistake}
                    type="button"
                    onClick={() => toggleTag('mistakeTags', mistake)}
                    className={`px-2.5 py-1 rounded-lg text-xs transition border ${active ? 'bg-red-500/20 border-red-500/50 text-red-400 font-semibold' : 'bg-[#0B0E14] border-slate-800 text-slate-400 hover:border-slate-700'}`}
                  >
                    {mistake}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 5: Notes */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Execution Notes / Context</label>
            <textarea 
              rows="2"
              placeholder="Reflections on market structure, execution quality, or mental state..."
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#E5B83A]"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#E5B83A] text-[#0B0E14] text-xs font-bold hover:bg-[#d4a832] transition shadow-lg shadow-[#E5B83A]/10"
            >
              Save Trade Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
