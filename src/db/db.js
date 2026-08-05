import Dexie from 'dexie';

export const db = new Dexie('KhoibanTradeHubDB');

db.version(5).stores({
  accounts: '++id, name, createdAt',
  trades: '++id, accountId, tradeId, date, isDeleted, createdAt',
  settings: 'id',
  goals: '++id, createdAt',
  deletedTrades: '++id, originalId, accountId, deletedAt'
}).upgrade(tx => {
  return tx.table('accounts').toCollection().modify(account => {
    if (!account.leverage) account.leverage = 1;
    if (!account.otherDetails) account.otherDetails = '';
    if (!account.pnlCalcMethod) account.pnlCalcMethod = 'Price per Pip';
  });
});

db.on('populate', () => {
  db.settings.add({
    id: 1,
    timezone: 'UTC',
    sessions: [
      { name: 'Asian', start: '00:00', end: '09:00' },
      { name: 'London', start: '08:00', end: '17:00' },
      { name: 'New York', start: '13:00', end: '22:00' }
    ]
  });
});

export const getNextTradeId = async () => {
  const active = await db.trades.toArray();
  const deleted = await db.deletedTrades.toArray();
  const maxActive = active.reduce((m, t) => Math.max(m, t.tradeId || 0), 0);
  const maxDeleted = deleted.reduce((m, t) => Math.max(m, t.originalId || 0), 0);
  return Math.max(maxActive, maxDeleted) + 1;
};

export default db;
