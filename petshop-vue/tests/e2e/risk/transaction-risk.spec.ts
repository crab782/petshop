/**
 * 风控系统 - 交易风控 E2E 测试
 */

import { test, expect } from '@playwright/test'

test.describe('Transaction Risk Management', () => {
  test.beforeEach(async ({ page }) => {
    // 管理员登录
    await page.goto('/admin/login')
    await page.fill('input[placeholder="用户名"]', 'admin')
    await page.fill('input[placeholder="密码"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL(/\/admin\/dashboard/)
    
    // 导航到虚假交易检测页面
    await page.goto('/admin/risk/transaction/false-trade')
  })

  test('should display false trade detection page', async ({ page }) => {
    await expect(page).toHaveURL(/\/admin\/risk\/transaction\/false-trade/)
    
    // 验证标题
    await expect(page.locator('h2:has-text("虚假交易检测")')).toBeVisible()
    
    // 验证统计卡片
    const statCards = page.locator('.stat-card')
    await expect(statCards).not.toHaveCount(0)
  })

  test('should display risk transaction table', async ({ page }) => {
    // 验证表格容器
    const riskTable = page.locator('.el-table')
    await expect(riskTable).toBeVisible()
    
    // 验证表格列
    const headers = page.locator('.el-table__header th')
    await expect(headers.first()).toContainText(['交易 ID', '用户', '商家', '风险类型', '风险等级', '金额', '状态', '时间', '操作'])
  })

  test('should filter by risk type', async ({ page }) => {
    // 验证风险类型筛选器
    const riskTypeSelect = page.locator('.el-select:has-text("风险类型")')
    await expect(riskTypeSelect).toBeVisible()
    
    // 点击选择器
    await riskTypeSelect.click()
    
    // 选择"虚假交易"选项
    const falseTradeOption = page.locator('.el-select-dropdown__item:has-text("虚假交易")')
    await expect(falseTradeOption).toBeVisible()
    await falseTradeOption.click()
    
    // 点击搜索按钮
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    
    // 等待数据刷新
    await page.waitForTimeout(1000)
  })

  test('should filter by risk level', async ({ page }) => {
    // 验证风险等级筛选器
    const riskLevelSelect = page.locator('.el-select:has-text("风险等级")')
    await expect(riskLevelSelect).toBeVisible()
    
    // 点击选择器
    await riskLevelSelect.click()
    
    // 选择"高风险"选项
    const highRiskOption = page.locator('.el-select-dropdown__item:has-text("高")')
    await expect(highRiskOption).toBeVisible()
    await highRiskOption.click()
    
    // 点击搜索按钮
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    
    // 等待数据刷新
    await page.waitForTimeout(1000)
  })

  test('should view risk transaction detail', async ({ page }) => {
    // 查找查看详情按钮
    const viewButtons = page.locator('button:has-text("详情")')
    const count = await viewButtons.count()
    
    if (count > 0) {
      // 点击第一个查看详情按钮
      await viewButtons.first().click()
      
      // 验证详情对话框显示
      const dialog = page.locator('.el-dialog')
      await expect(dialog).toBeVisible()
      
      // 验证对话框标题
      const dialogTitle = page.locator('.el-dialog__title')
      await expect(dialogTitle).toContainText('交易风险详情')
      
      // 关闭对话框
      const closeButton = page.locator('button:has-text("关闭")')
      await closeButton.click()
      
      // 验证对话框关闭
      await expect(dialog).not.toBeVisible()
    }
  })

  test('should handle risk transaction', async ({ page }) => {
    // 查找处理按钮
    const handleButtons = page.locator('button:has-text("处理")')
    const count = await handleButtons.count()
    
    if (count > 0) {
      // 点击第一个处理按钮
      await handleButtons.first().click()
      
      // 验证处理对话框显示
      const dialog = page.locator('.el-dialog')
      await expect(dialog).toBeVisible()
      
      // 选择处理类型
      const handleTypeSelect = page.locator('.el-select:has-text("处理类型")')
      await handleTypeSelect.click()
      
      const markNormalOption = page.locator('.el-select-dropdown__item:has-text("标记为正常")')
      await expect(markNormalOption).toBeVisible()
      await markNormalOption.click()
      
      // 填写处理备注
      const remarkInput = page.locator('textarea[placeholder="处理备注"]')
      await expect(remarkInput).toBeVisible()
      await remarkInput.fill('经过核实，该交易为正常交易')
      
      // 点击确认处理
      const confirmButton = page.locator('button:has-text("确认处理")')
      await confirmButton.click()
      
      // 等待处理完成
      await page.waitForTimeout(1000)
      
      // 验证处理成功消息
      const successMessage = page.locator('.el-message--success')
      await expect(successMessage).toBeVisible()
    }
  })

  test('should batch handle risk transactions', async ({ page }) => {
    // 勾选第一行数据
    const firstCheckbox = page.locator('.el-table__body .el-checkbox').first()
    await firstCheckbox.click()
    
    // 验证批量操作按钮显示
    const batchHandleButton = page.locator('button:has-text("批量处理")')
    await expect(batchHandleButton).toBeVisible()
    
    // 点击批量处理按钮
    await batchHandleButton.click()
    
    // 验证批量处理对话框显示
    const dialog = page.locator('.el-dialog')
    await expect(dialog).toBeVisible()
    
    // 选择批量处理类型
    const handleTypeSelect = page.locator('.el-select:has-text("处理类型")')
    await handleTypeSelect.click()
    
    const markNormalOption = page.locator('.el-select-dropdown__item:has-text("标记为正常")')
    await markNormalOption.click()
    
    // 填写处理备注
    const remarkInput = page.locator('textarea[placeholder="批量处理备注"]')
    await remarkInput.fill('批量标记为正常交易')
    
    // 点击确认批量处理
    const confirmButton = page.locator('button:has-text("确认批量处理")')
    await confirmButton.click()
    
    // 等待处理完成
    await page.waitForTimeout(1000)
    
    // 验证处理成功消息
    const successMessage = page.locator('.el-message--success')
    await expect(successMessage).toBeVisible()
  })

  test('should display risk statistics', async ({ page }) => {
    // 验证统计卡片显示
    const totalRiskCard = page.locator('.stat-card:has-text("总风险数")')
    await expect(totalRiskCard).toBeVisible()
    
    const pendingRiskCard = page.locator('.stat-card:has-text("待处理")')
    await expect(pendingRiskCard).toBeVisible()
    
    const handledRiskCard = page.locator('.stat-card:has-text("已处理")')
    await expect(handledRiskCard).toBeVisible()
  })

  test('should export risk data', async ({ page }) => {
    // 查找导出按钮
    const exportButton = page.locator('button:has-text("导出")')
    await expect(exportButton).toBeVisible()
    
    // 点击导出按钮
    await exportButton.click()
    
    // 等待导出完成
    await page.waitForTimeout(2000)
    
    // 验证导出成功消息
    const successMessage = page.locator('.el-message--success')
    await expect(successMessage).toBeVisible()
  })

  test('should reset search form', async ({ page }) => {
    // 填写搜索条件
    const riskTypeSelect = page.locator('.el-select:has-text("风险类型")')
    await riskTypeSelect.click()
    const option = page.locator('.el-select-dropdown__item:has-text("虚假交易")')
    await option.click()
    
    const riskLevelSelect = page.locator('.el-select:has-text("风险等级")')
    await riskLevelSelect.click()
    const highRiskOption = page.locator('.el-select-dropdown__item:has-text("高")')
    await highRiskOption.click()
    
    // 点击重置按钮
    const resetButton = page.locator('button:has-text("重置")')
    await resetButton.click()
    
    // 等待重置完成
    await page.waitForTimeout(500)
    
    // 验证筛选器已重置
    const riskTypeValue = await riskTypeSelect.locator('.el-input__inner').textContent()
    expect(riskTypeValue).toContain('全部')
  })
})
