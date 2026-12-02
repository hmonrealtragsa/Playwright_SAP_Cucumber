/**
 * Registro de todas las APIs de los tests.
 * Clave: nombre lógico que se usa en el .feature (User Call "<nombre>" API ...).
 * Valor: URL. Los placeholders {variable} se sustituyen por variables del escenario
 * (p. ej. {idAbsentismo}, guardada tras una creación correcta).
 *
 * Los bodies están en: features/data/Body/<Api>/<NombreBody>.json
 * Las respuestas esperadas están en: features/data/Response/<Api>/<NombreResponse>.json
 */

export const APIS: Record<string, string> = {
  Absentismos: 'https://consola-sido2-sap.tragsa.es/api/api/v1/absentismos',
  AbsentismosPorId: 'https://consola-sido2-sap.tragsa.es/api/api/v1/absentismos/{idAbsentismo}',
};

/** Nombre del campo de form-data donde viaja el JSON. */
export const FORM_FIELD_DATOS = 'datos';
