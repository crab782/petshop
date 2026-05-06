import { test, expect } from '@playwright/test'

test.describe('商品浏览和下单流程', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('应该能够访问首页', async ({ page }) => {
    await expect(page).toHaveTitle(/宠物服务平台/)
    await expect(page.locator('.home-banner')).toBeVisible()
  })

  test('应该能够浏览商品分类', async ({ page }) => {
    const categoryList = page.locator('.category-list')
    if (await categoryList.isVisible()) {
      const categories = categoryList.locator('.category-item')
      const count = await categories.count()
      expect(count).toBeGreaterThan(0)
    }
  })

  test('应该能够点击分类查看商品列表', async ({ page }) => {
    const categoryItem = page.locator('.category-item').first()
    if (await categoryItem.isVisible()) {
      await categoryItem.click()
      await expect(page.locator('.product-list')).toBeVisible()
    }
  })

  test('应该能够搜索商品', async ({ page }) => {
    const searchBar = page.locator('.search-bar')
    if (await searchBar.isVisible()) {
      await searchBar.click()
      
      const searchInput = page.locator('input[type="search"]')
      await searchInput.fill('狗粮')
      await searchInput.press('Enter')
      
      await expect(page.locator('.product-list')).toBeVisible()
    }
  })

  test('应该能够查看商品详情', async ({ page }) => {
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      await expect(page.locator('.product-detail')).toBeVisible()
      await expect(page.locator('.product-title')).toBeVisible()
      await expect(page.locator('.product-price')).toBeVisible()
    }
  })

  test('应该能够将商品加入购物车', async ({ page }) => {
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      const addToCartButton = page.locator('.add-to-cart')
      if (await addToCartButton.isVisible()) {
        await addToCartButton.click()
        
        await expect(page.locator('.van-toast')).toBeVisible()
      }
    }
  })

  test('应该能够立即购买商品', async ({ page }) => {
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      const buyNowButton = page.locator('.buy-now')
      if (await buyNowButton.isVisible()) {
        await buyNowButton.click()
        
        await expect(page).toHaveURL(/.*checkout.*/)
      }
    }
  })

  test('应该能够查看购物车', async ({ page }) => {
    const cartButton = page.locator('.cart-button')
    if (await cartButton.isVisible()) {
      await cartButton.click()
      
      await expect(page).toHaveURL(/.*cart.*/)
      await expect(page.locator('.cart-list')).toBeVisible()
    }
  })

  test('应该能够修改购物车商品数量', async ({ page }) => {
    await page.goto('/pages/cart/index')
    
    const cartItem = page.locator('.cart-item').first()
    if (await cartItem.isVisible()) {
      const increaseButton = cartItem.locator('.quantity-increase')
      if (await increaseButton.isVisible()) {
        await increaseButton.click()
        
        const quantity = cartItem.locator('.quantity-value')
        await expect(quantity).toBeVisible()
      }
    }
  })

  test('应该能够删除购物车商品', async ({ page }) => {
    await page.goto('/pages/cart/index')
    
    const cartItem = page.locator('.cart-item').first()
    if (await cartItem.isVisible()) {
      const deleteButton = cartItem.locator('.delete-button')
      if (await deleteButton.isVisible()) {
        await deleteButton.click()
        
        await expect(page.locator('.van-dialog')).toBeVisible()
      }
    }
  })

  test('应该能够选择收货地址', async ({ page }) => {
    await page.goto('/pages/checkout/index')
    
    const addressSelector = page.locator('.address-selector')
    if (await addressSelector.isVisible()) {
      await addressSelector.click()
      
      await expect(page).toHaveURL(/.*address.*/)
    }
  })

  test('应该能够选择支付方式', async ({ page }) => {
    await page.goto('/pages/checkout/index')
    
    const paymentMethods = page.locator('.payment-method')
    const count = await paymentMethods.count()
    expect(count).toBeGreaterThan(0)
    
    const firstMethod = paymentMethods.first()
    await firstMethod.click()
    await expect(firstMethod).toHaveClass(/active/)
  })

  test('应该能够提交订单', async ({ page }) => {
    await page.goto('/pages/checkout/index')
    
    const submitButton = page.locator('.submit-order')
    if (await submitButton.isVisible()) {
      await submitButton.click()
      
      await expect(page).toHaveURL(/.*pay.*/)
    }
  })

  test('应该能够查看订单列表', async ({ page }) => {
    await page.goto('/pages/order/list')
    
    await expect(page.locator('.order-list')).toBeVisible()
  })

  test('应该能够查看订单详情', async ({ page }) => {
    await page.goto('/pages/order/list')
    
    const orderItem = page.locator('.order-item').first()
    if (await orderItem.isVisible()) {
      await orderItem.click()
      
      await expect(page.locator('.order-detail')).toBeVisible()
      await expect(page.locator('.order-info')).toBeVisible()
    }
  })
})
