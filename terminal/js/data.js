/* =====================================================================
 * data.js — Securities universe, indices, FX, news generators
 * All data is simulated locally. No network calls.
 * ===================================================================== */

const SECTORS = [
  'Technology', 'Financials', 'Energy', 'Healthcare', 'Consumer Disc',
  'Consumer Stpl', 'Industrials', 'Materials', 'Utilities', 'Comm Svcs',
  'Real Estate', 'Crypto',
];

// Each security: ticker, name, sector, last price, currency, shares out (M),
// beta, pe, divYield. Prices are seeds; the engine random-walks them live.
const SECURITIES = [
  { t: 'AAPL',  n: 'Apple Inc',                 s: 'Technology',    p: 213.07, ccy: 'USD', so: 15204, beta: 1.21, pe: 33.1, div: 0.44 },
  { t: 'MSFT',  n: 'Microsoft Corp',            s: 'Technology',    p: 449.78, ccy: 'USD', so: 7433,  beta: 0.92, pe: 38.6, div: 0.66 },
  { t: 'NVDA',  n: 'NVIDIA Corp',               s: 'Technology',    p: 135.58, ccy: 'USD', so: 24600, beta: 1.68, pe: 71.2, div: 0.03 },
  { t: 'GOOGL', n: 'Alphabet Inc-CL A',         s: 'Comm Svcs',     p: 178.35, ccy: 'USD', so: 12300, beta: 1.05, pe: 27.4, div: 0.00 },
  { t: 'AMZN',  n: 'Amazon.com Inc',            s: 'Consumer Disc', p: 197.93, ccy: 'USD', so: 10500, beta: 1.15, pe: 51.8, div: 0.00 },
  { t: 'META',  n: 'Meta Platforms-CL A',       s: 'Comm Svcs',     p: 504.22, ccy: 'USD', so: 2540,  beta: 1.22, pe: 28.0, div: 0.40 },
  { t: 'TSLA',  n: 'Tesla Inc',                 s: 'Consumer Disc', p: 248.50, ccy: 'USD', so: 3190,  beta: 2.04, pe: 70.4, div: 0.00 },
  { t: 'BRK/B', n: 'Berkshire Hath-CL B',       s: 'Financials',    p: 411.62, ccy: 'USD', so: 1300,  beta: 0.86, pe: 9.8,  div: 0.00 },
  { t: 'JPM',   n: 'JPMorgan Chase & Co',       s: 'Financials',    p: 199.95, ccy: 'USD', so: 2870,  beta: 1.10, pe: 12.1, div: 2.35 },
  { t: 'V',     n: 'Visa Inc-Class A',          s: 'Financials',    p: 264.39, ccy: 'USD', so: 1980,  beta: 0.95, pe: 30.2, div: 0.78 },
  { t: 'JNJ',   n: 'Johnson & Johnson',         s: 'Healthcare',    p: 146.78, ccy: 'USD', so: 2410,  beta: 0.55, pe: 21.9, div: 3.30 },
  { t: 'UNH',   n: 'UnitedHealth Group',        s: 'Healthcare',    p: 489.10, ccy: 'USD', so: 921,   beta: 0.58, pe: 19.4, div: 1.72 },
  { t: 'XOM',   n: 'Exxon Mobil Corp',          s: 'Energy',        p: 113.45, ccy: 'USD', so: 4430,  beta: 0.92, pe: 14.0, div: 3.34 },
  { t: 'CVX',   n: 'Chevron Corp',              s: 'Energy',        p: 156.22, ccy: 'USD', so: 1840,  beta: 1.08, pe: 13.6, div: 4.18 },
  { t: 'WMT',   n: 'Walmart Inc',               s: 'Consumer Stpl', p: 67.34,  ccy: 'USD', so: 8050,  beta: 0.49, pe: 29.1, div: 1.23 },
  { t: 'PG',    n: 'Procter & Gamble',          s: 'Consumer Stpl', p: 166.85, ccy: 'USD', so: 2356,  beta: 0.41, pe: 26.4, div: 2.41 },
  { t: 'HD',    n: 'Home Depot Inc',            s: 'Consumer Disc', p: 345.71, ccy: 'USD', so: 992,   beta: 1.02, pe: 24.3, div: 2.59 },
  { t: 'BA',    n: 'Boeing Co',                 s: 'Industrials',   p: 178.34, ccy: 'USD', so: 615,   beta: 1.43, pe: 0.0,  div: 0.00 },
  { t: 'CAT',   n: 'Caterpillar Inc',           s: 'Industrials',   p: 338.92, ccy: 'USD', so: 487,   beta: 1.06, pe: 16.2, div: 1.66 },
  { t: 'GE',    n: 'GE Aerospace',              s: 'Industrials',   p: 162.45, ccy: 'USD', so: 1085,  beta: 1.12, pe: 35.8, div: 0.69 },
  { t: 'INTC',  n: 'Intel Corp',                s: 'Technology',    p: 31.08,  ccy: 'USD', so: 4250,  beta: 1.05, pe: 0.0,  div: 1.61 },
  { t: 'AMD',   n: 'Advanced Micro Devices',    s: 'Technology',    p: 162.18, ccy: 'USD', so: 1615,  beta: 1.71, pe: 0.0,  div: 0.00 },
  { t: 'NFLX',  n: 'Netflix Inc',               s: 'Comm Svcs',     p: 678.50, ccy: 'USD', so: 430,   beta: 1.28, pe: 44.6, div: 0.00 },
  { t: 'DIS',   n: 'Walt Disney Co',            s: 'Comm Svcs',     p: 101.40, ccy: 'USD', so: 1820,  beta: 1.39, pe: 38.1, div: 0.88 },
  { t: 'KO',    n: 'Coca-Cola Co',              s: 'Consumer Stpl', p: 63.21,  ccy: 'USD', so: 4310,  beta: 0.58, pe: 25.3, div: 3.05 },
  { t: 'PEP',   n: 'PepsiCo Inc',               s: 'Consumer Stpl', p: 168.74, ccy: 'USD', so: 1375,  beta: 0.52, pe: 24.0, div: 3.21 },
  { t: 'MCD',   n: 'McDonalds Corp',            s: 'Consumer Disc', p: 257.18, ccy: 'USD', so: 718,   beta: 0.68, pe: 24.7, div: 2.40 },
  { t: 'BAC',   n: 'Bank of America Corp',      s: 'Financials',    p: 39.86,  ccy: 'USD', so: 7790,  beta: 1.32, pe: 13.2, div: 2.61 },
  { t: 'GS',    n: 'Goldman Sachs Group',       s: 'Financials',    p: 462.30, ccy: 'USD', so: 330,   beta: 1.38, pe: 16.5, div: 2.45 },
  { t: 'PFE',   n: 'Pfizer Inc',                s: 'Healthcare',    p: 27.95,  ccy: 'USD', so: 5660,  beta: 0.61, pe: 22.4, div: 6.01 },
  { t: 'T',     n: 'AT&T Inc',                  s: 'Comm Svcs',     p: 19.12,  ccy: 'USD', so: 7170,  beta: 0.62, pe: 11.0, div: 5.80 },
  { t: 'NKE',   n: 'Nike Inc-Cl B',             s: 'Consumer Disc', p: 75.46,  ccy: 'USD', so: 1210,  beta: 1.07, pe: 21.8, div: 1.96 },
  { t: 'ORCL',  n: 'Oracle Corp',               s: 'Technology',    p: 140.55, ccy: 'USD', so: 2760,  beta: 0.98, pe: 32.1, div: 1.13 },
  { t: 'CRM',   n: 'Salesforce Inc',            s: 'Technology',    p: 256.32, ccy: 'USD', so: 970,   beta: 1.29, pe: 47.5, div: 0.62 },
  { t: 'ADBE',  n: 'Adobe Inc',                 s: 'Technology',    p: 478.20, ccy: 'USD', so: 446,   beta: 1.31, pe: 41.2, div: 0.00 },
  { t: 'COST',  n: 'Costco Wholesale Corp',     s: 'Consumer Stpl', p: 842.11, ccy: 'USD', so: 443,   beta: 0.79, pe: 53.7, div: 0.49 },
  { t: 'BTC',   n: 'Bitcoin / US Dollar',       s: 'Crypto',        p: 67840.0,ccy: 'USD', so: 19700, beta: 2.51, pe: 0.0,  div: 0.00 },
  { t: 'ETH',   n: 'Ethereum / US Dollar',      s: 'Crypto',        p: 3512.40,ccy: 'USD', so: 120300,beta: 2.84, pe: 0.0,  div: 0.00 },
  { t: 'SOL',   n: 'Solana / US Dollar',        s: 'Crypto',        p: 168.22, ccy: 'USD', so: 466000,beta: 3.40, pe: 0.0,  div: 0.00 },
];

// World-monitor instruments. Finnhub's free tier does not stream raw indices,
// so we use liquid ETF proxies that DO stream live. `fh` is the Finnhub symbol.
const INDICES = [
  { t: 'SPY', fh: 'SPY', n: 'S&P 500 ETF',        p: 545.20, region: 'US' },
  { t: 'DIA', fh: 'DIA', n: 'Dow Jones ETF',      p: 391.50, region: 'US' },
  { t: 'QQQ', fh: 'QQQ', n: 'Nasdaq 100 ETF',     p: 478.30, region: 'US' },
  { t: 'IWM', fh: 'IWM', n: 'Russell 2000 ETF',   p: 201.40, region: 'US' },
  { t: 'TLT', fh: 'TLT', n: '20+Y Treasury ETF',  p: 94.10,  region: 'US' },
  { t: 'HYG', fh: 'HYG', n: 'High Yield Corp ETF', p: 77.30, region: 'US' },
  { t: 'EFA', fh: 'EFA', n: 'MSCI EAFE Intl ETF', p: 79.80,  region: 'EU' },
  { t: 'EEM', fh: 'EEM', n: 'MSCI Emerg Mkts ETF', p: 42.30, region: 'AS' },
  { t: 'EWJ', fh: 'EWJ', n: 'MSCI Japan ETF',     p: 70.20,  region: 'AS' },
  { t: 'VGK', fh: 'VGK', n: 'FTSE Europe ETF',    p: 68.40,  region: 'EU' },
];

// FX & commodities, also via streamable ETF proxies on the free tier.
const FX = [
  { t: 'UUP', fh: 'UUP', n: 'US Dollar Index ETF', p: 28.60 },
  { t: 'FXE', fh: 'FXE', n: 'Euro Currency ETF',   p: 101.80 },
  { t: 'FXB', fh: 'FXB', n: 'British Pound ETF',   p: 124.90 },
  { t: 'FXY', fh: 'FXY', n: 'Japanese Yen ETF',    p: 60.20 },
  { t: 'GLD', fh: 'GLD', n: 'Gold Bullion ETF',    p: 216.40 },
  { t: 'SLV', fh: 'SLV', n: 'Silver Bullion ETF',  p: 27.30 },
  { t: 'USO', fh: 'USO', n: 'WTI Crude Oil ETF',   p: 78.50 },
  { t: 'UNG', fh: 'UNG', n: 'Natural Gas ETF',     p: 14.20 },
];

// Crypto: internal ticker -> Finnhub WebSocket symbol (Binance pairs).
const CRYPTO_FH = {
  BTC: 'BINANCE:BTCUSDT',
  ETH: 'BINANCE:ETHUSDT',
  SOL: 'BINANCE:SOLUSDT',
};

// Resolve a security's Finnhub symbol (crypto pair, or class-share dot form).
function finnhubSymbol(ticker) {
  return CRYPTO_FH[ticker] || ticker.replace('/', '.');
}

// Headline fragments for the synthetic news wire
const NEWS_VERBS = [
  'jumps', 'slides', 'rallies', 'tumbles', 'edges higher', 'retreats',
  'surges', 'dips', 'climbs', 'falls', 'gains', 'drops',
];
const NEWS_TOPICS = [
  'as analysts lift price target',
  'after earnings beat estimates',
  'amid sector rotation',
  'on upbeat guidance',
  'as Fed signals rate path',
  'following downgrade to Hold',
  'on heavy options volume',
  'amid M&A speculation',
  'after CEO comments at conference',
  'as buybacks accelerate',
  'on supply chain update',
  'amid profit-taking',
];
const NEWS_SOURCES = ['BN', 'RTRS', 'DJ', 'WSJ', 'FT', 'CNBC', 'MW'];

// Generate one synthetic headline for a given security
function makeHeadline(sec) {
  const verb = NEWS_VERBS[Math.floor(Math.random() * NEWS_VERBS.length)];
  const topic = NEWS_TOPICS[Math.floor(Math.random() * NEWS_TOPICS.length)];
  const src = NEWS_SOURCES[Math.floor(Math.random() * NEWS_SOURCES.length)];
  const name = sec.n.replace(/ Inc| Corp| Co| Group| Platforms.*| Inc-.*| Hath.*/g, '');
  return { src, text: `${name} ${verb} ${topic}`, ticker: sec.t, time: new Date() };
}

// A few standing macro headlines for flavor
const MACRO_HEADLINES = [
  { src: 'BN',   text: 'Treasuries steady as traders weigh inflation data', ticker: '' },
  { src: 'RTRS', text: 'Dollar firms versus majors ahead of jobs report',  ticker: '' },
  { src: 'DJ',   text: 'Oil holds gains on tighter supply outlook',         ticker: '' },
  { src: 'FT',   text: 'European stocks open mixed; banks outperform',      ticker: '' },
  { src: 'WSJ',  text: 'Fed officials reiterate data-dependent approach',   ticker: '' },
  { src: 'CNBC', text: 'Tech megacaps lead pre-market bid',                 ticker: '' },
];

// Build fast lookup map (deep-cloned so the live engine can mutate freely)
function buildUniverse() {
  const map = {};
  SECURITIES.forEach((s) => {
    map[s.t] = {
      ...s,
      fh: finnhubSymbol(s.t),
      isCrypto: !!CRYPTO_FH[s.t],
      open: s.p,
      prevClose: +(s.p * (1 - (Math.random() - 0.5) * 0.02)).toFixed(2),
      high: s.p,
      low: s.p,
      last: s.p,
      vol: Math.floor(Math.random() * 40_000_000) + 2_000_000,
      bid: +(s.p - s.p * 0.0002).toFixed(2),
      ask: +(s.p + s.p * 0.0002).toFixed(2),
      tick: 0,            // +1 uptick, -1 downtick (for flash)
      history: seedHistory(s.p, 120),
    };
  });
  return map;
}

// Seed an intraday history array via a gentle random walk
function seedHistory(price, n) {
  const arr = [];
  let p = price * (1 - (Math.random() - 0.5) * 0.03);
  for (let i = 0; i < n; i++) {
    p += p * (Math.random() - 0.5) * 0.004;
    arr.push(+p.toFixed(4));
  }
  arr[arr.length - 1] = price;
  return arr;
}
