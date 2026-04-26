/**
 * 风控系统 - 风控大盘 E2E 测试
 */

import { test, expect } from '@playwright/test'

test.describe('Risk Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // 管理员登录
    await page.goto('/admin/login')
    await page.fill('input[placeholder="用户名"]', 'admin')
    await page.fill('input[placeholder="密码"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL(/\/admin\/dashboard/)
    
    // 导航到风控大盘
    await page.goto('/admin/risk/dashboard')
  })

  test('should display risk dashboard page', async ({ page }) => {
    await expect(page).toHaveURL(/\/admin\/dashboard/)
    
    // 验证标题
    await expect(page.locator('h2:has-text("风控大盘")')).toBeVisible()
    
    // 验证统计卡片容器
    const statCards = page.locator('.el-col:has(.stat-card)')
    await expect(statCards).toHaveCount(5)
  })

  test('should display risk statistics cards', async ({ page }) => {
    // 验证交易风险卡片
    const transactionRiskCard = page.locator('.stat-card:has-text("交易风险")')
    await expect(transactionRiskCard).toBeVisible()
    
    // 验证内容风险卡片
    const contentRiskCard = page.locator('.stat-card:has-text("内容风险")')
    await expect(contentRiskCard).toBeVisible()
    
    // 验证资质风险卡片
    const qualificationRiskCard = page.locator('.stat-card:has-text("资质风险")')
    await expect(qualificationRiskCard).toBeVisible()
    
    // 验证数据风险卡片
    const dataRiskCard = page.locator('.stat-card:has-text("数据风险")')
    await expect(dataRiskCard).toBeVisible()
    
    // 验证安全风险卡片
    const securityRiskCard = page.locator('.stat-card:has-text("安全风险")')
    await expect(securityRiskCard).toBeVisible()
  })

  test('should display risk trend charts', async ({ page }) => {
    // 验证趋势图表容器
    const trendChart = page.locator('#risk-trend-chart')
    await expect(trendChart).toBeVisible()
    
    // 验证图表 canvas
    const canvas = trendChart.locator('canvas')
    await expect(canvas.first()).toBeVisible()
  })

  test('should display risk type distribution pie chart', async ({ page }) => {
    // 验证饼图容器
    const pieChart = page.locator('#risk-type-pie-chart')
    await expect(pieChart).toBeVisible()
    
    // 验证图表 canvas
    const canvas = pieChart.locator('canvas')
    await expect(canvas.first()).toBeVisible()
  })

  test('should display pending risks table', async ({ page }) => {
    // 验证待处理风险表格
    const riskTable = page.locator('.el-table:has-text("待处理风险")')
    await expect(riskTable).toBeVisible()
    
    // 验证表格列
    const headers = page.locator('.el-table__header th')
    await expect(headers.first()).toContainText(['风险类型', '风险等级', '描述', '时间', '操作'])
  })

  test('should change time range filter', async ({ page }) => {
    // 验证时间范围选择器
    const timeRangeSelect = page.locator('.el-select:has-text("近一周")')
    await expect(timeRangeSelect).toBeVisible()
    
    // 点击选择器
    await timeRangeSelect.click()
    
    // 选择"近一月"
    const monthOption = page.locator('.el-select-dropdown__item:has-text("近一月")')
    await expect(monthOption).toBeVisible()
    await monthOption.click()
    
    // 等待数据刷新
    await page.waitForTimeout(1000)
    
    // 验证图表已更新
    const trendChart = page.locator('#risk-trend-chart')
    await expect(trendChart).toBeVisible()
  })

  test('should display quick actions', async ({ page }) => {
    // 验证快捷操作区域
    const quickActions = page.locator('.quick-actions')
    await expect(quickActions).toBeVisible()
    
    // 验证各个快捷操作按钮
    const actionButtons = quickActions.locator('.action-card')
    await expect(actionButtons).not.toHaveCount(0)
    
    // 验证"虚假交易检测"按钮
    const falseTradeButton = quickActions.locator('.action-card:has-text("虚假交易检测")')
    await expect(falseTradeButton).toBeVisible()
    
    // 验证"恶意订单识别"按钮
    const maliciousOrderButton = quickActions.locator('.action-card:has-text("恶意订单识别")')
    await expect(maliciousOrderButton).toBeVisible()
    
    // 验证"刷单检测"按钮
    const brushOrderButton = quickActions.locator('.action-card:has-text("刷单检测")')
    await expect(brushOrderButton).toBeVisible()
  })

  test('should navigate to transaction risk page', async ({ page }) => {
    // 点击"虚假交易检测"快捷操作
    const falseTradeButton = page.locator('.action-card:has-text("虚假交易检测")')
    await falseTradeButton.click()
    
    // 验证导航成功
    await page.waitForURL(/\/admin\/risk\/transaction\/false-trade/)
    await expect(page).toHaveURL(/\/admin\/risk\/transaction\/false-trade/)
  })

  test('should handle risk item', async ({ page }) => {
    // 查找待处理风险表格中的操作按钮
    const handleButtons = page.locator('.el-table__body button:has-text("处理")')
    const count = await handleButtons.count()
    
    if (count > 0) {
      // 点击第一个处理按钮
      await handleButtons.first().click()
      
      // 验证处理对话框显示
      const dialog = page.locator('.el-dialog')
      await expect(dialog).toBeVisible()
      
      // 验证对话框标题
      const dialogTitle = page.locator('.el-dialog__title')
      await expect(dialogTitle).toContainText('处理风险')
      
      // 关闭对话框
      const cancelButton = page.locator('button:has-text("取消")')
      await cancelButton.click()
      
      // 验证对话框关闭
      await expect(dialog).not.toBeVisible()
    }
  })

  test('should refresh dashboard data', async ({ page }) => {
    // 查找刷新按钮
    const refreshButton = page.locator('button:has-text("刷新")')
    await expect(refreshButton).toBeVisible()
    
    // 点击刷新按钮
    await refreshButton.click()
    
    // 等待数据刷新
    await page.waitForTimeout(1000)
    
    // 验证图表仍然可见
    const trendChart = page.locator('#risk-trend-chart')
    await expect(trendChart).toBeVisible()
  })

  test('should display risk level tags', async ({ page }) => {
    // 验证风险等级标签
    const riskLevelTags = page.locator('.el-tag')
    await expect(riskLevelTags).not.toHaveCount(0)
    
    // 验证不同颜色的风险等级标签
    const highRiskTag = page.locator('.el-tag--danger:has-text("高")')
    const mediumRiskTag = page.locator('.el-tag--warning:has-text("中")')
    const lowRiskTag = page.locator('.el-tag--info:has-text("低")')
    
    // 至少应该有其中一种标签
    const hasAnyTag = await highRiskTag.count() > 0 || 
                     await mediumRiskTag.count() > 0 || 
                     await lowRiskTag.count() > 0
    expect(hasAnyTag).toBeTruthy()
  })
})
