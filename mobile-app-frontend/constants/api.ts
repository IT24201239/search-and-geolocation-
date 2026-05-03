// Central API base URL.
// Set EXPO_PUBLIC_API_URL when running/building (e.g. via .env or eas.json).
// Falls back to LAN IP for local dev.
export const API =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://192.168.1.54:5002';
