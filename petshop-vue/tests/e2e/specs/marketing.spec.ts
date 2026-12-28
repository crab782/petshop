import { test, expect } from '@playwright/test';

/**
 * 营销模块 E2E 测试（管理后台 /admin/operations/marketing-* 页面）。
 *
 * 说明与已知限制：
 * - 营销渠道管理页 /admin/operations/marketing-channel 当前为静态占位页（“功能开发中”），
 *   未调用 /api/admin/marketing-channels 接口；E2E 仅验证页面可访问与占位文案。
 * - 营销活动管理页 /admin/operations/marketing-activity 调用 /api/platform-operations（拼团/秒杀），
 *   不属于 marketing 契约的 30 个端点；E2E 仅验证页面标题、筛选与切换控件可渲染。
 */
test.describe('营销模块页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('admin_token')), undefined, { timeout: 20000 });
  });

  test('营销渠道管理页显示标题与开发中占位', async ({ page }) => {
    await page.goto('/admin/operations/marketing-channel');
    const main = page.locator('main');
    await expect(main.getByRole('heading', { name: '营销渠道管理' })).toBeVisible({ timeout: 20000 });
    await expect(main.getByText('功能开发中')).toBeVisible();
    await expect(main.getByText('营销渠道管理正在开发中...')).toBeVisible();
  });

  test('营销活动管理页显示标题、活动类型切换与搜索框', async ({ page }) => {
    await page.goto('/admin/operations/marketing-activity');
    const main = page.locator('main');
    await expect(main.getByText('营销活动管理').first()).toBeVisible({ timeout: 20000 });
    await expect(main.getByRole('button', { name: '拼团活动' })).toBeVisible();
    await expect(main.getByRole('button', { name: '秒杀活动' })).toBeVisible();
    await expect(main.getByRole('button', { name: '创建活动' })).toBeVisible();
    await expect(main.getByPlaceholder('请输入活动名称')).toBeVisible();

    await main.getByRole('button', { name: '秒杀活动' }).click();
    await expect(main.getByPlaceholder('请输入活动名称')).toBeVisible();
  });
});
