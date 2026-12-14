class Login {
  constructor(page) {
    this.page = page;
    this.loginLink = page.getByRole('link', { name: 'Log in' });
    this.modal = page.locator('#logInModal');
    this.usernameInput = page.locator('#loginusername');
    this.passwordInput = page.locator('#loginpassword');
    this.submitButton = page.locator('#logInModal button').getByText('Log in', { exact: true });
  }

  getElement(name) {
    const elements = {
      navigation: this.loginLink,
      loginLink: this.loginLink,
      login: this.loginLink,
      modal: this.modal,
      form: this.submitButton,
      submitButton: this.submitButton,
      usernameInput: this.usernameInput,
      passwordInput: this.passwordInput,
      welcomemsg: this.page.locator('#nameofuser'),
      welcomeMessage: this.page.locator('#nameofuser'),
      logoutLink: this.page.getByRole('link', { name: 'Log out' }),
    };
    const element = elements[name];
    if (!element) {
      throw new Error(`Login page element not found: ${name}`);
    }
    return element;
  }
}

module.exports = Login;
