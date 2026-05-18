import { AUTH_FILE } from './playwright.config';
import * as fs from 'fs';

export default async function globalSetup(): Promise<void> {
  if (fs.existsSync(AUTH_FILE)) {
    fs.unlinkSync(AUTH_FILE);
  }
}