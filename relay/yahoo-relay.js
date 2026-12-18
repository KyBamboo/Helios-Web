// Helios Yahoo relay: a Cloudflare Worker. MIT License, Copyright (c) 2026 Kyle Tucker.
// A browser will not let a web page read Yahoo's chart data (Yahoo sends no CORS header), so this fetches it and
// passes it on. It forwards only Yahoo chart requests, never anything else, and no key ever goes through it.
// Paste it into a new Worker (Workers > Create > Start with Hello World > Deploy > Edit code), then Deploy.

// Web pages allowed to read the answers. "null" is a copy of the page opened from disk.
const PAGES = ['https://kybamboo.github.io', 'null'];

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin');
    // Another web site's page is turned away. A request with no Origin (the address typed into a browser, to test it)
    // is answered, but without the header that lets a page read it.
    if (origin !== null && !PAGES.includes(origin)) return new Response('Not allowed from this page.', { status: 403 });
    const allow = origin === null ? {} : { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...allow, 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Max-Age': '86400' } });
    const url = new URL(request.url), at = '/v8/finance/chart/';
    let symbol = '';
    try { symbol = decodeURIComponent(url.pathname.slice(at.length)); } catch { }
    if (request.method !== 'GET' || !url.pathname.startsWith(at) || !/^[A-Za-z0-9.^=-]{1,24}$/.test(symbol))
      return new Response('Only Yahoo chart requests: /v8/finance/chart/SYMBOL?range=...&interval=...', { status: 404, headers: allow });
    // Only the settings a chart request uses go on to Yahoo.
    const q = new URLSearchParams();
    for (const k of ['range', 'interval', 'period1', 'period2', 'includePrePost', 'events'])
      if (url.searchParams.has(k)) q.set(k, url.searchParams.get(k).slice(0, 40));
    // Kept a moment at Cloudflare, so several looks at the same thing reach Yahoo once:
    // today's bars 15 seconds, anything longer 5 minutes.
    const ttl = q.get('range') === '1d' ? 15 : 300;
    let answer;
    try {
      answer = await fetch(`https://query1.finance.yahoo.com${at}${encodeURIComponent(symbol)}?${q}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', Accept: 'application/json' },
        cf: { cacheTtl: ttl, cacheEverything: true }
      });
    } catch {
      return new Response(JSON.stringify({ chart: { result: null, error: { code: 'Relay', description: 'Yahoo did not answer.' } } }), { status: 502, headers: { ...allow, 'Content-Type': 'application/json' } });
    }
    const headers = new Headers(allow);
    headers.set('Content-Type', answer.headers.get('Content-Type') || 'application/json');
    headers.set('Cache-Control', `max-age=${ttl}`);
    return new Response(answer.body, { status: answer.status, headers });
  }
};
