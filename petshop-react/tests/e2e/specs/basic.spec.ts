import { test, expect } from '@playwright/test';

/**
 * 基础功能 E2E 测试
 * 测试登录、导航、权限等基础功能
 */
test.describe('基础功能测试', () => {
  test('商家登录成功', async ({ page }) => {
    await page.goto('/merchant/login');
    
    // 填写登录表单
    await page.getByPlaceholder('请输入手机号').fill('13912340001');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    
    // 等待登录成功
    await page.waitForFunction(() => Boolean(localStorage.getItem('merchant_token')), undefined, { timeout: 20000 });
    
    // 检查是否跳转到首页
    await expect(page).toHaveURL(/\/merchant\/home/);
  });

  test('登录失败 - 错误密码', async ({ page }) => {
    await page.goto('/merchant/login');
    
    await page.getByPlaceholder('请输入手机号').fill('13912340001');
    await page.getByPlaceholder('请输入密码').fill('wrongpassword');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    
    // 等待错误提示
    await expect(page.getByText('密码错误', { exact: false })).toBeVisible({ timeout: 5000 });
  });

  test('页面导航 - 侧边栏菜单', async ({ page }) => {
    // 先登录
    await page.goto('/merchant/login');
    await page.getByPlaceholder('请输入手机号').fill('13912340001');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('merchant_token')), undefined, { timeout: 20000 });
    
    // 测试 HIS 导航
    const hisMenu = page.getByText('HIS').first();
    if (await hisMenu.isVisible()) {
      await hisMenu.click();
      await page.waitForTimeout(1000);
      
      // 检查子菜单
      await expect(page.getByText('病历管理')).toBeVisible();
      await expect(page.getByText('诊疗管理')).toBeVisible();
      await expect(page.getByText('检查检验')).toBeVisible();
    }
  });

  test('页面加载性能', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/merchant/his');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    // 页面加载时间应小于 5 秒
    expect(loadTime).toBeLessThan(5000);
  });

  test('响应式布局', async ({ page }) => {
    await page.goto('/merchant/login');
    
    // 测试移动端视图
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.getByPlaceholder('请输入手机号')).toBeVisible();
    
    // 测试平板视图
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.getByPlaceholder('请输入手机号')).toBeVisible();
    
    // 测试桌面视图
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.getByPlaceholder('请输入手机号')).toBeVisible();
  });
});
