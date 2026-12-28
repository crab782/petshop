import { test, expect } from '@playwright/test';

/**
 * BI 仪表板 E2E 测试（按当前真实登录页与仪表板页面选择器编写）
 */
test.describe('BI Dashboard (analytics/BI)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 20000 });
  });

  test('显示 BI 数据看板与实时数据区域', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await expect(page.getByRole('heading', { name: 'BI 数据看板' })).toBeVisible({ timeout: 20000 });
    await expect(page.getByText('实时数据')).toBeVisible();
    await expect(page.getByText('总用户数')).toBeVisible();
    await expect(page.getByText('总订单数')).toBeVisible();
  });

  test('从 BI 看板进入数据采集页面', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await expect(page.getByRole('heading', { name: 'BI 数据看板' })).toBeVisible({ timeout: 20000 });
    await page.goto('/admin/bi/collection');
    await expect(page.locator('body')).toContainText(/数据采集|采集/, { timeout: 20000 });
  });
});
