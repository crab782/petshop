import { test, expect } from '@playwright/test';

/**
 * CRM 模块 E2E 测试（按当前真实登录页、CRM 用户管理页与会员管理页选择器编写）
 */
test.describe('CRM 页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('admin_token')), undefined, { timeout: 20000 });
  });

  test('CRM 用户管理页显示搜索筛选区域', async ({ page }) => {
    await page.goto('/admin/crm/users');
    const main = page.locator('main');
    await expect(main.getByText('搜索筛选')).toBeVisible({ timeout: 20000 });
    await expect(main.getByPlaceholder('用户名/手机号/邮箱')).toBeVisible();
  });

  test('CRM 会员管理页显示搜索筛选区域', async ({ page }) => {
    await page.goto('/admin/crm/member-management');
    const main = page.locator('main');
    await expect(main.getByText('搜索筛选')).toBeVisible({ timeout: 20000 });
    await expect(main.getByPlaceholder('用户名/手机号')).toBeVisible();
  });
});
