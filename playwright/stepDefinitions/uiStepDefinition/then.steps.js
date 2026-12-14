const { createBdd } = require('playwright-bdd');
const { test } = require('../../../support/bddTest.steps');
const AddProduct = require('../../../PageClass/AddProduct');
const Login = require('../../../PageClass/Login');
const Monitor = require('../../../PageClass/Monitor');
const {
  expect,
  loginData,
  monitorData,
  productData,
  recordUiPerformance,
  verifyLoggedInUser,
  verifyPageText,
} = require('../../../support/ui.helpers');

const { Then } = createBdd(test);

Then('I should see the configured logged-in user', async ({ page }) => {
  await verifyLoggedInUser(page, loginData.loginmsg);
});

Then('the configured monitor names and prices should be displayed', async ({ page }) => {
  await verifyLoggedInUser(page, monitorData.loginmsg);
  await new Monitor(page).isMonitorDisplayed(monitorData);
});

Then('I should see the configured product account logged in', async ({ page, uiState }) => {
  await verifyLoggedInUser(page, `Welcome ${uiState.username}`);
});

Then('I complete the configured purchase', async ({ page }) => {
  await new AddProduct(page).completePurchase(productData);
});

Then('I should be logged out', async ({ page }) => {
  await expect(new Login(page).loginLink).toBeVisible();
});

Then('the sign-up message should be {string}', async ({ uiState }, message) => {
  expect(uiState.message).toContain(message);
});

Then(/^I see "([^"]+)" text to (equal|contain) "([^"]*)"$/, async (
  { page, uiState },
  pagePath,
  matcher,
  expected,
) => {
  await verifyPageText(page, pagePath, matcher, expected, uiState);
});

Then('I record UI performance for {string}', async ({ page }, name) => {
  await recordUiPerformance(page, name);
});
