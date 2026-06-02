/* =====================================================================
 * app.js — BTERM core
 *  - Live price engine (random walk, flashing ticks)
 *  - Bloomberg-style command line (TICKER FUNCTION GO) + function keys
 *  - Panels: World Monitor, Watchlist, Quote/DES, Price Graph, News Wire
 *  - Ticker tape
 * ===================================================================== */

(() => {
  'use strict';

  // ---- State --------------------------------------------------------
  const U = buildUniverse();                  // securities, mutable
  const idx = {};                             // indices map
  const fx = {};                              // fx map
  INDICES.forEach((i) => (idx[i.t] = { ...i, last: i.p, prevClose: +(i.p * (1 - (Math.random() - 0.5) * 0.01)).toFixed(2), history: seedHistory(i.p, 120) }));
  FX.forEach((f) => (fx[f.t] = { ...f, last: f.p, prevClose: +(f.p * (1 - (Math.random() - 0.5) * 0.005)).toFixed(4) }));

  let watchlist = ['AAPL', 'NVDA', 'MSFT', 'TSLA', 'AMZN', 'META', 'JPM', 'BTC', 'ETH', 'AMD'];
  let active = 'AAPL';                         // currently loaded security
  let monitorMode = 'IDX';                    // IDX | FX
  let history = [];                            // command history
  let histPos = -1;
  const news = [];                            // news feed

  // ---- DOM ----------------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const cmdline = $('cmdline');

  // =====================================================================
  // PRICE ENGINE
  // =====================================================================
  function tickSecurity(s) {
    const volFactor = (s.beta || 1) * (s.s === 'Crypto' ? 1.8 : 1);
    const drift = (Math.random() - 0.5) * 0.0026 * volFactor;
    const next = Math.max(0.01, s.last * (1 + drift));
    s.tick = next > s.last ? 1 : next < s.last ? -1 : 0;
    s.last = +next.toFixed(s.last < 5 ? 4 : 2);
    s.high = Math.max(s.high, s.last);
    s.low = Math.min(s.low, s.last);
    s.bid = +(s.last - s.last * 0.0002).toFixed(s.last < 5 ? 4 : 2);
    s.ask = +(s.last + s.last * 0.0002).toFixed(s.last < 5 ? 4 : 2);
    s.vol += Math.floor(Math.random() * 60000);
    s.history.push(s.last);
    if (s.history.length > 240) s.history.shift();
  }

  function tickGeneric(o, scale) {
    const drift = (Math.random() - 0.5) * scale;
    const next = Math.max(0.01, o.last * (1 + drift));
    o.tick = next > o.last ? 1 : next < o.last ? -1 : 0;
    o.last = next;
    if (o.history) {
      o.history.push(next);
      if (o.history.length > 240) o.history.shift();
    }
  }

  function engineTick() {
    Object.values(U).forEach(tickSecurity);
    Object.values(idx).forEach((o) => tickGeneric(o, o.t === 'VIX' ? 0.01 : 0.0012));
    Object.values(fx).forEach((o) => tickGeneric(o, 0.0006));
  }

  // =====================================================================
  // HELPERS
  // =====================================================================
  const pct = (last, base) => ((last - base) / base) * 100;
  function fmt(n, dp) {
    if (n === undefined || n === null || isNaN(n)) return '—';
    dp = dp ?? (Math.abs(n) < 5 ? 4 : 2);
    return n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  }
  function fmtBig(n) {
    if (n >= 1e12) return (n / 1e12).toFixed(2) + 'T';
    if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(2) + 'K';
    return String(n);
  }
  const cls = (v) => (v > 0 ? 'up' : v < 0 ? 'down' : 'flat');
  const sign = (v) => (v > 0 ? '+' : '');
  const flashCls = (t) => (t > 0 ? 'fup' : t < 0 ? 'fdown' : '');

  // =====================================================================
  // RENDER: WORLD MONITOR (indices / fx)
  // =====================================================================
  function renderMonitor() {
    const body = $('monitorBody');
    $('monSub').textContent = monitorMode === 'IDX' ? 'GLOBAL INDICES' : 'FX & COMMODITIES';
    const rows = (monitorMode === 'IDX' ? Object.values(idx) : Object.values(fx)).map((o) => {
      const chg = o.last - o.prevClose;
      const ch = pct(o.last, o.prevClose);
      const dp = monitorMode === 'IDX' ? 2 : 4;
      return `<tr class="row">
        <td class="l tk">${o.t}</td>
        <td class="l nm">${o.n}</td>
        <td class="${flashCls(o.tick)}">${fmt(o.last, dp)}</td>
        <td class="${cls(chg)}">${sign(chg)}${fmt(chg, dp)}</td>
        <td class="${cls(ch)}">${sign(ch)}${ch.toFixed(2)}%</td>
      </tr>`;
    }).join('');
    body.innerHTML = `<table class="grid-tbl">
      <thead><tr><th class="l">TICKER</th><th class="l">NAME</th><th>LAST</th><th>CHG</th><th>%CHG</th></tr></thead>
      <tbody>${rows}</tbody></table>`;
  }

  // =====================================================================
  // RENDER: WATCHLIST
  // =====================================================================
  function renderWatch() {
    const body = $('watchBody');
    $('watchSub').textContent = `${watchlist.length} SECURITIES`;
    const rows = watchlist.map((t) => {
      const s = U[t];
      if (!s) return '';
      const chg = s.last - s.prevClose;
      const ch = pct(s.last, s.prevClose);
      return `<tr class="row ${t === active ? 'sel' : ''}" data-t="${t}">
        <td class="l tk">${t}</td>
        <td class="${flashCls(s.tick)}">${fmt(s.last)}</td>
        <td class="${cls(chg)}">${sign(chg)}${fmt(chg)}</td>
        <td class="${cls(ch)}">${sign(ch)}${ch.toFixed(2)}%</td>
        <td class="nm">${fmtBig(s.vol)}</td>
      </tr>`;
    }).join('');
    body.innerHTML = `<table class="grid-tbl">
      <thead><tr><th class="l">TICKER</th><th>LAST</th><th>CHG</th><th>%CHG</th><th>VOL</th></tr></thead>
      <tbody>${rows}</tbody></table>`;
    body.querySelectorAll('tr.row').forEach((r) =>
      r.addEventListener('click', () => loadSecurity(r.dataset.t)));
  }

  // =====================================================================
  // RENDER: QUOTE / DES
  // =====================================================================
  function renderQuote() {
    const s = U[active];
    const body = $('quoteBody');
    if (!s) {
      body.innerHTML = `<div class="q-empty">No security loaded.<br><br>Type a ticker then <b>GO</b> — e.g. <b>NVDA</b> &lt;GO&gt;</div>`;
      return;
    }
    const chg = s.last - s.prevClose;
    const ch = pct(s.last, s.prevClose);
    const mcap = s.last * s.so * 1e6;
    $('quoteTitle').textContent = `DES · ${s.t}`;
    $('quoteSub').textContent = s.s;
    body.innerHTML = `
      <div class="q-head">
        <span class="q-tk">${s.t}</span>
        <span class="q-nm">${s.n}</span>
        <span class="q-sec">${s.s} · ${s.ccy}</span>
      </div>
      <div class="q-price-row">
        <span class="q-last ${flashCls(s.tick)}">${fmt(s.last)}</span>
        <span class="q-chg ${cls(chg)}">${sign(chg)}${fmt(chg)} (${sign(ch)}${ch.toFixed(2)}%)</span>
      </div>
      <div class="q-meta">
        <div class="kv"><span class="k">BID</span><span class="v up">${fmt(s.bid)}</span></div>
        <div class="kv"><span class="k">ASK</span><span class="v down">${fmt(s.ask)}</span></div>
        <div class="kv"><span class="k">OPEN</span><span class="v">${fmt(s.open)}</span></div>
        <div class="kv"><span class="k">PREV CLS</span><span class="v">${fmt(s.prevClose)}</span></div>
        <div class="kv"><span class="k">HIGH</span><span class="v">${fmt(s.high)}</span></div>
        <div class="kv"><span class="k">LOW</span><span class="v">${fmt(s.low)}</span></div>
        <div class="kv"><span class="k">VOLUME</span><span class="v">${fmtBig(s.vol)}</span></div>
        <div class="kv"><span class="k">MKT CAP</span><span class="v">${fmtBig(mcap)}</span></div>
        <div class="kv"><span class="k">P/E</span><span class="v">${s.pe ? s.pe.toFixed(1) : 'N/A'}</span></div>
        <div class="kv"><span class="k">DIV YLD</span><span class="v">${s.div ? s.div.toFixed(2) + '%' : '0.00%'}</span></div>
        <div class="kv"><span class="k">BETA</span><span class="v">${s.beta.toFixed(2)}</span></div>
        <div class="kv"><span class="k">SHRS OUT</span><span class="v">${fmtBig(s.so * 1e6)}</span></div>
      </div>`;
  }

  // =====================================================================
  // RENDER: PRICE CHART (canvas)
  // =====================================================================
  function renderChart() {
    const cv = $('chartCanvas');
    const s = U[active];
    const wrap = cv.parentElement;
    const w = wrap.clientWidth, h = wrap.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    cv.width = w * dpr; cv.height = h * dpr;
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!s) return;

    const data = s.history;
    const padL = 6, padR = 56, padT = 10, padB = 16;
    const plotW = w - padL - padR, plotH = h - padT - padB;
    let min = Math.min(...data), max = Math.max(...data);
    if (min === max) { min -= 1; max += 1; }
    const range = max - min;
    min -= range * 0.08; max += range * 0.08;
    const X = (i) => padL + (i / (data.length - 1)) * plotW;
    const Y = (v) => padT + (1 - (v - min) / (max - min)) * plotH;

    // grid + axis labels
    ctx.font = '10px Roboto Mono, monospace';
    ctx.textBaseline = 'middle';
    for (let g = 0; g <= 4; g++) {
      const yy = padT + (g / 4) * plotH;
      ctx.strokeStyle = '#0e1620';
      ctx.beginPath(); ctx.moveTo(padL, yy); ctx.lineTo(padL + plotW, yy); ctx.stroke();
      const val = max - (g / 4) * (max - min);
      ctx.fillStyle = '#6f7c8c';
      ctx.fillText(fmt(val), padL + plotW + 4, yy);
    }

    // prev-close reference line
    const yc = Y(s.prevClose);
    if (yc > padT && yc < padT + plotH) {
      ctx.strokeStyle = '#3a4250'; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(padL, yc); ctx.lineTo(padL + plotW, yc); ctx.stroke();
      ctx.setLineDash([]);
    }

    const up = s.last >= s.prevClose;
    const line = up ? '#21d07a' : '#ff4d4d';

    // area fill
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, up ? 'rgba(33,208,122,0.28)' : 'rgba(255,77,77,0.28)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.beginPath();
    ctx.moveTo(X(0), Y(data[0]));
    data.forEach((v, i) => ctx.lineTo(X(i), Y(v)));
    ctx.lineTo(X(data.length - 1), padT + plotH);
    ctx.lineTo(X(0), padT + plotH);
    ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();

    // price line
    ctx.beginPath();
    ctx.moveTo(X(0), Y(data[0]));
    data.forEach((v, i) => ctx.lineTo(X(i), Y(v)));
    ctx.strokeStyle = line; ctx.lineWidth = 1.4; ctx.stroke();

    // last marker
    const lx = X(data.length - 1), ly = Y(s.last);
    ctx.fillStyle = line;
    ctx.beginPath(); ctx.arc(lx, ly, 2.5, 0, Math.PI * 2); ctx.fill();
    // last price tag
    ctx.fillStyle = line;
    ctx.fillRect(padL + plotW + 1, ly - 7, padR - 2, 14);
    ctx.fillStyle = '#000'; ctx.fillText(fmt(s.last), padL + plotW + 4, ly);

    const ch = pct(s.last, s.prevClose);
    $('chartSub').innerHTML = `<b>${s.t}</b> intraday · ${sign(ch)}${ch.toFixed(2)}% · H ${fmt(s.high)} L ${fmt(s.low)}`;
  }

  // =====================================================================
  // RENDER: NEWS WIRE
  // =====================================================================
  function pushNews(item) {
    item.time = item.time || new Date();
    item.fresh = true;
    news.unshift(item);
    if (news.length > 60) news.pop();
  }
  function renderNews() {
    const body = $('newsBody');
    body.innerHTML = news.map((nw) => {
      const hh = nw.time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      return `<div class="news-item ${nw.fresh ? 'fresh' : ''}" data-t="${nw.ticker || ''}">
        <span class="nt">${hh}</span>
        <span class="src">${nw.src}</span>
        <span class="hl">${nw.text}</span>
        ${nw.ticker ? `<span class="tg">${nw.ticker}</span>` : ''}
      </div>`;
    }).join('');
    body.querySelectorAll('.news-item').forEach((el) => {
      el.addEventListener('click', () => { if (el.dataset.t) loadSecurity(el.dataset.t); });
    });
    news.forEach((n) => (n.fresh = false));
  }

  // =====================================================================
  // RENDER: TICKER TAPE
  // =====================================================================
  function renderTape() {
    const items = [...watchlist, 'SPX', 'INDU', 'CCMP', 'BTC', 'ETH', 'XOM', 'JPM'];
    const seen = new Set();
    const html = items.map((t) => {
      if (seen.has(t)) return ''; seen.add(t);
      const s = U[t] || idx[t];
      if (!s) return '';
      const base = s.prevClose;
      const ch = pct(s.last, base);
      const dp = idx[t] ? 2 : undefined;
      return `<span class="tape-it"><span class="tt">${t}</span> ${fmt(s.last, dp)} <span class="${cls(ch)}">${sign(ch)}${ch.toFixed(2)}%</span></span>`;
    }).join('');
    // duplicate so the loop reads continuously
    $('tapeInner').innerHTML = html + html;
  }

  // =====================================================================
  // COMMAND SYSTEM
  // =====================================================================
  function loadSecurity(t) {
    t = t.toUpperCase();
    if (!U[t]) return false;
    active = t;
    renderQuote(); renderChart(); renderWatch();
    return true;
  }

  function addToWatch(t) {
    t = t.toUpperCase();
    if (!U[t]) return false;
    if (!watchlist.includes(t)) watchlist.unshift(t);
    renderWatch(); renderTape();
    return true;
  }

  const OUT = {
    show(title, html) { $('outTitle').textContent = title; $('outBd').innerHTML = html; $('output').classList.add('show'); },
    hide() { $('output').classList.remove('show'); },
  };

  function helpText() {
    return `<div class="h">BTERM COMMAND REFERENCE</div>
<span class="d">The terminal uses Bloomberg-style mnemonics: type a SECURITY then a
FUNCTION, then press GO (Enter). Order is flexible.</span>

<span class="h">SECURITY FUNCTIONS</span>
  <span class="c">&lt;TICKER&gt;</span>            Load security into Quote + Graph    e.g.  AAPL
  <span class="c">&lt;TICKER&gt; DES</span>        Security description / fundamentals e.g.  NVDA DES
  <span class="c">&lt;TICKER&gt; GP</span>         Price graph (intraday)              e.g.  TSLA GP
  <span class="c">&lt;TICKER&gt; Q</span>          Quote snapshot to output            e.g.  MSFT Q

<span class="h">LISTS & MARKETS</span>
  <span class="c">W</span>                   Show watchlist
  <span class="c">&lt;TICKER&gt; W</span>     Add ticker to watchlist            e.g.  GOOGL W
  <span class="c">DEL &lt;TICKER&gt;</span>   Remove ticker from watchlist
  <span class="c">WEI</span>                 World equity indices in Monitor
  <span class="c">FX</span>                  FX & commodities in Monitor
  <span class="c">MOST</span> / <span class="c">TOP</span>          Most-active / top movers
  <span class="c">N</span> / <span class="c">NEWS</span>            News wire (latest 40)
  <span class="c">SECT</span>                Sector performance summary

<span class="h">UTILITY</span>
  <span class="c">HELP</span> / <span class="c">?</span>            This screen
  <span class="c">CLR</span>                 Clear output / close overlay
  <span class="c">TICKERS</span>             List all available securities

<span class="d">Tip: click any row, tape item, or headline to load it. ↑/↓ recall
history.  ESC closes overlays.  Function keys (F-bar) run common commands.</span>`;
  }

  function cmdQuote(t) {
    const s = U[t];
    const chg = s.last - s.prevClose, ch = pct(s.last, s.prevClose);
    const k = (a, b) => `  ${a.padEnd(12)} ${b}`;
    OUT.show(`Q · ${t}`, `<div class="h">${s.t} — ${s.n}</div>
<span class="d">${s.s} · ${s.ccy}</span>

${k('LAST', fmt(s.last))}
${k('CHANGE', `${sign(chg)}${fmt(chg)}  (${sign(ch)}${ch.toFixed(2)}%)`)}
${k('BID / ASK', `${fmt(s.bid)} / ${fmt(s.ask)}`)}
${k('OPEN', fmt(s.open))}
${k('HIGH / LOW', `${fmt(s.high)} / ${fmt(s.low)}`)}
${k('PREV CLOSE', fmt(s.prevClose))}
${k('VOLUME', fmtBig(s.vol))}
${k('MKT CAP', fmtBig(s.last * s.so * 1e6))}
${k('P/E', s.pe ? s.pe.toFixed(1) : 'N/A')}
${k('DIV YLD', s.div.toFixed(2) + '%')}
${k('BETA', s.beta.toFixed(2))}`);
  }

  function cmdMost() {
    const arr = Object.values(U).map((s) => ({ t: s.t, ch: pct(s.last, s.prevClose), vol: s.vol, last: s.last }));
    const gain = [...arr].sort((a, b) => b.ch - a.ch).slice(0, 8);
    const lose = [...arr].sort((a, b) => a.ch - b.ch).slice(0, 8);
    const act = [...arr].sort((a, b) => b.vol - a.vol).slice(0, 8);
    const fmtRow = (r) => `  ${r.t.padEnd(6)} ${fmt(r.last).padStart(10)}  <span class="${cls(r.ch)}">${sign(r.ch)}${r.ch.toFixed(2)}%</span>`;
    OUT.show('MOST · MOVERS', `<div class="h">TOP GAINERS</div>
${gain.map(fmtRow).join('\n')}

<div class="h">TOP LOSERS</div>
${lose.map(fmtRow).join('\n')}

<div class="h">MOST ACTIVE</div>
${act.map((r) => `  ${r.t.padEnd(6)} ${fmt(r.last).padStart(10)}  <span class="d">${fmtBig(r.vol)}</span>`).join('\n')}`);
  }

  function cmdSect() {
    const agg = {};
    Object.values(U).forEach((s) => {
      (agg[s.s] = agg[s.s] || []).push(pct(s.last, s.prevClose));
    });
    const rows = Object.entries(agg)
      .map(([k, v]) => ({ k, avg: v.reduce((a, b) => a + b, 0) / v.length, n: v.length }))
      .sort((a, b) => b.avg - a.avg)
      .map((r) => `  ${r.k.padEnd(16)} <span class="${cls(r.avg)}">${sign(r.avg)}${r.avg.toFixed(2)}%</span>   <span class="d">${r.n} names</span>`)
      .join('\n');
    OUT.show('SECT · SECTORS', `<div class="h">SECTOR PERFORMANCE (avg %chg)</div>\n${rows}`);
  }

  function cmdTickers() {
    const rows = Object.values(U).sort((a, b) => a.t.localeCompare(b.t))
      .map((s) => `  <span class="c">${s.t.padEnd(7)}</span> ${s.n}`).join('\n');
    OUT.show('TICKERS', `<div class="h">AVAILABLE SECURITIES (${Object.keys(U).length})</div>\n${rows}`);
  }

  function execute(raw) {
    const line = raw.trim().toUpperCase().replace(/\s+/g, ' ');
    if (!line) return;
    history.unshift(raw.trim()); histPos = -1;
    if (history.length > 50) history.pop();

    const parts = line.split(' ');
    const toks = new Set(parts);

    // simple keyword commands first
    if (parts[0] === 'HELP' || parts[0] === '?') return OUT.show('HELP', helpText());
    if (parts[0] === 'CLR' || parts[0] === 'CLEAR') return OUT.hide();
    if (parts[0] === 'WEI' || parts[0] === 'IDX') { monitorMode = 'IDX'; return renderMonitor(); }
    if (parts[0] === 'FX' || parts[0] === 'CCY') { monitorMode = 'FX'; return renderMonitor(); }
    if (parts[0] === 'MOST' || parts[0] === 'TOP') return cmdMost();
    if (parts[0] === 'SECT' || parts[0] === 'SECTOR') return cmdSect();
    if (parts[0] === 'TICKERS' || parts[0] === 'LIST') return cmdTickers();
    if ((parts[0] === 'N' || parts[0] === 'NEWS') && parts.length === 1) {
      const rows = news.slice(0, 40).map((n) => `  <span class="d">${n.time.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</span> <span class="c">${n.src.padEnd(4)}</span> ${n.text} ${n.ticker ? '<span class="tk">'+n.ticker+'</span>' : ''}`).join('\n');
      return OUT.show('NEWS WIRE', `<div class="h">LATEST HEADLINES</div>\n${rows}`);
    }
    if (parts[0] === 'DEL' && parts[1]) {
      const t = parts[1];
      watchlist = watchlist.filter((x) => x !== t);
      renderWatch(); renderTape();
      return;
    }
    if ((parts[0] === 'W' || parts[0] === 'WATCH') && parts.length === 1) {
      return OUT.show('W · WATCHLIST', `<div class="h">CURRENT WATCHLIST</div>\n${watchlist.map((t)=>{const s=U[t];const c=pct(s.last,s.prevClose);return `  <span class="c">${t.padEnd(7)}</span>${fmt(s.last).padStart(10)}  <span class="${cls(c)}">${sign(c)}${c.toFixed(2)}%</span>  ${s.n}`;}).join('\n')}`);
    }

    // ticker + function combinations (order independent)
    const ticker = parts.find((p) => U[p]);
    if (ticker) {
      if (toks.has('DES')) { loadSecurity(ticker); return OUT.hide(); }
      if (toks.has('GP') || toks.has('GIP') || toks.has('CHART')) { loadSecurity(ticker); return OUT.hide(); }
      if (toks.has('Q') || toks.has('QUOTE')) { loadSecurity(ticker); return cmdQuote(ticker); }
      if (toks.has('W') || toks.has('WATCH')) { addToWatch(ticker); loadSecurity(ticker); return; }
      // bare ticker
      loadSecurity(ticker);
      return OUT.hide();
    }

    // unknown
    OUT.show('ERROR', `<span class="e">Security or command not found: "${line}"</span>

<span class="d">Type <span class="c">HELP</span> for the command reference, or
<span class="c">TICKERS</span> to list available securities.</span>`);
  }

  // =====================================================================
  // FUNCTION KEY BAR
  // =====================================================================
  const FN = [
    { k: 'HELP', c: 'HELP', l: 'HELP' },
    { k: 'WEI', c: 'WEI', l: 'WORLD' },
    { k: 'FX', c: 'FX', l: 'FX/CMDTY' },
    { k: 'W', c: 'W', l: 'WATCH' },
    { k: 'MOST', c: 'MOST', l: 'MOVERS' },
    { k: 'SECT', c: 'SECT', l: 'SECTORS' },
    { k: 'NEWS', c: 'NEWS', l: 'NEWS' },
    { k: 'DES', c: () => `${active} DES`, l: 'DESCR' },
    { k: 'GP', c: () => `${active} GP`, l: 'GRAPH' },
    { k: 'TICKERS', c: 'TICKERS', l: 'TICKERS' },
  ];
  function renderFnbar() {
    const bar = $('fnbar');
    bar.innerHTML = FN.map((f, i) => `<div class="fnkey" data-i="${i}"><b>${f.k}</b> ${f.l}</div>`).join('');
    bar.querySelectorAll('.fnkey').forEach((el) => el.addEventListener('click', () => {
      const f = FN[+el.dataset.i];
      execute(typeof f.c === 'function' ? f.c() : f.c);
    }));
  }

  // =====================================================================
  // NEWS GENERATOR
  // =====================================================================
  function newsTick() {
    if (Math.random() < 0.7) {
      const keys = Object.keys(U);
      const s = U[keys[Math.floor(Math.random() * keys.length)]];
      pushNews(makeHeadline(s));
    } else {
      const m = MACRO_HEADLINES[Math.floor(Math.random() * MACRO_HEADLINES.length)];
      pushNews({ ...m });
    }
    renderNews();
  }

  // =====================================================================
  // CLOCK
  // =====================================================================
  function tickClock() {
    $('clock').textContent = new Date().toLocaleTimeString('en-GB');
  }

  // =====================================================================
  // INPUT HANDLING
  // =====================================================================
  cmdline.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      execute(cmdline.value);
      cmdline.value = '';
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histPos < history.length - 1) { histPos++; cmdline.value = history[histPos]; }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histPos > 0) { histPos--; cmdline.value = history[histPos]; }
      else { histPos = -1; cmdline.value = ''; }
    } else if (e.key === 'Escape') {
      OUT.hide();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') OUT.hide();
    // focus command line on any printable key when not already focused
    if (document.activeElement !== cmdline && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      cmdline.focus();
    }
  });
  $('outClose').addEventListener('click', OUT.hide);

  // =====================================================================
  // BOOT
  // =====================================================================
  function boot() {
    const lines = [
      'INITIALIZING MARKET DATA FEED ........ OK',
      'CONNECTING TICKER PLANT .............. OK',
      `LOADING SECURITY MASTER (${Object.keys(U).length}) ......... OK`,
      'STARTING NEWS WIRE ................... OK',
      'CALIBRATING PRICE ENGINE ............. OK',
    ];
    const el = $('bootLines');
    let i = 0;
    const iv = setInterval(() => {
      el.innerHTML += (i ? '\n' : '') + lines[i];
      el.style.whiteSpace = 'pre';
      i++;
      if (i >= lines.length) {
        clearInterval(iv);
        setTimeout(() => $('boot').classList.add('hide'), 500);
      }
    }, 220);
  }

  function start() {
    renderFnbar();
    // seed news
    for (let i = 0; i < 12; i++) newsTick();
    renderMonitor(); renderWatch(); renderQuote(); renderChart(); renderNews(); renderTape();
    cmdline.focus();

    // loops
    setInterval(tickClock, 1000); tickClock();
    setInterval(() => {                        // fast market loop
      engineTick();
      renderMonitor(); renderWatch(); renderQuote(); renderChart();
    }, 1000);
    setInterval(renderTape, 5000);
    setInterval(newsTick, 4500);
    window.addEventListener('resize', renderChart);
    boot();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
