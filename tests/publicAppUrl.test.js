const test = require("node:test");
const assert = require("node:assert/strict");
const { buildPublicAppUrl, getPublicAppUrl } = require("../src/utils/publicAppUrl");

const originalEnvironment = {
  PUBLIC_APP_URL: process.env.PUBLIC_APP_URL,
  CLIENT_URL: process.env.CLIENT_URL,
  API_BASE_URL: process.env.API_BASE_URL,
  RENDER: process.env.RENDER,
  RENDER_EXTERNAL_URL: process.env.RENDER_EXTERNAL_URL,
  NODE_ENV: process.env.NODE_ENV,
};

test.afterEach(() => {
  for (const [key, value] of Object.entries(originalEnvironment)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("PUBLIC_APP_URL preserves an application base path", () => {
  process.env.PUBLIC_APP_URL = "https://example.com/pharmcare/";
  process.env.CLIENT_URL = "https://example.com";

  assert.equal(getPublicAppUrl(), "https://example.com/pharmcare");
  assert.equal(
    buildPublicAppUrl("/verify-email?token=abc"),
    "https://example.com/pharmcare/verify-email?token=abc",
  );
});

test("the current GitHub Pages origin resolves to its repository path", () => {
  delete process.env.PUBLIC_APP_URL;
  process.env.CLIENT_URL = "https://soft-nation-dev.github.io";

  assert.equal(getPublicAppUrl(), "https://soft-nation-dev.github.io/pharmcare");
});

test("local client URLs remain unchanged", () => {
  delete process.env.PUBLIC_APP_URL;
  delete process.env.RENDER;
  delete process.env.RENDER_EXTERNAL_URL;
  process.env.NODE_ENV = "development";
  process.env.CLIENT_URL = "http://localhost:5173";

  assert.equal(buildPublicAppUrl("reset-password?token=xyz"), "http://localhost:5173/reset-password?token=xyz");
});

test("a hosted Render service never emits a localhost callback", () => {
  process.env.RENDER = "true";
  process.env.PUBLIC_APP_URL = "http://localhost:5173";
  process.env.CLIENT_URL = "http://localhost:5173";

  assert.equal(
    buildPublicAppUrl("/verify-email?token=production-token"),
    "https://soft-nation-dev.github.io/pharmcare/verify-email?token=production-token",
  );
});
