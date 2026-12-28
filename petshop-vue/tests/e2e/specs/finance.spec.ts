import { test, expect } from '@playwright/test';

/**
 * 金融管理模块 E2E 测试（管理后台 /admin/finance/* 页面）
 * 页面调用 /api/admin/finance/**，后端平台金融接口可由管理员访问。
 */
test.describe('金融管理页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('admin_token')), undefined, { timeout: 20000 });
  });

  test('金融概览页显示标题与快捷操作', async ({ page }) => {
    await page.goto('/admin/finance/overview');
    const main = page.locator('main');
    await expect(main.getByText('金融管理概览')).toBeVisible({ timeout: 20000 });
    await expect(main.getByText('快捷操作')).toBeVisible();
    await expect(main.getByRole('button', { name: '保险产品管理' })).toBeVisible();
  });

  test('保险产品管理页显示标题、搜索框与产品列表', async ({ page }) => {
    await page.goto('/admin/finance/insurance-products');
    const main = page.locator('main');
    await expect(main.getByText('保险产品管理')).toBeVisible({ timeout: 20000 });
    await expect(main.getByPlaceholder('请输入产品名称')).toBeVisible();
    await expect(main.getByText('产品列表')).toBeVisible();
  });
});
