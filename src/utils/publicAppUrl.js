const DEPLOYED_GITHUB_ORIGIN = "https://soft-nation-dev.github.io";
const DEPLOYED_PUBLIC_APP_URL = `${DEPLOYED_GITHUB_ORIGIN}/pharmcare`;

const isLocalUrl = (value) => {
  try {
    return ["localhost", "127.0.0.1", "::1"].includes(new URL(value).hostname);
  } catch {
    return false;
  }
};

const getPublicAppUrl = () => {
  const configured = process.env.PUBLIC_APP_URL
    || process.env.CLIENT_URL
    || process.env.API_BASE_URL
    || "http://localhost:5173";
  const primaryUrl = configured.split(",")[0].trim().replace(/\/$/, "");
  const isHostedRuntime = process.env.RENDER === "true"
    || Boolean(process.env.RENDER_EXTERNAL_URL)
    || process.env.NODE_ENV === "production";

  // Render can retain an older localhost value in its environment. Never put
  // that unreachable address in an email sent by a hosted service.
  if (isHostedRuntime && isLocalUrl(primaryUrl)) {
    return DEPLOYED_PUBLIC_APP_URL;
  }

  // CLIENT_URL is also used as a CORS origin and therefore cannot contain a
  // path. Preserve that origin while resolving links to this GitHub Pages app.
  if (primaryUrl === DEPLOYED_GITHUB_ORIGIN) {
    return DEPLOYED_PUBLIC_APP_URL;
  }

  return primaryUrl;
};

const buildPublicAppUrl = (path) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getPublicAppUrl()}${normalizedPath}`;
};

module.exports = { buildPublicAppUrl, getPublicAppUrl };
