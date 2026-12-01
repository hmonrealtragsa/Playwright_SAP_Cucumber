# Playwright + Cucumber (SAP IAS / SuccessFactors)

Framework de pruebas del login de SAP IAS con Playwright y Cucumber (Gherkin en español).

## Estructura

```
cucumber.js                          Configuración de Cucumber (ts-node, formatos, rutas)
features/login.feature               Escenarios en Gherkin (Scenario Outline por rol + caso negativo)
features/step_definitions/           Steps (login.steps.ts)
features/support/world.ts            Estado compartido por escenario (page, loginPage, rol)
features/support/hooks.ts            Navegador, contexto por escenario y captura en fallo
src/pageobjects/LoginPage.ts         Page object de la pantalla de login y de la home
src/config/env.ts                    Variables de entorno (.env)
reports/cucumber.html                Informe HTML generado tras cada ejecución
```

## Primeros pasos

```bash
npm install
copy .env.example .env     # y rellena SAP_USERNAME, SAP_PASSWORD y los SAP_*_ROL_n
```

## Ejecución

```bash
npm test                                  # todos los escenarios
npm run test:login                        # solo @login
npm run test:roles                        # solo el Scenario Outline por rol
npx cucumber-js --name "ROL_1"            # un rol concreto
npm run test:report                       # abre el informe HTML (Windows)
```

Para ver el navegador: `HEADLESS=false npx cucumber-js` (en PowerShell: `$env:HEADLESS="false"; npx cucumber-js`).

## Añadir un rol

Añade una fila a la tabla de `Ejemplos:` en `features/login.feature` y sus variables `SAP_USER_<ROL>` y `SAP_PASSWORD_<ROL>` en `.env`.
