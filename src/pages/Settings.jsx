import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../db/db';

export default function Settings() {
  const { settings, setSettings } = useApp();
  const [timezone, setTimezone] = useState('UTC');
  const [sessions, setSessions] = useState([{ name: 'Asian', start: '00:00', end: '09:00' }, { name: 'London', start: '08:00', end: '17:00' }, { name: 'New York', start: '13:00', end: '22:00' }]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings) {
      setTimezone(settings.timezone || 'UTC');
      if (settings.sessions && settings.sessions.length > 0) setSessions(settings.sessions);
    }
  }, [settings]);

  const updateSession = (i, field, value) => { const n = [...sessions]; n[i] = { ...n[i], [field]: value }; setSessions(n); };
  const addSession = () => setSessions([...sessions, { name: 'Custom', start: '00:00', end: '00:00' }]);
  const removeSession = (i) => { if (sessions.length <= 1) return; setSessions(sessions.filter((_, idx) => idx !== i)); };

  const save = async () => {
    try { const p = { id: 1, timezone, sessions }; await db.settings.put(p); setSettings(p); setSaved(true); setTimeout(() => setSaved(false), 2000); }
    catch (err) { alert('Failed to save settings'); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-24">
      <h1 className="text-2xl font-bold text-white mb-6">Settings</h1>
      <div className="space-y-6">
        <div className="bg-[#121721] border border-slate-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Timezone</h2>
          <label className="block text-sm text-slate-400 mb-2">User Timezone</label>
          <select value={timezone} onChange={e => setTimezone(e.target.value)} className="w-full md:w-64 bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-[#E5B83A]">
            <option value="UTC">UTC</option><option value="America/New_York">America/New_York</option><option value="Europe/London">Europe/London</option><option value="Asia/Tokyo">Asia/Tokyo</option><option value="Australia/Sydney">Australia/Sydney</option><option value="Africa/Johannesburg">Africa/Johannesburg</option>
          </select>
        </div>
        <div className="bg-[#121721] border border-slate-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Trading Session Windows</h2>
          <p className="text-sm text-slate-400 mb-4">Define market sessions. Entry times will be auto-mapped to these windows when adding trades.</p>
          <div className="space-y-3">
            {sessions.map((s, i) => (
              <div key={i} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-[#0B0E14] rounded-lg p-3 border border-slate-800">
                <input value={s.name} onChange={e => updateSession(i, 'name', e.target.value)} className="bg-transparent border border-slate-700 rounded px-2 py-1 text-sm text-white w-full sm:w-32 focus:outline-none focus:border-[#E5B83A]" placeholder="Session name" />
                <div className="flex items-center gap-2 w-full sm:w-auto"><span className="text-xs text-slate-500">Start</span><input type="time" value={s.start} onChange={e => updateSession(i, 'start', e.target.value)} className="bg-transparent border border-slate-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-[#E5B83A]" /></div>
                <div className="flex items-center gap-2 w-full sm:w-auto"><span className="text-xs text-slate-500">End</span><input type="time" value={s.end} onChange={e => updateSession(i, 'end', e.target.value)} className="bg-transparent border border-slate-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-[#E5B83A]" /></div>
                <button onClick={() => removeSession(i)} className="text-red-400 text-xs hover:text-red-300 px-2 py-1 disabled:opacity-30" disabled={sessions.length <= 1}>Remove</button>
              </div>
            ))}
          </div>
          <button onClick={addSession} className="mt-3 text-sm text-[#E5B83A] hover:text-[#d4a832] font-medium">+ Add Session</button>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={save} className="px-6 py-2.5 rounded-lg bg-[#E5B83A] text-[#0B0E14] font-bold text-sm hover:bg-[#d4a832] transition-colors">Save Settings</button>
          {saved && <span className="text-sm text-emerald-400">Saved successfully</span>}
        </div>
      </div>
    </div>
  );
}
