// Injected at build time via Vite `define` (see vite.config.ts) from package.json's
// version field and the moment the build ran. In dev these fall back to sensible
// placeholders since no production build has happened yet.
export const APP_VERSION = typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "dev";
export const BUILD_TIME = typeof __BUILD_TIME__ !== "undefined" ? __BUILD_TIME__ : new Date().toISOString();
