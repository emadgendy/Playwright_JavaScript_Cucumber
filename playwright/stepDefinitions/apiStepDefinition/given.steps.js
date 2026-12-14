const { expect } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { test } = require('../../../support/bddTest.steps');
const testCredentials = require('../../../support/testData/loginuser.json');
const { login } = require('../../../support/apiUtils');

const apiEmail = process.env.API_EMAIL || testCredentials.email;
const apiPassword = process.env.API_PASSWORD || testCredentials.password;
const revokedToken = process.env.API_REVOKED_TOKEN || testCredentials.revokedtoken;

const { Given } = createBdd(test);

Given('valid API credentials are configured', async () => {
  expect(apiEmail).toBeTruthy();
  expect(apiPassword).toBeTruthy();
});

Given('I have authenticated with the API', async ({ request, apiState }) => {
  const response = await login(request, apiEmail, apiPassword);
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.access_token).toBeTruthy();
  apiState.token = body.access_token;
});

Given('a revoked API token is configured', async () => {
  expect(revokedToken).toBeTruthy();
});
