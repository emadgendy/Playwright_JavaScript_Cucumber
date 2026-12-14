const { expect } = require('@playwright/test');
const AddProduct = require('../PageClass/AddProduct');
const Login = require('../PageClass/Login');
const Monitor = require('../PageClass/Monitor');
const SignUp = require('../PageClass/SignUp');
const productData = require('./testData/product.json');
const loginData = require('./testData/Testdata.json');
const monitorData = require('./testData/monitor.json');
const { log } = require('./logger');

function getPageElement(page, pagePath) {
  const [pageName, elementName, ...extraParts] = pagePath.split('.').map((part) => part.trim());
  if (!pageName || !elementName || extraParts.length > 0) {
    throw new Error(`Page element not found: ${pagePath}`);
  }

  const pageObjects = {
    Login: new Login(page),
    SignUp: new SignUp(page),
    Monitor: new Monitor(page),
    AddProduct: new AddProduct(page),
  };
  const pageObject = pageObjects[pageName];
  if (!pageObject) {
    throw new Error(`Page element not found: ${pagePath}`);
  }

  const data = pageName === 'Monitor' ? monitorData : productData;
  return pageObject.getElement(elementName, data);
}

function waitForDialogMessage(page) {
  return new Promise((resolve, reject) => {
    page.once('dialog', async (dialog) => {
      try {
        const message = dialog.message();
        await dialog.accept();
        resolve(message);
      } catch (error) {
        reject(error);
      }
    });
  });
}

async function waitForModal(modal) {
  await expect(modal).toBeVisible();
  await modal.evaluate(async (element) => {
    await Promise.all(
      element.getAnimations({ subtree: true }).map((animation) => animation.finished),
    );
  });
}

async function clickPageElement(page, pagePath, elementType, uiState = {}) {
  if (!['button', 'link'].includes(elementType.toLowerCase())) {
    throw new Error(`Unsupported clickable element type: ${elementType}`);
  }
  const locator = getPageElement(page, pagePath);
  await expect(locator).toBeVisible();

  const normalizedPath = pagePath.split('.').map((part) => part.trim()).join('.');
  if (normalizedPath === 'SignUp.navigation') {
    await new SignUp(page).clickSignUp();
    return;
  }

  const requestPath = {
    'Monitor.category': '/bycat',
    'AddProduct.category': '/bycat',
    'AddProduct.product': '/view',
  }[normalizedPath];
  if (requestPath) {
    const responsePromise = page.waitForResponse((response) =>
      response.request().method() === 'POST' &&
      new URL(response.url()).pathname.endsWith(requestPath),
    );
    await locator.click();
    const response = await responsePromise;
    if (!response.ok()) {
      throw new Error(`Page data request to ${requestPath} failed with status ${response.status()}`);
    }
    return;
  }

  if (normalizedPath === 'SignUp.form' || normalizedPath === 'AddProduct.addToCart') {
    const messagePromise = waitForDialogMessage(page);
    await locator.click();
    const message = await messagePromise;
    if (normalizedPath === 'SignUp.form') {
      uiState.signupAlert = message;
      if (message === 'Sign up successful.') {
        await expect(new SignUp(page).getElement('modal')).toBeHidden();
      }
    } else {
      uiState.addToCartMessage = message;
    }
    return;
  }

  if (normalizedPath === 'Login.form') {
    uiState.loginAlert = '';
    const responsePromise = page.waitForResponse((response) =>
      response.request().method() === 'POST' &&
      new URL(response.url()).pathname.endsWith('/login'),
    );
    await locator.click();
    uiState.loginStatus = (await responsePromise).status();
    return;
  }

  if (normalizedPath === 'AddProduct.cart') {
    uiState.cartResponsePromise = page
      .waitForResponse((response) =>
        response.request().method() === 'POST' &&
        new URL(response.url()).pathname.endsWith('/viewcart'),
      )
      .then((response) => response.status());
  }

  await locator.click();

  if (normalizedPath === 'Login.navigation' || normalizedPath === 'Login.loginLink') {
    await waitForModal(getPageElement(page, 'Login.modal'));
  }

  if (normalizedPath === 'AddProduct.confirmation') {
    const orderModal = getPageElement(page, 'AddProduct.orderModal');
    if (await orderModal.isVisible()) {
      await getPageElement(page, 'AddProduct.orderModalClose').last().click();
      await expect(orderModal).toBeHidden();
    }
  }
}

async function enterPageElement(page, value, pagePath) {
  const locator = getPageElement(page, pagePath);
  await expect(locator).toBeVisible();
  await locator.fill(value);
}

async function login(page, username, password) {
  await clickPageElement(page, 'Login.loginLink', 'link');
  await waitForModal(getPageElement(page, 'Login.modal'));
  await enterPageElement(page, username, 'Login.usernameInput');
  await enterPageElement(page, password, 'Login.passwordInput');
  await clickPageElement(page, 'Login.submitButton', 'button');
}

async function verifyLoggedInUser(page, successMessage) {
  await expect(new Login(page).getElement('welcomeMessage')).toHaveText(successMessage);
}

function getPageText(page, pagePath, uiState) {
  const normalizedPath = pagePath.split('.').map((part) => part.trim()).join('.');
  const stateValues = {
    'SignUp.alert': uiState.signupAlert,
    'Login.requestStatus': uiState.loginStatus,
    'Login.alert': uiState.loginAlert,
  };
  if (Object.prototype.hasOwnProperty.call(stateValues, normalizedPath)) {
    const value = stateValues[normalizedPath];
    if (value === undefined) {
      throw new Error(`Page text not available: ${pagePath}`);
    }
    return String(value);
  }
  return getPageElement(page, pagePath);
}

async function verifyPageText(page, pagePath, matcher, expected, uiState) {
  const actual = getPageText(page, pagePath, uiState);
  if (typeof actual === 'string') {
    if (matcher === 'equal') {
      expect(actual).toBe(expected);
    } else {
      expect(actual).toContain(expected);
    }
    return;
  }

  if (matcher === 'equal') {
    await expect(actual).toHaveText(expected);
  } else if (pagePath.trim() === 'Login.welcomemsg') {
    await expect(actual).toContainText(expected, { timeout: 30000 });
  } else {
    await expect(actual).toContainText(expected);
  }
}

async function recordUiPerformance(page, name) {
  const metrics = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    if (!navigation) {
      throw new Error('Navigation performance entry is not available');
    }
    return {
      duration: navigation.duration,
      domContentLoaded: navigation.domContentLoadedEventEnd,
      load: navigation.loadEventEnd,
    };
  });
  await log('performance', `${name}: ${JSON.stringify(metrics)}`);
}

module.exports = {
  AddProduct,
  expect,
  getPageElement,
  getPageText,
  Monitor,
  login,
  loginData,
  monitorData,
  productData,
  recordUiPerformance,
  SignUp,
  clickPageElement,
  enterPageElement,
  verifyPageText,
  verifyLoggedInUser,
};
