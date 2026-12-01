import type { Locator, Page } from '@playwright/test';
import BasePage from './base/BasePage';

/** Pantalla principal tras iniciar sesión. Solo el control que confirma la sesión iniciada. */
class HomePage extends BasePage {
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.logoutButton = page.locator('[matripple]:has(i.fa-sign-out-alt)');
  }
}

export default HomePage;
