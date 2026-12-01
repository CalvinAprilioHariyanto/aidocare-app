// The backend address. Set VITE_API_URL at build time (GitHub repository variable for
// the Pages deploy, or .env locally). Production must use HTTPS: an https page can't
// call an http API (the browser blocks it as mixed content).
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  console.error('VITE_API_URL was not set for this build, so the app is calling http://localhost:3000.');
}
