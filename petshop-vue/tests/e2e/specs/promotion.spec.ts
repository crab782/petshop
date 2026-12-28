import { test, expect } from '@playwright/test';

test.describe('promotion 管理端页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('admin_token')), undefined, { timeout: 20000 });
  });

  test('优惠规则管理页显示标题', async ({ page }) => {
    await page.goto('/admin/platform/promotion-rules');
    const main = page.locator('main');
    await expect(main.getByText('优惠规则管理').first()).toBeVisible({ timeout: 20000 });
  });
});
