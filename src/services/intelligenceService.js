const HttpError = require("../utils/httpError");

const callIntelligence = async (path, options = {}) => {
  const baseUrl = (process.env.AI_SERVICE_URL || "").replace(/\/$/, "");
  if (!baseUrl) throw new HttpError(503, "PharmCare intelligence service is not configured");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      signal: controller.signal,
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) throw new HttpError(response.status, payload?.detail || "Intelligence service request failed");
    return payload;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (error.name === "AbortError") throw new HttpError(504, "Intelligence service timed out");
    throw new HttpError(503, "Intelligence service is unavailable");
  } finally {
    clearTimeout(timeout);
  }
};

module.exports = { callIntelligence };
