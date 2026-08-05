import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function DataTools({ mode }) {
  const { trades, accounts, setTrades, setAccounts } = useApp();
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState(null);

  // Export JSON handler
  const handleExportJson = () => {
    const data = { trades, accounts, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `khoiban-trade-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export CSV handler
  const handleExportCsv = () => {
    if (!trades.length) return;
    const headers = ['ID', 'Date', 'Time', 'Symbol', 'Direction', 'Session', 'Setup', 'RiskAmount', 'PnL', 'Notes'];
    const rows = trades.map(t => [
      t.id, t.date, t.time, t.symbol, t.direction, t.session, `"${t.setup || ''}"`, t.riskAmount, t.pnl, `"${(t.notes || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `khoiban-trades-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON handler
  const handleImportJson = (e) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(importText);
      if (parsed.trades && Array.isArray(parsed.trades)) {
        setTrades(parsed.trades);
      }
      if (parsed.accounts && Array.isArray(parsed.accounts)) {
        setAccounts(parsed.accounts);
      }
      setImportStatus({ success: true, message: 'Data successfully imported and synchronized!' });
    } catch (err) {
      setImportStatus({ success: false, message: 'Invalid JSON format. Please verify your backup file.' });
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="bg-[#121721] border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h1 className="text-lg font-bold text-white mb-2">
          {mode === 'export' && 'Export Data (JSON)'}
          {mode === 'exportCsv' && 'Export Trades (CSV)'}
          {mode === 'import' && 'Import Data (JSON)'}
        </h1>
        <p className="text-xs text-slate-400 mb-6">
          {mode === 'export' && 'Download a complete JSON backup of all your accounts and trade history.'}
          {mode === 'exportCsv' && 'Export your trade logs into standard CSV format for spreadsheet analysis.'}
          {mode === 'import' && 'Restore your trades and accounts by pasting a valid Khoiban JSON backup string.'}
        </p>

        {mode === 'export' && (
          <button
            onClick={handleExportJson}
            className="px-5 py-2.5 rounded-xl bg-[#E5B83A] text-[#0B0E14] text-xs font-bold hover:bg-[#d4a832] transition"
          >
            Download JSON Backup
          </button>
        )}

        {mode === 'exportCsv' && (
          <button
            onClick={handleExportCsv}
            className="px-5 py-2.5 rounded-xl bg-[#E5B83A] text-[#0B0E14] text-xs font-bold hover:bg-[#d4a832] transition"
          >
            Download CSV Report
          </button>
        )}

        {mode === 'import' && (
          <form onSubmit={handleImportJson} className="space-y-4">
            <textarea
              rows="8"
              placeholder="Paste JSON backup content here..."
              value={importText}
              onChange={e => setImportText(e.target.value)}
              className="w-full bg-[#0B0E14] border border-slate-700 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-[#E5B83A]"
              required
            />
            {importStatus && (
              <div className={`p-3 rounded-xl text-xs font-semibold ${importStatus.success ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/10 text-red-400 border border-red-500/30'}`}>
                {importStatus.message}
              </div>
            )}
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#E5B83A] text-[#0B0E14] text-xs font-bold hover:bg-[#d4a832] transition"
            >
              Import & Overwrite State
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
