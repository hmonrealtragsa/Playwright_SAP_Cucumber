import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const readEnv = (name: string, fallback = ''): string => process.env[name]?.trim() || fallback;

export const SAP_BASE_URL = readEnv(
  'SAP_BASE_URL',
  'https://aphntbe9l.accounts.cloud.sap/saml2/idp/sso?sp=https://www.successfactors.com/empresadetT1&idp=https://aphntbe9l.accounts.ondemand.com',
);
export const SAP_USERNAME = readEnv('SAP_USERNAME');
export const SAP_PASSWORD = readEnv('SAP_PASSWORD');
export const CONSOLA_API_KEY = readEnv('CONSOLA_API_KEY');
