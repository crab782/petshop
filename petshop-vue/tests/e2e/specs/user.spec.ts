import { test, expect } from '@playwright/test'
import { LoginPage } from './page-objects/auth.pages'
import {
  ProductListPage,
  ProductDetailPage,
  CartPage,
  CheckoutPage,
  ServiceListPage,
  ServiceDetailPage,
  AppointmentPage,
  OrderListPage,
  OrderDetailPage,
  takeScreenshot
} from './page-objects/user.pages'

const TEST_USER_PHONE = '13800138001'
const TEST_USER_PASSWORD = 'user123456'

async function userLogin(page: any) {
  const loginPage = new LoginPage(page)
  await loginPage.goto()
  await loginPage.login(TEST_USER_PHONE, TEST_USER_PASSWORD)
  await page.waitForURL(/\/user\/home/, { timeout: 15000 })
}

test.describe('用户端测试', () => {
  test.beforeEach(async ({ page }) => {
    await userLogin(page)
  })

  test.describe('商品浏览流程', () => {
    test('浏览商品列表', async ({ page }) => {
      const productListPage = new ProductListPage(page)
      await productListPage.goto()
      await productListPage.expectProductsLoaded()
      const productCards = productListPage.productCards
      await expect(productCards.first()).toBeVisible()
      const count = await productCards.count()
      expect(count).toBeGreaterThan(0)
    })

    test('搜索商品', async ({ page }) => {
      const productListPage = new ProductListPage(page)
      await productListPage.goto()
      await productListPage.expectProductsLoaded()
      await productListPage.search('狗粮')
      await page.waitForTimeout(1000)
    })

    test('查看商品详情', async ({ page }) => {
      const productListPage = new ProductListPage(page)
      await productListPage.goto()
      await productListPage.expectProductsLoaded()
      await productListPage.clickFirstProduct()
      const detailPage = new ProductDetailPage(page)
      await detailPage.expectVisible()
      await expect(detailPage.productName).toBeVisible()
      await expect(detailPage.addToCartButton).toBeVisible()
    })
  })

  test.describe('添加购物车流程', () => {
    test('从商品详情添加购物车', async ({ page }) => {
      const productListPage = new ProductListPage(page)
      await productListPage.goto()
      await productListPage.expectProductsLoaded()
      await productListPage.clickFirstProduct()
      const detailPage = new ProductDetailPage(page)
      await detailPage.expectVisible()
      await detailPage.addToCart()
      await page.waitForTimeout(1000)
    })

    test('查看购物车商品', async ({ page }) => {
      const cartPage = new CartPage(page)
      await cartPage.goto()
      await cartPage.expectVisible()
    })

    test('修改购物车商品数量', async ({ page }) => {
      const cartPage = new CartPage(page)
      await cartPage.goto()
      await cartPage.expectVisible()
      const increaseBtn = page.locator('button:has-text("+")').first()
      if (await increaseBtn.isVisible()) {
        await increaseBtn.click()
        await page.waitForTimeout(500)
      }
    })

    test('删除购物车商品', async ({ page }) => {
      const cartPage = new CartPage(page)
      await cartPage.goto()
      await cartPage.expectVisible()
      const itemCount = await cartPage.cartItems.count()
      if (itemCount > 0) {
        const deleteBtn = page.locator('button:has-text("删除")').first()
        if (await deleteBtn.isVisible()) {
          page.on('dialog', dialog => dialog.accept())
          await deleteBtn.click()
          await page.waitForTimeout(500)
        }
      }
    })

    test('选择购物车商品', async ({ page }) => {
      const cartPage = new CartPage(page)
      await cartPage.goto()
      await cartPage.expectVisible()
      await cartPage.selectItem(0)
      await page.waitForTimeout(300)
    })

    test('全选购物车商品', async ({ page }) => {
      const cartPage = new CartPage(page)
      await cartPage.goto()
      await cartPage.expectVisible()
      await cartPage.selectAll()
      await page.waitForTimeout(300)
    })
  })

  test.describe('下单支付流程', () => {
    test('结算购物车商品', async ({ page }) => {
      const cartPage = new CartPage(page)
      await cartPage.goto()
      await cartPage.expectVisible()
      const itemCount = await cartPage.cartItems.count()
      if (itemCount > 0) {
        await cartPage.selectAll()
        await page.waitForTimeout(300)
        const checkoutBtn = page.locator('button:has-text("去结算"), button:has-text("结算")').first()
        if (await checkoutBtn.isEnabled()) {
          await checkoutBtn.click()
          await page.waitForURL(/\/user\/checkout/, { timeout: 10000 }).catch(() => {})
        }
      }
    })

    test('提交订单', async ({ page }) => {
      const cartPage = new CartPage(page)
      await cartPage.goto()
      await cartPage.expectVisible()
      const itemCount = await cartPage.cartItems.count()
      if (itemCount > 0) {
        await cartPage.selectAll()
        await page.waitForTimeout(300)
        const checkoutBtn = page.locator('button:has-text("去结算"), button:has-text("结算")').first()
        if (await checkoutBtn.isEnabled()) {
          await checkoutBtn.click()
        }
      }
      await page.waitForTimeout(1000)
      const checkoutPage = new CheckoutPage(page)
      if (await checkoutPage.submitOrderButton.isVisible({ timeout: 3000 }).catch(() => false)) {
        await checkoutPage.submitOrder()
        await page.waitForTimeout(1000)
      }
    })

    test('查看订单列表', async ({ page }) => {
      const orderListPage = new OrderListPage(page)
      await orderListPage.goto()
      await orderListPage.expectVisible()
    })

    test('查看全部订单', async ({ page }) => {
      const orderListPage = new OrderListPage(page)
      await orderListPage.goto()
      await orderListPage.expectVisible()
      await orderListPage.switchTab('all')
      await page.waitForTimeout(500)
    })

    test('查看待支付订单', async ({ page }) => {
      const orderListPage = new OrderListPage(page)
      await orderListPage.goto()
      await orderListPage.expectVisible()
      await orderListPage.switchTab('pending')
      await page.waitForTimeout(500)
    })

    test('查看已完成订单', async ({ page }) => {
      const orderListPage = new OrderListPage(page)
      await orderListPage.goto()
      await orderListPage.expectVisible()
      await orderListPage.switchTab('completed')
      await page.waitForTimeout(500)
    })

    test('查看订单详情', async ({ page }) => {
      const orderListPage = new OrderListPage(page)
      await orderListPage.goto()
      await orderListPage.expectVisible()
      const orderCount = await orderListPage.orderCards.count()
      if (orderCount > 0) {
        await orderListPage.clickFirstOrder()
        const orderDetailPage = new OrderDetailPage(page)
        await orderDetailPage.expectVisible()
      }
    })
  })

  test.describe('预约服务流程', () => {
    test('浏览服务列表', async ({ page }) => {
      const serviceListPage = new ServiceListPage(page)
      await serviceListPage.goto()
      await serviceListPage.expectVisible()
      const serviceCount = await serviceListPage.serviceCards.count()
      expect(serviceCount).toBeGreaterThan(0)
    })

    test('查看服务详情', async ({ page }) => {
      const serviceListPage = new ServiceListPage(page)
      await serviceListPage.goto()
      await serviceListPage.expectVisible()
      await serviceListPage.clickFirstService()
      const serviceDetailPage = new ServiceDetailPage(page)
      await serviceDetailPage.expectVisible()
    })

    test('预约服务', async ({ page }) => {
      const serviceListPage = new ServiceListPage(page)
      await serviceListPage.goto()
      await serviceListPage.expectVisible()
      await serviceListPage.clickFirstService()
      const serviceDetailPage = new ServiceDetailPage(page)
      await serviceDetailPage.expectVisible()
      await serviceDetailPage.bookService()
      await page.waitForTimeout(1000)
      const appointmentPage = new AppointmentPage(page)
      const isVisible = await appointmentPage.submitButton.isVisible({ timeout: 3000 }).catch(() => false)
      if (isVisible) {
        const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
        await appointmentPage.bookAppointment(undefined, tomorrow)
        await page.waitForTimeout(1000)
      }
    })

    test('查看预约列表', async ({ page }) => {
      await page.goto('/user/book')
      await page.waitForLoadState('networkidle')
      await expect(page.locator('text=预约, text=我的预约')).toBeVisible({ timeout: 10000 })
    })
  })

  test.describe('查看订单流程', () => {
    test('查看我的订单页面', async ({ page }) => {
      const orderListPage = new OrderListPage(page)
      await orderListPage.goto()
      await orderListPage.expectVisible()
      await takeScreenshot(page, 'user-orders')
    })

    test('订单状态筛选', async ({ page }) => {
      const orderListPage = new OrderListPage(page)
      await orderListPage.goto()
      await orderListPage.expectVisible()
      await orderListPage.switchTab('pending')
      await page.waitForTimeout(500)
      await takeScreenshot(page, 'user-orders-pending')
    })
  })
})
