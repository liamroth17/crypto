# BTERM — Bloomberg-Terminal-Style Program

A self-contained, browser-based market terminal in the classic Bloomberg
aesthetic: amber-on-black, dense monospace panels, a keyboard-driven command
line that uses `TICKER FUNCTION GO` mnemonics, a function-key bar, an intraday
graph, a news wire, and a scrolling ticker tape.

**No build step, no server.** It runs straight from `index.html`.

## Live market data (Finnhub)

Paste a **free Finnhub API key** ([finnhub.io](https://finnhub.io/register))
and the terminal streams **real** quotes, fundamentals, and news:

- **Real-time prices** via Finnhub's WebSocket trade feed (US stocks, ETFs,
  and crypto) plus REST `/quote` for open / high / low / prev-close baselines.
- **Fundamentals** (name, market cap, P/E, beta, dividend yield, shares out)
  from `/stock/profile2` and `/stock/metric` when you load a security.
- **News** from Finnhub's general wire plus company-specific headlines, with
  clickable source links (`↗`).

Add the key three ways: click the **● SIM** status indicator (top-right),
type `KEY` for the dialog, or `KEY <your-token>` to set it inline. It's stored
only in your browser's `localStorage` and sent directly to Finnhub.

**No key? It still runs** on a realistic local simulation (random-walk price
engine), so the terminal is never blank. Type `SIM` to force simulation.

### Free-tier notes (why some things are proxied)

Finnhub's free tier does **not** stream raw indices or provide intraday candle
history, so:

- The **World Monitor** uses liquid **ETF proxies** — `SPY` (S&P 500),
  `DIA` (Dow), `QQQ` (Nasdaq 100), `IWM` (Russell 2000), `TLT`, `HYG`, `EFA`,
  `EEM`, `EWJ`, `VGK` — and FX/commodities via `UUP`, `FXE`, `FXY`, `GLD`,
  `USO`, etc. These all stream live on the free tier.
- Crypto maps to Binance pairs on Finnhub's socket (`BTC` → `BINANCE:BTCUSDT`).
- The **intraday chart accrues from live ticks** (seeded from the real
  prev-close → current move) since historical candles are paywalled.
- Outside US market hours, stocks won't tick (no trades) — that's real
  behaviour; crypto streams 24/7.

> Because it's a browser app, data sources must send CORS headers. Finnhub
> does; that's why it's used here (Yahoo/Google scraping is CORS-blocked).
> All data is for demonstration — **not** for trading decisions.

## Run it

Just open the file in any modern browser:

```
terminal/index.html
```

Or serve the folder (optional, e.g. if your browser blocks the web font over
`file://`):

```bash
cd terminal
python3 -m http.server 8000
# then visit http://localhost:8000
```

## How to use

Type into the command bar at the top and press **Enter** (GO). Commands are
Bloomberg-style mnemonics — type a security, a function, or both. Order is
flexible. You can also click any table row, ticker-tape item, or news headline.

| Command            | What it does                                    |
|--------------------|-------------------------------------------------|
| `HELP` or `?`      | Full command reference (overlay)                |
| `AAPL`             | Load a security into the Quote + Graph panels   |
| `NVDA DES`         | Security description / fundamentals             |
| `TSLA GP`          | Price graph (intraday)                          |
| `MSFT Q`           | Quote snapshot in the output overlay            |
| `GOOGL W`          | Add a ticker to the watchlist                   |
| `DEL TSLA`         | Remove a ticker from the watchlist              |
| `W`                | Show the watchlist                              |
| `WEI`              | World equity indices in the Monitor             |
| `FX`               | FX & commodities in the Monitor                 |
| `MOST` / `TOP`     | Top gainers / losers / most active              |
| `SECT`             | Sector performance summary                      |
| `N` / `NEWS`       | News wire (latest headlines)                    |
| `TICKERS`          | List all available securities                   |
| `KEY` / `KEY <t>`  | Enter/change Finnhub key for **live data**      |
| `SIM`              | Switch to simulated data                        |
| `CLR`              | Close the overlay                               |

**Keyboard:** `↑`/`↓` recall command history, `ESC` closes overlays, and any
printable key focuses the command line. The function-key bar under the command
line runs the most common commands with a click.

## Panels

- **WEI · World Monitor** — global indices (toggle to FX/commodities with `FX`)
- **W · Watchlist** — your live-updating securities; rows flash green/red on tick
- **DES · Security** — quote + fundamentals for the loaded ticker
- **GP · Price Graph** — canvas intraday chart with prev-close reference line
- **N · News Wire** — synthetic, clickable headlines streaming in
- **Ticker tape** — continuously scrolling quotes along the bottom

## Files

```
terminal/
├── index.html        # layout, key modal & boot splash
├── css/styles.css    # the amber-on-black terminal theme
└── js/
    ├── data.js       # universe, ETF-proxy indices/FX, symbol mappings
    └── app.js        # live Finnhub feed, sim engine, commands, rendering, charts
```

Live data is provided by Finnhub when a key is supplied; otherwise the terminal
uses a local simulation. Either way the data is for **demonstration only** and
must not be used for trading decisions.
