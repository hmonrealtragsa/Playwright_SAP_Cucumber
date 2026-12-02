import { generate } from 'multiple-cucumber-html-reporter';

// Genera el informe HTML a partir del JSON que deja Cucumber en reports/cucumber-report.json.
generate({
  jsonDir: 'reports/json',
  reportPath: 'reports/html',
  pageTitle: 'SAP SuccessFactors - Informe de pruebas',
  reportName: 'Playwright + Cucumber',
  pageFooter: '<div style="text-align:center">Generado con multiple-cucumber-html-reporter</div>',
  displayDuration: true,
  durationInMS: true,
  customData: {
    title: 'Ejecución',
    data: [
      { label: 'Entorno', value: process.env.SAP_BASE_URL || 'SAP IAS / SuccessFactors' },
      { label: 'Fecha', value: new Date().toLocaleString('es-ES') },
    ],
  },
});
