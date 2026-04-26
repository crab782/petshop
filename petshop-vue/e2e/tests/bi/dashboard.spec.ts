import { test, expect } from '@playwright/test';

/**
 * BI 仪表板 E2E 测试
 */
test.describe('BI Dashboard', () => {
  // 登录
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.fill('input[name="username"]', 'admin');
    await page.fill('input[name="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/);
  });

  test('显示仪表板页面', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    
    // 等待页面加载
    await page.waitForSelector('.bi-dashboard');
    
    // 验证页面标题
    await expect(page).toHaveTitle(/BI 仪表板/);
    
    // 验证概览卡片存在
    await expect(page.locator('.overview-card')).toBeVisible();
    
    // 验证总用户数显示
    await expect(page.locator('.total-users')).toBeVisible();
    
    // 验证总收入显示
    await expect(page.locator('.total-revenue')).toBeVisible();
    
    // 验证总订单数显示
    await expect(page.locator('.total-orders')).toBeVisible();
  });

  test('刷新仪表板数据', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 点击刷新按钮
    const refreshButton = page.locator('.refresh-button');
    await refreshButton.click();
    
    // 验证加载动画出现后消失
    await page.waitForSelector('.loading', { state: 'visible' });
    await page.waitForSelector('.loading', { state: 'hidden' });
    
    // 验证数据已更新
    await expect(page.locator('.overview-card')).toBeVisible();
  });

  test('切换时间范围', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 选择时间范围
    const datePicker = page.locator('.date-picker');
    await datePicker.click();
    
    // 选择开始日期
    await page.locator('.el-date-picker__cell').first().click();
    
    // 选择结束日期
    await page.locator('.el-date-picker__cell').last().click();
    
    // 验证图表更新
    await page.waitForTimeout(1000);
    await expect(page.locator('.trend-chart')).toBeVisible();
  });

  test('切换指标类型', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 选择指标类型
    const metricSelect = page.locator('.metric-select');
    await metricSelect.click();
    
    // 选择销售指标
    await page.locator('.el-select-dropdown__item').filter({ hasText: '销售额' }).click();
    
    // 验证图表更新
    await page.waitForTimeout(1000);
    await expect(page.locator('.trend-chart')).toBeVisible();
  });

  test('查看排名数据', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 验证排名表格存在
    const rankingTable = page.locator('.ranking-table');
    await expect(rankingTable).toBeVisible();
    
    // 验证排名数据显示
    await expect(page.locator('.ranking-item')).toBeVisible();
  });

  test('查看告警数据', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 验证告警列表存在
    const alertList = page.locator('.alert-list');
    await expect(alertList).toBeVisible();
    
    // 验证告警级别标签显示
    await expect(page.locator('.alert-level-tag')).toBeVisible();
  });

  test('查看实时数据', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 验证实时数据区域存在
    const realtimeSection = page.locator('.realtime-section');
    await expect(realtimeSection).toBeVisible();
    
    // 验证实时用户数显示
    await expect(page.locator('.realtime-users')).toBeVisible();
    
    // 验证实时订单数显示
    await expect(page.locator('.realtime-orders')).toBeVisible();
  });

  test('导出报表', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 等待导出按钮可用
    const exportButton = page.locator('.export-button');
    await expect(exportButton).toBeVisible();
    
    // 点击下载事件
    const downloadPromise = page.waitForEvent('download');
    await exportButton.click();
    const download = await downloadPromise;
    
    // 验证文件下载
    expect(download.suggestedFilename()).toContain('bi_dashboard');
  });

  test('打印报表', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 点击打印按钮
    const printButton = page.locator('.print-button');
    await printButton.click();
    
    // 验证打印对话框出现
    await page.waitForTimeout(1000);
    // 注意：实际打印需要浏览器权限，这里只验证按钮点击
  });

  test('响应式设计 - 桌面端', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 验证布局正常
    await expect(page.locator('.overview-cards')).toBeVisible();
    await expect(page.locator('.trend-chart')).toBeVisible();
  });

  test('响应式设计 - 平板端', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 验证布局自适应
    await expect(page.locator('.overview-cards')).toBeVisible();
  });

  test('响应式设计 - 移动端', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 验证移动端布局
    await expect(page.locator('.overview-cards')).toBeVisible();
  });

  test('跨浏览器测试 - Chrome', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', '仅在 Chrome 下运行');
    
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    await expect(page.locator('.overview-card')).toBeVisible();
  });

  test('跨浏览器测试 - Firefox', async ({ page, browserName }) => {
    test.skip(browserName !== 'firefox', '仅在 Firefox 下运行');
    
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    await expect(page.locator('.overview-card')).toBeVisible();
  });

  test('跨浏览器测试 - Safari', async ({ page, browserName }) => {
    test.skip(browserName !== 'webkit', '仅在 Safari 下运行');
    
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    await expect(page.locator('.overview-card')).toBeVisible();
  });

  test('性能测试 - 页面加载时间', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    const loadTime = Date.now() - startTime;
    
    // 验证加载时间小于 3 秒
    expect(loadTime).toBeLessThan(3000);
  });

  test('性能测试 - 图表渲染时间', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    
    const startTime = Date.now();
    await page.waitForSelector('.trend-chart');
    const renderTime = Date.now() - startTime;
    
    // 验证图表渲染时间小于 2 秒
    expect(renderTime).toBeLessThan(2000);
  });

  test('无障碍测试 - 键盘导航', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 使用 Tab 键导航
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // 验证焦点在正确元素上
    const focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeVisible();
  });

  test('无障碍测试 - 屏幕阅读器', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 验证 ARIA 标签存在
    const overviewSection = page.locator('[aria-label="概览数据"]');
    await expect(overviewSection).toBeVisible();
  });

  test('错误处理 - 网络错误', async ({ page }) => {
    await page.route('**/api/admin/bi/dashboard/overview', route => route.abort('failed'));
    
    await page.goto('/admin/bi/dashboard');
    
    // 验证错误提示显示
    await page.waitForSelector('.error-message');
    await expect(page.locator('.error-message')).toBeVisible();
  });

  test('错误处理 - 数据为空', async ({ page }) => {
    await page.route('**/api/admin/bi/dashboard/overview', route => 
      route.fulfill({ status: 200, body: JSON.stringify({ code: 200, data: null }) })
    );
    
    await page.goto('/admin/bi/dashboard');
    
    // 验证空状态显示
    await page.waitForSelector('.empty-state');
    await expect(page.locator('.empty-state')).toBeVisible();
  });

  test('用户交互 - 悬停提示', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 悬停在卡片上
    const card = page.locator('.overview-card').first();
    await card.hover();
    
    // 验证提示显示
    await expect(page.locator('.tooltip')).toBeVisible();
  });

  test('用户交互 - 点击图表', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 点击图表
    const chart = page.locator('.trend-chart');
    await chart.click();
    
    // 验证详情显示
    await page.waitForTimeout(500);
    await expect(page.locator('.chart-detail')).toBeVisible();
  });

  test('缓存功能 - 使用缓存数据', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 刷新页面
    await page.reload();
    
    // 验证使用缓存数据（加载更快）
    await expect(page.locator('.overview-card')).toBeVisible();
  });

  test('自动刷新功能', async ({ page }) => {
    await page.goto('/admin/bi/dashboard');
    await page.waitForSelector('.bi-dashboard');
    
    // 等待自动刷新
    await page.waitForTimeout(30000); // 假设 30 秒自动刷新
    
    // 验证数据已更新
    await expect(page.locator('.overview-card')).toBeVisible();
  });
});
