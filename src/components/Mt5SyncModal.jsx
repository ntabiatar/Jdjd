import React from 'react';

export default function MT5SyncModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
      <div className="bg-[#121721] border border-slate-800 rounded-xl w-full max-w-md p-6">
        <h2 className="text-xl font-bold text-white mb-4">MT5 Sync</h2>
        <p className="text-sm text-slate-400 mb-4">MT5 synchronization is not yet implemented. You can manually import trades via the Import JSON feature.</p>
        <button onClick={onClose} className="px-4 py-2 rounded-lg bg-[#E5B83A] text-[#0B0E14] text-sm font-bold hover:bg-[#d4a832]">Close</button>
      </div>
    </div>
  );
}
