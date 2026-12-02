import type { Locator, Page } from '@playwright/test';
import BasePage from './base/BasePage';

/** Pantalla principal tras iniciar sesión: buscador global, resultados y título de página. */
class HomePage extends BasePage {
  readonly logoutButton: Locator;
  readonly searchInput: Locator;
  readonly pageTitle: Locator;

  constructor(page: Page) {
    super(page);
    this.logoutButton = page.locator('[matripple]:has(i.fa-sign-out-alt)');
    this.searchInput = page.getByRole('searchbox', { name: 'Buscar acciones o personas' });
    this.pageTitle = page.locator('h1.globalPageTitle');
  }

  /** Resultado del buscador con el texto indicado (el primero que coincida). */
  resultado(texto: string): Locator {
    return this.page.locator(`ui5-search-item-xweb-global-header[text="${texto}"]`).first();
  }
}

export default HomePage;
