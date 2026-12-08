# AniWave — Anime discovery

A responsive anime catalogue using the Jikan / MyAnimeList API. Browse trending and seasonal titles, search and filter the catalogue, view episode information and trailers, and save favorites locally. A small fallback catalogue is available when the API cannot be reached.

**The player plays the anime's official YouTube trailer** (via the YouTube IFrame API, sourced from Jikan's trailer field) with real play/pause, seek, skip and progress sync. Titles without a trailer fall back to a simulated preview. Trailers open inline in the player; the detail modal can also open them on YouTube.

**Anime quotes via [Animechan](https://animechan.io/docs)** — the home page shows a rotating "Quote of the moment" card (random quote, with *New quote*, *Copy* and *Explore this anime* actions that jump straight into the catalogue), and every title's detail modal shows up to three memorable quotes for that show.

## Run locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. No build step is required. A service worker caches the app shell for subsequent visits; external data and images still require a connection.

## Structure

- `index.html` — app shell
- `css/style.css` — styles and responsive layout
- `js/api.js` — live Jikan v4 API client (throttling, retries, caching, status)
- `js/app.js` — catalogue, search, preview and saved-list logic
- `js/quotes.js` — Animechan quotes client (home widget + per-title quotes)
- `manifest.json` and `sw.js` — PWA configuration

## Live API

Data comes live from the [Jikan v4](https://docs.api.jikan.moe/) API (MyAnimeList's unofficial REST wrapper — no key needed). `js/api.js` handles Jikan's limits of **3 requests/second and 60 requests/minute** with a token bucket, retries with backoff on HTTP 429/5xx/network errors, and a short in-memory cache. The header shows the current API state (**Live**, **Throttled**, or **Offline**); when the API is unreachable the app falls back to the built-in offline catalogue so the UI still works.

Quotes come live from the [Animechan API](https://animechan.io/docs) (`https://api.animechan.io/v1`, no key needed): `/quotes/random` for the home widget and `/quotes?anime=<name>` for the detail modal. Animechan's free tier allows **100 requests per day per IP**, so `js/quotes.js` caches every response in `localStorage` (widget quotes for 1 hour, per-title quotes for 24 hours — misses are cached too) and only hits the network when there is no fresh cache. When the API is unreachable the widget falls back to a small offline quote set and the per-title block simply stays hidden.
