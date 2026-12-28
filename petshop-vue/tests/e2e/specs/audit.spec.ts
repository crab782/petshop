import { test, expect } from '@playwright/test';

/**
 * 安全审计 E2E 测试（按当前真实登录页与审计页面选择器编写）
 */
test.describe('安全审计路由与页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 20000 });
  });

  test('审计概览显示四类统计卡片', async ({ page }) => {
    await page.goto('/admin/audit/dashboard');
    const main = page.locator('main');
    await expect(main.getByRole('heading', { name: '安全审计概览' })).toBeVisible({ timeout: 20000 });
    await expect(main.getByText('操作日志总数')).toBeVisible();
    await expect(main.getByText('登录日志总数')).toBeVisible();
    await expect(main.getByText('API 调用总数')).toBeVisible();
    await expect(main.getByText('安全告警', { exact: true })).toBeVisible();
  });

  test('从审计概览进入操作日志与 IP 黑名单页面', async ({ page }) => {
    await page.goto('/admin/audit/dashboard');
    const main = page.locator('main');
    await expect(main.getByRole('heading', { name: '安全审计概览' })).toBeVisible({ timeout: 20000 });

    await page.goto('/admin/audit/operation-log');
    await expect(main.getByText('操作日志', { exact: true }).first()).toBeVisible({ timeout: 20000 });

    await page.goto('/admin/audit/ip-blacklist');
    await expect(main.getByText('IP 黑名单管理')).toBeVisible({ timeout: 20000 });
    await expect(main.getByText('暂无数据')).toBeVisible();
  });
});
