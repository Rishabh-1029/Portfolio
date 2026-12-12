// Central API base URL — driven by environment variable.
// For local dev:      VITE_API_BASE_URL=http://localhost:8000   (in portfolio/.env)
// The local .env can override this with http://localhost:8000 for development.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://portfolio-wxsr.onrender.com";
