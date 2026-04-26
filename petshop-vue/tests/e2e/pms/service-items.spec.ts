import { test, expect } from '@playwright/test'

/**
 * 商家 PMS 系统 - 服务项目管理 E2E 测试
 */
test.describe('PMS Service Items Management', () => {
  // 测试前准备
  test.beforeEach(async ({ page }) => {
    // 访问商家登录页面
    await page.goto('/merchant/login')
    
    // 模拟登录（实际使用时需要替换为真实的登录流程）
    await page.fill('input[name="email"]', 'merchant@example.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
    
    // 等待登录完成并跳转到 PMS 页面
    await page.waitForURL(/\/merchant\/pms\/service-items/)
  })

  test('should display service items page correctly', async ({ page }) => {
    // 检查页面标题
    await expect(page).toHaveTitle(/PMS 服务项目管理/)
    
    // 检查页面标题元素
    await expect(page.locator('.page-title')).toContainText('PMS 服务项目管理')
    
    // 检查添加服务项目按钮
    await expect(page.locator('button:has-text("添加服务项目")')).toBeVisible()
  })

  test('should display service items table', async ({ page }) => {
    // 检查表格是否存在
    await expect(page.locator('.el-table')).toBeVisible()
    
    // 检查表格列头
    await expect(page.locator('th:has-text("服务名称")')).toBeVisible()
    await expect(page.locator('th:has-text("服务编码")')).toBeVisible()
    await expect(page.locator('th:has-text("价格")')).toBeVisible()
    await expect(page.locator('th:has-text("状态")')).toBeVisible()
  })

  test('should search service items by keyword', async ({ page }) => {
    // 输入搜索关键字
    await page.fill('input[placeholder*="服务名称"]', '洗澡')
    
    // 点击搜索按钮
    await page.click('button:has-text("搜索")')
    
    // 等待搜索结果
    await page.waitForTimeout(500)
    
    // 验证搜索结果包含关键字
    const tableContent = page.locator('.el-table__body')
    await expect(tableContent).toContainText('洗澡')
  })

  test('should filter service items by status', async ({ page }) => {
    // 选择状态筛选
    await page.selectOption('select', '1') // 启用状态
    
    // 点击搜索按钮
    await page.click('button:has-text("搜索")')
    
    // 等待筛选结果
    await page.waitForTimeout(500)
    
    // 验证筛选结果
    const tableContent = page.locator('.el-table__body')
    await expect(tableContent).toBeVisible()
  })

  test('should filter service items by price range', async ({ page }) => {
    // 输入价格区间
    await page.fill('input[placeholder="最低价"]', '100')
    await page.fill('input[placeholder="最高价"]', '500')
    
    // 点击搜索按钮
    await page.click('button:has-text("搜索")')
    
    // 等待筛选结果
    await page.waitForTimeout(500)
    
    // 验证筛选结果
    const tableContent = page.locator('.el-table__body')
    await expect(tableContent).toBeVisible()
  })

  test('should reset filters', async ({ page }) => {
    // 输入搜索条件
    await page.fill('input[placeholder*="服务名称"]', 'test')
    await page.fill('input[placeholder="最低价"]', '100')
    
    // 点击重置按钮
    await page.click('button:has-text("重置")')
    
    // 验证输入框已清空
    await expect(page.locator('input[placeholder*="服务名称"]')).toHaveValue('')
    await expect(page.locator('input[placeholder="最低价"]')).toHaveValue('')
  })

  test('should navigate to add service item page', async ({ page }) => {
    // 点击添加服务项目按钮
    await page.click('button:has-text("添加服务项目")')
    
    // 验证跳转到编辑页面
    await page.waitForURL(/\/merchant\/pms\/service-items\/edit/)
    await expect(page).toHaveTitle(/添加服务项目/)
  })

  test('should edit service item', async ({ page }) => {
    // 找到第一个编辑按钮并点击
    const editButtons = page.locator('button[aria-label="编辑"]')
    await editButtons.first().click()
    
    // 验证跳转到编辑页面
    await page.waitForURL(/\/merchant\/pms\/service-items\/edit\?id=\d+/)
  })

  test('should delete service item', async ({ page }) => {
    // 找到删除按钮并点击
    const deleteButtons = page.locator('button[aria-label="删除"]')
    await deleteButtons.first().click()
    
    // 处理确认对话框
    page.on('dialog', async dialog => {
      expect(dialog.type()).toContain('confirm')
      await dialog.accept()
    })
    
    // 等待删除完成
    await page.waitForTimeout(500)
    
    // 验证删除成功提示
    await expect(page.locator('.el-message--success')).toContainText('删除成功')
  })

  test('should toggle service item status', async ({ page }) => {
    // 找到第一个状态开关
    const statusSwitch = page.locator('.el-switch').first()
    
    // 点击切换状态
    await statusSwitch.click()
    
    // 等待状态更新
    await page.waitForTimeout(500)
    
    // 验证成功提示
    await expect(page.locator('.el-message--success')).toBeVisible()
  })

  test('should batch enable service items', async ({ page }) => {
    // 选择多个服务项目
    const checkboxes = page.locator('.el-table__header .el-checkbox')
    await checkboxes.nth(1).click() // 选择第一行
    await checkboxes.nth(2).click() // 选择第二行
    
    // 点击批量启用按钮
    await page.click('button:has-text("批量启用")')
    
    // 等待操作完成
    await page.waitForTimeout(500)
    
    // 验证成功提示
    await expect(page.locator('.el-message--success')).toContainText('批量启用成功')
  })

  test('should batch disable service items', async ({ page }) => {
    // 选择多个服务项目
    const checkboxes = page.locator('.el-table__header .el-checkbox')
    await checkboxes.nth(1).click()
    await checkboxes.nth(2).click()
    
    // 点击批量禁用按钮
    await page.click('button:has-text("批量禁用")')
    
    // 等待操作完成
    await page.waitForTimeout(500)
    
    // 验证成功提示
    await expect(page.locator('.el-message--success')).toContainText('批量禁用成功')
  })

  test('should batch delete service items', async ({ page }) => {
    // 选择多个服务项目
    const checkboxes = page.locator('.el-table__header .el-checkbox')
    await checkboxes.nth(1).click()
    await checkboxes.nth(2).click()
    
    // 点击批量删除按钮
    await page.click('button:has-text("批量删除")')
    
    // 处理确认对话框
    page.on('dialog', async dialog => {
      expect(dialog.type()).toContain('confirm')
      await dialog.accept()
    })
    
    // 等待删除完成
    await page.waitForTimeout(500)
    
    // 验证成功提示
    await expect(page.locator('.el-message--success')).toContainText('批量删除成功')
  })

  test('should display service type tags', async ({ page }) => {
    // 验证服务类型标签显示
    const groomingTag = page.locator('text=美容洗护')
    await expect(groomingTag).toBeVisible()
    
    const medicalTag = page.locator('text=医疗服务')
    await expect(medicalTag).toBeVisible()
  })

  test('should display popular service tag', async ({ page }) => {
    // 验证热门服务标签
    const popularTag = page.locator('.el-tag--danger:has-text("热门")')
    await expect(popularTag).toBeVisible()
  })

  test('should navigate to manage process', async ({ page }) => {
    // 找到流程管理按钮并点击
    const processButtons = page.locator('button:has-text("流程")')
    await processButtons.first().click()
    
    // 验证跳转到流程管理页面
    await page.waitForURL(/\/merchant\/pms\/service-process/)
  })

  test('should navigate to manage standard', async ({ page }) => {
    // 找到标准管理按钮并点击
    const standardButtons = page.locator('button:has-text("标准")')
    await standardButtons.first().click()
    
    // 验证跳转到标准管理页面
    await page.waitForURL(/\/merchant\/pms\/service-standard/)
  })

  test('should handle pagination', async ({ page }) => {
    // 验证分页组件存在
    await expect(page.locator('.el-pagination')).toBeVisible()
    
    // 点击下一页
    const nextButton = page.locator('.el-pagination .btn-next')
    await nextButton.click()
    
    // 等待页面更新
    await page.waitForTimeout(500)
    
    // 验证页码变化
    const currentPage = page.locator('.el-pagination .number.active')
    await expect(currentPage).toHaveText('2')
  })

  test('should change page size', async ({ page }) => {
    // 选择每页显示 20 条
    await page.selectOption('.el-pagination .el-select', '20')
    
    // 等待页面更新
    await page.waitForTimeout(500)
    
    // 验证表格行数
    const rows = page.locator('.el-table__body tr')
    const count = await rows.count()
    expect(count).toBeLessThanOrEqual(20)
  })

  test('should display loading state', async ({ page }) => {
    // 刷新页面触发数据加载
    await page.reload()
    
    // 验证加载状态（如果加载速度很快，可能看不到 loading）
    // 这个测试需要根据实际情况调整
  })

  test('should handle API error', async ({ page }) => {
    // 模拟 API 错误（需要使用 mock）
    // 这个测试需要配置网络拦截
  })

  test('should display empty state when no data', async ({ page }) => {
    // 这个测试需要配置 mock 数据返回空数组
    // 验证空状态显示
  })
})
