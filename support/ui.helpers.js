const { expect } = require('@playwright/test');
const AddProduct = require('../PageClass/AddProduct');
const Login = require('../PageClass/Login');
const Monitor = require('../PageClass/Monitor');
const SignUp = require('../PageClass/SignUp');
const productData = require('../testData/product.json');
const loginData = require('../testData/Testdata.json');
const monitorData = require('../testData/monitor.json');

const pageObjects = { Login };

function getPageElement(page, pagePath) {
  const [pageName, elementName, ...extraParts] = pagePath.trim().split('.');
  const PageObject = pageObjects[pageName];

  if (!PageObject || !elementName || extraParts.length > 0) {
    throw new Error(`Page element not found: ${pagePath}`);
  }

  const locator = new PageObject(page)[elementName];
  if (!locator) {
    throw new Error(`Page element not found: ${pagePath}`);
  }
  return locator;
}

async function clickPageElement(page, pagePath, elementType) {
  const normalizedType = elementType.toLowerCase();
  const elementName = pagePath.trim().split('.')[1];

  if (!['button', 'link'].includes(normalizedType)) {
    throw new Error(`Unsupported clickable element type: ${elementType}`);
  }

  if (!elementName || !elementName.toLowerCase().endsWith(normalizedType)) {
    throw new Error(`Expected a ${normalizedType} element at ${pagePath}`);
  }

  const locator = getPageElement(page, pagePath);
  if (typeof locator.click !== 'function') {
    throw new Error(`Page element not found: ${pagePath}`);
  }

  await expect(locator).toBeVisible();
  if (normalizedType === 'button') {
    await expect(locator).toBeEnabled();
  }
  await locator.click();
}

async function enterPageElement(page, value, pagePath) {
  const locator = getPageElement(page, pagePath);
  if (typeof locator.fill !== 'function') {
    throw new Error(`Page element does not accept text input: ${pagePath}`);
  }

  await expect(locator).toBeVisible();
  await locator.fill(value);
}

async function login(page, username, password) {
  const loginPage = new Login(page);
  await clickPageElement(page, 'Login.loginLink', 'link');
  await expect(loginPage.modal).toBeVisible();
  await enterPageElement(page, username, 'Login.usernameInput');
  await enterPageElement(page, password, 'Login.passwordInput');
  await clickPageElement(page, 'Login.submitButton', 'button');
}

async function verifyLoggedInUser(page, successMessage) {
  await expect(page.getByRole('link', { name: successMessage })).toBeVisible();
}

module.exports = {
  AddProduct,
  expect,
  Monitor,
  SignUp,
  clickPageElement,
  enterPageElement,
  login,
  loginData,
  monitorData,
  productData,
  verifyLoggedInUser,
};
