const { expect } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { test } = require('../../../support/bddTest.steps');

const { Then } = createBdd(test);

Then('the API login response should contain an access token', async ({ apiState }) => {
  expect(apiState.response.status()).toBe(200);
  expect(apiState.body.access_token).toBeTruthy();
});

Then('the API login response should be rejected with message {string}', async ({ apiState }, message) => {
  expect(apiState.response.status()).toBe(401);
  expect(apiState.body.message).toBe(message);
});

Then('the product response should contain a list of products', async ({ apiState }) => {
  expect(apiState.response.status()).toBe(200);
  const products = Array.isArray(apiState.body) ? apiState.body : apiState.body.products;
  expect(Array.isArray(products)).toBe(true);
  expect(products.length).toBeGreaterThan(0);
  expect(products[0]).toEqual(expect.any(Object));
  expect(Object.keys(products[0]).length).toBeGreaterThan(0);
});

Then('the product request should be rejected with message {string}', async ({ apiState }, message) => {
  expect(apiState.response.status()).toBe(401);
  expect(apiState.body.message).toBe(message);
});
