import { test, expect } from '@playwright/test';

/**
 * HIS 核心业务流程 E2E 测试
 * 测试完整的医疗业务流程
 */
test.describe('HIS 核心业务流程', () => {
  test.beforeEach(async ({ page }) => {
    // 登录
    await page.goto('/merchant/login');
    await page.getByPlaceholder('请输入手机号').fill('13912340001');
    await page.getByPlaceholder('请输入密码').fill('123456');
    await page.getByRole('button', { name: '登录', exact: true }).click();
    await page.waitForFunction(() => Boolean(localStorage.getItem('merchant_token')), undefined, { timeout: 20000 });
  });

  test('病历新建流程', async ({ page }) => {
    await page.goto('/merchant/his/medical-record');
    
    // 点击新建病历
    await page.getByRole('button', { name: '新建病历' }).click();
    await page.waitForURL(/\/merchant\/his\/medical-record\/edit\/new/);
    
    // 填写表单
    const app = page.locator('#app');
    await expect(app.locator('h2', { hasText: '新建病历' })).toBeVisible();
    
    // 检查表单字段
    await expect(app.getByLabel('宠物名称')).toBeVisible();
    await expect(app.getByLabel('宠物类型')).toBeVisible();
    await expect(app.getByLabel('主人姓名')).toBeVisible();
    await expect(app.getByLabel('联系电话')).toBeVisible();
    await expect(app.getByLabel('主诉')).toBeVisible();
    
    // 检查操作按钮
    await expect(app.getByRole('button', { name: '保存' })).toBeVisible();
    await expect(app.getByRole('button', { name: '取消' })).toBeVisible();
  });

  test('病历详情查看和打印', async ({ page }) => {
    await page.goto('/merchant/his/medical-record');
    
    // 等待列表加载
    await page.waitForSelector('table', { timeout: 20000 });
    
    // 点击第一个病历的查看详情
    const viewButton = page.getByRole('button', { name: '查看' }).first();
    if (await viewButton.isVisible()) {
      await viewButton.click();
      await page.waitForURL(/\/merchant\/his\/medical-record\/detail\/\d+/);
      
      const app = page.locator('#app');
      await expect(app.locator('h2', { hasText: '病历详情' })).toBeVisible();
      
      // 检查打印按钮
      await expect(app.getByRole('button', { name: '打印' })).toBeVisible();
      await expect(app.getByRole('button', { name: '导出' })).toBeVisible();
    }
  });

  test('诊疗编辑流程', async ({ page }) => {
    await page.goto('/merchant/his/treatment');
    
    // 等待列表加载
    await page.waitForSelector('table', { timeout: 20000 });
    
    // 点击编辑按钮
    const editButton = page.getByRole('button', { name: '编辑' }).first();
    if (await editButton.isVisible()) {
      await editButton.click();
      await page.waitForURL(/\/merchant\/his\/treatment\/edit\/\d+/);
      
      const app = page.locator('#app');
      await expect(app.locator('h2', { hasText: /编辑诊疗 | 新建诊疗/ })).toBeVisible();
      
      // 检查表单字段
      await expect(app.getByLabel('宠物名称')).toBeVisible();
      await expect(app.getByLabel('诊疗类型')).toBeVisible();
      await expect(app.getByLabel('诊断')).toBeVisible();
      await expect(app.getByLabel('治疗方案')).toBeVisible();
    }
  });

  test('检查检验编辑流程', async ({ page }) => {
    await page.goto('/merchant/his/examination');
    
    // 等待列表加载
    await page.waitForSelector('table', { timeout: 20000 });
    
    // 点击编辑按钮
    const editButton = page.getByRole('button', { name: '编辑' }).first();
    if (await editButton.isVisible()) {
      await editButton.click();
      await page.waitForURL(/\/merchant\/his\/examination\/edit\/\d+/);
      
      const app = page.locator('#app');
      await expect(app.locator('h2', { hasText: /编辑检查 | 新建检查/ })).toBeVisible();
      
      // 检查表单字段
      await expect(app.getByLabel('检查类型')).toBeVisible();
      await expect(app.getByLabel('检查项目名称')).toBeVisible();
      await expect(app.getByLabel('检查结果')).toBeVisible();
    }
  });

  test('住院登记流程', async ({ page }) => {
    await page.goto('/merchant/his/hospitalization');
    
    // 点击住院登记按钮
    const admitButton = page.getByRole('button', { name: '住院登记' }).first();
    if (await admitButton.isVisible()) {
      await admitButton.click();
      await page.waitForURL(/\/merchant\/his\/hospitalization\/admit/);
      
      const app = page.locator('#app');
      await expect(app.locator('h2', { hasText: '住院登记' })).toBeVisible();
      
      // 检查房间/床位选择器
      await expect(app.getByLabel('房间')).toBeVisible();
      await expect(app.getByLabel('床位')).toBeVisible();
      await expect(app.getByLabel('住院诊断')).toBeVisible();
    }
  });

  test('手术室排班流程', async ({ page }) => {
    await page.goto('/merchant/his/operating-room/schedule');
    
    const app = page.locator('#app');
    await expect(app.locator('h2', { hasText: '手术室排班' })).toBeVisible();
    
    // 点击新建排班
    await page.getByRole('button', { name: '新建排班' }).click();
    
    // 检查弹窗
    await expect(app.getByText('新建排班')).toBeVisible();
    await expect(app.getByLabel('手术室')).toBeVisible();
    await expect(app.getByLabel('日期')).toBeVisible();
    await expect(app.getByLabel('手术名称')).toBeVisible();
  });

  test('药品库存管理流程', async ({ page }) => {
    await page.goto('/merchant/his/medicine/stock');
    
    const app = page.locator('#app');
    await expect(app.locator('h2', { hasText: '药品库存' })).toBeVisible();
    
    // 检查库存概览
    await expect(app.getByText('当前库存')).toBeVisible();
    await expect(app.getByText('最低库存')).toBeVisible();
    await expect(app.getByText('最高库存')).toBeVisible();
    
    // 检查入库/出库按钮
    await expect(app.getByRole('button', { name: '入库' })).toBeVisible();
    await expect(app.getByRole('button', { name: '出库' })).toBeVisible();
  });

  test('处方管理流程', async ({ page }) => {
    await page.goto('/merchant/his/medicine/prescription');
    
    const app = page.locator('#app');
    await expect(app.locator('h2', { hasText: '处方管理' })).toBeVisible();
    
    // 点击新建处方
    await page.getByRole('button', { name: '新建处方' }).click();
    
    // 检查弹窗
    await expect(app.getByText('新建处方')).toBeVisible();
    await expect(app.getByLabel('宠物名称')).toBeVisible();
    await expect(app.getByLabel('主人姓名')).toBeVisible();
    await expect(app.getByLabel('诊断结果')).toBeVisible();
  });
});
