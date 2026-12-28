import { test, expect } from '@playwright/test';

/**
 * 类目管理（category）E2E 测试（按当前真实登录页与服务类目页面选择器编写）
 */
test.describe('类目管理页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByPlaceholder('请输入用户名或手机号').fill('admin');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 20000 });
  });

  test('服务类目管理页显示标题、工具栏与类目树卡片', async ({ page }) => {
    await page.goto('/admin/service-categories');
    const main = page.locator('main');
    await expect(main.getByRole('heading', { name: '服务类目管理' })).toBeVisible({ timeout: 20000 });
    await expect(main.getByRole('button', { name: '添加根类目' })).toBeVisible();
    await expect(main.getByRole('button', { name: '批量导入' })).toBeVisible();
    await expect(main.getByText('服务类目树')).toBeVisible();
  });

  test('从服务类目管理进入编辑页', async ({ page }) => {
    await page.goto('/admin/service-categories');
    const main = page.locator('main');
    await expect(main.getByRole('heading', { name: '服务类目管理' })).toBeVisible({ timeout: 20000 });

    await page.goto('/admin/service-categories/edit');
    await expect(main.getByRole('heading', { name: '新增服务类目' })).toBeVisible({ timeout: 20000 });
    await expect(main.getByPlaceholder('请输入类目名称')).toBeVisible();
    await expect(main.getByPlaceholder('请输入类目编码，如：PET_GROOMING')).toBeVisible();
  });
});
