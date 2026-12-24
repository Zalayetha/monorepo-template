import { describe, expect, it } from "vitest";
import { app } from "./app.js";
import { parseEnv } from "./env.js";
import { createUserSchema, updateUserSchema } from "./modules/users/schema.js";

describe("parseEnv", () => {
  it("parses valid environment variables with defaults", () => {
    const parsed = parseEnv({
      DATABASE_URL: "postgres://postgres:postgres@localhost:5432/monorepo",
      BETTER_AUTH_SECRET: "a-very-long-secret-key-at-least-32-chars",
    });

    expect(parsed.PORT).toBe(8000);
    expect(parsed.NODE_ENV).toBe("development");
    expect(parsed.BETTER_AUTH_URL).toBe("http://localhost:8000");
    expect(parsed.CORS_ORIGINS).toEqual(["http://localhost:3000"]);
  });

  it("throws when required variables are missing or invalid", () => {
    expect(() => parseEnv({})).toThrow(/DATABASE_URL/);
    expect(() =>
      parseEnv({
        DATABASE_URL: "postgres://localhost:5432/db",
        BETTER_AUTH_SECRET: "too-short",
      }),
    ).toThrow(/BETTER_AUTH_SECRET/);
  });
});

describe("API routes", () => {
  it("GET /health returns 200 with security headers", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("returns 404 JSON for unknown routes", async () => {
    const res = await app.request("/does-not-exist");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Not Found" });
  });

  it("GET /users requires authentication", async () => {
    const res = await app.request("/users");
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "Unauthorized" });
  });

  it("GET /openapi.json serves OpenAPI 3.1 spec", async () => {
    const res = await app.request("/openapi.json");
    expect(res.status).toBe(200);
    const spec = (await res.json()) as {
      openapi: string;
      paths: Record<string, Record<string, unknown>>;
    };
    expect(spec.openapi).toBe("3.1.0");
    expect(spec.paths["/health"]?.get).toBeDefined();
    expect(spec.paths["/users"]?.get).toBeDefined();
    expect(spec.paths["/users"]?.post).toBeDefined();
    expect(spec.paths["/users/{id}"]?.patch).toBeDefined();
    expect(spec.paths["/users/{id}"]?.delete).toBeDefined();
  });

  it("GET /docs serves Scalar HTML", async () => {
    const res = await app.request("/docs");
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html.toLowerCase()).toContain("scalar");
  });
});

describe("User schemas", () => {
  it("validates createUserSchema", () => {
    expect(
      createUserSchema.safeParse({
        name: "Jane Doe",
        email: "jane@example.com",
        password: "Password123!",
      }).success,
    ).toBe(true);

    expect(
      createUserSchema.safeParse({
        name: "",
        email: "not-an-email",
        password: "short",
      }).success,
    ).toBe(false);
  });

  it("requires at least one field for updateUserSchema", () => {
    expect(updateUserSchema.safeParse({}).success).toBe(false);
    expect(updateUserSchema.safeParse({ name: "Updated" }).success).toBe(true);
    expect(updateUserSchema.safeParse({ email: "new@example.com" }).success).toBe(true);
  });
});
