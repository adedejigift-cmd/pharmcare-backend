const DEPLOYED_GITHUB_ORIGIN = "https://soft-nation-dev.github.io";

const getPublicAppUrl = () => {
  const configured = process.env.PUBLIC_APP_URL
    || process.env.CLIENT_URL
    || process.env.API_BASE_URL
    || "http://localhost:5173";
  const primaryUrl = configured.split(",")[0].trim().replace(/\/$/, "");

  // CLIENT_URL is also used as a CORS origin and therefore cannot contain a
  // path. Preserve that origin while resolving links to this GitHub Pages app.
  if (primaryUrl === DEPLOYED_GITHUB_ORIGIN) {
    return `${primaryUrl}/pharmcare`;
  }

  return primaryUrl;
};

const buildPublicAppUrl = (path) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getPublicAppUrl()}${normalizedPath}`;
};

module.exports = { buildPublicAppUrl, getPublicAppUrl };
