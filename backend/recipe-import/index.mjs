// Self-Care Cortex recipe import: POST { url } → the recipe found on that page.
// Runs behind a Lambda Function URL (CORS is set there, to the app's own addresses).
// It returns only the recipe fields, never the page itself, and keeps nothing.
import { fetchPage } from './safefetch.mjs';
import { findRecipe, toImport } from './parse.mjs';

const reply = (status, body) => ({ statusCode: status, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

export async function handler(event) {
  if (event.requestContext?.http?.method !== 'POST') return reply(405, { error: 'Use POST.' });
  let url;
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : event.body || '';
    url = String(JSON.parse(raw).url || '').trim();
    if (!/^https?:\/\//i.test(url) || url.length > 2000) throw new Error();
  } catch {
    return reply(400, { error: 'Send a recipe page link.' });
  }
  try {
    const page = await fetchPage(url);
    const recipe = toImport(findRecipe(page.html), page.url);
    if (!recipe) return reply(422, { error: 'That page doesn’t share its recipe in a form we can read. You can paste the recipe text instead.' });
    return reply(200, recipe);
  } catch (e) {
    console.log('import failed', url, e.message);
    return reply(502, { error: 'That page couldn’t be opened (some sites block apps). You can paste the recipe text instead.' });
  }
}
