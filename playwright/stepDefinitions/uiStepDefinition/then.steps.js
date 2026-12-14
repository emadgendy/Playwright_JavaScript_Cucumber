const { createBdd } = require('playwright-bdd');
const { test } = require('../../../support/bddTest.steps');
const {
  AddProduct,
  expect,
  Monitor,
  loginData,
  monitorData,
  productData,
  verifyLoggedInUser,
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
  await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible();
});

Then('the sign-up message should be {string}', async ({ uiState }, message) => {
  expect(uiState.message).toContain(message);
});
