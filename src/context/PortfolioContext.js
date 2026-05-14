import React, { createContext, useState, useEffect } from 'react';
import { getItem, setItem } from '../services/storage';

const STORAGE_KEY = '@portfolio_holdings_v1';

export const PortfolioContext = createContext({
  holdings: [],
  addHolding: () => {},
  removeHolding: () => {},
  updateHolding: () => {},
});

export function PortfolioProvider({ children }) {
  const [holdings, setHoldings] = useState([]);

  useEffect(() => {
    getItem(STORAGE_KEY).then(data => {
      if (data) setHoldings(data);
    });
  }, []);

  const persist = (next) => setItem(STORAGE_KEY, next);

  const addHolding = (holding) => {
    setHoldings(prev => {
      const idx = prev.findIndex(h => h.symbol === holding.symbol);
      const next = idx >= 0
        ? prev.map((h, i) => (i === idx ? holding : h))
        : [...prev, holding];
      persist(next);
      return next;
    });
  };

  const removeHolding = (symbol) => {
    setHoldings(prev => {
      const next = prev.filter(h => h.symbol !== symbol);
      persist(next);
      return next;
    });
  };

  const updateHolding = (symbol, updates) => {
    setHoldings(prev => {
      const next = prev.map(h => (h.symbol === symbol ? { ...h, ...updates } : h));
      persist(next);
      return next;
    });
  };

  return (
    <PortfolioContext.Provider value={{ holdings, addHolding, removeHolding, updateHolding }}>
      {children}
    </PortfolioContext.Provider>
  );
}
