import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';

export default function PsychologyDashboard() {
  const { trades } = useApp();

  const stats = useMemo(() => {
    const list = (trades || []).filter(t => !t.isDeleted);
    const wins = list.filter(t => (t.pnl || 0) > 0);
    const losses = list.filter(t => (t.pnl || 0) < 0);

    const countEmotions = (arr, field) => {
      const map = {};
      arr.forEach(t => {
        (t[field] || []).forEach(e => { map[e] = (map[e] || 0) + 1; });
      });
      return map;
    };

    const winPre = countEmotions(wins, 'preEmotions');
    const lossPre = countEmotions(losses, 'preEmotions');
    const winDuring = countEmotions(wins, 'duringEmotions');
    const lossDuring = countEmotions(losses, 'duringEmotions');

    const allEmotions = Array.from(new Set([...Object.keys(winPre), ...Object.keys(lossPre), ...Object.keys(winDuring), ...Object.keys(lossDuring)]));

    const revengeCount = list.filter(t => (t.mistakeTags || []).includes('Revenge Trading')).length;
    const overlevCount = list.filter(t => (t.mistakeTags || []).includes('Overleveraged')).length;
    const earlyExitCount = list.filter(t => (t.mistakeTags || []).includes('Early Exit')).length;
    const moveStopCount = list.filter(t => (t.mistakeTags || []).includes('Moved Stop')).length;

    return { winPre, lossPre, winDuring, lossDuring, allEmotions, wins: wins.length, losses: losses.length, revengeCount, overlevCount, earlyExitCount, moveStopCount };
  }, [trades]);

  const maxVal = Math.max(...stats.allEmotions.map(e => Math.max(stats.winPre[e] || 0, stats.lossPre[e] || 0, stats.winDuring[e] || 0, stats.lossDuring[e] || 0)), 1);

  const HexPoint = ({ angle, radius, label, winVal, lossVal }) => {
    const x = 50 + radius * Math.cos(angle);
    const y = 50 + radius * Math.sin(angle);
    return (
      <g>
        <circle cx={x} cy={y} r="3" fill="#E5B83A" />
        <text x={x} y={y - 8} textAnchor="middle" fill="#94a3b8" fontSize="8">{label}</text>
        <text x={x} y={y + 12} textAnchor="middle" fill={winVal > lossVal ? '#34d399' : '#f87171'} fontSize="8">W:{winVal} L:{lossVal}</text>
      </g>
    );
  };

  const emotions = ['Confident','Disciplined','Patient','Focused','Fearful','Greedy'];
  const angles = emotions.map((_, i) => (Math.PI * 2 * i) / emotions.length - Math.PI / 2);

  const consistencyScore = stats.wins + stats.losses > 0 ? Math.round((stats.wins / (stats.wins + stats.losses)) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pb-24">
      <h1 className="text-2xl font-bold text-white mb-6">Psychology & Behavior</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#121721] border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">Mindset Hexagon (Winners vs Losers)</h3>
          <div className="flex justify-center">
            <svg viewBox="0 0 100 100" className="w-64 h-64">
              <polygon points={angles.map(a => `${50 + 35 * Math.cos(a)},${50 + 35 * Math.sin(a)}`).join(' ')} fill="rgba(229,184,58,0.05)" stroke="#E5B83A" strokeWidth="0.5" />
              <polygon points={angles.map(a => `${50 + 25 * Math.cos(a)},${50 + 25 * Math.sin(a)}`).join(' ')} fill="rgba(52,211,153,0.05)" stroke="#34d399" strokeWidth="0.5" />
              {emotions.map((e, i) => (
                <HexPoint key={e} angle={angles[i]} radius={35} label={e} winVal={stats.winPre[e] || 0} lossVal={stats.lossPre[e] || 0} />
              ))}
            </svg>
          </div>
          <div className="flex justify-center gap-4 mt-2 text-xs">
            <span className="text-emerald-400">● Winners</span>
            <span className="text-red-400">● Losers</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-[#121721] border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-white mb-3">Risk Shield & Consistency</h3>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full border-4 border-[#E5B83A] flex items-center justify-center">
                <span className="text-xl font-bold text-white">{consistencyScore}</span>
              </div>
              <div>
                <div className="text-sm text-slate-300">Consistency Score</div>
                <div className="text-xs text-slate-500">Based on win rate & discipline tags</div>
              </div>
            </div>
          </div>

          <div className="bg-[#121721] border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-white mb-3">Behavioral Diagnostics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">Revenge Trading Incidents</span><span className={stats.revengeCount > 0 ? 'text-red-400 font-bold' : 'text-emerald-400'}>{stats.revengeCount}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Overleveraged Trades</span><span className={stats.overlevCount > 0 ? 'text-red-400 font-bold' : 'text-emerald-400'}>{stats.overlevCount}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Profit Clipping (Early Exits)</span><span className={stats.earlyExitCount > 0 ? 'text-yellow-400 font-bold' : 'text-emerald-400'}>{stats.earlyExitCount}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Moved Stop / Tempering</span><span className={stats.moveStopCount > 0 ? 'text-red-400 font-bold' : 'text-emerald-400'}>{stats.moveStopCount}</span></div>
            </div>
          </div>

          <div className="bg-[#121721] border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-white mb-3">Actionable Feedback</h3>
            <div className="space-y-2 text-sm text-slate-300">
              <p><span className="text-[#E5B83A]">Trend:</span> {stats.revengeCount > 2 ? 'Leaning toward emotional trading. Take breaks after losses.' : stats.wins > stats.losses ? 'Disciplined approach detected. Keep journaling.' : 'Focus on pre-trade conviction and plan adherence.'}</p>
              <p><span className="text-[#E5B83A]">Improve:</span> {stats.earlyExitCount > 2 ? 'Set profit targets and let trades run to plan.' : 'Continue reviewing setups with highest win rates.'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
