import { test, expect } from '@playwright/test';

/**
 * Core 模块 E2E 测试（按当前真实登录页、管理后台仪表盘与用户管理页选择器编写）
 */
test.describe('Core 核心页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    // 登录成功后写入 admin_token；直接检查存储，避免登录页 query 中的 redirect 参数误匹配 URL
    await page.waitForFunction(() => Boolean(localStorage.getItem('admin_token')), undefined, { timeout: 20000 });
  });

  test('管理后台仪表盘显示欢迎语与快捷区域', async ({ page }) => {
    await page.goto('/admin/dashboard');
    const main = page.locator('main');
    await expect(main.getByRole('heading', { name: '欢迎回来，管理员！' })).toBeVisible({ timeout: 20000 });
    await expect(main.getByRole('heading', { name: '最近注册用户' })).toBeVisible();
    await expect(main.getByRole('heading', { name: '快捷操作' })).toBeVisible();
    await expect(main.getByRole('heading', { name: '系统公告' })).toBeVisible();
  });

  test('用户管理页显示搜索筛选区域', async ({ page }) => {
    await page.goto('/admin/users');
    const main = page.locator('main');
    await expect(main.getByText('搜索筛选')).toBeVisible({ timeout: 20000 });
    await expect(main.getByPlaceholder('请输入用户名或邮箱')).toBeVisible();
  });
});
