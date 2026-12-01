import { After, AfterAll, Before, BeforeAll, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, type Browser } from '@playwright/test';
import LoginPage from '../../src/pageobjects/LoginPage';
import type { CustomWorld } from './world';

setDefaultTimeout(60_000);

let browser: Browser;

BeforeAll(async () => {
  browser = await chromium.launch({
    channel: 'chrome',
    headless: process.env.HEADLESS !== 'false',
  });
});

Before(async function (this: CustomWorld) {
  this.context = await browser.newContext({ ignoreHTTPSErrors: true });
  this.page = await this.context.newPage();
  this.loginPage = new LoginPage(this.page);
});

After(async function (this: CustomWorld, scenario) {
  if (scenario.result?.status === Status.FAILED) {
    const screenshot = await this.page.screenshot();
    this.attach(screenshot, 'image/png');
  }
  await this.context.close();
});

AfterAll(async () => {
  await browser?.close();
});
