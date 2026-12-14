const { createBdd } = require('playwright-bdd');
const { test } = require('../../../support/bddTest.steps');
const { expectNoAccessibilityViolations } = require('../../../support/accessibility.helpers');

const { Then } = createBdd(test);

Then('the page should have no accessibility violations', async ({ page }) => {
  await expectNoAccessibilityViolations(page);
});
