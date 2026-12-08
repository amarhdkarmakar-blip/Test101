# AniWave — Anime Streaming Platform 🎬

A modern, live anime streaming website & installable app (PWA). Stream trending, seasonal and top-airing anime in HD with sub + dub info, episode lists, trailers, My List and Continue Watching.

## ✨ Features
- **Hero carousel** — auto-rotating featured anime with backdrop, rating & synopsis
- **Live data** via [Jikan API](https://docs.api.jikan.moe/) (MyAnimeList) — trending, seasonal, top airing, search & browse
- **Search** with instant dropdown suggestions + full browse with genre / type / sort filters & pagination
- **Detail view** — synopsis, stats, genres, full episode list, trailer (YouTube) & recommendations
- **Video player** — play/pause, seek, skip ±10s, fullscreen, episode switching, next/prev, keyboard shortcuts (Space, ←/→, Esc)
- **My List** — save favourites (localStorage), drawer UI with remove/clear
- **Continue Watching** — auto-saves progress per anime/episode
- **PWA app** — installable on Android/iOS/desktop, offline app-shell caching, mobile bottom nav
- **Responsive** — Netflix-style rows, skeleton loaders, toasts, dark glassmorphism UI

## ⏱ Load pacing (relaxed, deliberately slow)
Loading is intentionally **~3x slower** for a calm, unhurried feel. All timings live in one place — the `PACE` object at the top of `js/app.js`:
```js
const PACE = {
  stepDelay: 2200,     // gap between revealing each row
  stagger: 400,        // per-card delay when a row fills in
  browseStagger: 90,   // per-card delay when the browse grid fills in
  minSkeleton: 3000    // minimum time a request stays on skeletons
};
```
- API calls go through `paced()` — the skeleton state is held for at least `minSkeleton` ms.
- Rows reveal one at a time; cards fade in progressively (`revealStaggered`).
- Detail modal loads in stages: header → episodes → recommendations (~2s apart).
- Search suggestions wait 900ms after typing; player auto-starts after 1.8s.
- Guards prevent duplicate browse loads and out-of-order detail responses when tapping quickly.

## 🚀 Run locally
```bash
# any static server works
python3 -m http.server 8000
# open http://localhost:8000
```
Or deploy to GitHub Pages / Netlify / Vercel as-is (no build step).

## 📱 Install as app
Open in Chrome/Safari → **Install** banner or browser menu → *Add to Home Screen*.

## 🗂 Structure
```
index.html      — app shell & UI
css/style.css   — design system
js/app.js       — data, player, list, search logic
manifest.json   — PWA manifest
sw.js           — service worker (offline shell)
```

Data courtesy of Jikan / MyAnimeList API. Fallback catalogue included for offline/rate-limit resilience.
