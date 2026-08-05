import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/helpers';

export default function CalendarHeatmap({ onOpenTrade }) {
  const { trades, activeAccount } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showPercent, setShowPercent] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const dayMap = useMemo(() => {
    const map = {};
    (trades || []).filter(t => !t.isDeleted).forEach(t => {
      if (!map[t.date]) map[t.date] = { trades: [], totalPnL: 0 };
      map[t.date].trades.push(t);
      map[t.date].totalPnL += (t.pnl || 0);
    });
    return map;
  }, [trades]);

  const monthName = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
  const balance = activeAccount?.balance || 100000;

  const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));

  const dayTrades = selectedDate ? (dayMap[selectedDate]?.trades || []) : [];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 pb-24">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">Performance Calendar</h2>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowPercent(!showPercent)} className="text-xs px-3 py-1.5 rounded-lg bg-[#121721] border border-slate-700 text-slate-300 hover:text-white">
            {showPercent ? 'Show $' : 'Show %'}
          </button>
          <button onClick={prevMonth} className="p-2 rounded-lg bg-[#121721] border border-slate-700 text-slate-300 hover:text-white">‹</button>
          <span className="text-white font-medium min-w-[140px] text-center">{monthName}</span>
          <button onClick={nextMonth} className="p-2 rounded-lg bg-[#121721] border border-slate-700 text-slate-300 hover:text-white">›</button>
        </div>
      </div>

      <div className="bg-[#121721] border border-slate-800 rounded-xl p-4">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['SUN','MON','TUE','WED','THU','FRI','SAT'].map(d => <div key={d} className="text-center text-[10px] text-slate-500 font-medium py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} className="aspect-square" />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const data = dayMap[dateStr];
            const hasTrade = !!data && data.trades.length > 0;
            const isProfit = hasTrade && data.totalPnL > 0;
            const isLoss = hasTrade && data.totalPnL < 0;
            const displayVal = showPercent && hasTrade ? ((data.totalPnL / balance) * 100).toFixed(2) + '%' : hasTrade ? formatCurrency(data.totalPnL).replace('$', '+$') : '';
            return (
              <button key={day} onClick={() => setSelectedDate(dateStr)} className={`aspect-square rounded-lg flex flex-col items-center justify-center text-[10px] sm:text-xs transition-colors border ${isProfit ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : isLoss ? 'bg-red-500/15 border-red-500/30 text-red-400' : 'bg-[#0B0E14] border-slate-800 text-slate-500 hover:bg-[#1a2030]'}`}>
                <span className="font-medium">{day}</span>
                {hasTrade && <span className="hidden sm:inline text-[9px] mt-0.5 truncate max-w-full px-1">{displayVal}</span>}
                {hasTrade && <span className="sm:hidden text-[8px] mt-0.5">{data.totalPnL >= 0 ? '+' : ''}{Math.abs(data.totalPnL).toFixed(0)}</span>}
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-center gap-4 mt-4 text-xs text-slate-500">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500/30" /> Profit</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[#0B0E14] border border-slate-800" /> No Trades</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-500/20 border border-red-500/30" /> Loss</span>
        </div>
      </div>

      {selectedDate && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" onClick={() => setSelectedDate(null)}>
          <div className="bg-[#121721] border border-slate-800 rounded-xl w-full max-w-md p-5" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">{selectedDate}</h3>
              <button onClick={() => setSelectedDate(null)} className="text-slate-400 hover:text-white text-xl">×</button>
            </div>
            {dayTrades.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-500 mb-4">No data available for this date or tap to add data.</p>
                <button onClick={() => { setSelectedDate(null); onOpenTrade(selectedDate); }} className="px-4 py-2 rounded-lg bg-[#E5B83A] text-[#0B0E14] text-sm font-bold">Add Trade</button>
              </div>
            ) : (
              <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                {dayTrades.map(t => (
                  <div key={t.id} className="bg-[#0B0E14] border border-slate-800 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-white font-medium text-sm">{t.symbol}</span>
                      <span className={`text-sm font-bold ${(t.pnl||0)>=0?'text-emerald-400':'text-red-400'}`}>{(t.pnl||0)>=0?'+':''}{formatCurrency(t.pnl)}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">{t.direction} · {t.setup || 'No setup'} · {t.time}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
