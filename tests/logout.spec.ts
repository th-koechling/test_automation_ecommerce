import { test, expect } from "@playwright/test";
import { MainPage } from "../pages/main-page";

let mainPage: MainPage;

test.beforeEach(async ({ page }) => {
  mainPage = new MainPage(page);
  await mainPage.navigate();
  await mainPage.navigateToLogin();
  await mainPage.loginValid();
});

test.describe("user logout", () => {
  test("user should be able to log out", async ({ page }) => {
    console.log("logged in");
		await mainPage.accountButton.click();
		await mainPage.logoutButton.click();
		await expect(mainPage.accountButton).toHaveText(/Login/);
  });

  test.skip("LOG OUT 2", async ({ page }) => {
    await mainPage.navigateToLogin();
    await expect(page).toHaveURL(/login/);
    await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  });

  test.skip("LOG OUT 3", async ({ page }) => {
    await mainPage.navigateToLogin();
    await mainPage.userField.pressSequentially(mainPage.validUser, {
      delay: 75,
    });
    await mainPage.passField.fill(mainPage.validPass);
    await mainPage.loginButton.click();
    await expect(page.locator("span", { hasText: "Hi, Test" })).toBeVisible();
    await expect(mainPage.accountButton).toHaveText(/Hi, Test/);
  });
});
