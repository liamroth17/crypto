import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { stocksBySymbol, marketIndices } from '../data/mockStocks';
import { tickPrice, tickIndex } from '../services/realtimeService';

const RealtimeContext = createContext(null);

export function RealtimeProvider({ children }) {
  const [stocks, setStocks] = useState(() => ({ ...stocksBySymbol }));
  const [indices, setIndices] = useState([...marketIndices]);
  const [priceFlash, setPriceFlash] = useState({});
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const prevPricesRef = useRef({});

  useEffect(() => {
    Object.values(stocksBySymbol).forEach(s => {
      prevPricesRef.current[s.symbol] = s.price;
    });

    const interval = setInterval(() => {
      const flash = {};

      setStocks(prev => {
        const next = { ...prev };
        const syms = Object.keys(next);
        const count = Math.ceil(syms.length * 0.3);
        const batch = [...syms].sort(() => Math.random() - 0.5).slice(0, count);

        batch.forEach(sym => {
          const ticked = tickPrice(next[sym]);
          if (ticked.price !== prevPricesRef.current[sym]) {
            flash[sym] = ticked.price > prevPricesRef.current[sym] ? 'up' : 'down';
            prevPricesRef.current[sym] = ticked.price;
          }
          next[sym] = ticked;
        });

        return next;
      });

      setIndices(prev => prev.map(tickIndex));
      setPriceFlash(flash);
      setLastUpdated(new Date());
      setTimeout(() => setPriceFlash({}), 700);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <RealtimeContext.Provider value={{ stocks, indices, priceFlash, lastUpdated }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  return useContext(RealtimeContext);
}
