// src/utils/helpers.js

/**
 * Format a number as currency (USD)
 */
 export function formatCurrency(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
  }).format(amount);
}

/**
* Format a trade ID for consistent display
*/
export function formatTradeId(id) {
  if (!id) return '';
  const strId = String(id);
  if (strId.startsWith('TRD-')) return strId;
  return `TRD-${strId.slice(-6).toUpperCase()}`;
}

/**
* Format a date string or timestamp into a readable format
*/
export function formatDate(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return String(dateInput);
  return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
  });
}

/**
* Calculate win rate percentage
*/
export function calculateWinRate(wins, totalTrades) {
  if (!totalTrades || totalTrades === 0) return '0.0%';
  const rate = (wins / totalTrades) * 100;
  return `${rate.toFixed(1)}%`;
}
