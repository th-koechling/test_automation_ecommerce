import { type Locator, type Page, expect } from "@playwright/test";

export class MainPage {
  readonly page: Page;
  readonly validUser: string = "testuser";
  readonly invalidUser: string = "invaliduser";
  readonly lockedUser: string = "lockeduser";
  readonly validPass: string = "Test@123";
  readonly invalidPass: string = "Test@badpass";
  readonly badCredentialsErrorMsg: string = "Invalid username or password.";
  readonly missingCredentialsErrorMsg: string =
    "Username and password are required.";
  readonly missingUserErrorMsg: string = "Username is required.";
  readonly missingPassErrorMsg: string = "Password is required.";
  readonly lockedUserErrorMsg: string =
    "This account is locked. Please contact support.";
  readonly userField: Locator;
  readonly passField: Locator;
  readonly accountButton: Locator;
  readonly loginButton: Locator;
  readonly logoutButton: Locator;
  readonly loginErr: Locator;

  constructor(page: Page) {
    this.page = page;
    this.userField = page
      .locator("input")
      .and(page.locator('[id="login-username"]'));
    this.passField = page
      .locator("input")
      .and(page.locator('[id="login-password"]'));
    this.accountButton = page
      .getByRole("button")
      .and(page.locator('[id="account-btn"]'));
    this.loginButton = page
      .getByRole("button")
      .and(page.locator('[id="login-btn"]'));
    /* alternative locators for the login button: */
    //await page.getByRole("button", { name: "Login" }).click();
    //await page.getByRole("link", { name: "Log in" }).click();
    this.logoutButton = page
      .getByRole("button")
      .and(page.locator('[id="logout-btn"]'));
    this.loginErr = page
      .locator("form")
      .and(page.locator('[id="login-form"]'))
      .locator("div")
      .and(page.locator('[id="login-error"]'));
  }

  async navigate() {
    await this.page.goto("/");
    const selectButton = this.page.getByRole("link", {
      name: "Practice",
      exact: true,
    });
    await selectButton.hover();
    await this.page
      .getByRole("link", { name: "Dummy E-commerce Website" })
      .click();
    await expect(this.page).toHaveURL(
      "https://sqatools.in/dummy-ecommerce-website/",
    );
  }

  async navigateToLogin() {
    await this.page.getByRole("button", { name: "Login" }).click();
    // works, too: await page.locator('#account-btn').click();
    // works, too: await page.getByRole('button').locator('[id="account-btn"]:scope').click();
    // works, too: await page.getByRole('button').and(page.locator('[id="account-btn"]')).click();
    await this.page.getByRole("link", { name: "Log in" }).click();
    // works, too but not good practice: await page.getByTestId('menu-login').click();
  }

  async loginValid() {
    await this.userField.fill(this.validUser);
    await this.passField.fill(this.validPass);
    await this.loginButton.click();
  }
}

export default MainPage;
