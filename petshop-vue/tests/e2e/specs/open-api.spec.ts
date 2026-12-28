import { test, expect } from '@playwright/test';

test.describe('open-api 管理端页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('admin_token')), undefined, { timeout: 20000 });
  });

  test('应用管理页显示标题与刷新按钮', async ({ page }) => {
    await page.goto('/admin/api-management/applications');
    const main = page.locator('main');
    await expect(main.getByText('应用管理').first()).toBeVisible({ timeout: 20000 });
    await expect(main.getByRole('button', { name: '刷新' })).toBeVisible();
  });

  test('权限配置页显示标题', async ({ page }) => {
    await page.goto('/admin/api-management/permissions');
    const main = page.locator('main');
    await expect(main.getByText('权限配置').first()).toBeVisible({ timeout: 20000 });
  });

  test('Webhook 事件监控页显示标题', async ({ page }) => {
    await page.goto('/admin/api-management/webhook-events');
    const main = page.locator('main');
    await expect(main.getByText('Webhook 事件监控').first()).toBeVisible({ timeout: 20000 });
  });

  test('SDK 版本管理页显示标题', async ({ page }) => {
    await page.goto('/admin/api-management/sdk-versions');
    const main = page.locator('main');
    await expect(main.getByText('SDK 版本管理').first()).toBeVisible({ timeout: 20000 });
  });
});
