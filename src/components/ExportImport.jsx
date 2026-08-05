import React, { useState } from 'react';
import { db } from '../db/db';

export default function ExportImport({ mode }) {
  const [status, setStatus] = useState('');

  const exportJson = async () => {
    const data = {
      accounts: await db.accounts.toArray(),
      trades: await db.trades.toArray(),
      settings: await db.settings.toArray(),
      goals: await db.goals.toArray(),
      deletedTrades: await db.deletedTrades.toArray()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `khoiban-backup-${new Date().toISOString().split('T')[0]}.json`; a.click();
    URL.revokeObjectURL(url);
    setStatus('Exported JSON');
  };

  const exportCsv = async () => {
    const trades = await db.trades.toArray();
    if (trades.length === 0) { setStatus('No trades to export'); return; }
    const headers = ['tradeId','date','time','symbol','direction','entryPrice','exitPrice','pnl','setup','session'];
    const rows = trades.map(t => [t.tradeId, t.date, t.time, t.symbol, t.direction, t.entryPrice, t.exitPrice, t.pnl, t.setup, t.session].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `trades-${new Date().toISOString().split('T')[0]}.csv`; a.click();
    URL.revokeObjectURL(url);
    setStatus('Exported CSV');
  };

  const importJson = async (file) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (data.accounts) await db.accounts.bulkPut(data.accounts);
      if (data.trades) await db.trades.bulkPut(data.trades);
      if (data.settings) await db.settings.bulkPut(data.settings);
      if (data.goals) await db.goals.bulkPut(data.goals);
      if (data.deletedTrades) await db.deletedTrades.bulkPut(data.deletedTrades);
      setStatus('Import successful. Refresh the app.');
    } catch (err) { setStatus('Import failed: ' + err.message); }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8 pb-24">
      <h1 className="text-2xl font-bold text-white mb-6">{mode === 'export' ? 'Export JSON' : mode === 'exportCsv' ? 'Export CSV' : 'Import JSON'}</h1>
      {mode === 'export' && <button onClick={exportJson} className="px-6 py-3 rounded-lg bg-[#E5B83A] text-[#0B0E14] font-bold hover:bg-[#d4a832]">Download JSON Backup</button>}
      {mode === 'exportCsv' && <button onClick={exportCsv} className="px-6 py-3 rounded-lg bg-[#E5B83A] text-[#0B0E14] font-bold hover:bg-[#d4a832]">Download CSV</button>}
      {mode === 'import' && (
        <div>
          <input type="file" accept=".json" onChange={e => { if (e.target.files[0]) importJson(e.target.files[0]); }} className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-bold file:bg-[#E5B83A] file:text-[#0B0E14] hover:file:bg-[#d4a832]" />
        </div>
      )}
      {status && <p className="mt-4 text-sm text-emerald-400">{status}</p>}
    </div>
  );
}
