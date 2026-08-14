/**
 * sw.js - Service Worker
 *
 * Required for PWA functionality. Service workers run in the background,
 * separate from the main browser thread, and act as a network proxy.
 * This enables the app to work offline and load instantly on repeat visits.
 *
 * Must be served over HTTPS (or localhost) to be registered by the browser.
 */

// Cache name — bump the version (e.g. v2) to force cache refresh on update
const CACHE = "pwa-v2";

// Core files to pre-cache during install so the app works offline
const ASSETS = ["/", "/index.html", "/pwa.css", "/pwa.js", "/manifest.json", "/images/fu.png", "/images/abd.png", "/images/me.png"];

// Install event: fires once when the service worker is first registered.
// Downloads and stores all ASSETS into the cache.
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
});

// Fetch event: intercepts every network request the app makes.
// Returns the cached version if available, otherwise falls back to the network.
self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
