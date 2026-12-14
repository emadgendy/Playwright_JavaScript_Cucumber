const { expect } = require('@playwright/test');

class AddProduct {
  constructor(page) {
    this.page = page;
    this.category = page.getByRole('link', { name: 'Phones' });
    this.price = page.locator('#tbodyid h3');
    this.addToCart = page.getByRole('link', { name: 'Add to cart' });
    this.cart = page.getByRole('link', { name: 'Cart', exact: true });
    this.cartProduct = page.locator('#tbodyid tr');
    this.totalprice = page.locator('#totalp');
    this.placeOrder = page.getByRole('button', { name: 'Place Order' });
    this.name = page.locator('#name');
    this.country = page.locator('#country');
    this.city = page.locator('#city');
    this.card = page.locator('#card');
    this.month = page.locator('#month');
    this.year = page.locator('#year');
    this.purchase = page.getByRole('button', { name: 'Purchase' });
    this.thankmsg = page.getByRole('heading', { name: 'Thank you for your purchase!' });
    this.confirmation = page.getByRole('button', { name: 'OK' });
    this.orderModal = page.locator('#orderModal');
    this.orderDetails = page.locator('#orderModal .modal-body');
    this.orderModalClose = this.orderModal.getByRole('button', { name: 'Close', exact: true });
    this.navigation = page.getByRole('link', { name: 'Log out' });
    this.login = page.getByRole('link', { name: 'Log in' });
  }

  getElement(name, data = {}) {
    const elements = {
      category: this.category,
      product: this.page.getByRole('link', { name: data.product, exact: true }),
      price: this.price,
      addToCart: this.addToCart,
      cart: this.cart,
      cartProduct: this.cartProduct,
      totalprice: this.totalprice,
      placeOrder: this.placeOrder,
      name: this.name,
      country: this.country,
      city: this.city,
      card: this.card,
      month: this.month,
      year: this.year,
      purchase: this.purchase,
      thankmsg: this.thankmsg,
      confirmation: this.confirmation,
      orderModal: this.orderModal,
      orderDetails: this.orderDetails,
      orderModalClose: this.orderModalClose,
      navigation: this.navigation,
      login: this.login,
    };
    const element = elements[name];
    if (!element) {
      throw new Error(`Add-product page element not found: ${name}`);
    }
    return element;
  }

  async addProduct(data) {
    await this.category.click();
    await this.getElement('product', data).click();
    await expect(this.price).toContainText(data.Price);
    let resolveDialogMessage;
    const dialogMessagePromise = new Promise((resolve) => {
      resolveDialogMessage = resolve;
    });
    this.page.once('dialog', async (dialog) => {
      const dialogMessage = dialog.message();
      await dialog.accept();
      resolveDialogMessage(dialogMessage);
    });
    await this.addToCart.click();
    const dialogMessage = await dialogMessagePromise;
    expect(dialogMessage).toBe(data.expectedMsg1);
    await this.cart.click();
    const expectedTotal = data.Price.replace(/[^\d]/g, '');
    await expect(this.totalprice).toHaveText(expectedTotal);
    await this.placeOrder.click();
  }

  async completePurchase(data) {
    for (const [field, value] of Object.entries({
      name: data.name,
      country: data.Country,
      city: data.City,
      card: data.Creditcard,
      month: data.Month,
      year: data.Year,
    })) {
      await this.getElement(field).fill(value);
    }

    await this.purchase.click();
    await expect(this.thankmsg).toBeVisible();
    await this.confirmation.click();
    if (await this.orderModal.isVisible()) {
      await this.orderModalClose.last().click();
      await expect(this.orderModal).toBeHidden();
    }
    await this.navigation.click();
    await expect(this.login).toBeVisible();
  }
}

module.exports = AddProduct;
