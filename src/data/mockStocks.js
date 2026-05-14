export const marketIndices = [
  { symbol: 'SPX', name: 'S&P 500', price: 5842.47, change: 23.15, changePercent: 0.40 },
  { symbol: 'NDX', name: 'NASDAQ', price: 18463.20, change: -45.30, changePercent: -0.25 },
  { symbol: 'DJI', name: 'DOW', price: 43127.83, change: 156.78, changePercent: 0.36 },
  { symbol: 'RUT', name: 'Russell 2K', price: 2043.15, change: -8.34, changePercent: -0.41 },
];

export const keyMetrics = [
  { name: 'VIX', value: '18.34', change: '-0.82' },
  { name: '10Y Yield', value: '4.28%', change: '+0.03' },
  { name: 'DXY', value: '104.23', change: '+0.15' },
  { name: 'WTI Oil', value: '$78.45', change: '-1.23' },
  { name: 'Gold', value: '$3,285', change: '+12.50' },
  { name: 'BTC', value: '$103,450', change: '+2,340' },
];

export const stocksBySymbol = {
  // Technology
  AAPL:  { symbol: 'AAPL',  name: 'Apple Inc.',       price: 215.43, change: 2.15,   changePercent: 1.01,  marketCap: 3280e9, sector: 'Technology',            volume: '52.3M' },
  MSFT:  { symbol: 'MSFT',  name: 'Microsoft',        price: 428.72, change: -1.83,  changePercent: -0.43, marketCap: 3190e9, sector: 'Technology',            volume: '18.7M' },
  NVDA:  { symbol: 'NVDA',  name: 'NVIDIA',           price: 138.24, change: 4.56,   changePercent: 3.41,  marketCap: 3380e9, sector: 'Technology',            volume: '312M'  },
  GOOGL: { symbol: 'GOOGL', name: 'Alphabet',         price: 189.34, change: 0.87,   changePercent: 0.46,  marketCap: 2350e9, sector: 'Technology',            volume: '24.1M' },
  META:  { symbol: 'META',  name: 'Meta Platforms',   price: 612.50, change: 8.23,   changePercent: 1.36,  marketCap: 1550e9, sector: 'Technology',            volume: '15.2M' },
  AVGO:  { symbol: 'AVGO',  name: 'Broadcom',         price: 213.45, change: -2.34,  changePercent: -1.08, marketCap: 1000e9, sector: 'Technology',            volume: '8.4M'  },
  TSM:   { symbol: 'TSM',   name: 'TSMC',             price: 189.67, change: 3.21,   changePercent: 1.72,  marketCap: 982e9,  sector: 'Technology',            volume: '11.3M' },
  ORCL:  { symbol: 'ORCL',  name: 'Oracle',           price: 148.23, change: 1.23,   changePercent: 0.84,  marketCap: 407e9,  sector: 'Technology',            volume: '9.7M'  },
  AMD:   { symbol: 'AMD',   name: 'AMD',              price: 165.43, change: 5.67,   changePercent: 3.55,  marketCap: 268e9,  sector: 'Technology',            volume: '48.2M' },
  INTC:  { symbol: 'INTC',  name: 'Intel',            price: 21.34,  change: -0.43,  changePercent: -1.98, marketCap: 91e9,   sector: 'Technology',            volume: '32.1M' },
  // Consumer Discretionary
  AMZN:  { symbol: 'AMZN',  name: 'Amazon',           price: 214.53, change: 1.87,   changePercent: 0.88,  marketCap: 2270e9, sector: 'Consumer Disc.',        volume: '38.9M' },
  TSLA:  { symbol: 'TSLA',  name: 'Tesla',            price: 280.45, change: -8.23,  changePercent: -2.85, marketCap: 897e9,  sector: 'Consumer Disc.',        volume: '98.4M' },
  HD:    { symbol: 'HD',    name: 'Home Depot',       price: 378.90, change: 2.34,   changePercent: 0.62,  marketCap: 376e9,  sector: 'Consumer Disc.',        volume: '4.1M'  },
  MCD:   { symbol: 'MCD',   name: "McDonald's",       price: 298.45, change: -1.12,  changePercent: -0.37, marketCap: 214e9,  sector: 'Consumer Disc.',        volume: '3.2M'  },
  NKE:   { symbol: 'NKE',   name: 'Nike',             price: 72.34,  change: -1.45,  changePercent: -1.97, marketCap: 109e9,  sector: 'Consumer Disc.',        volume: '8.7M'  },
  // Financials
  'BRK.B': { symbol: 'BRK.B', name: 'Berkshire B',   price: 492.30, change: 3.45,   changePercent: 0.71,  marketCap: 1080e9, sector: 'Financials',           volume: '3.4M'  },
  JPM:   { symbol: 'JPM',   name: 'JPMorgan Chase',   price: 248.75, change: 1.23,   changePercent: 0.50,  marketCap: 706e9,  sector: 'Financials',           volume: '7.8M'  },
  V:     { symbol: 'V',     name: 'Visa',             price: 342.18, change: 2.67,   changePercent: 0.79,  marketCap: 689e9,  sector: 'Financials',           volume: '5.9M'  },
  MA:    { symbol: 'MA',    name: 'Mastercard',       price: 498.34, change: 3.12,   changePercent: 0.63,  marketCap: 449e9,  sector: 'Financials',           volume: '4.2M'  },
  BAC:   { symbol: 'BAC',   name: 'Bank of America',  price: 43.21,  change: -0.34,  changePercent: -0.78, marketCap: 331e9,  sector: 'Financials',           volume: '28.4M' },
  GS:    { symbol: 'GS',    name: 'Goldman Sachs',    price: 578.43, change: 4.23,   changePercent: 0.74,  marketCap: 187e9,  sector: 'Financials',           volume: '2.1M'  },
  // Healthcare
  LLY:   { symbol: 'LLY',   name: 'Eli Lilly',        price: 712.34, change: -5.67,  changePercent: -0.79, marketCap: 677e9,  sector: 'Healthcare',           volume: '3.8M'  },
  UNH:   { symbol: 'UNH',   name: 'UnitedHealth',     price: 512.45, change: -12.34, changePercent: -2.35, marketCap: 476e9,  sector: 'Healthcare',           volume: '4.5M'  },
  JNJ:   { symbol: 'JNJ',   name: 'Johnson & Johnson',price: 157.23, change: 0.56,   changePercent: 0.36,  marketCap: 380e9,  sector: 'Healthcare',           volume: '6.7M'  },
  ABBV:  { symbol: 'ABBV',  name: 'AbbVie',           price: 192.34, change: 1.23,   changePercent: 0.64,  marketCap: 339e9,  sector: 'Healthcare',           volume: '4.8M'  },
  MRK:   { symbol: 'MRK',   name: 'Merck',            price: 87.45,  change: -0.78,  changePercent: -0.88, marketCap: 221e9,  sector: 'Healthcare',           volume: '11.2M' },
  // Communication Services
  NFLX:  { symbol: 'NFLX',  name: 'Netflix',          price: 634.23, change: 12.45,  changePercent: 2.00,  marketCap: 272e9,  sector: 'Comm. Services',       volume: '5.2M'  },
  DIS:   { symbol: 'DIS',   name: 'Disney',           price: 104.56, change: -1.23,  changePercent: -1.16, marketCap: 190e9,  sector: 'Comm. Services',       volume: '12.3M' },
  T:     { symbol: 'T',     name: 'AT&T',             price: 21.45,  change: 0.12,   changePercent: 0.56,  marketCap: 153e9,  sector: 'Comm. Services',       volume: '21.4M' },
  VZ:    { symbol: 'VZ',    name: 'Verizon',          price: 39.67,  change: -0.23,  changePercent: -0.58, marketCap: 167e9,  sector: 'Comm. Services',       volume: '14.5M' },
  // Industrials
  CAT:   { symbol: 'CAT',   name: 'Caterpillar',      price: 368.45, change: 2.34,   changePercent: 0.64,  marketCap: 181e9,  sector: 'Industrials',          volume: '2.8M'  },
  RTX:   { symbol: 'RTX',   name: 'RTX Corp',         price: 127.34, change: 1.12,   changePercent: 0.89,  marketCap: 167e9,  sector: 'Industrials',          volume: '5.4M'  },
  HON:   { symbol: 'HON',   name: 'Honeywell',        price: 197.45, change: -0.89,  changePercent: -0.45, marketCap: 128e9,  sector: 'Industrials',          volume: '3.1M'  },
  UPS:   { symbol: 'UPS',   name: 'UPS',              price: 112.34, change: -2.45,  changePercent: -2.13, marketCap: 97e9,   sector: 'Industrials',          volume: '4.6M'  },
  // Energy
  XOM:   { symbol: 'XOM',   name: 'ExxonMobil',       price: 112.34, change: -1.23,  changePercent: -1.08, marketCap: 449e9,  sector: 'Energy',               volume: '14.2M' },
  CVX:   { symbol: 'CVX',   name: 'Chevron',          price: 147.23, change: -0.89,  changePercent: -0.60, marketCap: 268e9,  sector: 'Energy',               volume: '8.7M'  },
  COP:   { symbol: 'COP',   name: 'ConocoPhillips',   price: 98.45,  change: -1.56,  changePercent: -1.56, marketCap: 123e9,  sector: 'Energy',               volume: '7.2M'  },
  // Consumer Staples
  WMT:   { symbol: 'WMT',   name: 'Walmart',          price: 84.23,  change: 0.45,   changePercent: 0.54,  marketCap: 673e9,  sector: 'Consumer Staples',     volume: '16.3M' },
  PG:    { symbol: 'PG',    name: 'Procter & Gamble', price: 165.34, change: 0.89,   changePercent: 0.54,  marketCap: 390e9,  sector: 'Consumer Staples',     volume: '5.8M'  },
  KO:    { symbol: 'KO',    name: 'Coca-Cola',        price: 64.23,  change: 0.23,   changePercent: 0.36,  marketCap: 277e9,  sector: 'Consumer Staples',     volume: '12.3M' },
  COST:  { symbol: 'COST',  name: 'Costco',           price: 892.34, change: 5.67,   changePercent: 0.64,  marketCap: 396e9,  sector: 'Consumer Staples',     volume: '1.9M'  },
  // Real Estate
  PLD:   { symbol: 'PLD',   name: 'Prologis',         price: 112.34, change: 0.56,   changePercent: 0.50,  marketCap: 148e9,  sector: 'Real Estate',          volume: '3.4M'  },
  AMT:   { symbol: 'AMT',   name: 'American Tower',   price: 186.45, change: 1.23,   changePercent: 0.66,  marketCap: 171e9,  sector: 'Real Estate',          volume: '2.1M'  },
  EQIX:  { symbol: 'EQIX',  name: 'Equinix',          price: 784.23, change: 3.45,   changePercent: 0.44,  marketCap: 69e9,   sector: 'Real Estate',          volume: '0.9M'  },
  // Materials
  LIN:   { symbol: 'LIN',   name: 'Linde',            price: 478.34, change: 2.34,   changePercent: 0.49,  marketCap: 222e9,  sector: 'Materials',            volume: '1.8M'  },
  APD:   { symbol: 'APD',   name: 'Air Products',     price: 278.45, change: -1.23,  changePercent: -0.44, marketCap: 62e9,   sector: 'Materials',            volume: '1.2M'  },
  NEM:   { symbol: 'NEM',   name: 'Newmont',          price: 48.34,  change: 0.78,   changePercent: 1.64,  marketCap: 55e9,   sector: 'Materials',            volume: '9.3M'  },
  // Utilities
  NEE:   { symbol: 'NEE',   name: 'NextEra Energy',   price: 68.45,  change: 0.34,   changePercent: 0.50,  marketCap: 140e9,  sector: 'Utilities',            volume: '8.9M'  },
  DUK:   { symbol: 'DUK',   name: 'Duke Energy',      price: 103.23, change: 0.56,   changePercent: 0.55,  marketCap: 80e9,   sector: 'Utilities',            volume: '3.4M'  },
  SO:    { symbol: 'SO',    name: 'Southern Company',  price: 87.34,  change: 0.45,   changePercent: 0.52,  marketCap: 95e9,   sector: 'Utilities',            volume: '4.1M'  },
};

export const sectorData = [
  { name: 'Technology',       changePercent: 1.12,  stocks: ['AAPL', 'MSFT', 'NVDA', 'GOOGL', 'META', 'AVGO', 'TSM', 'ORCL', 'AMD', 'INTC'] },
  { name: 'Consumer Disc.',   changePercent: -0.45, stocks: ['AMZN', 'TSLA', 'HD', 'MCD', 'NKE'] },
  { name: 'Financials',       changePercent: 0.52,  stocks: ['BRK.B', 'JPM', 'V', 'MA', 'BAC', 'GS'] },
  { name: 'Healthcare',       changePercent: -0.82, stocks: ['LLY', 'UNH', 'JNJ', 'ABBV', 'MRK'] },
  { name: 'Comm. Services',   changePercent: 0.34,  stocks: ['NFLX', 'DIS', 'T', 'VZ'] },
  { name: 'Industrials',      changePercent: 0.21,  stocks: ['CAT', 'RTX', 'HON', 'UPS'] },
  { name: 'Energy',           changePercent: -1.08, stocks: ['XOM', 'CVX', 'COP'] },
  { name: 'Consumer Staples', changePercent: 0.52,  stocks: ['WMT', 'PG', 'KO', 'COST'] },
  { name: 'Real Estate',      changePercent: 0.54,  stocks: ['PLD', 'AMT', 'EQIX'] },
  { name: 'Materials',        changePercent: 0.55,  stocks: ['LIN', 'APD', 'NEM'] },
  { name: 'Utilities',        changePercent: 0.52,  stocks: ['NEE', 'DUK', 'SO'] },
];
