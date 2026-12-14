const { createBdd } = require('playwright-bdd');
const { test } = require('../../../support/bddTest.steps');
const apiConfig = require('../../../support/testData/api-config.json');
const testCredentials = require('../../../support/testData/loginuser.json');
const { login, apiRequest } = require('../../../support/apiUtils');

const apiEmail = process.env.API_EMAIL || testCredentials.email;
const apiPassword = process.env.API_PASSWORD || testCredentials.password;
const revokedToken = process.env.API_REVOKED_TOKEN || testCredentials.revokedtoken;

const { When } = createBdd(test);

When('I submit the API login request', async ({ request, apiState }) => {
  apiState.response = await login(request, apiEmail, apiPassword);
  apiState.body = await apiState.response.json();
});

When('I submit the API login request with invalid credentials', async ({ request, apiState }) => {
  apiState.response = await login(request, 'invalid@example.invalid', 'invalid-password');
  apiState.body = await apiState.response.json();
});

When('I request the product list with authorization', async ({ request, apiState }) => {
  apiState.response = await apiRequest(
    request,
    'GET',
    apiConfig.endpoints.products,
    apiState.token,
  );
  apiState.body = await apiState.response.json();
});

When('I request the product list without authorization', async ({ request, apiState }) => {
  apiState.response = await apiRequest(request, 'GET', apiConfig.endpoints.products, null);
  apiState.body = await apiState.response.json();
});

When('I request the product list with the revoked token', async ({ request, apiState }) => {
  apiState.response = await apiRequest(
    request,
    'GET',
    apiConfig.endpoints.products,
    revokedToken,
  );
  apiState.body = await apiState.response.json();
});
