import { test, expect } from '@playwright/test';

test.describe('prediction 管理端页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('admin_token')), undefined, { timeout: 20000 });
  });

  test('预测分析页显示标题', async ({ page }) => {
    await page.goto('/admin/bi/predictions');
    const main = page.locator('main');
    await expect(main.getByText('预测分析').first()).toBeVisible({ timeout: 20000 });
  });
});
