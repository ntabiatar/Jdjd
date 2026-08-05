import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [accounts, setAccounts] = useState(() => {
    const saved = localStorage.getItem('khoiban_accounts');
    return saved ? JSON.parse(saved) : [{ id: 1, name: 'Main Prop Account', balance: 100000, type: 'Prop Firm Challenge' }];
  });

  const [activeAccount, setActiveAccount] = useState(() => {
    const saved = localStorage.getItem('khoiban_active_account');
    return saved ? JSON.parse(saved) : { id: 1, name: 'Main Prop Account', balance: 100000, type: 'Prop Firm Challenge' };
  });

  const [trades, setTrades] = useState(() => {
    const saved = localStorage.getItem('khoiban_trades');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('khoiban_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('khoiban_active_account', JSON.stringify(activeAccount));
  }, [activeAccount]);

  useEffect(() => {
    localStorage.setItem('khoiban_trades', JSON.stringify(trades));
  }, [trades]);

  const addTrade = (tradeData) => {
    const newTrade = {
      ...tradeData,
      id: Date.now().toString(),
      accountId: activeAccount.id,
      isDeleted: false,
    };
    setTrades(prev => [newTrade, ...prev]);
  };

  const deleteTrade = (tradeId) => {
    setTrades(prev => prev.map(t => t.id === tradeId ? { ...t, isDeleted: true } : t));
  };

  return (
    <AppContext.Provider value={{
      accounts,
      setAccounts,
      activeAccount,
      setActiveAccount,
      trades,
      addTrade,
      deleteTrade
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
