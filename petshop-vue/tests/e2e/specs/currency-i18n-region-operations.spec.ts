import { test, expect } from '@playwright/test';

/**
 * currency-i18n-region-operations 模块 E2E 测试
 * 该模块前端仅有管理后台「服务纠纷处理」页面（/admin/operations/service-dispute）。
 * 注意：该页面 API 调用路径为 /api/admin/operations/disputes，与后端 service-dispute 路径不一致（已记录缺陷），
 * 页面可打开但列表数据加载失败；此处只验证页面结构与控件。
 */
test.describe('服务纠纷处理页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('admin_token')), undefined, { timeout: 20000 });
  });

  test('服务纠纷处理页显示筛选条件与搜索框', async ({ page }) => {
    await page.goto('/admin/operations/service-dispute');
    const main = page.locator('main');
    await expect(main.getByPlaceholder('搜索纠纷编号、用户或商家')).toBeVisible({ timeout: 20000 });
    await expect(main.getByRole('button', { name: '搜索', exact: true })).toBeVisible();
  });

  test('服务纠纷处理页显示纠纷处理列表卡片', async ({ page }) => {
    await page.goto('/admin/operations/service-dispute');
    const main = page.locator('main');
    await expect(main.getByText('纠纷处理列表')).toBeVisible({ timeout: 20000 });
    await expect(main.getByRole('button', { name: /刷新/ })).toBeVisible();
  });
});
