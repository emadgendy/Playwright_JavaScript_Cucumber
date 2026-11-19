const { expect } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { test } = require('../../support/bddTest.steps');
const AddProduct = require('../../PageClass/AddProduct');
const Login = require('../../PageClass/Login');
const Monitor = require('../../PageClass/Monitor');
const SignUp = require('../../PageClass/SignUp');
const productData = require('../../fixtures/product.json');
const loginData = require('../../fixtures/Testdata.json');
const monitorData = require('../../fixtures/monitor.json');

const { Given, When, Then } = createBdd(test);

const pageObjects = { Login };

function getPageElement(page, pagePath) {
  const [pageName, elementName, ...extraParts] = pagePath.trim().split('.');
  const PageObject = pageObjects[pageName];

  if (!PageObject || !elementName || extraParts.length > 0) {
    throw new Error(`Page element not found: ${pagePath}`);
  }

  const locator = new PageObject(page)[elementName];
  if (!locator) {
    throw new Error(`Page element not found: ${pagePath}`);
  }
  return locator;
}

async function clickPageElement(page, pagePath, elementType) {
  const normalizedType = elementType.toLowerCase();
  const elementName = pagePath.trim().split('.')[1];

  if (!['button', 'link'].includes(normalizedType)) {
    throw new Error(`Unsupported clickable element type: ${elementType}`);
  }

  if (!elementName || !elementName.toLowerCase().endsWith(normalizedType)) {
    throw new Error(`Expected a ${normalizedType} element at ${pagePath}`);
  }

  const locator = getPageElement(page, pagePath);
  if (typeof locator.click !== 'function') {
    throw new Error(`Page element not found: ${pagePath}`);
  }

  await expect(locator).toBeVisible();
  if (normalizedType === 'button') {
    await expect(locator).toBeEnabled();
  }
  await locator.click();
}

async function enterPageElement(page, value, pagePath) {
  const locator = getPageElement(page, pagePath);
  if (typeof locator.fill !== 'function') {
    throw new Error(`Page element does not accept text input: ${pagePath}`);
  }

  await expect(locator).toBeVisible();
  await locator.fill(value);
}

async function login(page, username, password) {
  const loginPage = new Login(page);
  await clickPageElement(page, 'Login.loginLink', 'link');
  await expect(loginPage.modal).toBeVisible();
  await enterPageElement(page, username, 'Login.usernameInput');
  await enterPageElement(page, password, 'Login.passwordInput');
  await clickPageElement(page, 'Login.submitButton', 'button');
}

async function verifyLoggedInUser(page, successMessage) {
  await expect(page.getByRole('link', { name: successMessage })).toBeVisible();
}

Given('I open the store home page', async ({ page }) => {
  await page.goto('/');
});

When('I click on {string} {word}', async ({ page }, pagePath, elementType) => {
  await clickPageElement(page, pagePath, elementType);
});

When(/^I enter value (.+) in "([^"]+)"$/, async ({ page }, value, pagePath) => {
  await enterPageElement(page, value, pagePath);
});

When('I log in with the configured account', async ({ page }) => {
  await login(page, loginData.UserName, loginData.UserPassword);
});

Then('I should see the configured logged-in user', async ({ page }) => {
  await verifyLoggedInUser(page, loginData.loginmsg);
});

When('I log in with the configured monitor account', async ({ page }) => {
  await login(page, monitorData.UserName, monitorData.UserPassword);
});

Then('the configured monitor names and prices should be displayed', async ({ page }) => {
  await verifyLoggedInUser(page, monitorData.loginmsg);
  await new Monitor(page).isMonitorDisplayed(monitorData);
});

When('I create a fresh account and log in for the product purchase', async ({ page, uiState }) => {
  uiState.username = `Playwright${Date.now()}`;
  const signup = new SignUp(page);
  await signup.clickSignUp();
  uiState.signupMessage = await signup.submit(uiState.username, productData.UserPassword);
  expect(uiState.signupMessage).toBe('Sign up successful.');

  await login(page, uiState.username, productData.UserPassword);
});

Then('I should see the configured product account logged in', async ({ page, uiState }) => {
  await verifyLoggedInUser(page, `Welcome ${uiState.username}`);
});

When('I add the configured product to the cart', async ({ page }) => {
  await new AddProduct(page).addProduct(productData);
});

Then('I complete the configured purchase', async ({ page }) => {
  await new AddProduct(page).completePurchase(productData);
});

Then('I should be logged out', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible();
});

When('I sign up with a new account', async ({ page, uiState }) => {
  const signup = new SignUp(page);
  await signup.clickSignUp();
  uiState.message = await signup.submit(`${loginData.UserName}${Date.now()}`, loginData.UserPassword);
});

When('I sign up with the existing account', async ({ page, uiState }) => {
  const signup = new SignUp(page);
  await signup.clickSignUp();
  uiState.message = await signup.submit(loginData.UserName, loginData.UserPassword);
});

When('I submit the empty sign-up form', async ({ page, uiState }) => {
  const signup = new SignUp(page);
  await signup.clickSignUp();
  uiState.message = await signup.submit();
});

Then('the sign-up message should be {string}', async ({ uiState }, message) => {
  expect(uiState.message).toContain(message);
});
