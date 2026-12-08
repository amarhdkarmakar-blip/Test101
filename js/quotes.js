/* AniWave — Anime quotes powered by the Animechan API
 * Base URL: https://api.animechan.io/v1 (free REST API for anime quotes, no key).
 *   GET /quotes/random            -> one random quote
 *   GET /quotes?anime=<name>      -> quotes for one anime (paginated)
 * Free tier is 100 requests / day / IP, so every response is cached in
 * localStorage (widget: 1h, per-title: 24h) and the network is only hit
 * when there is no fresh cache. When the API is unreachable a small set
 * of offline picks keeps the widget alive.
 */
const ANIMECHAN = 'https://api.animechan.io/v1';

const QUOTE_TTL = {
  widget: 60 * 60 * 1000,        // home widget quote: 1 hour
  byAnime: 24 * 60 * 60 * 1000   // per-title quotes: 24 hours
};

/* Offline picks shown when the live API cannot be reached. */
const QUOTE_FALLBACK = [
  { content: 'Whatever happens, happens.', anime: { name: 'Cowboy Bebop' }, character: { name: 'Spike Spiegel' } },
  { content: 'Believe it!', anime: { name: 'Naruto' }, character: { name: 'Naruto Uzumaki' } },
  { content: 'People die if they are killed.', anime: { name: 'Fate/stay night' }, character: { name: 'Shirou Emiya' } },
  { content: 'Bang.', anime: { name: 'Cowboy Bebop' }, character: { name: 'Spike Spiegel' } },
  { content: "It's over 9000!", anime: { name: 'Dragon Ball Z' }, character: { name: 'Vegeta' } }
];
let quoteFallbackIdx = Math.floor(Math.random() * QUOTE_FALLBACK.length);
function randomFallbackQuote(){
  const q = QUOTE_FALLBACK[quoteFallbackIdx % QUOTE_FALLBACK.length];
  quoteFallbackIdx++;
  return q;
}

/* ---------- Cache (keeps the 100/day quota more than comfortable) ---------- */
function quoteCacheGet(key){
  try {
    const hit = JSON.parse(localStorage.getItem(key) || 'null');
    if (hit && hit.at && (Date.now() - hit.at) < (hit.ttl || 0)) return hit.data;
  } catch {}
  return null;
}
function quoteCacheSet(key, data, ttl){
  try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), ttl, data })); } catch {}
}

/* ---------- Minimal Animechan client ---------- */
async function animechanFetch(path){
  for (let attempt = 0; attempt < 2; attempt++) {
    let r;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      r = await fetch(ANIMECHAN + path, { signal: ctrl.signal, headers: { 'Accept': 'application/json' } });
      clearTimeout(timer);
    } catch (e) {
      if (attempt === 1) console.warn('Animechan request failed', path, e);
      continue;
    }
    if (r.status === 429) {           // rate limited — back off once, then give up
      await new Promise(res => setTimeout(res, 1500 * (attempt + 1)));
      continue;
    }
    if (!r.ok) return null;
    try { return await r.json(); } catch { return null; }
  }
  return null;
}

/* Accepts both shapes: a single quote object (/quotes/random)
 * and a list payload (/quotes?anime=…) where data is an array. */
function normalizeQuote(q){
  if (!q || typeof q.content !== 'string' || !q.content.trim()) return null;
  return {
    content: q.content.trim(),
    anime: { name: q.anime?.name || (typeof q.anime === 'string' ? q.anime : '') },
    character: { name: q.character?.name || (typeof q.character === 'string' ? q.character : '') }
  };
}

/* ---------- Home widget: "Quote of the moment" ---------- */
let widgetQuote = null;

async function initQuoteWidget(){
  const cached = quoteCacheGet('aniwave_quote_widget');
  if (cached) { widgetQuote = cached; renderQuote(cached, false); return; }
  widgetQuote = randomFallbackQuote();
  renderQuote(widgetQuote, false);
  const q = await fetchWidgetQuote();
  if (q) { widgetQuote = q; renderQuote(q, true); }
}

async function fetchWidgetQuote(){
  const j = await animechanFetch('/quotes/random');
  const q = normalizeQuote(j?.data);
  if (!q) return null;
  quoteCacheSet('aniwave_quote_widget', q, QUOTE_TTL.widget);
  return q;
}

function renderQuote(q, animate){
  const stage = document.getElementById('quoteStage');
  if (!stage || !q) return;
  stage.innerHTML = `
    <figure class="quote-card">
      <div class="quote-mark">“</div>
      <blockquote class="quote-text${animate ? ' swap' : ''}">${esc(q.content)}</blockquote>
      <figcaption class="quote-attr">
        <div class="quote-who">
          <b>${esc(q.character?.name || 'Unknown')}</b>
          <span>${esc(q.anime?.name || 'Anime')}</span>
        </div>
        <div class="quote-actions">
          <button class="btn-glass" onclick="exploreQuoteAnime()">Explore this anime →</button>
          <button class="btn-glass icon-only" onclick="copyQuote()" aria-label="Copy quote" title="Copy quote">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>
          </button>
        </div>
      </figcaption>
      <p class="quote-src">Quotes via Animechan API</p>
    </figure>`;
}

async function newQuote(){
  const stage = document.getElementById('quoteStage');
  if (stage) stage.classList.add('is-loading');
  const q = await fetchWidgetQuote();
  if (stage) stage.classList.remove('is-loading');
  if (!q) showToast('Quotes are taking a break — showing an offline pick', 'info');
  widgetQuote = q || randomFallbackQuote();
  renderQuote(widgetQuote, true);
}

function exploreQuoteAnime(){
  const name = widgetQuote?.anime?.name;
  if (!name) return;
  if (typeof searchFor === 'function') searchFor(name);
}

async function copyQuote(){
  const q = widgetQuote;
  if (!q) return;
  const text = `"${q.content}" — ${q.character?.name || 'Unknown'}${q.anime?.name ? ', ' + q.anime.name : ''}`;
  try {
    await navigator.clipboard.writeText(text);
    showToast('📋 Quote copied!', 'success');
  } catch {
    showToast('Could not copy the quote', 'error');
  }
}

/* ---------- Detail modal: "Memorable Quotes" ---------- */
let detailQuoteRequest = 0;

async function loadDetailQuotes(a){
  const section = document.getElementById('modalQuotesSection');
  const box = document.getElementById('modalQuotes');
  if (!section || !box || !a?.title) return;
  const requestId = ++detailQuoteRequest;

  section.style.display = 'none';   // never show stale quotes from the last title
  box.innerHTML = '';

  const key = 'aniwave_quotes_' + a.title.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 60);
  let list = quoteCacheGet(key);
  if (!list) {
    const j = await animechanFetch('/quotes?anime=' + encodeURIComponent(a.title));
    if (requestId !== detailQuoteRequest) return;   // user moved on to another title
    const raw = Array.isArray(j?.data) ? j.data : (j?.data ? [j.data] : []);
    list = raw.map(normalizeQuote).filter(Boolean).slice(0, 3);
    quoteCacheSet(key, list, QUOTE_TTL.byAnime);    // cache misses too, so we don't re-ask
  }
  if (requestId !== detailQuoteRequest) return;
  if (!list.length) return;                          // no quotes for this title — stay hidden

  box.innerHTML = list.map(q => `
    <div class="quote-item">
      <blockquote>${esc(q.content)}</blockquote>
      <p class="quote-item-attr">— ${esc(q.character?.name || 'Unknown')}${q.anime?.name ? ` <span>· ${esc(q.anime.name)}</span>` : ''}</p>
    </div>`).join('');
  section.style.display = '';
}

/* ---------- Init ---------- */
initQuoteWidget();
