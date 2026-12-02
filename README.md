# Unexplored Bandarban — Mobile-First Tour Guide PWA

An ultra-fast, offline-ready **Progressive Web App (PWA)** showcasing **107 destinations** across all **7 upazilas** of Bandarban, Bangladesh (`79` curated destinations + `28` newly added frontier gems), complete with local WebP photographs, trail routes, permit advisories, and offline bucket-list tracking.

## Features
- **107 Verified Destinations:** Waterfalls, mountain peaks, khums, viewpoints, lakes, rivers, streams, caves, temples, forests, and indigenous villages across Thanchi, Ruma, Bandarban Sadar, Alikadam, Rowangchhari, Lama, and Naikhongchhari.
- **Nature Theme & Animated Splash Screen:** Mountain-and-rainforest design with a lightweight GPU-friendly splash entrance.
- **Offline PWA Support:** Workbox service worker (`vite-plugin-pwa`) caches the app shell and WebP images for zero-signal hill trails.
- **Low-RAM & Slow-Network Optimized:** Code-split routes, `440px` WebP thumbnails (`2.7 MB` total for all 107 spots), `React.memo`, deferred search, and adaptive settings for `<= 2GB RAM` / `2G-3G` devices.

## Quick Start
```bash
npm install
npm run dev       # Development server
npm run build     # TypeScript check + production PWA build
npm run preview   # Preview production PWA build
```
