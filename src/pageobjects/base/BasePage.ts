import type { Locator, Page } from '@playwright/test';

/** Base común de los page objects: guarda la página y ofrece utilidades compartidas. */
class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /** Localizador de un control por su atributo data-testid (preferido en nuevos page objects). */
  protected byTestId(id: string): Locator {
    return this.page.getByTestId(id);
  }
}

export default BasePage;
