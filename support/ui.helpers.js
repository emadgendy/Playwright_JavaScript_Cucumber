// // const { expect } = require('@playwright/test');
// // const AddProduct = require('../PageClass/AddProduct');
// // const Login = require('../PageClass/Login');
// // const Monitor = require('../PageClass/Monitor');
// // const SignUp = require('../PageClass/SignUp');
// // const productData = require('../testData/product.json');
// // const loginData = require('../testData/Testdata.json');
// // const monitorData = require('../testData/monitor.json');
// // const { log } = require('./logger');

// // const pageObjects = { Login };

// // function getPageElement(page, pagePath) {
// //   const [pageName, elementName, ...extraParts] = pagePath.split('.').map((part) => part.trim());
// //   const key = `${pageName}.${elementName}`;
// //   if (!pageName || !elementName || extraParts.length > 0) {
// //     throw new Error(`Page element not found: ${pagePath}`);
// //   }

// //   const elementFactories = {
// //     'SignUp.navigation': (currentPage) => currentPage.getByRole('link', { name: 'Sign up' }),
// //     'SignUp.form': (currentPage) =>
// //       currentPage.locator('#signInModal button').getByText('Sign up', { exact: true }),
// //     'SignUp.usernameInput': (currentPage) => currentPage.locator('#sign-username'),
// //     'SignUp.passwordInput': (currentPage) => currentPage.locator('#sign-password'),
// //     'Login.navigation': (currentPage) => currentPage.getByRole('link', { name: 'Log in' }),
// //     'Login.form': (currentPage) =>
// //       currentPage.locator('#logInModal button').getByText('Log in', { exact: true }),
// //     'Login.welcomemsg': (currentPage) =>
// //       currentPage.getByRole('link', { name: /^Welcome/ }),
// //     'Monitor.category': (currentPage) => currentPage.getByRole('link', { name: 'Monitors' }),
// //     'Monitor.monitor1': (currentPage) =>
// //       currentPage.getByRole('link', { name: monitorData.monitor1, exact: true }),
// //     'Monitor.monitor2': (currentPage) =>
// //       currentPage.getByRole('link', { name: monitorData.monitor2, exact: true }),
// //     'Monitor.m1price': (currentPage) =>
// //       currentPage.getByText(monitorData.m1Price, { exact: true }),
// //     'Monitor.m2price': (currentPage) =>
// //       currentPage.getByText(monitorData.m2Price, { exact: true }),
// //     'AddProduct.category': (currentPage) => currentPage.getByRole('link', { name: 'Phones' }),
// //     'AddProduct.product': (currentPage) =>
// //       currentPage.getByRole('link', { name: productData.product, exact: true }),
// //     'AddProduct.price': (currentPage) => currentPage.locator('#tbodyid h3'),
// //     'AddProduct.addToCart': (currentPage) =>
// //       currentPage.getByRole('link', { name: 'Add to cart' }),
// //     'AddProduct.cart': (currentPage) =>
// //       currentPage.getByRole('link', { name: 'Cart', exact: true }),
// //     'AddProduct.cartProduct': (currentPage) => currentPage.locator('#tbodyid tr'),
// //     'AddProduct.totalprice': (currentPage) => currentPage.locator('#totalp'),
// //     'AddProduct.placeOrder': (currentPage) =>
// //       currentPage.getByRole('button', { name: 'Place Order' }),
// //     'AddProduct.name': (currentPage) => currentPage.locator('#name'),
// //     'AddProduct.country': (currentPage) => currentPage.locator('#country'),
// //     'AddProduct.city': (currentPage) => currentPage.locator('#city'),
// //     'AddProduct.card': (currentPage) => currentPage.locator('#card'),
// //     'AddProduct.month': (currentPage) => currentPage.locator('#month'),
// //     'AddProduct.year': (currentPage) => currentPage.locator('#year'),
// //     'AddProduct.purchase': (currentPage) =>
// //       currentPage.getByRole('button', { name: 'Purchase' }),
// //     'AddProduct.thankmsg': (currentPage) =>
// //       currentPage.getByRole('heading', { name: 'Thank you for your purchase!' }),
// //     'AddProduct.confirmation': (currentPage) =>
// //       currentPage.getByRole('button', { name: 'OK' }),
// //     'AddProduct.navigation': (currentPage) =>
// //       currentPage.getByRole('link', { name: 'Log out' }),
// //     'AddProduct.login': (currentPage) => currentPage.getByRole('link', { name: 'Log in' }),
// //   };
// //   const elementFactory = elementFactories[key];
// //   if (elementFactory) {
// //     return elementFactory(page);
// //   }

// //   const PageObject = pageObjects[pageName];

// //   if (!PageObject) {
// //     throw new Error(`Page element not found: ${pagePath}`);
// //   }

// //   const locator = new PageObject(page)[elementName];
// //   if (!locator) {
// //     throw new Error(`Page element not found: ${pagePath}`);
// //   }
// //   return locator;
// // }

// // function waitForDialogMessage(page) {
// //   return new Promise((resolve, reject) => {
// //     page.once('dialog', async (dialog) => {
// //       try {
// //         const message = dialog.message();
// //         await dialog.accept();
// //         resolve(message);
// //       } catch (error) {
// //         reject(error);
// //       }
// //     });
// //   });
// // }

// // async function waitForModal(page, selector) {
// //   const modal = page.locator(selector);
// //   await expect(modal).toBeVisible();
// //   await modal.evaluate(async (element) => {
// //     await Promise.all(
// //       element.getAnimations({ subtree: true }).map((animation) => animation.finished),
// //     );
// //   });
// // }

// // async function clickPageElement(page, pagePath, elementType, uiState = {}) {
// //   const normalizedType = elementType.toLowerCase();

// //   if (!['button', 'link'].includes(normalizedType)) {
// //     throw new Error(`Unsupported clickable element type: ${elementType}`);
// //   }

// //   const locator = getPageElement(page, pagePath);
// //   if (typeof locator.click !== 'function') {
// //     throw new Error(`Page element not found: ${pagePath}`);
// //   }

// //   await expect(locator).toBeVisible();
// //   if (normalizedType === 'button') {
// //     await expect(locator).toBeEnabled();
// //   }

// //   const normalizedPath = pagePath.split('.').map((part) => part.trim()).join('.');
// //   if (normalizedPath === 'SignUp.navigation') {
// //     await new SignUp(page).clickSignUp();
// //     return;
// //   }

// //   if (normalizedPath === 'SignUp.form' || normalizedPath === 'AddProduct.addToCart') {
// //     const dialogMessage = waitForDialogMessage(page);
// //     await locator.click();
// //     const message = await dialogMessage;
// //     if (normalizedPath === 'SignUp.form') {
// //       uiState.signupAlert = message;
// //       if (message === 'Sign up successful.') {
// //         await expect(page.locator('#signInModal')).toBeHidden();
// //       }
// //     } else {
// //       uiState.addToCartMessage = message;
// //     }
// //     return;
// //   }

// //   if (normalizedPath === 'Login.form') {
// //     uiState.loginAlert = '';
// //     const responsePromise = page.waitForResponse((response) => {
// //       const request = response.request();
// //       return request.method() === 'POST' &&
// //         new URL(response.url()).pathname.endsWith('/login');
// //     });
// //     await locator.click();
// //     uiState.loginStatus = (await responsePromise).status();
// //     return;
// //   }

// //   if (normalizedPath === 'AddProduct.cart') {
// //     uiState.cartResponsePromise = page
// //       .waitForResponse((response) => {
// //         const request = response.request();
// //         return request.method() === 'POST' &&
// //           new URL(response.url()).pathname.endsWith('/viewcart');
// //       })
// //       .then((response) => response.status());
// //   }

// //   await locator.click();

// //   if (normalizedPath === 'Login.navigation' || normalizedPath === 'Login.loginLink') {
// //     await waitForModal(page, '#logInModal');
// //   }

// //   if (normalizedPath === 'AddProduct.confirmation') {
// //     const orderModal = page.locator('#orderModal');
// //     if (await orderModal.isVisible()) {
// //       await orderModal.getByRole('button', { name: 'Close', exact: true }).last().click();
// //       await expect(orderModal).toBeHidden();
// //     }
// //   }
// // }

// // async function enterPageElement(page, value, pagePath) {
// //   const locator = getPageElement(page, pagePath);
// //   if (typeof locator.fill !== 'function') {
// //     throw new Error(`Page element does not accept text input: ${pagePath}`);
// //   }

// //   await expect(locator).toBeVisible();
// //   await locator.fill(value);
// // }

// // async function login(page, username, password) {
// //   const loginPage = new Login(page);
// //   await clickPageElement(page, 'Login.loginLink', 'link');
// //   await expect(loginPage.modal).toBeVisible();
// //   await enterPageElement(page, username, 'Login.usernameInput');
// //   await enterPageElement(page, password, 'Login.passwordInput');
// //   await clickPageElement(page, 'Login.submitButton', 'button');
// // }

// // async function verifyLoggedInUser(page, successMessage) {
// //   await expect(page.getByRole('link', { name: successMessage })).toBeVisible();
// // }

// // function getPageText(page, pagePath, uiState) {
// //   const normalizedPath = pagePath.split('.').map((part) => part.trim()).join('.');
// //   const stateValues = {
// //     'SignUp.alert': uiState.signupAlert,
// //     'Login.requestStatus': uiState.loginStatus,
// //     'Login.alert': uiState.loginAlert,
// //   };

// //   if (Object.prototype.hasOwnProperty.call(stateValues, normalizedPath)) {
// //     const value = stateValues[normalizedPath];
// //     if (value === undefined) {
// //       throw new Error(`Page text not available: ${pagePath}`);
// //     }
// //     return String(value);
// //   }

// //   return getPageElement(page, pagePath);
// // }

// // async function recordUiPerformance(page, name) {
// //   const metrics = await page.evaluate(() => {
// //     const navigation = performance.getEntriesByType('navigation')[0];
// //     if (!navigation) {
// //       throw new Error('Navigation performance entry is not available');
// //     }
// //     return {
// //       duration: navigation.duration,
// //       domContentLoaded: navigation.domContentLoadedEventEnd,
// //       load: navigation.loadEventEnd,
// //     };
// //   });
// //   await log('performance', `${name}: ${JSON.stringify(metrics)}`);
// // }

// // module.exports = {
// //   AddProduct,
// //   expect,
// //   Monitor,
// //   SignUp,
// //   clickPageElement,
// //   enterPageElement,
// //   getPageText,
// //   login,
// //   loginData,
// //   monitorData,
// //   productData,
// //   recordUiPerformance,
// //   verifyLoggedInUser,
// // };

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
  verifyLoggedInUser,
};
