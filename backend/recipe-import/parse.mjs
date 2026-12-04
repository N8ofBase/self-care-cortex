// Pulls a recipe out of a web page. Nearly every recipe site publishes schema.org Recipe data
// (JSON-LD) for search engines; that is what this reads. Pages without it return nothing, and the
// app offers paste instead.

const decode1 = (s) => String(s ?? '')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&quot;/g, '"').replace(/&apos;|&#39;|&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&frac12;/g, '½').replace(/&frac14;/g, '¼').replace(/&frac34;/g, '¾')
  .replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&deg;/g, '°').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();
// Some sites encode twice ("&amp;amp;"), so decode until it settles.
const decode = (s) => { let a = decode1(s), b = decode1(a); return a === b ? a : decode1(b); };

const isType = (o, t) => [].concat(o?.['@type'] || []).some((x) => String(x).toLowerCase() === t);

/** Finds the first schema.org Recipe object in a page's JSON-LD blocks. */
export function findRecipe(html) {
  const blocks = html.match(/<script[^>]+application\/ld\+json[^>]*>[\s\S]*?<\/script>/gi) || [];
  let found;
  const walk = (o) => {
    if (found || !o || typeof o !== 'object') return;
    if (Array.isArray(o)) return o.forEach(walk);
    if (isType(o, 'recipe')) { found = o; return; }
    if (o['@graph']) walk(o['@graph']);
    if (o.mainEntity) walk(o.mainEntity);
  };
  for (const b of blocks) {
    try { walk(JSON.parse(b.replace(/^<script[^>]*>|<\/script>$/gi, '').trim())); } catch { /* skip bad JSON */ }
    if (found) break;
  }
  return found;
}

/** ISO 8601 durations ("PT1H15M", "P0DT0H20M") → whole minutes. */
export function minutes(iso) {
  const m = String(iso || '').match(/^P(?:(\d+)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+)S)?)?$/i);
  if (!m) return undefined;
  const total = (Number(m[1] || 0) * 1440) + (Number(m[2] || 0) * 60) + Number(m[3] || 0) + Number(m[4] || 0) / 60;
  return Math.round(total);
}

function steps(instr) {
  const out = [];
  const walk = (x) => {
    if (!x) return;
    if (typeof x === 'string') { x.split(/<br\s*\/?>|\r?\n|\u2028/i).map(decode).forEach((t) => t && out.push(t)); return; }
    if (Array.isArray(x)) return x.forEach(walk);
    if (isType(x, 'howtosection')) return walk(x.itemListElement);
    if (x.text) return walk(x.text);
    if (x.name) return walk(x.name);
    if (x.itemListElement) return walk(x.itemListElement);
  };
  walk(instr);
  // Some sites put a whole method in one string of numbered sentences.
  if (out.length === 1 && /\b2[.)]\s/.test(out[0])) return out[0].split(/\s*\d+[.)]\s+/).filter(Boolean);
  return out.map((s) => s.replace(/^(step\s*)?\d+[.):]\s*/i, '')).filter(Boolean).slice(0, 60);
}

const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'];
function meal(r) {
  const words = [].concat(r.recipeCategory || [], r.keywords || []).join(' ').toLowerCase();
  if (/breakfast|brunch/.test(words)) return 'breakfast';
  if (/snack|appetizer|dessert|treat/.test(words)) return 'snack';
  if (/lunch|salad|sandwich/.test(words)) return 'lunch';
  if (/dinner|main|entree|entrée|supper/.test(words)) return 'dinner';
  return undefined;
}

function servings(y) {
  const v = [].concat(y || [])[0];
  const n = parseInt(String(v ?? '').match(/\d+/)?.[0] || '', 10);
  return n > 0 && n < 100 ? n : undefined;
}

function image(img, base) {
  const i = [].concat(img || [])[0];
  const u = typeof i === 'string' ? i : i?.url || i?.contentUrl;
  try { return u ? new URL(u, base).href : undefined; } catch { return undefined; }
}

/** Turns a schema.org Recipe into the app's import shape. Text is capped so one page can't flood the app. */
export function toImport(r, url) {
  if (!r) return undefined;
  const cap = (s, n) => (s && s.length > n ? s.slice(0, n - 1) + '…' : s);
  const prep = minutes(r.prepTime);
  const cook = minutes(r.cookTime) ?? (minutes(r.totalTime) != null && prep != null ? Math.max(0, minutes(r.totalTime) - prep) : undefined);
  const out = {
    title: cap(decode(r.name), 120),
    summary: cap(decode(r.description), 220),
    meal: meal(r),
    servings: servings(r.recipeYield),
    prep_minutes: prep ?? (cook == null ? minutes(r.totalTime) : undefined),
    cook_minutes: cook,
    ingredients: [].concat(r.recipeIngredient || r.ingredients || []).map((s) => cap(decode(s).replace(/\s*\(\$\d+(?:\.\d+)?\)/g, ''), 200)).filter(Boolean).slice(0, 80),
    steps: steps(r.recipeInstructions).map((s) => cap(s, 600)),
    image_url: image(r.image, url),
    source_url: url,
  };
  if (!out.title || (!out.ingredients.length && !out.steps.length)) return undefined;
  if (!MEALS.includes(out.meal)) delete out.meal;
  return out;
}
