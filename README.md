# 📈 Helios

[![License: MPL 2.0](https://img.shields.io/badge/License-MPL%202.0-blue.svg)](LICENSE)

**Stock charts with real studies, in one HTML file.**
13 studies, 251 moving averages, drawn lines with alerts, and live prices, in a page that runs in your browser.
Bring a free Twelve Data key, or run a small Yahoo relay and need no key at all.

![A daily chart with Lorentzian Classification, a volume profile and a volatility pane, beside the list of studies](docs/chart.png)

*The pictures on this page use made-up test prices.*

## Quick start

**[▶ Open Helios](https://kybamboo.github.io/Helios-Web/)**, or run it from your own disk:

1. Download **`index.html`**. Rename it if you like, for example to `helios.html`.
2. Open it in Chrome, Edge or Firefox.
3. Click **Get a free key** in the start box, or [sign up at Twelve Data](https://twelvedata.com/register) (no card
   needed). Paste the key in and click **Open chart**. If you run a [Yahoo relay](#yahoo-through-your-own-relay),
   paste its address instead, or as well.

There's nothing to install. The page talks only to the data source you pick, your Yahoo relay if you have one, and
Yahoo's live price stream.

![The start box: a Yahoo relay address, or Twelve Data or Alpha Vantage and a key](docs/start.png)

**Your key is never saved.** It stays in that tab's memory, goes only to the company it belongs to, and is gone when
you close the tab. You type it again next time.

## What's in it

- **13 studies.** Lorentzian Classification, support and resistance boxes, auto trendlines, Radius Trend, DOTS,
  PCLMA, Position Cost Distribution, volume profile, dividends by year, and rolling volatility, mean return,
  variance and cumulative return. Each has its own settings, and most can run on another timeframe than the
  chart's.
- **255 moving averages**: 248 in 8 families (SMA, EMA, 3-pole super smoother, Hull and three Hull variants, DSWF),
  from 5-minute to weekly, plus three sets: Close Drill (5-minute 9 and 16 averages and a 21 Hull), Tangle Love
  (15-minute Hull Smooth 200 and 5-minute Hull 200) and Ramp Closer (15-minute Hull 50 and 100). All on one chart.
- **Compare two lines.** Pick two averages or drawn lines, then point anywhere. The right column shows each one's
  value, slope and on-screen angle, the gap between them, when they last crossed, and when they'd meet at their
  current slopes.
- **Every interval** from 5 minutes to monthly, with pre- and post-market bars where your data source has them.
- **Four chart types**: candles, Heikin-Ashi, Renko and Kagi. Renko's brick and Kagi's reversal default to the
  14-bar ATR of the interval, or type your own. Studies and averages run on the bricks or lines you see.
- **Draw lines and levels.** Move, extend, recolor, undo, and get an alert with a sound when the price crosses one.
- **Live prices** for the chart and your watch list, from Yahoo's stream or your data source's, with a countdown to
  the next candle under the last price.
- **Splits, dividends and earnings** marked on the chart where your data source has them, and dividend-adjusted
  prices if you want them.

![A daily chart with auto trendlines, high-volume support and resistance boxes, Radius Trend and a cumulative return pane, beside the Data tab](docs/studies.png)

## Data sources

| | What it gives | Free key |
|---|---|---|
| **Twelve Data** | Daily and intraday bars, live stream | 8 requests a minute, 800 a day, live stream for symbols on its trial list |
| **Alpha Vantage** | Daily and intraday bars, splits, dividends, earnings, share counts | 25 requests a day and 100 daily bars; intraday and full history need a premium key |
| **Yahoo** | Live prices, no key. Through [your own relay](#yahoo-through-your-own-relay): the whole daily history, splits, dividends, and 5-minute bars for the last 60 days with pre- and post-market | No key. Unofficial: it can change or stop without notice |

The **Data** tab shows how many requests you've used and lets you change source or key.

## Yahoo through your own relay

Browsers don't let a web page read Yahoo's price history: Yahoo's answers lack the header that would allow it, and
that holds for any code in the page, WebAssembly included. A small Cloudflare Worker you run can fetch it instead and
pass it on. With one, the chart opens without a key. A Twelve Data or Alpha Vantage key then only adds 5-minute bars
older than Yahoo's 60 days.

1. Make a free [Cloudflare](https://dash.cloudflare.com/sign-up) account. Under **Workers**, create a Worker from
   **Start with Hello World**, name it, for example, `helios-yahoo`, and deploy it.
2. Click **Edit code**, replace everything with [`relay/yahoo-relay.js`](relay/yahoo-relay.js), and deploy again.
3. Open `https://helios-yahoo.<your-subdomain>.workers.dev/v8/finance/chart/SPY?range=5d&interval=1d`. JSON with
   `timestamp` and `close` in it means it works.
4. Paste `https://helios-yahoo.<your-subdomain>.workers.dev` into the **Yahoo relay** box when Helios starts. It's
   kept in your browser, but not in saved layout files.

- It answers only this page and copies opened from disk. If you host Helios somewhere else, add that address to
  `PAGES` at the top of the script.
- It passes on Yahoo chart requests and nothing else. Keys never go through it.
- The free plan allows 100,000 requests a day and can't charge you. A day of charting uses about a thousand.
- Yahoo's chart service is unofficial and can change. Keep your relay for your own use.

## Controls

| | |
|---|---|
| Drag, mouse wheel | Move and zoom |
| Drag the price axis, double-click it | Stretch the price scale, reset it |
| **/** | Type a new symbol |
| ☆ | Add the symbol to your watch list |
| Chart type list, box next to it | Candles, Heikin-Ashi, Renko or Kagi; Renko's brick or Kagi's reversal (empty for the ATR) |
| Pencil | Drawing on: draw, move and click lines for color, extend and alert |
| **Shift** with a drawing tool | Keep the tool on |
| Two-lines button, then click two lines | Compare them wherever you point |
| **Ctrl+Z**, **Ctrl+Y**, **Del** | Undo, redo, delete a line |
| **Esc** | Cancel |

## Good to know

- Your settings, watch list and drawn lines are kept in the browser, per site: the GitHub page and a downloaded copy
  each keep their own. Keys are not.
- Bars that have closed are saved in the browser too, so opening a symbol again asks only for newer bars, and for
  splits and dividends once a day. A second visit on the free plan usually costs 2 requests instead of about 7. If a
  split has moved the prices since they were saved, Helios notices and fetches them again. The **Data** tab shows
  what is saved, can clear it, and can turn saving off.
- Helios shows charts. It places no orders, and nothing it draws is advice to buy or sell.

## License

[Mozilla Public License 2.0](LICENSE). The relay script, `relay/yahoo-relay.js`, is MIT. Seven studies are
translations of scripts other people published on TradingView under that license, and [NOTICE](NOTICE) credits each
author. Helios is not connected with TradingView, Twelve Data, Alpha Vantage or Yahoo.
