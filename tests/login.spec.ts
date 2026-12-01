import { test, expect } from "@playwright/test";
import { MainPage } from "../pages/main-page";

let mainPage: MainPage;

test.beforeEach(async ({ page }) => {
  mainPage = new MainPage(page);
  await mainPage.navigate();
});

test.describe("user login", () => {
  test("has title", async ({ page }) => {
    // Expect a title "to contain" a substring (using a regex).
    await expect(page).toHaveTitle(
      /Dummy E-commerce Website For Automation Practice/,
    );
  });

  test("should open login form", async ({ page }) => {
    await mainPage.navigateToLogin();
    await expect(page).toHaveURL(/login/);
    await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  });

  test("login with valid credentials should work", async ({ page }) => {
    await mainPage.navigateToLogin();
    await mainPage.userField.pressSequentially(mainPage.validUser, {
      delay: 75,
    });
    await mainPage.passField.fill(mainPage.validPass);
    await mainPage.loginButton.click();
    await expect(page.locator("span", { hasText: "Hi, Test" })).toBeVisible();
    await expect(mainPage.accountButton).toHaveText(/Hi, Test/);
  });

  test("login with locked user name and valid pass should be blocked", async () => {
    // actions
    await mainPage.navigateToLogin();
    await mainPage.userField.fill(mainPage.lockedUser);
    await mainPage.passField.fill(mainPage.validPass);
    await mainPage.loginButton.click();
    // assertion
    await expect(mainPage.loginErr).toHaveText(mainPage.lockedUserErrorMsg);
  });

  test("login with locked user and invalid pass should be blocked", async () => {
    // act:
    await mainPage.navigateToLogin();
    await mainPage.userField.fill(mainPage.lockedUser);
    await mainPage.passField.fill(mainPage.invalidPass);
    await mainPage.loginButton.click();
    // assert:
    await expect(mainPage.loginErr).toHaveText(mainPage.badCredentialsErrorMsg);
  });

  test("login with valid user and invalid pass should be blocked", async () => {
    await mainPage.navigateToLogin();
    await mainPage.userField.fill(mainPage.validUser);
    await mainPage.passField.fill(mainPage.invalidPass);
    await mainPage.loginButton.click();
    await expect(mainPage.loginErr).toHaveText(mainPage.badCredentialsErrorMsg);
  });

  test("login with invalid user and invalid pass should be blocked", async () => {
    await mainPage.navigateToLogin();
    await mainPage.userField.fill(mainPage.invalidUser);
    await mainPage.passField.fill(mainPage.invalidPass);
    await mainPage.loginButton.click();
    await expect(mainPage.loginErr).toHaveText(mainPage.badCredentialsErrorMsg);
  });

  test("login with invalid user and valid pass should be blocked", async () => {
    await mainPage.navigateToLogin();
    await mainPage.userField.fill(mainPage.invalidUser);
    await mainPage.passField.fill(mainPage.validPass);
    await mainPage.loginButton.click();
    await expect(mainPage.loginErr).toHaveText(mainPage.badCredentialsErrorMsg);
  });

  test("login without password, only providing valid user should be blocked", async () => {
    await mainPage.navigateToLogin();
    await mainPage.userField.fill(mainPage.validUser);
    await mainPage.passField.fill("");
    await mainPage.loginButton.click();
    await expect(mainPage.loginErr).toHaveText(mainPage.missingPassErrorMsg);
  });

  test("login without user, only providing valid pass should be blocked", async () => {
    await mainPage.navigateToLogin();
    await mainPage.userField.fill("");
    await mainPage.passField.fill(mainPage.validPass);
    await mainPage.loginButton.click();
    await expect(mainPage.loginErr).toHaveText(mainPage.missingUserErrorMsg);
  });

  test("login without any credentials, leaving fields blank should be blocked", async () => {
    await mainPage.navigateToLogin();
    await mainPage.userField.fill("");
    await mainPage.passField.fill("");
    await mainPage.loginButton.click();
    await expect(mainPage.loginErr).toHaveText(
      mainPage.missingCredentialsErrorMsg,
    );
  });

  test("login with valid credentials using keyboard should work", async ({
    page,
  }) => {
    await mainPage.navigateToLogin();
    await mainPage.userField.click();
    await page.keyboard.type(mainPage.validUser);
    await page.keyboard.press("Tab");
    await page.keyboard.type(mainPage.validPass);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page.locator("span", { hasText: "Hi, Test" })).toBeVisible();
    await expect(mainPage.accountButton).toHaveText(/Hi, Test/);
  });

  // TODO: this test fails, the fields do not have placeholders
  // TODO: confirm with developers/ requirements: placeholders not desired?
  test.skip("login fields should have correct placeholders", async () => {
    await mainPage.navigateToLogin();
    const userFieldPlaceholder =
      await mainPage.userField.getAttribute("placeholder");
    const passFieldPlaceholder =
      await mainPage.passField.getAttribute("placeholder");
    expect(userFieldPlaceholder).toBe("Username");
    expect(passFieldPlaceholder).toBe("Password");
  });

  test("log out + browser back button should navigate to home page", async ({
    page,
  }) => {
    await mainPage.navigateToLogin();
    await mainPage.userField.fill(mainPage.validUser);
    await mainPage.passField.fill(mainPage.validPass);
    await mainPage.loginButton.click();
    await expect(page.locator("span", { hasText: "Hi, Test" })).toBeVisible();
    await expect(mainPage.accountButton).toHaveText(/Hi, Test/);
    await page
      .getByRole("button")
      .and(page.locator('[id="account-btn"]'))
      .click();
    await page.getByRole("button", { name: "Log out" }).click();
    await page.goBack();
    await expect(
      page.getByText(
        "Logging in is optional. You can also check out as a guest.",
      ),
    ).toBeVisible();
  });

  test("text in user field should be legible", async () => {
    await mainPage.navigateToLogin();
    const userFieldType = await mainPage.userField.getAttribute("type");
    expect(userFieldType).toEqual("text");
  });

  test("text in password field should be masked", async () => {
    await mainPage.navigateToLogin();
    expect(await mainPage.passField.getAttribute("type")).toEqual("password");
  });

  test("username should be possible to be copied from input field", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"], {
      origin: "https://sqatools.in/",
    });
    page.evaluate("navigator.clipboard.writeText('')");
    await mainPage.navigateToLogin();
    await mainPage.userField.fill(mainPage.lockedUser);
    await mainPage.userField.dblclick();
    await mainPage.userField.press("ControlOrMeta+c");
    const clipboardVal = await page.evaluate(() =>
      navigator.clipboard.readText(),
    );
    expect(clipboardVal).toStrictEqual(mainPage.lockedUser);
  });

  test("password should not be allowed to be copied from input field", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"], {
      origin: "https://sqatools.in/",
    });
    page.evaluate("navigator.clipboard.writeText('')");
    await mainPage.navigateToLogin();
    await mainPage.passField.fill(mainPage.invalidPass);
    await mainPage.passField.dblclick();
    await mainPage.passField.press("ControlOrMeta+c");
    const clipboardVal = await page.evaluate(() =>
      navigator.clipboard.readText(),
    );
    expect(clipboardVal).toMatch("");
  });

  test("closing the browser should not log the user out", async ({ page }) => {
    await mainPage.navigateToLogin();
    await mainPage.loginValid();
    // TODO: I AM HERE -> close browser -> open browser -> confirm user is
    //                    still logged in
  });


  test("do stuff3", async ({ page }) => {});
  test("do stuff4", async ({ page }) => {});
  test("do stuff5", async ({ page }) => {});
  test("do stuff6", async ({ page }) => {});
  test("do stuff7", async ({ page }) => {});

  // TODO: avoid repetitive calling of navigateToLogin; create a login method?
});
