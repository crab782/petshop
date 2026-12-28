import { test, expect } from '@playwright/test';

test.describe('pms 管理端页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('admin_token')), undefined, { timeout: 20000 });
  });

  test('PMS 首页显示标题', async ({ page }) => {
    await page.goto('/pms/dashboard');
    const main = page.locator('main');
    await expect(main.getByText('PMS 管理平台').first()).toBeVisible({ timeout: 20000 });
  });
});
