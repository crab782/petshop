import { test, expect } from '@playwright/test';

/**
 * BI 报表 E2E 测试
 */
test.describe('BI Reports', () => {
  // 登录
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.fill('input[name="username"]', 'admin');
    await page.fill('input[name="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/);
  });

  test('显示报表页面', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    
    // 等待页面加载
    await page.waitForSelector('.bi-reports');
    
    // 验证页面标题
    await expect(page).toHaveTitle(/BI 报表/);
    
    // 验证报表列表表格显示
    await expect(page.locator('.reports-table')).toBeVisible();
    
    // 验证新建报表按钮显示
    await expect(page.locator('.add-report-button')).toBeVisible();
  });

  test('显示报表列表', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 验证报表数据显示
    await expect(page.locator('.report-item')).toBeVisible();
    
    // 验证报表名称显示
    await expect(page.locator('.report-name')).toBeVisible();
    
    // 验证报表类型显示
    await expect(page.locator('.report-type')).toBeVisible();
    
    // 验证报表状态显示
    await expect(page.locator('.report-status')).toBeVisible();
  });

  test('搜索报表', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 输入搜索关键词
    const searchInput = page.locator('.report-name-input');
    await searchInput.fill('测试报表');
    
    // 点击搜索按钮
    const searchButton = page.locator('.search-button');
    await searchButton.click();
    
    // 验证搜索结果显示
    await page.waitForTimeout(1000);
    await expect(page.locator('.report-item')).toBeVisible();
  });

  test('筛选报表', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 选择报表类型
    const typeSelect = page.locator('.report-type-select');
    await typeSelect.click();
    await page.locator('.el-select-dropdown__item').first().click();
    
    // 选择业务域
    const domainSelect = page.locator('.business-domain-select');
    await domainSelect.click();
    await page.locator('.el-select-dropdown__item').first().click();
    
    // 选择状态
    const statusSelect = page.locator('.status-select');
    await statusSelect.click();
    await page.locator('.el-select-dropdown__item').first().click();
    
    // 验证筛选结果显示
    await page.waitForTimeout(1000);
    await expect(page.locator('.report-item')).toBeVisible();
  });

  test('新建报表', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击新建报表按钮
    const addButton = page.locator('.add-report-button');
    await addButton.click();
    
    // 验证对话框显示
    await expect(page.locator('.create-report-dialog')).toBeVisible();
    
    // 填写报表名称
    await page.fill('.report-name-input', '新报表');
    
    // 选择报表类型
    const typeSelect = page.locator('.report-type-select');
    await typeSelect.click();
    await page.locator('.el-select-dropdown__item').filter({ hasText: '仪表板' }).click();
    
    // 选择业务域
    const domainSelect = page.locator('.business-domain-select');
    await domainSelect.click();
    await page.locator('.el-select-dropdown__item').filter({ hasText: '用户' }).click();
    
    // 点击保存按钮
    const saveButton = page.locator('.save-button');
    await saveButton.click();
    
    // 验证保存成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('编辑报表', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击编辑按钮
    const editButton = page.locator('.edit-button').first();
    await editButton.click();
    
    // 验证对话框显示
    await expect(page.locator('.edit-report-dialog')).toBeVisible();
    
    // 修改报表名称
    await page.fill('.report-name-input', '更新后的报表');
    
    // 点击保存按钮
    const saveButton = page.locator('.save-button');
    await saveButton.click();
    
    // 验证保存成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('查看报表详情', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击查看详情按钮
    const viewButton = page.locator('.view-button').first();
    await viewButton.click();
    
    // 验证详情对话框显示
    await expect(page.locator('.detail-dialog')).toBeVisible();
    
    // 验证报表详情显示
    await expect(page.locator('.report-detail')).toBeVisible();
  });

  test('预览报表', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击预览按钮
    const previewButton = page.locator('.preview-button').first();
    await previewButton.click();
    
    // 验证预览对话框显示
    await expect(page.locator('.preview-dialog')).toBeVisible();
    
    // 验证报表预览内容显示
    await expect(page.locator('.preview-content')).toBeVisible();
  });

  test('发布报表', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击发布按钮
    const publishButton = page.locator('.publish-button').first();
    await publishButton.click();
    
    // 验证确认对话框
    await page.waitForSelector('.el-message-box');
    
    // 点击确认
    const confirmButton = page.locator('.el-button--primary');
    await confirmButton.click();
    
    // 验证发布成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('下架报表', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击下架按钮
    const unpublishButton = page.locator('.unpublish-button').first();
    await unpublishButton.click();
    
    // 验证确认对话框
    await page.waitForSelector('.el-message-box');
    
    // 点击确认
    const confirmButton = page.locator('.el-button--primary');
    await confirmButton.click();
    
    // 验证下架成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('删除报表', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击删除按钮
    const deleteButton = page.locator('.delete-button').first();
    await deleteButton.click();
    
    // 验证确认对话框
    await page.waitForSelector('.el-message-box');
    
    // 点击确认
    const confirmButton = page.locator('.el-button--primary');
    await confirmButton.click();
    
    // 验证删除成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('导出报表 - PDF', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击导出按钮
    const exportButton = page.locator('.export-button').first();
    await exportButton.click();
    
    // 选择 PDF 格式
    await page.locator('.el-dropdown-menu__item').filter({ hasText: 'PDF' }).click();
    
    // 验证文件下载
    const downloadPromise = page.waitForEvent('download');
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('.pdf');
  });

  test('导出报表 - Excel', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击导出按钮
    const exportButton = page.locator('.export-button').first();
    await exportButton.click();
    
    // 选择 Excel 格式
    await page.locator('.el-dropdown-menu__item').filter({ hasText: 'Excel' }).click();
    
    // 验证文件下载
    const downloadPromise = page.waitForEvent('download');
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('.xlsx');
  });

  test('导出报表 - CSV', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击导出按钮
    const exportButton = page.locator('.export-button').first();
    await exportButton.click();
    
    // 选择 CSV 格式
    await page.locator('.el-dropdown-menu__item').filter({ hasText: 'CSV' }).click();
    
    // 验证文件下载
    const downloadPromise = page.waitForEvent('download');
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('.csv');
  });

  test('分享报表', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击分享按钮
    const shareButton = page.locator('.share-button').first();
    await shareButton.click();
    
    // 验证分享对话框显示
    await expect(page.locator('.share-dialog')).toBeVisible();
    
    // 验证分享链接生成
    await expect(page.locator('.share-link')).toBeVisible();
    
    // 点击复制链接按钮
    const copyButton = page.locator('.copy-button');
    await copyButton.click();
    
    // 验证复制成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('刷新报表数据', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击刷新按钮
    const refreshButton = page.locator('.refresh-button').first();
    await refreshButton.click();
    
    // 验证刷新成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('克隆报表', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击克隆按钮
    const cloneButton = page.locator('.clone-button').first();
    await cloneButton.click();
    
    // 验证克隆对话框显示
    await expect(page.locator('.clone-dialog')).toBeVisible();
    
    // 输入新报表名称
    await page.fill('.report-name-input', '克隆报表');
    
    // 点击确认按钮
    const confirmButton = page.locator('.confirm-button');
    await confirmButton.click();
    
    // 验证克隆成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('选择报表模板', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击模板按钮
    const templateButton = page.locator('.template-button');
    await templateButton.click();
    
    // 验证模板列表显示
    await expect(page.locator('.template-list')).toBeVisible();
    
    // 选择模板
    const templateItem = page.locator('.template-item').first();
    await templateItem.click();
    
    // 验证模板已选择
    await expect(templateItem).toHaveClass(/selected/);
  });

  test('批量操作 - 批量发布', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 选择多个报表
    await page.locator('.el-checkbox').first().check();
    await page.locator('.el-checkbox').nth(1).check();
    
    // 点击批量发布按钮
    const batchPublishButton = page.locator('.batch-publish-button');
    await batchPublishButton.click();
    
    // 验证确认对话框
    await page.waitForSelector('.el-message-box');
    
    // 点击确认
    const confirmButton = page.locator('.el-button--primary');
    await confirmButton.click();
    
    // 验证批量发布成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('批量操作 - 批量删除', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 选择多个报表
    await page.locator('.el-checkbox').first().check();
    await page.locator('.el-checkbox').nth(1).check();
    
    // 点击批量删除按钮
    const batchDeleteButton = page.locator('.batch-delete-button');
    await batchDeleteButton.click();
    
    // 验证确认对话框
    await page.waitForSelector('.el-message-box');
    
    // 点击确认
    const confirmButton = page.locator('.el-button--primary');
    await confirmButton.click();
    
    // 验证批量删除成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('分页功能', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 验证分页组件显示
    const pagination = page.locator('.pagination');
    await expect(pagination).toBeVisible();
    
    // 切换到下一页
    const nextPageButton = page.locator('.el-pagination__jump-next');
    await nextPageButton.click();
    
    // 验证页码更新
    await page.waitForTimeout(1000);
    await expect(page.locator('.report-item')).toBeVisible();
  });

  test('报表统计信息', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 验证统计卡片显示
    await expect(page.locator('.reports-stats')).toBeVisible();
    
    // 验证总报表数显示
    await expect(page.locator('.total-reports')).toBeVisible();
    
    // 验证已发布报表数显示
    await expect(page.locator('.published-reports')).toBeVisible();
  });

  test('报表分类树', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 验证分类树显示
    const categoryTree = page.locator('.category-tree');
    await expect(categoryTree).toBeVisible();
    
    // 展开分类
    const expandButton = page.locator('.el-tree-node__expand-icon').first();
    await expandButton.click();
    
    // 验证子分类显示
    await page.waitForTimeout(500);
    await expect(page.locator('.el-tree-node')).toBeVisible();
  });

  test('报表订阅功能', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击订阅按钮
    const subscribeButton = page.locator('.subscribe-button').first();
    await subscribeButton.click();
    
    // 验证订阅对话框显示
    await expect(page.locator('.subscribe-dialog')).toBeVisible();
    
    // 选择订阅频率
    const frequencySelect = page.locator('.frequency-select');
    await frequencySelect.click();
    await page.locator('.el-select-dropdown__item').filter({ hasText: '每天' }).click();
    
    // 点击保存按钮
    const saveButton = page.locator('.save-button');
    await saveButton.click();
    
    // 验证订阅成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('报表定时发送', async ({ page }) => {
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 点击定时发送按钮
    const scheduleButton = page.locator('.schedule-button').first();
    await scheduleButton.click();
    
    // 验证定时发送对话框显示
    await expect(page.locator('.schedule-dialog')).toBeVisible();
    
    // 设置发送时间
    await page.fill('.schedule-time-input', '09:00');
    
    // 选择接收人
    await page.locator('.recipient-select').click();
    await page.locator('.el-select-dropdown__item').first().click();
    
    // 点击保存按钮
    const saveButton = page.locator('.save-button');
    await saveButton.click();
    
    // 验证设置成功提示
    await page.waitForSelector('.el-message--success');
    await expect(page.locator('.el-message--success')).toBeVisible();
  });

  test('响应式设计 - 桌面端', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 验证布局正常
    await expect(page.locator('.reports-table')).toBeVisible();
    await expect(page.locator('.pagination')).toBeVisible();
  });

  test('响应式设计 - 平板端', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 验证布局自适应
    await expect(page.locator('.reports-table')).toBeVisible();
  });

  test('响应式设计 - 移动端', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    
    // 验证移动端布局
    await expect(page.locator('.reports-table')).toBeVisible();
  });

  test('性能测试 - 页面加载时间', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/admin/bi/reports');
    await page.waitForSelector('.bi-reports');
    const loadTime = Date.now() - startTime;
    
    // 验证加载时间小于 3 秒
    expect(loadTime).toBeLessThan(3000);
  });

  test('错误处理 - 网络错误', async ({ page }) => {
    await page.route('**/api/admin/bi/reports/**', route => route.abort('failed'));
    
    await page.goto('/admin/bi/reports');
    
    // 验证错误提示显示
    await page.waitForSelector('.error-message');
    await expect(page.locator('.error-message')).toBeVisible();
  });

  test('错误处理 - 数据为空', async ({ page }) => {
    await page.route('**/api/admin/bi/reports/**', route => 
      route.fulfill({ status: 200, body: JSON.stringify({ code: 200, data: { records: [], total: 0 } }) })
    );
    
    await page.goto('/admin/bi/reports');
    
    // 验证空状态显示
    await page.waitForSelector('.empty-state');
    await expect(page.locator('.empty-state')).toBeVisible();
  });
});
