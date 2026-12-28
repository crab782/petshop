import { test, expect } from '@playwright/test';

/**
 * ERP 模块 E2E 测试（管理后台 /admin/erp/* 页面）
 * 页面调用 /api/admin/erp/* 接口，后端多为 stub，只验证页面结构与筛选控件。
 */
test.describe('ERP 管理页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('admin_token')), undefined, { timeout: 20000 });
  });

  test('店铺审核页显示搜索框与店铺审核列表', async ({ page }) => {
    await page.goto('/admin/erp/shop/audit');
    const main = page.locator('main');
    await expect(main.getByPlaceholder('搜索店铺名称')).toBeVisible({ timeout: 20000 });
    await expect(main.getByText('店铺审核列表')).toBeVisible();
  });

  test('店铺等级页显示搜索框与店铺等级列表', async ({ page }) => {
    await page.goto('/admin/erp/shop/level');
    const main = page.locator('main');
    await expect(main.getByPlaceholder('搜索等级名称')).toBeVisible({ timeout: 20000 });
    await expect(main.getByText('店铺等级列表')).toBeVisible();
  });
});
