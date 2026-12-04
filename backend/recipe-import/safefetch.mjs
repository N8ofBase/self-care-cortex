// Fetching pages on someone's behalf, safely (same rules as Gifted Gifter's link lookup):
// http/https on standard ports only, every hop (redirects included) must resolve to a public IP,
// a timeout, and the page is size-capped.
import dns from 'node:dns/promises';
import net from 'node:net';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36 SelfCareCortex/1.0';

export function privateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const x = ip.toLowerCase();
  if (x.startsWith('::ffff:')) return privateIp(x.slice(7));
  return x === '::1' || x === '::' || x.startsWith('fc') || x.startsWith('fd') || x.startsWith('fe80');
}

async function checkUrl(u) {
  const x = new URL(u);
  if (!['http:', 'https:'].includes(x.protocol)) throw new Error('bad protocol');
  if (x.port && !['80', '443'].includes(x.port)) throw new Error('bad port');
  if (x.username || x.password) throw new Error('credentials in url');
  const host = x.hostname.replace(/^\[|\]$/g, '');
  const addrs = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map((r) => r.address);
  if (!addrs.length || addrs.some(privateIp)) throw new Error('private address');
  return x;
}

async function readCapped(res, max) {
  const reader = res.body.getReader();
  const chunks = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.length;
    if (n > max) { await reader.cancel(); break; }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

/** Returns { html, url } for a public web page, or throws. */
export async function fetchPage(u, { timeoutMs = 8000, maxBytes = 3_000_000 } = {}) {
  let url = u;
  for (let hop = 0; hop < 5; hop++) {
    await checkUrl(url);
    const res = await fetch(url, {
      redirect: 'manual', signal: AbortSignal.timeout(timeoutMs),
      headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml', 'accept-language': 'en-US,en;q=0.9' },
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      res.body?.cancel().catch(() => {});
      url = new URL(res.headers.get('location'), url).href;
      continue;
    }
    if (!res.ok) throw new Error(`status ${res.status}`);
    if (!/html/i.test(res.headers.get('content-type') || '')) throw new Error('not a web page');
    return { html: (await readCapped(res, maxBytes)).toString('utf8'), url };
  }
  throw new Error('too many redirects');
}
