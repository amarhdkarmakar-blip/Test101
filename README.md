# AniWave — Anime discovery

A responsive anime catalogue using the Jikan / MyAnimeList API. Browse trending and seasonal titles, search and filter the catalogue, view episode information and trailers, and save favorites locally. A small fallback catalogue is available when the API cannot be reached.

**The player plays the anime's official YouTube trailer** (via the YouTube IFrame API, sourced from Jikan's trailer field) with real play/pause, seek, skip and progress sync. Titles without a trailer fall back to a simulated preview. Trailers open inline in the player; the detail modal can also open them on YouTube.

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
- `manifest.json` and `sw.js` — PWA configuration

## Live API

Data comes live from the [Jikan v4](https://docs.api.jikan.moe/) API (MyAnimeList's unofficial REST wrapper — no key needed). `js/api.js` handles Jikan's limits of **3 requests/second and 60 requests/minute** with a token bucket, retries with backoff on HTTP 429/5xx/network errors, and a short in-memory cache. The header shows the current API state (**Live**, **Throttled**, or **Offline**); when the API is unreachable the app falls back to the built-in offline catalogue so the UI still works.
