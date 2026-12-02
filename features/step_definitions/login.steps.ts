import { Given, Then, When } from '@cucumber/cucumber';
import { SAP_BASE_URL, SAP_PASSWORD, SAP_USERNAME } from '../../src/config/env';
import type { CustomWorld } from '../support/world';

/**
 * Devuelve el valor de una variable del .env (la contraseña).
 * Lanza error si la variable no existe o está vacía.
 */
function leerPasswordDeEnv(nombreVariable: string): string {
  const password = process.env[nombreVariable]?.trim();
  if (!password) {
    throw new Error(`No se ha encontrado la variable "${nombreVariable}" en .env`);
  }
  return password;
}

Given('User Navigate to the SAP Success login page', async function (this: CustomWorld) {
  await this.loginPage.goto(SAP_BASE_URL);
});

// Ej.: When User insert "hmonreal" and "hmonreal_pwd" and click Continue
//   - primer valor  -> usuario literal
//   - segundo valor -> nombre de la variable en .env que contiene la contraseña
When('User insert {string} and {string} and click Continue', async function (this: CustomWorld, usuario: string, nombrePassword: string) {
  const password = leerPasswordDeEnv(nombrePassword);
  await this.loginPage.login(usuario, password);
});

When('introduce su usuario con una contraseña incorrecta', async function (this: CustomWorld) {
  await this.loginPage.login(SAP_USERNAME, 'ContraseñaIncorrecta-' + Date.now());
});

Then('User sees an error message indicating invalid credentials', async function (this: CustomWorld) {
  await this.loginPage.expectLoginFailed();
});

Then('User Navigates to the SuccessFactors home page', async function (this: CustomWorld) {
  await this.loginPage.expectLoggedIn();
});





