import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../db/db';

export default function AccountManager({ onClose }) {
  const { accounts, loadData, activeAccount, setActiveAccount } = useApp();
  const [mode, setMode] = useState('list');
  const [form, setForm] = useState({
    name: '', broker: '', type: 'Evaluation', balance: 100000,
    leverage: 100, otherDetails: '', pnlCalcMethod: 'Price per Pip',
    pricePerPip: 10, lotSize: 0.01
  });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => { setError(null); }, [mode]);

  const resetForm = () => {
    setForm({ name: '', broker: '', type: 'Evaluation', balance: 100000, leverage: 100, otherDetails: '', pnlCalcMethod: 'Price per Pip', pricePerPip: 10, lotSize: 0.01 });
    setEditId(null); setError(null);
  };

  const openAdd = () => { resetForm(); setMode('add'); };
  const openEdit = (acc) => {
    try {
      setForm({
        name: acc.name || '', broker: acc.broker || '', type: acc.type || 'Evaluation',
        balance: acc.balance || 0, leverage: acc.leverage || 100,
        otherDetails: acc.otherDetails || '', pnlCalcMethod: acc.pnlCalcMethod || 'Price per Pip',
        pricePerPip: acc.pricePerPip || 10, lotSize: acc.lotSize || 0.01
      });
      setEditId(acc.id); setMode('edit');
    } catch (err) { setError('Could not load account.'); }
  };

  const save = async () => {
    try {
      setError(null);
      if (!form.name.trim()) { setError('Account name is required'); return; }
      const payload = {
        name: form.name.trim(), broker: form.broker.trim(), type: form.type,
        balance: Number(form.balance) || 0, leverage: Number(form.leverage) || 1,
        otherDetails: form.otherDetails.trim(), pnlCalcMethod: form.pnlCalcMethod,
        pricePerPip: Number(form.pricePerPip) || 0, lotSize: Number(form.lotSize) || 0
      };
      if (mode === 'edit' && editId) await db.accounts.update(editId, payload);
      else await db.accounts.add({ ...payload, createdAt: new Date().toISOString() });
      await loadData();
      setMode('list'); resetForm();
    } catch (err) { setError('Failed to save account.'); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this account and all its trades?')) return;
    try {
      await db.trades.where({ accountId: id }).delete();
      await db.accounts.delete(id);
      await loadData();
      if (activeAccount?.id === id) setActiveAccount(null);
    } catch (err) { setError('Failed to delete.'); }
  };

  if (mode === 'add' || mode === 'edit') {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
        <div className="bg-[#121721] border border-slate-800 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
          <h2 className="text-xl font-bold text-white mb-4">{mode === 'edit' ? 'Edit Account' : 'Add Account'}</h2>
          {error && <div className="mb-4 p-3 rounded bg-red-900/30 text-red-400 text-sm">{error}</div>}
          <div className="space-y-4">
            <div><label className="block text-xs text-slate-400 mb-1">Account Name *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#E5B83A]" placeholder="e.g. Demo Prop Account" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs text-slate-400 mb-1">Broker / Prop Firm</label><input value={form.broker} onChange={e => setForm({...form, broker: e.target.value})} className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#E5B83A]" placeholder="e.g. FTMO" /></div>
              <div><label className="block text-xs text-slate-400 mb-1">Account Type</label><select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#E5B83A]"><option>Evaluation</option><option>Funded</option><option>Personal</option></select></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs text-slate-400 mb-1">Initial Balance ($)</label><input type="number" value={form.balance} onChange={e => setForm({...form, balance: e.target.value})} className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#E5B83A]" /></div>
              <div><label className="block text-xs text-slate-400 mb-1">Leverage</label><input type="number" value={form.leverage} onChange={e => setForm({...form, leverage: e.target.value})} className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#E5B83A]" /></div>
            </div>
            <div><label className="block text-xs text-slate-400 mb-1">PnL Calculation Method</label><select value={form.pnlCalcMethod} onChange={e => setForm({...form, pnlCalcMethod: e.target.value})} className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#E5B83A]"><option>Price per Pip</option><option>Custom Lot Size</option></select></div>
            {form.pnlCalcMethod === 'Price per Pip' && (
              <div><label className="block text-xs text-slate-400 mb-1">Price per Pip ($)</label><input type="number" step="any" value={form.pricePerPip} onChange={e => setForm({...form, pricePerPip: e.target.value})} className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#E5B83A]" /></div>
            )}
            {form.pnlCalcMethod === 'Custom Lot Size' && (
              <div><label className="block text-xs text-slate-400 mb-1">Lot Size</label><input type="number" step="any" value={form.lotSize} onChange={e => setForm({...form, lotSize: e.target.value})} className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#E5B83A]" /></div>
            )}
            <div><label className="block text-xs text-slate-400 mb-1">Other Details</label><textarea value={form.otherDetails} onChange={e => setForm({...form, otherDetails: e.target.value})} rows={3} className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#E5B83A]" placeholder="Notes about this account..." /></div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={() => { setMode('list'); resetForm(); }} className="px-4 py-2 rounded-lg border border-slate-600 text-slate-300 text-sm hover:bg-[#1a2030]">Cancel</button>
            <button onClick={save} className="px-4 py-2 rounded-lg bg-[#E5B83A] text-[#0B0E14] text-sm font-bold hover:bg-[#d4a832]">Save Account</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
      <div className="bg-[#121721] border border-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Account Manager</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xl">×</button>
        </div>
        {error && <div className="mb-4 p-3 rounded bg-red-900/30 text-red-400 text-sm">{error}</div>}
        <button onClick={openAdd} className="mb-4 px-4 py-2 rounded-lg bg-[#E5B83A] text-[#0B0E14] text-sm font-bold hover:bg-[#d4a832]">+ Add Account</button>
        <div className="space-y-2">
          {accounts.length === 0 && <p className="text-slate-500 text-sm">No accounts yet.</p>}
          {accounts.map(acc => (
            <div key={acc.id} className="flex items-center justify-between bg-[#0B0E14] border border-slate-800 rounded-lg p-3">
              <div>
                <div className="text-white font-medium text-sm">{acc.name} <span className="text-xs text-slate-500 ml-1">({acc.broker || 'No broker'})</span></div>
                <div className="text-xs text-slate-400">Balance: ${Number(acc.balance).toLocaleString()} · Leverage: 1:{acc.leverage || 1} · {acc.pnlCalcMethod} {acc.pnlCalcMethod === 'Price per Pip' ? `($${acc.pricePerPip || 0}/pip)` : `(${acc.lotSize || 0} lots)`}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(acc)} className="px-2 py-1 rounded text-xs text-[#E5B83A] border border-[#E5B83A]/30 hover:bg-[#E5B83A]/10">Edit</button>
                <button onClick={() => remove(acc.id)} className="px-2 py-1 rounded text-xs text-red-400 border border-red-400/30 hover:bg-red-400/10">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
