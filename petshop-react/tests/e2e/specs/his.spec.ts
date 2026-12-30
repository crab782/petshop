import { test, expect } from '@playwright/test';

/**
 * HIS 模块 E2E 测试 - React 项目
 * 测试已完成的 React 迁移页面功能
 */
test.describe('HIS 模块 - React 页面', () => {
  test.beforeEach(async ({ page }) => {
    // 登录
    await page.goto('/merchant/login');
    await page.getByPlaceholder('请输入手机号').fill('13912340001');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('merchant_token')), undefined, { timeout: 20000 });
  });

  test('HIS 首页显示统计卡片和功能入口', async ({ page }) => {
    await page.goto('/merchant/his');
    const app = page.locator('#app');
    
    // 等待页面加载
    await expect(app.locator('h2', { hasText: 'HIS 系统' })).toBeVisible({ timeout: 20000 });
    
    // 检查统计卡片
    await expect(app.getByText('病历总数')).toBeVisible();
    await expect(app.getByText('诊疗总数')).toBeVisible();
    await expect(app.getByText('检查总数')).toBeVisible();
    
    // 检查功能入口
    await expect(app.getByRole('button', { name: /病历管理/ })).toBeVisible();
    await expect(app.getByRole('button', { name: /诊疗管理/ })).toBeVisible();
    await expect(app.getByRole('button', { name: /检查检验/ })).toBeVisible();
  });

  test('病历管理列表页显示搜索和操作按钮', async ({ page }) => {
    await page.goto('/merchant/his/medical-record');
    const app = page.locator('#app');
    
    await expect(app.locator('h2', { hasText: '病历管理' })).toBeVisible({ timeout: 20000 });
    await expect(app.getByPlaceholder('宠物名称/主人姓名')).toBeVisible();
    await expect(app.getByRole('button', { name: '新建病历' })).toBeVisible();
    await expect(app.getByRole('button', { name: '搜索', exact: true })).toBeVisible();
    await expect(app.getByRole('button', { name: '导出' })).toBeVisible();
  });

  test('诊疗管理列表页显示筛选和操作按钮', async ({ page }) => {
    await page.goto('/merchant/his/treatment');
    const app = page.locator('#app');
    
    await expect(app.locator('h2', { hasText: '诊疗管理' })).toBeVisible({ timeout: 20000 });
    await expect(app.getByPlaceholder('宠物名称/诊疗类型')).toBeVisible();
    await expect(app.getByRole('button', { name: '搜索', exact: true })).toBeVisible();
  });

  test('检查检验列表页显示筛选和操作按钮', async ({ page }) => {
    await page.goto('/merchant/his/examination');
    const app = page.locator('#app');
    
    await expect(app.locator('h2', { hasText: '检查检验' })).toBeVisible({ timeout: 20000 });
    await expect(app.getByPlaceholder('宠物名称/检查项目')).toBeVisible();
    await expect(app.getByRole('button', { name: '搜索', exact: true })).toBeVisible();
  });

  test('手术室管理列表页显示筛选和操作按钮', async ({ page }) => {
    await page.goto('/merchant/his/operating-room');
    const app = page.locator('#app');
    
    await expect(app.locator('h2', { hasText: '手术室管理' })).toBeVisible({ timeout: 20000 });
    await expect(app.getByPlaceholder('手术室名称')).toBeVisible();
    await expect(app.getByRole('button', { name: '搜索', exact: true })).toBeVisible();
  });

  test('药品管理列表页显示筛选和操作按钮', async ({ page }) => {
    await page.goto('/merchant/his/medicine');
    const app = page.locator('#app');
    
    await expect(app.locator('h2', { hasText: '药品管理' })).toBeVisible({ timeout: 20000 });
    await expect(app.getByPlaceholder('药品名称/批准文号')).toBeVisible();
    await expect(app.getByRole('button', { name: '搜索', exact: true })).toBeVisible();
  });

  test('住院管理列表页显示筛选和操作按钮', async ({ page }) => {
    await page.goto('/merchant/his/hospitalization');
    const app = page.locator('#app');
    
    await expect(app.locator('h2', { hasText: '住院管理' })).toBeVisible({ timeout: 20000 });
    await expect(app.getByPlaceholder('宠物名称/主人姓名')).toBeVisible();
    await expect(app.getByRole('button', { name: '搜索', exact: true })).toBeVisible();
  });
});
