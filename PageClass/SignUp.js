const { expect } = require('@playwright/test');

class SignUp {
  constructor(page) {
    this.page = page;
    this.navigation = page.getByRole('link', { name: 'Sign up' });
    this.modal = page.locator('#signInModal');
    this.usernameInput = page.locator('#sign-username');
    this.passwordInput = page.locator('#sign-password');
    this.submitButton = this.modal.locator('button').getByText('Sign up', { exact: true });
  }

  getElement(name) {
    const elements = {
      navigation: this.navigation,
      modal: this.modal,
      usernameInput: this.usernameInput,
      passwordInput: this.passwordInput,
      form: this.submitButton,
      submitButton: this.submitButton,
    };
    const element = elements[name];
    if (!element) {
      throw new Error(`Sign-up page element not found: ${name}`);
    }
    return element;
  }

  async clickSignUp() {
    await this.navigation.click();
    await expect(this.modal).toBeVisible();
    await this.modal.evaluate(async (element) => {
      await Promise.all(element.getAnimations({ subtree: true }).map((animation) => animation.finished));
    });
  }

  async submit(username, password) {
    if (username !== undefined) await this.usernameInput.fill(username);
    if (password !== undefined) await this.passwordInput.fill(password);
    let resolveDialogMessage;
    const dialogMessagePromise = new Promise((resolve) => {
      resolveDialogMessage = resolve;
    });
    this.page.once('dialog', async (dialog) => {
      const message = dialog.message();
      await dialog.accept();
      resolveDialogMessage(message);
    });
    await this.submitButton.click();
    return dialogMessagePromise;
  }
}

module.exports = SignUp;
