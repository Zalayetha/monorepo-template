import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    env: {
      NODE_ENV: "test",
      PORT: "8000",
      DATABASE_URL: "postgres://postgres:postgres@localhost:5432/monorepo",
      BETTER_AUTH_SECRET: "test-secret-key-that-is-at-least-32-characters",
      BETTER_AUTH_URL: "http://localhost:8000",
      CORS_ORIGIN: "http://localhost:3000",
    },
  },
});
