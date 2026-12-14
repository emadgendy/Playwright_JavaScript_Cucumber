const { createBdd } = require('playwright-bdd');
const { test } = require('../../../support/bddTest.steps');

const { Given } = createBdd(test);

// Given('I open the store home page', async ({ page }) => {
//   await page.goto('/');
// });

Given('I open the DemoBlaze application', async ({ page }) => {
  await page.goto('/');
});
