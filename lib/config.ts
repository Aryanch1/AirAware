import Constants from 'expo-constants';
/**
 * AirAware runtime config. The Java Spring Boot backend (backend/)
 * serves POST /api/coach and GET /api/health and calls Gemini server
 * side with the GEMINI_API_KEY environment variable. Set
 * EXPO_PUBLIC_API_URL to the deployed backend origin. Without a key
 * or a reachable endpoint the app uses its on-device demo coach and
 * labels the result DEMO. The Gemini key lives server-side only,
 * never in app code.
 */
export const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
export const backendUrl: string = API_BASE;
export const firebaseConfigured = false;
export const appName: string = Constants.expoConfig?.name ?? 'AirAware';
export const appVersion: string = Constants.expoConfig?.version ?? '1.0.0';
