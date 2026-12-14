const { createBdd } = require('playwright-bdd');
const AxeBuilder = require('@axe-core/playwright').default;
const { test } = require('../../../support/bddTest.steps');
const AddProduct = require('../../../PageClass/AddProduct');
const Login = require('../../../PageClass/Login');
const Monitor = require('../../../PageClass/Monitor');
const {
  expect,
  getPageElement,
  loginData,
  monitorData,
  productData,
  recordUiPerformance,
  verifyLoggedInUser,
  verifyPageText,
} = require('../../../support/ui.helpers');

const { Then } = createBdd(test);

Then(/^I see "([^"]*)" (element|button|link) is (present|not present|visible|not visible|enabled|not enabled)$/, async ({ page },elementPath,type,state,) => {
  const locator = getPageElement(page, elementPath);
  switch (state) {
    case 'present':
      await expect(locator).toHaveCount(1);
      break;
    case 'not present':
      await expect(locator).toHaveCount(0);
      break;
    case 'visible':
      await expect(locator).toBeVisible();
      break;
    case 'not visible':
      await expect(locator).not.toBeVisible();
      break;
    case 'enabled':
      await expect(locator).toBeEnabled();
      break;
    case 'not enabled':
      await expect(locator).toBeDisabled();
      break;
    default:
      throw new Error(`Unsupported element state: ${state}`);
  }
});

Then(/^I see url (contains|equals) "([^"]*)"$/, async ({ page }, condition, expected) => {
    const url = page.url();

    switch (condition) {
      case 'contains':
        expect(url).toContain(expected);
        break;

      case 'equals':
        expect(url).toBe(expected);
        break;

      default:
        throw new Error(`Unsupported URL condition: ${condition}`);
    }
  }
);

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

Then('the page should have no accessibility violations', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
    .analyze();

  const report = violations
    .map(({ id, impact, help, nodes }) => {
      const affectedNodes = nodes
        .slice(0, 5)
        .map((node) => `  - ${node.target.join(', ')}`)
        .join('\n');
      const remainingCount = nodes.length - 5;
      const remaining = remainingCount > 0 ? `\n  - and ${remainingCount} more` : '';
      return `${id} (${impact}): ${help} (${nodes.length} affected)\n${affectedNodes}${remaining}`;
    })
    .join('\n');

  expect(violations, report || 'Accessibility violations found').toHaveLength(0);
});
