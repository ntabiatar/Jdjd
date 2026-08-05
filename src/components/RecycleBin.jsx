import React, { useState, useEffect } from 'react';
import { db } from '../db/db';
import { formatCurrency, formatTradeId } from '../utils/helpers';

export default function RecycleBin({ onRestore }) {
  const [deleted, setDeleted] = useState([]);

  const load = async () => {
    const items = await db.deletedTrades.toArray();
    setDeleted(items);
  };

  useEffect(() => { load(); }, []);

  const restore = async (item) => {
    const { originalId, deletedAt, id, ...tradeData } = item;
    await db.trades.add({ ...tradeData, tradeId: originalId, isDeleted: false });
    await db.deletedTrades.delete(item.id);
    await load();
    if (onRestore) onRestore();
  };

  const permanentDelete = async (id) => {
    if (!window.confirm('Permanently delete this trade?')) return;
    await db.deletedTrades.delete(id);
    await load();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-24">
      <h1 className="text-2xl font-bold text-white mb-6">Recycle Bin</h1>
      {deleted.length === 0 ? (
        <p className="text-slate-500">No deleted trades.</p>
      ) : (
        <div className="space-y-2">
          {deleted.map(item => (
            <div key={item.id} className="flex items-center justify-between bg-[#121721] border border-slate-800 rounded-lg p-3">
              <div>
                <div className="text-white text-sm font-medium">{formatTradeId(item.originalId)} · {item.symbol}</div>
                <div className="text-xs text-slate-500">{item.date} · {item.setup || 'No setup'} · PnL: {formatCurrency(item.pnl)}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => restore(item)} className="px-3 py-1.5 rounded text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20">Restore</button>
                <button onClick={() => permanentDelete(item.id)} className="px-3 py-1.5 rounded text-xs bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
