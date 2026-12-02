import type { Locator, Page } from '@playwright/test';
import BasePage from './base/BasePage';

/** Pantalla "Gestionar datos": selector de tipo de objeto, selector de registro y formulario en modo lectura. */
class GestionarDatosPage extends BasePage {
  /** Desplegable "Tipo de objeto" (combobox de la izquierda). */
  readonly tipoObjetoInput: Locator;
  /** Desplegable "Registro" (combobox de la derecha, se habilita al elegir el tipo). */
  readonly registroInput: Locator;

  constructor(page: Page) {
    super(page);
    this.tipoObjetoInput = page.getByRole('combobox', { name: 'Seleccione un tipo de objeto para mostrar los registros' });
    this.registroInput = page.getByRole('combobox', { name: 'Seleccione el registro que debe mostrarse' });
  }

  /** Botón "Realizar acción" del registro abierto (despliega el menú de acciones). */
  get realizarAccionButton(): Locator {
    return this.page.getByRole('button', { name: 'Realizar acción', exact: true });
  }

  /** Opción del menú "Realizar acción" con el texto indicado (título del menú por data-testid). */
  opcionMenuAccion(texto: string): Locator {
    return this.byTestId('sfDropMenuPopupTitle').filter({ hasText: texto });
  }

  /** Pop-up (diálogo) que contiene el texto indicado. */
  popUpCon(texto: string): Locator {
    return this.page.locator('div.fd-dialog__body').filter({ hasText: texto });
  }

  /** Opción de la lista desplegable con el texto exacto indicado. */
  opcionExacta(texto: string): Locator {
    return this.page.getByRole('option', { name: texto, exact: true });
  }

  /** Opción de la lista desplegable que contiene el texto indicado (la primera). */
  opcionQueContiene(texto: string): Locator {
    return this.page.getByRole('option').filter({ hasText: texto }).first();
  }

  /** Valor mostrado en el campo del formulario con esa etiqueta (p. ej. "Fecha de inicio"). */
  campo(etiqueta: string): Locator {
    const exacta = new RegExp(`^${etiqueta.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
    const fila = this.page.locator('tr.form_field').filter({ has: this.page.locator('span.text', { hasText: exacta }) });
    return fila.locator('td.field_value').locator('span.readonly:visible, div[role="textbox"]:visible').first();
  }
}

export default GestionarDatosPage;
