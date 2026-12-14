const { createBdd } = require('playwright-bdd');
const { test } = require('../../../support/bddTest.steps');
const {
  AddProduct,
  expect,
  getPageElement,
  getPageText,
  Monitor,
  loginData,
  monitorData,
  productData,
  recordUiPerformance,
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
  await expect(getPageElement(page, 'Login.loginLink')).toBeVisible();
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
  const actual = getPageText(page, pagePath, uiState);
  if (typeof actual === 'string') {
    if (matcher === 'equal') {
      expect(actual).toBe(expected);
    } else {
      expect(actual).toContain(expected);
    }
  } else if (matcher === 'equal') {
    await expect(actual).toHaveText(expected);
  } else if (pagePath.trim() === 'Login.welcomemsg') {
    await expect(actual).toContainText(expected, { timeout: 30000 });
  } else {
    await expect(actual).toContainText(expected);
  }
});

Then('I record UI performance for {string}', async ({ page }, name) => {
  await recordUiPerformance(page, name);
});
