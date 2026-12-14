const { createBdd } = require('playwright-bdd');
const { test } = require('../../../support/bddTest.steps');
const {
  AddProduct,
  expect,
  SignUp,
  clickPageElement,
  enterPageElement,
  login,
  loginData,
  monitorData,
  productData,
} = require('../../../support/ui.helpers');

const { When } = createBdd(test);

When('I click on {string} {word}', async ({ page }, pagePath, elementType) => {
  await clickPageElement(page, pagePath, elementType);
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

When('I create a fresh account and log in for the product purchase', async ({ page, uiState }) => {
  uiState.username = `Playwright${Date.now()}`;
  const signup = new SignUp(page);
  await signup.clickSignUp();
  uiState.signupMessage = await signup.submit(uiState.username, productData.UserPassword);
  expect(uiState.signupMessage).toBe('Sign up successful.');

  await login(page, uiState.username, productData.UserPassword);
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
