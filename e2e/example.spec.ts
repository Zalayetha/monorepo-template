import { expect, test } from "@playwright/test";

test.describe("Platform E2E Tests", () => {
  test("redirects unauthenticated user to login, allows sign up, navigates dashboard pages, and signs out", async ({
    page,
    request,
  }) => {
    // Health endpoint is reachable and /users requires auth
    const healthRes = await request.get("http://localhost:8000/health");
    expect(healthRes.status()).toBe(200);

    const unauthUsersRes = await request.get("http://localhost:8000/users");
    expect(unauthUsersRes.status()).toBe(401);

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
    await page.getByLabel("Password", { exact: true }).fill("password123");
    await page.getByRole("button", { name: "Create account" }).click();

    // Redirected to Dashboard
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

    // Navigate to User Management via sidebar
    await page.getByRole("link", { name: "User Management" }).click();
    await expect(page).toHaveURL(/\/users$/);
    await expect(page.getByRole("heading", { name: "User Management" })).toBeVisible();
    await expect(page.getByRole("cell", { name: uniqueEmail })).toBeVisible();

    // Navigate to Profile via NavUser footer dropdown
    await page.getByRole("button", { name: new RegExp(uniqueEmail) }).click();
    await page.getByRole("menuitem", { name: "Profile" }).click();
    await expect(page).toHaveURL(/\/profile$/);
    await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveValue(uniqueEmail);

    // Sign out via NavUser dropdown menu redirects back to /login
    await page.getByRole("button", { name: new RegExp(uniqueEmail) }).click();
    await page.getByRole("menuitem", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
});
