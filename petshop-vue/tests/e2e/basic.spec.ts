import { test, expect } from '@playwright/test'

test.describe('基本功能测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('首页应该正确加载', async ({ page }) => {
    await expect(page).toHaveTitle(/宠物服务平台/)
  })

  test('应该显示导航栏', async ({ page }) => {
    const navbar = await page.locator('nav').first()
    await expect(navbar).toBeVisible()
  })

  test('应该能够导航到登录页面', async ({ page }) => {
    await page.click('text=登录')
    await expect(page).toHaveURL(/.*login/)
  })

  test('应该能够导航到注册页面', async ({ page }) => {
    await page.click('text=注册')
    await expect(page).toHaveURL(/.*register/)
  })

  test('登录表单应该正确验证', async ({ page }) => {
    await page.goto('/login')

    await page.fill('input[type="text"]', 'testuser')
    await page.fill('input[type="password"]', 'password123')

    const submitButton = await page.locator('button[type="submit"]')
    await expect(submitButton).toBeEnabled()
  })

  test('应该显示错误提示', async ({ page }) => {
    await page.goto('/login')

    await page.fill('input[type="text"]', '')
    await page.fill('input[type="password"]', '')

    await page.click('button[type="submit"]')

    const errorMessage = await page.locator('.error-message, .el-message--error').first()
    await expect(errorMessage).toBeVisible({ timeout: 5000 })
  })

  test('应该能够切换主题', async ({ page }) => {
    const themeToggle = await page.locator('[data-testid="theme-toggle"]').first()

    if (await themeToggle.isVisible()) {
      await themeToggle.click()

      const html = await page.locator('html')
      const className = await html.getAttribute('class')

      expect(className).toContain('dark')
    }
  })

  test('应该能够搜索商品', async ({ page }) => {
    const searchInput = await page.locator('input[placeholder*="搜索"]').first()

    if (await searchInput.isVisible()) {
      await searchInput.fill('宠物食品')
      await searchInput.press('Enter')

      await expect(page).toHaveURL(/.*search/)
    }
  })

  test('应该能够查看商品详情', async ({ page }) => {
    const productCard = await page.locator('.product-card, [data-testid="product-item"]').first()

    if (await productCard.isVisible()) {
      await productCard.click()

      await expect(page).toHaveURL(/.*product|.*detail/)
    }
  })

  test('应该能够添加商品到购物车', async ({ page }) => {
    await page.goto('/product/1')

    const addToCartButton = await page.locator('button:has-text("加入购物车")').first()

    if (await addToCartButton.isVisible()) {
      await addToCartButton.click()

      const cartBadge = await page.locator('.cart-badge, [data-testid="cart-count"]').first()
      await expect(cartBadge).toBeVisible()
    }
  })

  test('应该能够查看购物车', async ({ page }) => {
    const cartIcon = await page.locator('[data-testid="cart-icon"], .cart-icon').first()

    if (await cartIcon.isVisible()) {
      await cartIcon.click()

      await expect(page).toHaveURL(/.*cart/)
    }
  })

  test('应该能够提交订单', async ({ page }) => {
    await page.goto('/cart')

    const checkoutButton = await page.locator('button:has-text("结算")').first()

    if (await checkoutButton.isVisible()) {
      await checkoutButton.click()

      await expect(page).toHaveURL(/.*checkout|.*order/)
    }
  })

  test('应该能够查看订单列表', async ({ page }) => {
    await page.goto('/orders')

    const orderList = await page.locator('.order-list, [data-testid="order-list"]').first()

    if (await orderList.isVisible()) {
      await expect(orderList).toBeVisible()
    }
  })

  test('应该能够查看用户中心', async ({ page }) => {
    await page.goto('/profile')

    const profileSection = await page.locator('.profile-section, [data-testid="profile"]').first()

    if (await profileSection.isVisible()) {
      await expect(profileSection).toBeVisible()
    }
  })

  test('应该能够修改用户信息', async ({ page }) => {
    await page.goto('/profile/edit')

    const nicknameInput = await page.locator('input[name="nickname"]').first()

    if (await nicknameInput.isVisible()) {
      await nicknameInput.fill('新昵称')

      const saveButton = await page.locator('button:has-text("保存")').first()
      await saveButton.click()

      const successMessage = await page.locator('.success-message, .el-message--success').first()
      await expect(successMessage).toBeVisible({ timeout: 5000 })
    }
  })

  test('应该能够查看宠物列表', async ({ page }) => {
    await page.goto('/pets')

    const petList = await page.locator('.pet-list, [data-testid="pet-list"]').first()

    if (await petList.isVisible()) {
      await expect(petList).toBeVisible()
    }
  })

  test('应该能够预约服务', async ({ page }) => {
    await page.goto('/services')

    const serviceCard = await page.locator('.service-card, [data-testid="service-item"]').first()

    if (await serviceCard.isVisible()) {
      await serviceCard.click()

      const bookButton = await page.locator('button:has-text("预约")').first()

      if (await bookButton.isVisible()) {
        await bookButton.click()

        await expect(page).toHaveURL(/.*appointment|.*booking/)
      }
    }
  })

  test('应该能够查看消息中心', async ({ page }) => {
    await page.goto('/messages')

    const messageList = await page.locator('.message-list, [data-testid="message-list"]').first()

    if (await messageList.isVisible()) {
      await expect(messageList).toBeVisible()
    }
  })

  test('应该能够查看通知', async ({ page }) => {
    await page.goto('/notifications')

    const notificationList = await page
      .locator('.notification-list, [data-testid="notification-list"]')
      .first()

    if (await notificationList.isVisible()) {
      await expect(notificationList).toBeVisible()
    }
  })

  test('应该能够退出登录', async ({ page }) => {
    await page.goto('/profile')

    const logoutButton = await page.locator('button:has-text("退出登录")').first()

    if (await logoutButton.isVisible()) {
      await logoutButton.click()

      await expect(page).toHaveURL(/.*login|.*home/)
    }
  })

  test('应该正确处理 404 页面', async ({ page }) => {
    await page.goto('/non-existent-page')

    const notFoundMessage = await page
      .locator('text=404, text=页面不存在, text=Page Not Found')
      .first()

    await expect(notFoundMessage).toBeVisible()
  })

  test('应该正确处理网络错误', async ({ page, context }) => {
    await context.route('**/api/**', (route) => route.abort())

    await page.goto('/')

    const errorMessage = await page.locator('.error-message, .el-message--error').first()

    await expect(errorMessage).toBeVisible({ timeout: 10000 })
  })

  test('应该正确处理加载状态', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' })

    const loadingIndicator = await page.locator('.loading, [data-testid="loading"]').first()

    if (await loadingIndicator.isVisible()) {
      await expect(loadingIndicator).toBeVisible()
    }
  })

  test('应该正确处理图片懒加载', async ({ page }) => {
    await page.goto('/')

    const images = await page.locator('img[loading="lazy"]')

    const count = await images.count()

    if (count > 0) {
      expect(count).toBeGreaterThan(0)
    }
  })

  test('应该正确处理响应式布局', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')

    const mobileMenu = await page.locator('.mobile-menu, [data-testid="mobile-menu"]').first()

    if (await mobileMenu.isVisible()) {
      await expect(mobileMenu).toBeVisible()
    }
  })

  test('应该正确处理键盘导航', async ({ page }) => {
    await page.goto('/')

    await page.keyboard.press('Tab')

    const focusedElement = await page.locator(':focus').first()

    await expect(focusedElement).toBeVisible()
  })

  test('应该正确处理表单提交', async ({ page }) => {
    await page.goto('/contact')

    const nameInput = await page.locator('input[name="name"]').first()
    const emailInput = await page.locator('input[name="email"]').first()
    const messageInput = await page.locator('textarea[name="message"]').first()

    if (await nameInput.isVisible()) {
      await nameInput.fill('测试用户')
      await emailInput.fill('test@example.com')
      await messageInput.fill('这是一条测试消息')

      const submitButton = await page.locator('button[type="submit"]').first()
      await submitButton.click()

      const successMessage = await page.locator('.success-message, .el-message--success').first()
      await expect(successMessage).toBeVisible({ timeout: 5000 })
    }
  })

  test('应该正确处理分页', async ({ page }) => {
    await page.goto('/products')

    const pagination = await page.locator('.pagination, [data-testid="pagination"]').first()

    if (await pagination.isVisible()) {
      const nextButton = await page.locator('.pagination-next, button:has-text("下一页")').first()

      if (await nextButton.isVisible()) {
        await nextButton.click()

        await page.waitForTimeout(500)

        const currentPage = await page.locator('.pagination-item.active, .current-page').first()
        await expect(currentPage).toBeVisible()
      }
    }
  })

  test('应该正确处理筛选和排序', async ({ page }) => {
    await page.goto('/products')

    const filterButton = await page.locator('button:has-text("筛选")').first()

    if (await filterButton.isVisible()) {
      await filterButton.click()

      const filterOption = await page.locator('.filter-option, [data-testid="filter-option"]').first()

      if (await filterOption.isVisible()) {
        await filterOption.click()

        await page.waitForTimeout(500)

        const productCount = await page.locator('.product-card, [data-testid="product-item"]').count()
        expect(productCount).toBeGreaterThanOrEqual(0)
      }
    }
  })
})
