/**
 * 风控系统 - 资质审核 E2E 测试
 */

import { test, expect } from '@playwright/test'

test.describe('Qualification Audit Management', () => {
  test.beforeEach(async ({ page }) => {
    // 管理员登录
    await page.goto('/admin/login')
    await page.fill('input[placeholder="用户名"]', 'admin')
    await page.fill('input[placeholder="密码"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL(/\/admin\/dashboard/)
    
    // 导航到资质审核页面
    await page.goto('/admin/risk/qualification/shop')
  })

  test('should display qualification audit page', async ({ page }) => {
    await expect(page).toHaveURL(/\/admin\/risk\/qualification\/shop/)
    
    // 验证标题
    await expect(page.locator('h2:has-text("商家资质审核")')).toBeVisible()
    
    // 验证统计卡片
    const statCards = page.locator('.stat-card')
    await expect(statCards).not.toHaveCount(0)
  })

  test('should display qualification audit table', async ({ page }) => {
    // 验证表格容器
    const auditTable = page.locator('.el-table')
    await expect(auditTable).toBeVisible()
    
    // 验证表格列
    const headers = page.locator('.el-table__header th')
    await expect(headers.first()).toContainText(['商家 ID', '商家名称', '资质类型', '资质图片', '状态', '提交时间', '操作'])
  })

  test('should filter by audit status', async ({ page }) => {
    // 验证审核状态筛选器
    const statusSelect = page.locator('.el-select:has-text("审核状态")')
    await expect(statusSelect).toBeVisible()
    
    // 点击选择器
    await statusSelect.click()
    
    // 选择"待审核"选项
    const pendingOption = page.locator('.el-select-dropdown__item:has-text("待审核")')
    await expect(pendingOption).toBeVisible()
    await pendingOption.click()
    
    // 点击搜索按钮
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    
    // 等待数据刷新
    await page.waitForTimeout(1000)
  })

  test('should view qualification detail', async ({ page }) => {
    // 查找查看详情按钮
    const viewButtons = page.locator('button:has-text("查看详情")')
    const count = await viewButtons.count()
    
    if (count > 0) {
      // 点击第一个查看详情按钮
      await viewButtons.first().click()
      
      // 验证详情对话框显示
      const dialog = page.locator('.el-dialog')
      await expect(dialog).toBeVisible()
      
      // 验证对话框标题
      const dialogTitle = page.locator('.el-dialog__title')
      await expect(dialogTitle).toContainText('资质详情')
      
      // 验证资质图片显示
      const qualificationImage = page.locator('.el-image')
      await expect(qualificationImage.first()).toBeVisible()
      
      // 关闭对话框
      const closeButton = page.locator('button:has-text("关闭")')
      await closeButton.click()
      
      // 验证对话框关闭
      await expect(dialog).not.toBeVisible()
    }
  })

  test('should approve qualification', async ({ page }) => {
    // 查找审核通过按钮
    const approveButtons = page.locator('button:has-text("审核通过")')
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

  test('should reject qualification', async ({ page }) => {
    // 查找审核拒绝按钮
    const rejectButtons = page.locator('button:has-text("审核拒绝")')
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
      await reasonInput.fill('资质图片不清晰')
      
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

  test('should batch approve qualifications', async ({ page }) => {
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

  test('should detect fake qualification', async ({ page }) => {
    // 查找伪造检测按钮
    const detectButton = page.locator('button:has-text("伪造检测")')
    await expect(detectButton).toBeVisible()
    
    // 点击伪造检测按钮
    await detectButton.click()
    
    // 等待检测完成
    await page.waitForTimeout(2000)
    
    // 验证检测结果
    const successMessage = page.locator('.el-message')
    await expect(successMessage).toBeVisible()
  })

  test('should display fake qualification detection statistics', async ({ page }) => {
    // 导航到伪造检测页面
    await page.goto('/admin/risk/qualification/fake-detection')
    
    // 验证标题
    await expect(page.locator('h2:has-text("资质伪造检测")')).toBeVisible()
    
    // 验证统计卡片
    const statCards = page.locator('.stat-card')
    await expect(statCards).not.toHaveCount(0)
    
    // 验证伪造检测列表
    const detectionTable = page.locator('.el-table')
    await expect(detectionTable).toBeVisible()
  })
})
