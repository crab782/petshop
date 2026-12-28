import { test, expect } from '@playwright/test';

/**
 * 异常管理模块 E2E 测试（管理后台 /admin/exceptions/* 页面）
 * 前端页面调用 /api/admin/exceptions/**，后端实际为 /api/exception/**，只验证页面结构与控件。
 */
test.describe('异常管理页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('admin_token')), undefined, { timeout: 20000 });
  });

  test('异常列表页显示搜索区与列表卡片', async ({ page }) => {
    await page.goto('/admin/exceptions/list');
    const main = page.locator('main');
    await expect(main.getByText('异常搜索')).toBeVisible({ timeout: 20000 });
    await expect(main.getByPlaceholder('搜索标题、描述、错误码')).toBeVisible();
    await expect(main.getByText('异常列表')).toBeVisible();
  });

  test('异常规则页显示标题与新增按钮', async ({ page }) => {
    await page.goto('/admin/exceptions/rules');
    const main = page.locator('main');
    await expect(main.getByText('异常规则配置')).toBeVisible({ timeout: 20000 });
    await expect(main.getByRole('button', { name: '新增规则' })).toBeVisible();
  });

  test('审计日志页显示搜索区与列表卡片', async ({ page }) => {
    await page.goto('/admin/exceptions/audit');
    const main = page.locator('main');
    await expect(main.getByText('审计日志搜索')).toBeVisible({ timeout: 20000 });
    await expect(main.getByText('审计日志列表')).toBeVisible();
  });
});
