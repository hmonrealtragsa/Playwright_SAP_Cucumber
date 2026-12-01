import { expect, type Locator, type Page } from '@playwright/test';
import BasePage from './base/BasePage';

/**
 * Pantalla de inicio de sesión de SAP IAS (SuccessFactors - empresadetT1).
 * Formulario único: usuario + contraseña + botón "Continuar".
 */
class LoginPage extends BasePage {
  readonly form: Locator;
  readonly userNameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  // Mensaje de error de login (p. ej. "No hemos podido autenticarle. Vuelva a intentarlo.")
  readonly errorMessage: Locator;
  readonly closeErrorButton: Locator;

  // Home de SuccessFactors (tras el login)
  readonly globalHeader: Locator;
  readonly accountAvatar: Locator;
  readonly homeMenuItem: Locator;

  constructor(page: Page) {
    super(page);
    this.form = page.locator('#logOnForm');
    this.userNameInput = page.locator('#j_username');
    this.passwordInput = page.locator('#j_password');
    this.submitButton = page.locator('#logOnFormSubmit');

    this.errorMessage = page.locator('#globalMessages').getByRole('alert');
    this.closeErrorButton = this.errorMessage.getByRole('button', { name: 'Cerrar mensaje de error' });

    this.globalHeader = page.getByTestId('sf-global-header');
    this.accountAvatar = page.locator('ui5-avatar-xweb-global-header[accessible-name^="Account Navigation for"]');
    this.homeMenuItem = page.getByTestId('HOME');
  }

  async goto(url: string): Promise<void> {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    await expect(this.userNameInput).toBeVisible({ timeout: 15000 });
  }

  async login(username: string, password: string): Promise<void> {
    await this.userNameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  /** Comprueba que el login ha fallado: se muestra el error, seguimos en SSO y no se carga la home. */
  async expectLoginFailed(): Promise<void> {
    await expect(this.errorMessage).toBeVisible({ timeout: 15000 });
    await expect(this.errorMessage).toContainText(/No hemos podido autenticarle|could not authenticate you/);
    await expect(this.page).toHaveURL(/\/saml2\/idp\/sso/);
    await expect(this.userNameInput).toBeVisible();
    await expect(this.globalHeader).toHaveCount(0);
  }

  /**
   * Comprueba que la sesión está iniciada y que se ha cargado la home de SuccessFactors.
   * Se verifican varias señales independientes para evitar falsos positivos.
   */
  async expectLoggedIn(): Promise<void> {
    await expect(this.page).toHaveURL(/\.hr\.cloud\.sap\//, { timeout: 30_000 });
    await expect(this.page).not.toHaveURL(/\/saml2\/idp\/sso/);
    await expect(this.page).not.toHaveURL(/\/login(\?|$)/);
    await expect(this.page).toHaveTitle(/^Home - SAP SuccessFactors$/, { timeout: 30_000 });
    await expect(this.globalHeader).toBeVisible({ timeout: 30_000 });
    await expect(this.accountAvatar).toBeVisible({ timeout: 30_000 });
    await expect(this.homeMenuItem).toHaveCount(1);
  }
}

export default LoginPage;
