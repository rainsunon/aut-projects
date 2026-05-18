import { test } from '../fixtures/test-options';

test('login with existing username and valid password', async ({ pages }) => {
  await pages.loginPage.goto('/');
});
