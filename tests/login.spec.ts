import { test, expect } from "@playwright/test";
import { MainPage } from "../pages/main-page";

let mainPage: MainPage;

test.beforeEach(async ({ page }) => {
  mainPage = new MainPage(page);
  await mainPage.navigate();
});

test("has title", async ({ page }) => {
  // Expect a title "to contain" a substring (using a regex).
  await expect(page).toHaveTitle(
    /Dummy E-commerce Website For Automation Practice/,
  );
});

test("open login form", async ({ page }) => {
  await mainPage.navigateToLogin();
  await expect(page).toHaveURL(/login/);
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
});

test("login with valid credentials", async ({ page }) => {
  await mainPage.navigateToLogin();
  await mainPage.userField.pressSequentially(mainPage.validUser, { delay: 75 });
  await mainPage.passField.fill(mainPage.validPass);
  await mainPage.loginButton.click();
  await expect(page.locator("span", { hasText: "Hi, Test" })).toBeVisible();
  await expect(mainPage.accountButton).toHaveText(/Hi, Test/);
});

test("login with locked user name and valid pass", async () => {
	// actions
  await mainPage.navigateToLogin();
  await mainPage.userField.fill(mainPage.lockedUser);
  await mainPage.passField.fill(mainPage.validPass);
  await mainPage.loginButton.click();
  // assertion
  await expect(mainPage.loginErr).toHaveText(mainPage.lockedUserErrorMsg);
});

test("login with locked user and invalid pass", async () => {
	// act:
  await mainPage.navigateToLogin();
  await mainPage.userField.fill(mainPage.lockedUser);
  await mainPage.passField.fill(mainPage.invalidPass);
  await mainPage.loginButton.click();
	// assert:
  await expect(mainPage.loginErr).toHaveText(mainPage.badCredentialsErrorMsg);
});

test("login with valid user and invalid pass", async () => {
  await mainPage.navigateToLogin();
  await mainPage.userField.fill(mainPage.validUser);
  await mainPage.passField.fill(mainPage.invalidPass);
  await mainPage.loginButton.click();
  await expect(mainPage.loginErr).toHaveText(mainPage.badCredentialsErrorMsg);
});

test("login with invalid user and invalid pass", async () => {
	await mainPage.navigateToLogin();
  await mainPage.userField.fill(mainPage.invalidUser);
  await mainPage.passField.fill(mainPage.invalidPass);
  await mainPage.loginButton.click();
  await expect(mainPage.loginErr).toHaveText(mainPage.badCredentialsErrorMsg);
});

test("login with invalid user and valid pass", async () => {
  await mainPage.navigateToLogin();
  await mainPage.userField.fill(mainPage.invalidUser);
  await mainPage.passField.fill(mainPage.validPass);
  await mainPage.loginButton.click();
  await expect(mainPage.loginErr).toHaveText(mainPage.badCredentialsErrorMsg);
});
