import { test, expect } from "@playwright/test";
import { MainPage } from "../pages/main-page";

let mainPage: MainPage;

test.beforeEach(async ({ page }) => {
  mainPage = new MainPage(page);
  await mainPage.navigate();
  await mainPage.navigateToLogin();
});

test.describe("user logout", () => {
  test("user should be able to log out", async ({ page }) => {
    console.log("logged in");
    await mainPage.loginValid();
    await mainPage.accountButton.click();
    await mainPage.logoutButton.click();
    await expect(mainPage.accountButton).toHaveText(/Login/);
  });

  test("user should be logged out after closing the browser window", async ({
    page,
  }) => {
    await mainPage.loginValid();
    await page.close();
    const newPage = await page.context().newPage();
    const newMainPage = new MainPage(newPage);
    await newMainPage.navigate();
    await expect(newMainPage.accountButton).toHaveText(/Login/);
  });

  test("logout option should not be displayed before logging in", async ({
    page,
  }) => {
    await mainPage.accountButton.click();
    await expect(mainPage.logoutButton).not.toBeVisible();
    await expect(mainPage.loginButton).toBeVisible();
  });

  test("logging in should be possible right after logging out", async ({
    page,
  }) => {
    await mainPage.loginValid();
    await mainPage.accountButton.click();
    await mainPage.logoutButton.click();
    await expect(mainPage.accountButton).toHaveText(/Login/);
    await mainPage.navigateToLogin();
    await mainPage.loginValid();
    await expect(mainPage.accountButton).toHaveText(/Hi, Test/);
  });

  test("proper ui elements should be shown after logging out", async ({
    page,
  }) => {
    await mainPage.loginValid();
    await mainPage.accountButton.click();
    await mainPage.logoutButton.click();
    await expect(mainPage.accountButton).toHaveText(/Login/);
    await mainPage.accountButton.click();
    await expect(mainPage.logoutButton).not.toBeVisible();
    const loginLink = await page.getByRole("link", { name: "Log in" });
    const trackOrderLink = await page.getByRole("link", {
      name: "Track an order",
    });
    expect(loginLink).toBeVisible();
    (expect(await loginLink.textContent()).toEqual("Log in"),
      expect(trackOrderLink).toBeVisible());
    expect(await trackOrderLink.textContent()).toEqual("Track an order");
  });
});
