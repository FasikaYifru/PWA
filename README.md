# PWA
**Team:** Abdullahi Hassan, Fuchee Young, Fasika Yifru  
**Repo:** [github.com/FasikaYifru/PWA](https://github.com/FasikaYifru/PWA)

---

## What We Built

A Progressive Web App built with plain HTML, CSS, and JavaScript — no framework, no build step. It displays a list of media items (movies and TV shows) in a card grid and behaves like a native app: it can be **installed to your home screen or desktop** and **works offline**.

> Note: the app was previously named "Media Tracker" — that name was updated to "PWA" in commit `4234742`. The current name in `index.html`, `manifest.json`, and `sw.js` is **PWA**.

---

## How It's Deployed — GitHub Pages

The live app runs on **GitHub Pages**, which is GitHub's built-in static site hosting. Here's what's happening under the hood:

### What GitHub Pages actually does

GitHub Pages takes the files in your repository and serves them directly as a static website over HTTPS — no server, no backend, no build process needed. It just reads your files and makes them publicly accessible at a URL.

For this repo the URL is:
```
https://fasikayifru.github.io/PWA/
```

### How it's configured

GitHub Pages is turned on in the repository's **Settings → Pages** tab. For this project it is configured to:
- **Source:** Deploy from a branch
- **Branch:** `main`
- **Folder:** `/ (root)`

That means every time a commit is pushed to `main`, GitHub automatically re-serves the updated files. There is no custom GitHub Actions workflow (no `.github/` folder in this repo) — GitHub handles the deployment internally using its own Actions runner behind the scenes when you use the branch-based deployment option.

### Why HTTPS matters for PWAs

GitHub Pages always serves over `https://` — this is a hard requirement for two PWA features:

1. **Service worker registration** — browsers refuse to register a service worker on non-secure origins. `file://` and plain `http://` both fail. `https://` and `localhost` are the only allowed origins.
2. **Install prompt** — the browser's "Add to Home Screen" / install prompt will not appear unless the app is served over HTTPS with a valid manifest and an active service worker.

Without GitHub Pages (or another HTTPS host), you'd need to run `npx http-server . -p 8080` locally and test at `localhost` to get the same behavior.

### Deployment flow in plain terms

```
you push to main
      ↓
GitHub detects the push
      ↓
GitHub Pages re-serves the files from the root of main
      ↓
https://fasikayifru.github.io/PWA/ now reflects your latest commit
      ↓
browser loads index.html → registers sw.js → app is installable
```

There's no compile step, no containerization, no CDN configuration — just static file hosting with HTTPS baked in.

---

## What Makes This a PWA

Three files work together. All three must be present and correctly linked for the browser to treat the app as installable.

### 1. `index.html` — Entry Point

Two lines in here are what differentiate a PWA from a regular web page:

```html
<!-- Tells the browser this app has a manifest and is installable -->
<link rel="manifest" href="manifest.json" />
```

```js
// Registers the service worker — required for offline support and install prompts
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js");
}
```

Everything else (the card grid, the item data) is standard HTML/JS.

### 2. `manifest.json` — Web App Manifest

Tells the browser how to present the app when installed — name, icon, launch URL, colors, and whether to show browser UI.

```json
{
  "name": "PWA",
  "short_name": "PWA",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#f5f5f5",
  "theme_color": "#ffffff",
  "icons": [
    { "src": "icon.webp", "sizes": "192x192", "type": "image/webp" },
    { "src": "icon.webp", "sizes": "512x512", "type": "image/webp" }
  ]
}
```

Key fields:
- `display: "standalone"` — hides the browser address bar when installed, making it look native
- `start_url` — the page that opens when the user launches the installed app
- `icons` — must include 192×192 and 512×512 sizes; missing or wrong sizes will block the install prompt

Without this file the browser will not show an install prompt, period.

### 3. `sw.js` — Service Worker

Runs in the background in a separate thread from the page. Acts as a network proxy — intercepts every fetch request and returns a cached response if one exists, otherwise falls back to the network. This is what makes the app load and render even with no internet connection.

```js
const CACHE = "media-tracker-v1";
const ASSETS = ["/", "/index.html", "/pwa.css", "/pwa.js", "/manifest.json"];

// Install: pre-cache all core assets the first time the SW is registered
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
});

// Fetch: serve from cache first, fall back to network if not cached
self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
```

The two lifecycle events:
- **`install`** — fires once when the SW is first registered. Downloads and stores all listed assets into the Cache Storage API.
- **`fetch`** — fires on every network request. Cache-first strategy: return cached response if it exists, otherwise hit the network.

To force users to get new files after an update, change the cache name (e.g. `"media-tracker-v1"` → `"media-tracker-v2"`). The old cache will be replaced.

---

## State Management

No `ViewModel`, no `collectAsState`, no reactive framework. State is plain JS variables; rendering is manual DOM manipulation:

```js
const items = [
  { id: 1, title: "Big Dawg",       type: "Movie",   image: "images/fu.png" },
  { id: 2, title: "Big pimpin",     type: "TV Show", image: "images/abd.png" },
  { id: 3, title: "Don't do drugs", type: "TV Show", image: "images/me.png" }
];

items.forEach(({ title, type, image }) => {
  list.insertAdjacentHTML("beforeend", `
    <div class="media-card">
      <img src="${image}" alt="${title}" />
      <div class="info"><h2>${title}</h2><span>${type}</span></div>
    </div>
  `);
});
```

This works fine at small scale. As the app grows you'd either reach for a small library (Alpine.js, Preact) or manage re-renders manually — neither of which has the built-in lifecycle guarantees of Compose.

---

## Detecting Standalone Mode

`pwa.js` exposes a helper to check whether the app is running installed vs. in a browser tab:

```js
function isStandaloneApp() {
  return window.matchMedia("(display-mode: standalone)").matches;
}
```

`pwa.css` pairs with it to conditionally show UI that only makes sense when installed:

```css
/* Hidden in browser tab */
.app-button { display: none; }

/* Shown only when running as installed PWA */
@media (display-mode: standalone) {
  .app-button { display: block; }
}
```

---

## Running Locally

No build step or config needed. Serve the files over HTTP with Node.js:

```bash
npx http-server . -p 8080
```

Then open `http://localhost:8080`. The service worker and install prompt will work because `localhost` is a trusted origin, same as `https://`.

---

## Project Structure

```
PWA-new/
├── index.html      # App entry point — links manifest, renders cards, registers SW
├── manifest.json   # Web App Manifest — name, icons, display mode, start URL
├── sw.js           # Service Worker — install + fetch lifecycle, offline caching
├── pwa.js          # isStandaloneApp() helper
├── pwa.css         # App styles + standalone-mode overrides
└── images/
    ├── abd.png
    ├── fu.png
    └── me.png
```

---

## Tradeoffs vs. a Native App

| | PWA | Native |
|---|---|---|
| Deployment | Push to `main` → live instantly | App store review (days/weeks) |
| Install | Browser prompt, no store needed | App store |
| Offline | Service worker cache | Built-in OS support |
| Device APIs | Limited (no Bluetooth, NFC, etc.) | Full access |
| Push notifications | Limited on iOS Safari | Full support |
| Discoverability | None (no store listing) | App store search |

---

## What We'd Do With More Time

- Connect to a real media API (e.g. TMDB)
- Add multiple screens with client-side routing
- Improve offline UX — proper fallback page, background sync
- Custom install prompt instead of relying on the browser's default
- Bump cache version strategy so updates propagate reliably

---

## References

- [web.dev — Progressive Web Apps](https://web.dev/explore/progressive-web-apps)
- [MDN — Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [MDN — Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)
- [MDN — Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [GitHub Pages docs](https://docs.github.com/en/pages)
