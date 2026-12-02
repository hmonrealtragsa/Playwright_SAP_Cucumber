import { DataTable, Then, When } from '@cucumber/cucumber';
import fs from 'fs';
import path from 'path';
import { expect, request, type Locator, type Page } from '@playwright/test';
import { APIS, FORM_FIELD_DATOS } from '../../src/config/apis';
import { CONSOLA_API_KEY } from '../../src/config/env';
import GestionarDatosPage from '../../src/pageobjects/GestionarDatosPage';
import HomePage from '../../src/pageobjects/HomePage';
import type { CustomWorld } from '../support/world';
/** Carpeta con los bodies JSON de la API de absentismos. */
const BODY_DIR = path.resolve(__dirname, '../data/Body/Absentismos');

/** Carpeta con las respuestas esperadas JSON de la API de absentismos. */
const RESPONSE_DIR = path.resolve(__dirname, '../data/Response/Absentismos');

/** Lee features/data/Body/Absentismos/<bodyName>.json. */
function leerBody(bodyName: string): Record<string, unknown> {
  const file = path.join(BODY_DIR, `${bodyName}.json`);
  if (!fs.existsSync(file)) {
    throw new Error(`No existe el body "${bodyName}": ${file}`);
  }
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** Lee features/data/Response/Absentismos/<responseName>.json. */
function leerResponse(responseName: string): Record<string, unknown> {
  const file = path.join(RESPONSE_DIR, `${responseName}.json`);
  if (!fs.existsSync(file)) {
    throw new Error(`No existe la respuesta esperada "${responseName}": ${file}`);
  }
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/**
 * Busca un campo por nombre en un objeto JSON, en cualquier nivel (p. ej. "error.mensaje").
 * Devuelve el primer valor encontrado o undefined.
 */
function buscarCampo(obj: unknown, campo: string): unknown {
  if (obj && typeof obj === 'object') {
    if (!Array.isArray(obj) && campo in obj) {
      return (obj as Record<string, unknown>)[campo];
    }
    for (const valor of Object.values(obj)) {
      const encontrado = buscarCampo(valor, campo);
      if (encontrado !== undefined) return encontrado;
    }
  }
  return undefined;
}

/** Parsea el cuerpo como JSON, o devuelve undefined si no lo es (sin lanzar error). */
function parsearRespuestaOpcional(cuerpo: string): unknown {
  try {
    return JSON.parse(cuerpo);
  } catch {
    return undefined;
  }
}

/** Parsea el cuerpo de la última respuesta de API como JSON. */
function parsearRespuesta(cuerpo: string): unknown {
  const json = parsearRespuestaOpcional(cuerpo);
  if (json === undefined) {
    throw new Error(`La respuesta no es JSON:\n${cuerpo}`);
  }
  return json;
}

/** Devuelve el texto con JSON indentado si es JSON; si no, el texto tal cual. */
function formatearCuerpo(cuerpo: string): string {
  const json = parsearRespuestaOpcional(cuerpo);
  return json === undefined ? cuerpo : JSON.stringify(json, null, 2);
}

/**
 * Sustituye los placeholders {variable} de la URL por las variables del escenario (CustomWorld).
 * Si una variable no existe, lanza error.
 */
function resolverUrl(plantilla: string, world: CustomWorld): string {
  const variables = world as unknown as Record<string, unknown>;
  return plantilla.replace(/\{(\w+)\}/g, (_, nombre: string) => {
    const valor = variables[nombre];
    if (valor === undefined || valor === '') {
      throw new Error(`La URL necesita la variable "${nombre}" y no está definida en el escenario`);
    }
    return String(valor);
  });
}

/**
 * Llama a una API registrada en src/config/apis.ts.
 * - api: nombre lógico de la API (clave de APIS).
 * - body: nombre del JSON en features/data/Body/Absentismos/. Vacío ("") = sin body (GET, DELETE).
 * Si la respuesta es correcta (success: true) y trae idAbsentismo, se guarda en this.idAbsentismo.
 * La traza (petición y respuesta) se adjunta al informe y, si hay error, se muestra en consola.
 */
When('User Call {string} API with method {string} and body {string}', async function (this: CustomWorld, api: string, method: string, bodyName: string) {
  const plantilla = APIS[api];
  if (!plantilla) {
    throw new Error(`No existe la API "${api}" en src/config/apis.ts`);
  }
  if (!CONSOLA_API_KEY) {
    throw new Error('No se ha encontrado CONSOLA_API_KEY en .env');
  }

  const url = resolverUrl(plantilla, this);
  const datos = bodyName ? leerBody(bodyName) : undefined;
  const multipart = datos ? { [FORM_FIELD_DATOS]: JSON.stringify(datos) } : undefined;

  const peticion = [
    `>>> ${method} ${url}`,
    `Body (${bodyName || 'sin body'}): ${datos ? JSON.stringify(datos) : '-'}`,
  ].join('\n');

  const cliente = await request.newContext({ ignoreHTTPSErrors: true });
  try {
    let response;
    try {
      response = await cliente.fetch(url, {
        method,
        headers: { Authorization: `ApiKey ${CONSOLA_API_KEY}` },
        multipart,
      });
    } catch (error) {
      const mensaje = `No se pudo llamar a ${method} ${url}: ${(error as Error).message}\n${peticion}`;
      console.error(mensaje);
      this.attach(mensaje, 'text/plain');
      throw new Error(mensaje);
    }

    this.apiStatus = response.status();
    this.apiBody = await response.text();
  } finally {
    await cliente.dispose();
  }

  this.apiTrace = `${peticion}\n<<< HTTP ${this.apiStatus}\n${formatearCuerpo(this.apiBody)}`;
  this.attach(this.apiTrace, 'text/plain');
  if (this.apiStatus >= 400) {
    console.error(this.apiTrace);
  }

  // Solo se guarda idAbsentismo si la creación ha sido correcta (success: true).
  const json = parsearRespuestaOpcional(this.apiBody);
  const idAbsentismo = buscarCampo(json, 'idAbsentismo');
  if (idAbsentismo !== undefined && buscarCampo(json, 'success') === true) {
    this.idAbsentismo = String(idAbsentismo);
  }
});

/**
 * Comprueba el código de estado y que la respuesta JSON contiene el campo indicado con el valor esperado.
 * Ej.: The API response has the status code "400" and contains the "mensaje" field with the value "..."
 */
Then('The API response has the status code {string} and contains the {string} field with the value {string}', async function (this: CustomWorld, status: string, campo: string, valorEsperado: string) {
  expect(this.apiStatus, `Código de estado distinto al esperado.\n${this.apiTrace}`).toBe(Number(status));

  const valorReal = buscarCampo(parsearRespuesta(this.apiBody), campo);
  // Se compara en texto: los booleanos y números de JSON se comparan con su representación ("true", "12").
  const valorRealTexto = typeof valorReal === 'string' ? valorReal : JSON.stringify(valorReal);
  expect(valorRealTexto, `No se encontró el campo "${campo}" con el valor esperado.\n${this.apiTrace}`).toBe(valorEsperado);
});

/**
 * Comprueba el código de estado y que la respuesta contiene todos los campos de
 * features/data/Response/Absentismos/<responseName>.json con sus valores.
 * Los campos extra de la respuesta real se ignoran (p. ej. osbDurationMs).
 */
Then('The API response has the status code {string} and the body matches the response file {string}', async function (this: CustomWorld, status: string, responseName: string) {
  expect(this.apiStatus, `Código de estado distinto al esperado.\n${this.apiTrace}`).toBe(Number(status));

  const esperado = leerResponse(responseName);
  expect(parsearRespuesta(this.apiBody), `La respuesta no coincide con ${responseName}.json.\n${this.apiTrace}`).toMatchObject(esperado);
});

// ===== Gestionar datos (SuccessFactors) =====
/**
 * Escribe en un combobox de SAP simulando teclado. Los desplegables de SAP necesitan
 * eventos keydown/keyup para abrir la lista, y fill() no los dispara.
 */
async function escribirEnCombo(page: Page, input: Locator, texto: string): Promise<void> {
  await input.click();
  await page.waitForTimeout(800);
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(800);
  await page.keyboard.type(texto);
}

/** Busca un texto en el desplegable "Tipo de objeto" y selecciona la opción indicada. */
When('User search {string} in the object type field and select {string}', async function (this: CustomWorld, texto: string, resultado: string) {
  const gestionar = new GestionarDatosPage(this.page);
  await escribirEnCombo(this.page, gestionar.tipoObjetoInput, texto);
  await gestionar.opcionExacta(resultado).click();
});

/**
 * Etiquetas del menú "Realizar acción" tal como aparecen en la UI (en español).
 * Permite escribir el step en inglés, como en los escenarios.
 */
const ETIQUETAS_MENU_ACCION: Record<string, string> = {
  'Navigate to workflow': 'Navegar al flujo de trabajo',
};

/** Pulsa "Realizar acción" y selecciona la opción indicada del menú. */
When('User click in doAction button and select {string}', async function (this: CustomWorld, opcion: string) {
  const gestionar = new GestionarDatosPage(this.page);
  await gestionar.realizarAccionButton.click();
  const etiqueta = ETIQUETAS_MENU_ACCION[opcion] ?? opcion;
  await gestionar.opcionMenuAccion(etiqueta).click();
});

/** Comprueba que aparece el pop-up de que el objeto ha sido purgado (tras el borrado). */
Then('User verifies pop-up with delete information is displayed', async function (this: CustomWorld) {
  const gestionar = new GestionarDatosPage(this.page);
  await expect(gestionar.popUpCon('El objeto correspondiente ya ha sido purgado.'), 'No aparece el pop-up de objeto purgado').toBeVisible({ timeout: 30_000 });
});

/** Busca el idAbsentismo guardado en el escenario en el desplegable de registros y lo selecciona. */
When('User search the saved idAbsentismo in the record field and select it', async function (this: CustomWorld) {
  if (!this.idAbsentismo) {
    throw new Error('No hay idAbsentismo guardado en el escenario: la llamada de creación no devolvió success: true');
  }
  const gestionar = new GestionarDatosPage(this.page);
  await escribirEnCombo(this.page, gestionar.registroInput, this.idAbsentismo);
  await gestionar.opcionQueContiene(this.idAbsentismo).click();
});

/**
 * Comprueba que cada campo del formulario muestra el valor indicado.
 * Tabla: | Campo | Valor |
 */
Then('User checks the absence fields are shown with their values', async function (this: CustomWorld, tabla: DataTable) {
  const gestionar = new GestionarDatosPage(this.page);
  for (const fila of tabla.hashes()) {
    await expect(gestionar.campo(fila['Campo']), `Valor incorrecto en el campo "${fila['Campo']}"`).toHaveText(fila['Valor']);
  }
});

// ===== Navegación: buscador global =====

/**
 * Busca un texto en el buscador global, selecciona el primer resultado que coincide
 * y comprueba que el título de la página es el del resultado.
 * Ej.: And User click in search button, write "Gestionar datos" and click "Gestionar datos" result
 */
When('User click in search button, write {string} and click {string} result', async function (this: CustomWorld, texto: string, resultadoTexto: string) {
  const home = new HomePage(this.page);

  await home.searchInput.click();
  await home.searchInput.fill(texto);

  await home.resultado(resultadoTexto).click();

  await expect(home.pageTitle).toHaveText(resultadoTexto, { timeout: 30_000 });
});
