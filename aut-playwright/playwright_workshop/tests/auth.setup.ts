import { test as setup, request } from '@playwright/test';
import { AUTH_FILE } from '../playwright.config';
import { userData } from '../datafactory/user.data';

setup('authenticate via API', async ({}) => {
  const context = await request.newContext({ storageState: undefined });
  const response = await context.post(
    'https://conduit-api.bondaracademy.com/api/users/login',
    {
      data: {
        user: { email: userData.email, password: userData.password },
      },
    },
  );

  if (!response.ok()) {
    throw new Error(`Authentication failed: ${response.status()} ${await response.text()}`);
  }

  await context.storageState({ path: AUTH_FILE });
  await context.dispose();
});

