import { expect, test } from "@playwright/test";

test.describe("Platform E2E Tests", () => {
  test("redirects unauthenticated user to login, allows sign up, loads notes, and signs out", async ({
    page,
    request,
  }) => {
    // Unauthenticated API call to /notes must return 401
    const unauthRes = await request.get("http://localhost:8000/notes");
    expect(unauthRes.status()).toBe(401);

    // Visiting / without session redirects to /login
    await page.goto("/");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText("Sign in", { exact: true }).first()).toBeVisible();

    // Navigate to /register and create a new account
    await page.getByRole("link", { name: "Create one" }).click();
    await expect(page).toHaveURL(/\/register$/);

    const uniqueEmail = `test-${Date.now()}@example.com`;
    await page.getByLabel("Name").fill("Test User");
    await page.getByLabel("Email").fill(uniqueEmail);
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Create account" }).click();

    // Redirected to home page and protected notes load from Hono API
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { name: "Platform App" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Notes List" })).toBeVisible();
    await expect(page.getByText("My First Note")).toBeVisible();
    await expect(page.getByText("Monorepo Setup")).toBeVisible();

    // Sign out redirects back to /login
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
});
