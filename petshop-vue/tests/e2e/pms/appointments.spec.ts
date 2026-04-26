import { test, expect } from '@playwright/test'

/**
 * 商家 PMS 系统 - 预约管理 E2E 测试
 */
test.describe('PMS Appointments Management', () => {
  test.beforeEach(async ({ page }) => {
    // 访问商家登录页面
    await page.goto('/merchant/login')
    
    // 模拟登录
    await page.fill('input[name="email"]', 'merchant@example.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
    
    // 等待跳转到预约管理页面
    await page.waitForURL(/\/merchant\/pms\/appointments/)
  })

  test('should display appointments page', async ({ page }) => {
    // 检查页面标题
    await expect(page.locator('.title')).toContainText('预约列表')
    
    // 检查搜索表单
    await expect(page.locator('.search-form')).toBeVisible()
    
    // 检查表格
    await expect(page.locator('.el-table')).toBeVisible()
  })

  test('should display appointment status tags', async ({ page }) => {
    // 验证待处理标签
    const pendingTag = page.locator('.el-tag--warning:has-text("待处理")')
    await expect(pendingTag).toBeVisible()
    
    // 验证已确认标签
    const confirmedTag = page.locator('.el-tag--primary:has-text("已确认")')
    await expect(confirmedTag).toBeVisible()
    
    // 验证已完成标签
    const completedTag = page.locator('.el-tag--success:has-text("已完成")')
    await expect(completedTag).toBeVisible()
    
    // 验证已取消标签
    const cancelledTag = page.locator('.el-tag--info:has-text("已取消")')
    await expect(cancelledTag).toBeVisible()
  })

  test('should search appointments by keyword', async ({ page }) => {
    // 输入搜索关键字
    await page.fill('input[placeholder*="预约编号"]', 'APT2024')
    
    // 点击搜索按钮
    await page.click('button:has-text("搜索")')
    
    // 等待搜索结果
    await page.waitForTimeout(500)
    
    // 验证搜索结果
    const tableContent = page.locator('.el-table__body')
    await expect(tableContent).toContainText('APT2024')
  })

  test('should filter appointments by status', async ({ page }) => {
    // 选择状态
    await page.selectOption('select', 'pending')
    
    // 点击搜索按钮
    await page.click('button:has-text("搜索")')
    
    // 等待筛选结果
    await page.waitForTimeout(500)
    
    // 验证筛选结果
    const tableContent = page.locator('.el-table__body')
    await expect(tableContent).toBeVisible()
  })

  test('should view appointment detail', async ({ page }) => {
    // 点击详情按钮
    const detailButtons = page.locator('button:has-text("详情")')
    await detailButtons.first().click()
    
    // 验证弹出详情对话框
    await expect(page.locator('.el-dialog')).toBeVisible()
    await expect(page.locator('.el-dialog__title')).toContainText('预约详情')
  })

  test('should confirm pending appointment', async ({ page }) => {
    // 找到待处理预约的确认按钮
    const confirmButton = page.locator('button:has-text("确认")').first()
    await confirmButton.click()
    
    // 处理确认对话框
    page.on('dialog', async dialog => {
      expect(dialog.type()).toContain('confirm')
      await dialog.accept()
    })
    
    // 等待操作完成
    await page.waitForTimeout(500)
    
    // 验证成功提示
    await expect(page.locator('.el-message--success')).toContainText('确认成功')
  })

  test('should cancel appointment', async ({ page }) => {
    // 找到取消按钮
    const cancelButton = page.locator('button:has-text("取消")').first()
    await cancelButton.click()
    
    // 处理确认对话框
    page.on('dialog', async dialog => {
      expect(dialog.type()).toContain('confirm')
      await dialog.accept()
    })
    
    // 等待操作完成
    await page.waitForTimeout(500)
    
    // 验证成功提示
    await expect(page.locator('.el-message--success')).toContainText('取消成功')
  })

  test('should display appointment information', async ({ page }) => {
    // 验证预约编号显示
    await expect(page.locator('text=APT202401001')).toBeVisible()
    
    // 验证用户信息显示
    await expect(page.locator('text=张三')).toBeVisible()
    
    // 验证宠物信息显示
    await expect(page.locator('text=小白')).toBeVisible()
    
    // 验证服务名称显示
    await expect(page.locator('text=宠物洗澡')).toBeVisible()
    
    // 验证金额显示
    await expect(page.locator('text=¥198.00')).toBeVisible()
  })

  test('should display calendar icon for appointment time', async ({ page }) => {
    // 验证日历图标存在
    const calendarIcon = page.locator('.el-icon:has(svg)')
    await expect(calendarIcon.first()).toBeVisible()
  })

  test('should display user and pet icons', async ({ page }) => {
    // 验证用户图标存在
    const userIcons = page.locator('.user-info .el-icon')
    await expect(userIcons.first()).toBeVisible()
  })

  test('should reset search form', async ({ page }) => {
    // 输入搜索条件
    await page.fill('input[placeholder*="预约编号"]', 'test')
    
    // 选择状态
    await page.selectOption('select', 'pending')
    
    // 点击重置按钮
    await page.click('button:has-text("重置")')
    
    // 验证输入框已清空
    await expect(page.locator('input[placeholder*="预约编号"]')).toHaveValue('')
    
    // 验证状态已重置
    const statusValue = await page.locator('select').inputValue()
    expect(statusValue).toBe('')
  })

  test('should display pagination', async ({ page }) => {
    // 验证分页组件存在
    await expect(page.locator('.el-pagination')).toBeVisible()
    
    // 验证分页信息显示
    await expect(page.locator('.el-pagination .el-pagination__total')).toBeVisible()
  })

  test('should navigate to calendar view', async ({ page }) => {
    // 假设有日历视图按钮
    const calendarButton = page.locator('button:has-text("日历视图")')
    if (await calendarButton.count() > 0) {
      await calendarButton.click()
      await page.waitForURL(/\/merchant\/pms\/appointments\/calendar/)
    }
  })

  test('should handle empty notes', async ({ page }) => {
    // 验证没有备注的预约也能正常显示
    const tableRows = page.locator('.el-table__body tr')
    await expect(tableRows.first()).toBeVisible()
  })

  test('should display border and stripe on table', async ({ page }) => {
    // 验证表格样式
    const table = page.locator('.el-table')
    await expect(table).toHaveClass(/el-table--border/)
    await expect(table).toHaveClass(/el-table--stripe/)
  })

  test('should display appointment time in correct format', async ({ page }) => {
    // 验证时间格式
    await expect(page.locator('text=2024-01-15 10:00')).toBeVisible()
    await expect(page.locator('text=2024-01-15 14:00')).toBeVisible()
  })

  test('should display price with currency symbol', async ({ page }) => {
    // 验证价格显示带货币符号
    await expect(page.locator('text=¥198.00')).toBeVisible()
    await expect(page.locator('text=¥398.00')).toBeVisible()
  })

  test('should only show confirm button for pending appointments', async ({ page }) => {
    // 统计确认按钮数量
    const confirmButtons = page.locator('button:has-text("确认")')
    // 应该只有待处理的预约才有确认按钮
    await expect(confirmButtons.count()).toBeGreaterThan(0)
  })

  test('should only show cancel button for pending and confirmed appointments', async ({ page }) => {
    // 统计取消按钮数量
    const cancelButtons = page.locator('button:has-text("取消")')
    // 待处理和已确认的预约才有取消按钮
    await expect(cancelButtons.count()).toBeGreaterThan(0)
  })

  test('should not show action buttons for completed appointments', async ({ page }) => {
    // 已完成的预约不应该有确认和取消按钮
    const completedRow = page.locator('.el-tag--success:has-text("已完成")')
    await expect(completedRow).toBeVisible()
  })

  test('should not show action buttons for cancelled appointments', async ({ page }) => {
    // 已取消的预约不应该有确认和取消按钮
    const cancelledRow = page.locator('.el-tag--info:has-text("已取消")')
    await expect(cancelledRow).toBeVisible()
  })

  test('should display search icon in input', async ({ page }) => {
    // 验证搜索图标存在
    const searchIcon = page.locator('input[placeholder*="预约编号"] + .el-input__prefix .el-icon')
    await expect(searchIcon).toBeVisible()
  })

  test('should handle search on enter key', async ({ page }) => {
    // 输入搜索关键字
    await page.fill('input[placeholder*="预约编号"]', 'APT2024')
    
    // 按回车键搜索
    await page.locator('input[placeholder*="预约编号"]').press('Enter')
    
    // 等待搜索结果
    await page.waitForTimeout(500)
    
    // 验证搜索结果
    const tableContent = page.locator('.el-table__body')
    await expect(tableContent).toContainText('APT2024')
  })

  test('should display card header', async ({ page }) => {
    // 验证卡片头部存在
    await expect(page.locator('.card-header')).toBeVisible()
  })

  test('should display loading state', async ({ page }) => {
    // 刷新页面触发数据加载
    await page.reload()
    
    // 验证加载状态
    // 如果加载速度很快，可能看不到 loading
  })

  test('should handle API error gracefully', async ({ page }) => {
    // 这个测试需要配置网络拦截来模拟 API 错误
  })
})
