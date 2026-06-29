// Single source of truth for environment variables.
export const ENV = {
  GEMINI_API_KEY: import.meta.env.VITE_GEMINI_API_KEY,
  AUTH0: {
    domain: import.meta.env.VITE_DOMAIN_NAME,
    clientId: import.meta.env.VITE_AUTH0_CLIENT_ID,
  },
};

// Warn (don't crash) in dev so the app still runs while you wire keys up.
if (import.meta.env.DEV) {
  const required = {
    VITE_GEMINI_API_KEY: ENV.GEMINI_API_KEY,
    VITE_DOMAIN_NAME: ENV.AUTH0.domain,
    VITE_AUTH0_CLIENT_ID: ENV.AUTH0.clientId,
  };
  const missing = Object.entries(required).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) console.warn(`[env] Missing: ${missing.join(", ")}. Fill these in .env`);
}
