const { createBdd } = require('playwright-bdd');
const { test } = require('../../../support/bddTest.steps');
const {
  AddProduct,
  expect,
  SignUp,
  clickPageElement,
  enterPageElement,
  getPageElement,
  login,
  loginData,
  monitorData,
  productData,
} = require('../../../support/ui.helpers');
const { log } = require('../../../support/logger');

const { When } = createBdd(test);

When('I click on {string} {word}', async ({ page, uiState }, pagePath, elementType) => {
  await clickPageElement(page, pagePath, elementType, uiState);
});

When(/^I enter value (.+) in "([^"]+)"$/, async ({ page }, value, pagePath) => {
  await enterPageElement(page, value, pagePath);
});

When('I log in with the configured account', async ({ page }) => {
  await login(page, loginData.UserName, loginData.UserPassword);
});

When('I log in with the configured monitor account', async ({ page }) => {
  await login(page, monitorData.UserName, monitorData.UserPassword);
});

When('I enter a unique signup username and registered password', async ({ page, uiState }) => {
  uiState.username = `Playwright${Date.now()}`;
  uiState.password = loginData.UserPassword;
  await getPageElement(page, 'SignUp.usernameInput').fill(uiState.username);
  await getPageElement(page, 'SignUp.passwordInput').fill(uiState.password);
});

When('I enter the registered account credentials', async ({ page, uiState }) => {
  if (!uiState.username || !uiState.password) {
    throw new Error('Registered account credentials have not been entered');
  }
  const usernameInput = getPageElement(page, 'Login.usernameInput');
  const passwordInput = getPageElement(page, 'Login.passwordInput');
  await usernameInput.fill(uiState.username);
  await passwordInput.fill(uiState.password);
  await expect(usernameInput).toHaveValue(uiState.username);
  await expect(passwordInput).toHaveValue(uiState.password);
});

When('I create a fresh account and log in for the product purchase', async ({ page, uiState }) => {
  uiState.username = `Playwright${Date.now()}`;
  const signup = new SignUp(page);
  await signup.clickSignUp();
  uiState.signupMessage = await signup.submit(uiState.username, productData.UserPassword);
  expect(uiState.signupMessage).toBe('Sign up successful.');

  await login(page, uiState.username, productData.UserPassword);
});

When('the sample phone add-to-cart request completes', async ({ uiState }) => {
  expect(uiState.addToCartMessage).toBe(productData.expectedMsg1);
});

When('the cart request completes', async ({ uiState }) => {
  if (!uiState.cartResponsePromise) {
    throw new Error('Cart request was not started');
  }
  expect(await uiState.cartResponsePromise).toBe(200);
});

When('I log the order details', async ({ page }) => {
  const orderDetails = await getPageElement(page, 'AddProduct.orderDetails').innerText();
  const sanitizedDetails = orderDetails.replace(/(Card Number:\s*)[^\r\n]+/i, '$1[redacted]');
  await log('application', `Order details: ${sanitizedDetails}`);
});

When('I add the configured product to the cart', async ({ page }) => {
  await new AddProduct(page).addProduct(productData);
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
