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
