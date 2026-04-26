import { test, expect } from '@playwright/test';

/**
 * BI 分析 E2E 测试
 */
test.describe('BI Analysis', () => {
  // 登录
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.fill('input[name="username"]', 'admin');
    await page.fill('input[name="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/);
  });

  test('显示分析页面', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    
    // 等待页面加载
    await page.waitForSelector('.bi-analysis');
    
    // 验证页面标题
    await expect(page).toHaveTitle(/BI 分析/);
    
    // 验证标签页存在
    await expect(page.locator('.analysis-tabs')).toBeVisible();
    
    // 验证用户分析标签存在
    await expect(page.locator('.el-tabs__item').filter({ hasText: '用户分析' })).toBeVisible();
    
    // 验证商家分析标签存在
    await expect(page.locator('.el-tabs__item').filter({ hasText: '商家分析' })).toBeVisible();
    
    // 验证产品分析标签存在
    await expect(page.locator('.el-tabs__item').filter({ hasText: '产品分析' })).toBeVisible();
  });

  test('切换分析类型', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 点击商家分析标签
    await page.locator('.el-tabs__item').filter({ hasText: '商家分析' }).click();
    await page.waitForTimeout(1000);
    
    // 验证商家分析内容显示
    await expect(page.locator('.shop-analysis-section')).toBeVisible();
    
    // 点击产品分析标签
    await page.locator('.el-tabs__item').filter({ hasText: '产品分析' }).click();
    await page.waitForTimeout(1000);
    
    // 验证产品分析内容显示
    await expect(page.locator('.product-analysis-section')).toBeVisible();
  });

  test('用户增长分析', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 验证用户增长卡片显示
    await expect(page.locator('.user-growth-card')).toBeVisible();
    
    // 验证总用户数显示
    await expect(page.locator('.total-users')).toBeVisible();
    
    // 验证新增用户数显示
    await expect(page.locator('.new-users')).toBeVisible();
    
    // 验证增长率显示
    await expect(page.locator('.growth-rate')).toBeVisible();
  });

  test('用户行为分析', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 验证用户行为图表显示
    await expect(page.locator('.behavior-chart')).toBeVisible();
    
    // 验证行为数据表格显示
    await expect(page.locator('.behavior-table')).toBeVisible();
  });

  test('商家销售排名', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 切换到商家分析标签
    await page.locator('.el-tabs__item').filter({ hasText: '商家分析' }).click();
    await page.waitForTimeout(1000);
    
    // 验证销售排名表格显示
    const rankingTable = page.locator('.shop-ranking-table');
    await expect(rankingTable).toBeVisible();
    
    // 验证排名数据显示
    await expect(page.locator('.ranking-item')).toBeVisible();
  });

  test('产品销售趋势分析', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 切换到产品分析标签
    await page.locator('.el-tabs__item').filter({ hasText: '产品分析' }).click();
    await page.waitForTimeout(1000);
    
    // 验证销售趋势图表显示
    const trendChart = page.locator('.product-trend-chart');
    await expect(trendChart).toBeVisible();
  });

  test('营销活动分析', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 切换到营销分析标签
    await page.locator('.el-tabs__item').filter({ hasText: '营销分析' }).click();
    await page.waitForTimeout(1000);
    
    // 验证活动效果分析显示
    await expect(page.locator('.campaign-effect-section')).toBeVisible();
    
    // 验证转化率分析显示
    await expect(page.locator('.conversion-rate-section')).toBeVisible();
    
    // 验证 ROI 分析显示
    await expect(page.locator('.roi-section')).toBeVisible();
  });

  test('多维度分析', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 切换到多维度分析标签
    await page.locator('.el-tabs__item').filter({ hasText: '多维度分析' }).click();
    await page.waitForTimeout(1000);
    
    // 验证维度选择器显示
    await expect(page.locator('.dimension-select')).toBeVisible();
    
    // 验证指标选择器显示
    await expect(page.locator('.metric-select')).toBeVisible();
    
    // 验证分析结果显示
    await expect(page.locator('.analysis-result')).toBeVisible();
  });

  test('时间范围筛选', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 选择时间范围
    const datePicker = page.locator('.date-range-picker');
    await datePicker.click();
    
    // 选择开始日期
    await page.locator('.el-date-picker__cell').first().click();
    
    // 选择结束日期
    await page.locator('.el-date-picker__cell').last().click();
    
    // 验证分析结果更新
    await page.waitForTimeout(1000);
    await expect(page.locator('.analysis-result')).toBeVisible();
  });

  test('指标筛选', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 选择指标
    const metricSelect = page.locator('.metric-select');
    await metricSelect.click();
    
    // 选择销售额指标
    await page.locator('.el-select-dropdown__item').filter({ hasText: '销售额' }).click();
    
    // 验证分析结果更新
    await page.waitForTimeout(1000);
    await expect(page.locator('.analysis-result')).toBeVisible();
  });

  test('导出数据', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 点击导出按钮
    const exportButton = page.locator('.export-button');
    await expect(exportButton).toBeVisible();
    
    // 选择导出格式
    await exportButton.click();
    await page.locator('.el-dropdown-menu__item').filter({ hasText: 'Excel' }).click();
    
    // 验证文件下载
    const downloadPromise = page.waitForEvent('download');
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('bi_analysis');
  });

  test('打印报表', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 点击打印按钮
    const printButton = page.locator('.print-button');
    await printButton.click();
    
    // 验证打印对话框
    await page.waitForTimeout(1000);
  });

  test('保存分析配置', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 选择分析类型
    await page.locator('.el-tabs__item').filter({ hasText: '用户分析' }).click();
    await page.waitForTimeout(500);
    
    // 选择时间范围
    const datePicker = page.locator('.date-range-picker');
    await datePicker.click();
    await page.locator('.el-date-picker__cell').first().click();
    await page.locator('.el-date-picker__cell').last().click();
    await page.waitForTimeout(500);
    
    // 点击保存配置按钮
    const saveButton = page.locator('.save-config-button');
    await saveButton.click();
    
    // 验证保存成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('加载保存的配置', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 点击加载配置按钮
    const loadButton = page.locator('.load-config-button');
    await loadButton.click();
    
    // 选择保存的配置
    await page.locator('.el-select-dropdown__item').first().click();
    
    // 验证配置已加载
    await page.waitForTimeout(1000);
    await expect(page.locator('.analysis-result')).toBeVisible();
  });

  test('对比分析功能', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 点击对比按钮
    const compareButton = page.locator('.compare-button');
    await compareButton.click();
    
    // 选择对比期间
    await page.waitForTimeout(500);
    
    // 验证对比结果显示
    await expect(page.locator('.comparison-result')).toBeVisible();
  });

  test('趋势预测功能', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 点击预测按钮
    const predictButton = page.locator('.predict-button');
    await predictButton.click();
    
    // 选择预测期间
    await page.waitForTimeout(500);
    
    // 验证预测结果显示
    await expect(page.locator('.prediction-result')).toBeVisible();
  });

  test('异常检测功能', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 点击异常检测按钮
    const anomalyButton = page.locator('.anomaly-button');
    await anomalyButton.click();
    
    // 验证异常检测结果显示
    await page.waitForTimeout(1000);
    await expect(page.locator('.anomaly-result')).toBeVisible();
  });

  test('响应式设计 - 桌面端', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 验证布局正常
    await expect(page.locator('.analysis-tabs')).toBeVisible();
    await expect(page.locator('.analysis-content')).toBeVisible();
  });

  test('响应式设计 - 平板端', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 验证布局自适应
    await expect(page.locator('.analysis-tabs')).toBeVisible();
  });

  test('响应式设计 - 移动端', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 验证移动端布局
    await expect(page.locator('.analysis-tabs')).toBeVisible();
  });

  test('性能测试 - 页面加载时间', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    const loadTime = Date.now() - startTime;
    
    // 验证加载时间小于 3 秒
    expect(loadTime).toBeLessThan(3000);
  });

  test('性能测试 - 图表渲染时间', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    
    const startTime = Date.now();
    await page.waitForSelector('.trend-chart');
    const renderTime = Date.now() - startTime;
    
    // 验证图表渲染时间小于 2 秒
    expect(renderTime).toBeLessThan(2000);
  });

  test('错误处理 - 网络错误', async ({ page }) => {
    await page.route('**/api/admin/bi/analysis/**', route => route.abort('failed'));
    
    await page.goto('/admin/bi/analysis');
    
    // 验证错误提示显示
    await page.waitForSelector('.error-message');
    await expect(page.locator('.error-message')).toBeVisible();
  });

  test('错误处理 - 数据为空', async ({ page }) => {
    await page.route('**/api/admin/bi/analysis/**', route => 
      route.fulfill({ status: 200, body: JSON.stringify({ code: 200, data: null }) })
    );
    
    await page.goto('/admin/bi/analysis');
    
    // 验证空状态显示
    await page.waitForSelector('.empty-state');
    await expect(page.locator('.empty-state')).toBeVisible();
  });

  test('用户交互 - 悬停提示', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 悬停在图表上
    const chart = page.locator('.trend-chart');
    await chart.hover();
    
    // 验证提示显示
    await expect(page.locator('.tooltip')).toBeVisible();
  });

  test('用户交互 - 点击图表钻取', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 点击图表
    const chart = page.locator('.trend-chart');
    await chart.click();
    
    // 验证详情显示
    await page.waitForTimeout(500);
    await expect(page.locator('.chart-detail')).toBeVisible();
  });

  test('高级筛选功能', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 展开高级筛选
    const advancedFilterButton = page.locator('.advanced-filter-button');
    await advancedFilterButton.click();
    
    // 设置筛选条件
    await page.waitForTimeout(500);
    
    // 验证筛选条件输入框显示
    await expect(page.locator('.filter-input')).toBeVisible();
  });

  test('多维度交叉分析', async ({ page }) => {
    await page.goto('/admin/bi/analysis');
    await page.waitForSelector('.bi-analysis');
    
    // 切换到多维度分析
    await page.locator('.el-tabs__item').filter({ hasText: '多维度分析' }).click();
    await page.waitForTimeout(500);
    
    // 选择多个维度
    const dimensionSelect = page.locator('.dimension-select');
    await dimensionSelect.click();
    await page.locator('.el-select-dropdown__item').first().click();
    
    // 选择多个指标
    const metricSelect = page.locator('.metric-select');
    await metricSelect.click();
    await page.locator('.el-select-dropdown__item').first().click();
    
    // 点击分析按钮
    const analyzeButton = page.locator('.analyze-button');
    await analyzeButton.click();
    
    // 验证交叉分析结果显示
    await page.waitForTimeout(1000);
    await expect(page.locator('.cross-analysis-result')).toBeVisible();
  });
});
