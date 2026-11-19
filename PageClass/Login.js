class Login {
  constructor(page) {

    this.loginLink = page.getByRole('link', { name: 'Log in' });

    this.modal = page.locator('#logInModal');

    this.usernameInput = page.locator('#loginusername');

    this.passwordInput = page.locator('#loginpassword');

    this.submitButton = page.locator('#logInModal button').getByText('Log in', { exact: true });
  }
}

module.exports = Login;
