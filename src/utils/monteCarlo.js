export const runMonteCarlo = (trades, iterations = 1000) => {
  const pnls = (trades || []).filter(t => !t.isDeleted).map(t => t.pnl || 0);
  if (pnls.length === 0) return { maxDrawdowns: [], finalEquities: [], avgMaxDD: 0, medianFinal: 0 };

  const maxDrawdowns = [];
  const finalEquities = [];

  for (let i = 0; i < iterations; i++) {
    let equity = 0;
    let peak = 0;
    let maxDD = 0;
    for (let j = 0; j < pnls.length; j++) {
      const idx = Math.floor(Math.random() * pnls.length);
      equity += pnls[idx];
      if (equity > peak) peak = equity;
      const dd = peak - equity;
      if (dd > maxDD) maxDD = dd;
    }
    maxDrawdowns.push(maxDD);
    finalEquities.push(equity);
  }

  maxDrawdowns.sort((a, b) => a - b);
  finalEquities.sort((a, b) => a - b);

  return {
    maxDrawdowns,
    finalEquities,
    avgMaxDD: maxDrawdowns.reduce((a, b) => a + b, 0) / maxDrawdowns.length,
    medianFinal: finalEquities[Math.floor(finalEquities.length / 2)],
    worstDD: maxDrawdowns[Math.floor(maxDrawdowns.length * 0.95)],
    bestFinal: finalEquities[Math.floor(finalEquities.length * 0.95)]
  };
};
