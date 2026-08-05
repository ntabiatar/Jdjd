import { calcAutoPnL } from './helpers';

export const safeDiv = (num, den, fallback = 0) => {
  if (!den || Number(den) === 0) return fallback;
  return num / den;
};

export const computeMetrics = (trades, account) => {
  const list = (trades || []).filter(t => !t.isDeleted);
  const wins = list.filter(t => (t.pnl || 0) > 0);
  const losses = list.filter(t => (t.pnl || 0) < 0);
  const winCount = wins.length;
  const lossCount = losses.length;
  const totalTrades = list.length;

  const totalProfit = wins.reduce((s, t) => s + (t.pnl || 0), 0);
  const totalLoss = Math.abs(losses.reduce((s, t) => s + (t.pnl || 0), 0));
  const netPnL = list.reduce((s, t) => s + (t.pnl || 0), 0);

  const winRate = totalTrades > 0 ? (winCount / totalTrades) * 100 : 0;
  const profitFactor = safeDiv(totalProfit, totalLoss, totalProfit > 0 ? totalProfit : 0);
  const avgWin = winCount > 0 ? totalProfit / winCount : 0;
  const avgLoss = lossCount > 0 ? totalLoss / lossCount : 0;
  const bestTrade = list.length > 0 ? Math.max(...list.map(t => t.pnl || 0)) : 0;
  const worstTrade = list.length > 0 ? Math.min(...list.map(t => t.pnl || 0)) : 0;

  const expectancy = totalTrades > 0 ? safeDiv(netPnL, totalTrades, 0) : 0;
  const avgTrade = totalTrades > 0 ? netPnL / totalTrades : 0;

  const balance = account?.balance || 100000;
  const gainToPnL = safeDiv(totalProfit, Math.abs(netPnL), 0);
  const netYield = safeDiv(netPnL, balance, 0) * 100;

  // Sharpe-ish (simplified)
  const returns = list.map(t => t.pnl || 0);
  const mean = returns.length > 0 ? returns.reduce((a, b) => a + b, 0) / returns.length : 0;
  const variance = returns.length > 0 ? returns.reduce((s, r) => s + Math.pow(r - mean, 2), 0) / returns.length : 0;
  const stdDev = Math.sqrt(variance);
  const sharpe = stdDev > 0 ? mean / stdDev : 0;

  return {
    totalTrades, winCount, lossCount, winRate,
    totalProfit, totalLoss, netPnL,
    profitFactor, avgWin, avgLoss, bestTrade, worstTrade,
    expectancy, avgTrade, gainToPnL, netYield, sharpe,
    balance
  };
};

export const computeSetupPerformance = (trades) => {
  const map = {};
  (trades || []).filter(t => !t.isDeleted).forEach(t => {
    const setup = t.setup || 'Unspecified';
    if (!map[setup]) map[setup] = { trades: 0, wins: 0, totalPnL: 0, totalR: 0 };
    map[setup].trades += 1;
    if ((t.pnl || 0) > 0) map[setup].wins += 1;
    map[setup].totalPnL += (t.pnl || 0);
    map[setup].totalR += Number(t.rr || 0);
  });
  return Object.entries(map).map(([setup, d]) => ({
    setup,
    trades: d.trades,
    winRate: d.trades > 0 ? (d.wins / d.trades) * 100 : 0,
    totalPnL: d.totalPnL,
    avgRR: d.trades > 0 ? d.totalR / d.trades : 0
  }));
};

export const computeEquityCurve = (trades, initialBalance) => {
  let equity = Number(initialBalance) || 100000;
  const sorted = [...(trades || [])]
    .filter(t => !t.isDeleted)
    .sort((a, b) => new Date(a.date + 'T' + (a.time || '00:00')) - new Date(b.date + 'T' + (b.time || '00:00')));
  return sorted.map(t => {
    equity += (t.pnl || 0);
    return { date: t.date, time: t.time, equity, pnl: t.pnl || 0 };
  });
};

export const computeRMultiple = (trades) => {
  return (trades || []).filter(t => !t.isDeleted).map(t => {
    const risk = Number(t.riskUsd) || 1;
    return risk !== 0 ? (t.pnl || 0) / risk : 0;
  });
};

export const computeSQN = (trades) => {
  const rMultiples = computeRMultiple(trades);
  if (rMultiples.length < 2) return 0;
  const mean = rMultiples.reduce((a, b) => a + b, 0) / rMultiples.length;
  const variance = rMultiples.reduce((s, r) => s + Math.pow(r - mean, 2), 0) / rMultiples.length;
  const std = Math.sqrt(variance);
  if (std === 0) return 0;
  return (mean / std) * Math.sqrt(rMultiples.length);
};

export const computeExpectancy = (trades) => {
  const list = (trades || []).filter(t => !t.isDeleted);
  if (list.length === 0) return 0;
  return list.reduce((s, t) => s + (t.pnl || 0), 0) / list.length;
};

export const computeMaxConsecutiveLosses = (trades) => {
  let maxStreak = 0;
  let current = 0;
  (trades || []).filter(t => !t.isDeleted).forEach(t => {
    if ((t.pnl || 0) < 0) {
      current += 1;
      maxStreak = Math.max(maxStreak, current);
    } else {
      current = 0;
    }
  });
  return maxStreak;
};

export const computeSkewness = (trades) => {
  const list = (trades || []).filter(t => !t.isDeleted).map(t => t.pnl || 0);
  if (list.length < 3) return 0;
  const n = list.length;
  const mean = list.reduce((a, b) => a + b, 0) / n;
  const m3 = list.reduce((s, v) => s + Math.pow(v - mean, 3), 0) / n;
  const m2 = list.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / n;
  if (m2 === 0) return 0;
  return m3 / Math.pow(m2, 1.5);
};
