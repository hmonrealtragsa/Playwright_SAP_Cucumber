import { setWorldConstructor, World, type IWorldOptions } from '@cucumber/cucumber';
import type { BrowserContext, Page } from '@playwright/test';
import LoginPage from '../../src/pageobjects/LoginPage';

/** Estado compartido por los steps de cada escenario. */
export class CustomWorld extends World {
  context!: BrowserContext;
  page!: Page;
  loginPage!: LoginPage;
  rol = '';
  /** Última respuesta de API (status y cuerpo) para las aserciones. */
  apiStatus = 0;
  apiBody = '';
  /** Traza de la última llamada (petición + respuesta) para diagnosticar fallos. */
  apiTrace = '';
  /** idAbsentismo devuelto por la API en la última llamada que lo incluya. */
  idAbsentismo?: string;

  constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(CustomWorld);
