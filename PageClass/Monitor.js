const { expect } = require('@playwright/test');

class Monitor {
  constructor(page) {
    this.page = page;
  }

  getElement(name, data = {
    monitor1: 'Apple monitor 24',
    monitor2: 'ASUS Full HD',
    m1Price: '$400',
    m2Price: '$230',
  }) {
    const elements = {
      category: this.page.getByRole('link', { name: 'Monitors' }),
      monitor1: this.page.getByRole('link', { name: data.monitor1, exact: true }),
      monitor2: this.page.getByRole('link', { name: data.monitor2, exact: true }),
      m1price: this.page.getByText(data.m1Price, { exact: true }),
      m2price: this.page.getByText(data.m2Price, { exact: true }),
    };
    return elements[name];
  }

  async isMonitorDisplayed(data) {
    await this.getElement('category').click();
    await expect(this.getElement('monitor1', data)).toBeVisible();
    await expect(this.getElement('m1price', data)).toBeVisible();
    await expect(this.getElement('monitor2', data)).toBeVisible();
    await expect(this.getElement('m2price', data)).toBeVisible();
  }
}

module.exports = Monitor;
