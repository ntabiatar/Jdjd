import React from 'react';

export default function Toast({ toasts, removeToast }) {
  if (!toasts || toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[70] space-y-2">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white transition-all transform translate-x-0 ${
            t.type === 'error' ? 'bg-red-600' : t.type === 'success' ? 'bg-emerald-600' : 'bg-[#121721] border border-slate-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <span>{t.message}</span>
            <button onClick={() => removeToast(t.id)} className="ml-2 text-white/70 hover:text-white">×</button>
          </div>
        </div>
      ))}
    </div>
  );
}
