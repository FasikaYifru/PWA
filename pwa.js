/**
 * pwa.js - PWA Utility Functions
 *
 * Provides helper functions used across the app.
 * Kept separate from index.html so it can be cached independently
 * by the service worker and reused without reloading the main page.
 */

// Returns true if the app is running as an installed PWA (not in a browser tab).
// Used to conditionally show/hide UI elements that only make sense when installed,
// such as native-style navigation or the .app-button class in pwa.css.
function isStandaloneApp() {
  return window.matchMedia("(display-mode: standalone)").matches;
}