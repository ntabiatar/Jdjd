import React from 'react';

export default function EmptyState({ onRecord }) {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
      <div className="text-6xl mb-4">ðŸ“ˆ</div>
      <h2 className="text-xl font-bold text-white mb-2">No Trades Recorded</h2>
      <p className="text-slate-400 mb-6 max-w-sm">Your trading journal is empty. Add your first trade to start tracking performance metrics and building your equity curve.</p>
      <button onClick={onRecord} className="px-6 py-3 rounded-lg bg-[#E5B83A] text-[#0B0E14] font-bold hover:bg-[#d4a832]">Record First Trade</button>
    </div>
  );
}
