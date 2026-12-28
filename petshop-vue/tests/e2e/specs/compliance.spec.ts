import { test, expect } from '@playwright/test';

/**
 * 合规管理（compliance）E2E 测试（按当前真实登录页与宠物身份页面选择器编写）
 */
test.describe('合规管理页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 20000 });
  });

  test('宠物身份备案页显示标题、录入按钮与筛选表单', async ({ page }) => {
    await page.goto('/admin/compliance/pet-identity');
    const main = page.locator('main');
    await expect(main.getByRole('heading', { name: '宠物身份备案' })).toBeVisible({ timeout: 20000 });
    await expect(main.getByRole('button', { name: '录入宠物身份' })).toBeVisible();
    await expect(main.getByPlaceholder('请输入宠物名称')).toBeVisible();
    await expect(main.getByText('宠物名称', { exact: true }).first()).toBeVisible();
  });

  test('进入录入宠物身份页面', async ({ page }) => {
    await page.goto('/admin/compliance/pet-identity');
    const main = page.locator('main');
    await expect(main.getByRole('heading', { name: '宠物身份备案' })).toBeVisible({ timeout: 20000 });

    await page.goto('/admin/compliance/pet-identity/create');
    await expect(main.getByRole('heading', { name: '录入宠物身份' })).toBeVisible({ timeout: 20000 });
    await expect(main.getByPlaceholder('请输入宠物品种')).toBeVisible();
    await expect(main.getByRole('button', { name: '返回列表' })).toBeVisible();
  });
});
