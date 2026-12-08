# AniWave — Anime discovery

A responsive anime catalogue using the Jikan / MyAnimeList API. Browse trending and seasonal titles, search and filter the catalogue, view episode information and trailers, and save favorites locally. A small fallback catalogue is available when the API cannot be reached.

**Episode playback is a simulated progress preview.** The app does not provide anime video streams. Trailers, where available, open on YouTube.

## Run locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. No build step is required. A service worker caches the app shell for subsequent visits; external data and images still require a connection.

## Structure

- `index.html` — app shell
- `css/style.css` — styles and responsive layout
- `js/app.js` — catalogue, search, preview and saved-list logic
- `manifest.json` and `sw.js` — PWA configuration
