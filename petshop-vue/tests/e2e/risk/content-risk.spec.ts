/**
 * 风控系统 - 内容风控 E2E 测试
 */

import { test, expect } from '@playwright/test'

test.describe('Content Risk Management', () => {
  test.beforeEach(async ({ page }) => {
    // 管理员登录
    await page.goto('/admin/login')
    await page.fill('input[placeholder="用户名"]', 'admin')
    await page.fill('input[placeholder="密码"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL(/\/admin\/dashboard/)
    
    // 导航到用户内容审核页面
    await page.goto('/admin/risk/content/user-content')
  })

  test('should display user content audit page', async ({ page }) => {
    await expect(page).toHaveURL(/\/admin\/risk\/content\/user-content/)
    
    // 验证标题
    await expect(page.locator('h2:has-text("用户内容审核")')).toBeVisible()
    
    // 验证统计卡片
    const statCards = page.locator('.stat-card')
    await expect(statCards).not.toHaveCount(0)
  })

  test('should display content audit table', async ({ page }) => {
    // 验证表格容器
    const auditTable = page.locator('.el-table')
    await expect(auditTable).toBeVisible()
    
    // 验证表格列
    const headers = page.locator('.el-table__header th')
    await expect(headers.first()).toContainText(['内容 ID', '用户', '内容类型', '内容', '风险等级', '状态', '时间', '操作'])
  })

  test('should filter by content type', async ({ page }) => {
    // 验证内容类型筛选器
    const contentTypeSelect = page.locator('.el-select:has-text("内容类型")')
    await expect(contentTypeSelect).toBeVisible()
    
    // 点击选择器
    await contentTypeSelect.click()
    
    // 选择"评论"选项
    const commentOption = page.locator('.el-select-dropdown__item:has-text("评论")')
    await expect(commentOption).toBeVisible()
    await commentOption.click()
    
    // 点击搜索按钮
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    
    // 等待数据刷新
    await page.waitForTimeout(1000)
  })

  test('should audit content - approve', async ({ page }) => {
    // 查找审核通过按钮
    const approveButtons = page.locator('button:has-text("通过")')
    const count = await approveButtons.count()
    
    if (count > 0) {
      // 点击第一个审核通过按钮
      await approveButtons.first().click()
      
      // 验证确认对话框显示
      page.on('dialog', async dialog => {
        expect(dialog.type()).toContain('confirm')
        await dialog.accept()
      })
      
      // 等待审核完成
      await page.waitForTimeout(1000)
      
      // 验证审核成功消息
      const successMessage = page.locator('.el-message--success')
      await expect(successMessage).toBeVisible()
    }
  })

  test('should audit content - reject', async ({ page }) => {
    // 查找审核拒绝按钮
    const rejectButtons = page.locator('button:has-text("拒绝")')
    const count = await rejectButtons.count()
    
    if (count > 0) {
      // 点击第一个审核拒绝按钮
      await rejectButtons.first().click()
      
      // 验证拒绝原因对话框显示
      const dialog = page.locator('.el-dialog')
      await expect(dialog).toBeVisible()
      
      // 填写拒绝原因
      const reasonInput = page.locator('textarea[placeholder="拒绝原因"]')
      await expect(reasonInput).toBeVisible()
      await reasonInput.fill('内容包含敏感信息')
      
      // 点击确认拒绝
      const confirmButton = page.locator('button:has-text("确认拒绝")')
      await confirmButton.click()
      
      // 等待审核完成
      await page.waitForTimeout(1000)
      
      // 验证审核成功消息
      const successMessage = page.locator('.el-message--success')
      await expect(successMessage).toBeVisible()
    }
  })

  test('should view content detail', async ({ page }) => {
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
      await expect(dialogTitle).toContainText('内容详情')
      
      // 关闭对话框
      const closeButton = page.locator('button:has-text("关闭")')
      await closeButton.click()
      
      // 验证对话框关闭
      await expect(dialog).not.toBeVisible()
    }
  })

  test('should batch audit content', async ({ page }) => {
    // 勾选第一行数据
    const firstCheckbox = page.locator('.el-table__body .el-checkbox').first()
    await firstCheckbox.click()
    
    // 验证批量操作按钮显示
    const batchApproveButton = page.locator('button:has-text("批量通过")')
    await expect(batchApproveButton).toBeVisible()
    
    // 点击批量通过按钮
    await batchApproveButton.click()
    
    // 验证确认对话框显示
    page.on('dialog', async dialog => {
      await dialog.accept()
    })
    
    // 等待处理完成
    await page.waitForTimeout(1000)
    
    // 验证处理成功消息
    const successMessage = page.locator('.el-message--success')
    await expect(successMessage).toBeVisible()
  })

  test('should display sensitive words statistics', async ({ page }) => {
    // 验证敏感词统计卡片
    const sensitiveWordCard = page.locator('.stat-card:has-text("敏感词")')
    await expect(sensitiveWordCard).toBeVisible()
  })

  test('should navigate to sensitive word management', async ({ page }) => {
    // 查找敏感词管理快捷入口
    const sensitiveWordLink = page.locator('a:has-text("敏感词管理")')
    await expect(sensitiveWordLink).toBeVisible()
    
    // 点击链接
    await sensitiveWordLink.click()
    
    // 验证导航成功
    await page.waitForURL(/\/admin\/risk\/rules\/sensitive-words/)
  })
})
