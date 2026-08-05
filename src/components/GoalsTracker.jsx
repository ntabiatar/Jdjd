import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../db/db';

export default function GoalsTracker() {
  const { goals, setGoals } = useApp();
  const [items, setItems] = useState([]);
  const [newGoal, setNewGoal] = useState('');

  useEffect(() => {
    db.goals.toArray().then(setItems);
  }, []);

  const addGoal = async () => {
    if (!newGoal.trim()) return;
    await db.goals.add({ text: newGoal.trim(), completed: false, createdAt: new Date().toISOString() });
    setNewGoal('');
    db.goals.toArray().then(setItems);
  };

  const toggle = async (id, completed) => {
    await db.goals.update(id, { completed: !completed });
    db.goals.toArray().then(setItems);
  };

  const remove = async (id) => {
    await db.goals.delete(id);
    db.goals.toArray().then(setItems);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 pb-24">
      <h1 className="text-2xl font-bold text-white mb-6">Goals & Milestones</h1>
      <div className="flex gap-2 mb-6">
        <input value={newGoal} onChange={e => setNewGoal(e.target.value)} onKeyDown={e => e.key === 'Enter' && addGoal()} placeholder="Add a trading goal..." className="flex-1 bg-[#121721] border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#E5B83A]" />
        <button onClick={addGoal} className="px-4 py-2 rounded-lg bg-[#E5B83A] text-[#0B0E14] font-bold text-sm hover:bg-[#d4a832]">Add</button>
      </div>
      <div className="space-y-2">
        {items.length === 0 && <p className="text-slate-500 text-sm">No goals yet. Add your first milestone.</p>}
        {items.map(g => (
          <div key={g.id} className={`flex items-center gap-3 bg-[#121721] border border-slate-800 rounded-lg p-3 ${g.completed ? 'opacity-60' : ''}`}>
            <button onClick={() => toggle(g.id, g.completed)} className={`w-5 h-5 rounded border ${g.completed ? 'bg-emerald-500 border-emerald-500' : 'border-slate-600'}`}>{g.completed && '✓'}</button>
            <span className={`flex-1 text-sm ${g.completed ? 'line-through text-slate-500' : 'text-white'}`}>{g.text}</span>
            <button onClick={() => remove(g.id)} className="text-xs text-red-400 hover:text-red-300">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
