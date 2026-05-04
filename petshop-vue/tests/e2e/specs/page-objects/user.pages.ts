import { Page, expect, Locator } from '@playwright/test'

export class UserHomePage {
  readonly page: Page

  constructor(page: Page) {
    this.page = page
  }

  async goto() {
    await this.page.goto('/user/home')
  }

  async expectVisible() {
    await expect(this.page.locator('text=宠物服务平台, text=首页')).toBeVisible()
  }
}

export class ProductListPage {
  readonly page: Page
  readonly searchInput: Locator
  readonly productCards: Locator

  constructor(page: Page) {
    this.page = page
    this.searchInput = page.locator('input[placeholder*="搜索"]').first()
    this.productCards = page.locator('.product-card, [class*="product"], .goods-item')
  }

  async goto() {
    await this.page.goto('/user/shop')
  }

  async search(keyword: string) {
    await this.searchInput.fill(keyword)
    await this.page.keyboard.press('Enter')
    await this.page.waitForTimeout(500)
  }

  async clickFirstProduct() {
    await this.productCards.first().click()
  }

  async expectProductsLoaded() {
    await expect(this.productCards.first()).toBeVisible({ timeout: 10000 })
  }
}

export class ProductDetailPage {
  readonly page: Page
  readonly productName: Locator
  readonly addToCartButton: Locator
  readonly buyNowButton: Locator
  readonly quantityInput: Locator

  constructor(page: Page) {
    this.page = page
    this.productName = page.locator('.product-name, h1, [class*="title"]').first()
    this.addToCartButton = page.locator('button:has-text("加入购物车"), button:has-text("添加到购物车")').first()
    this.buyNowButton = page.locator('button:has-text("立即购买"), button:has-text("立即下单")').first()
    this.quantityInput = page.locator('input[type="number"], input[class*="quantity"]').first()
  }

  async expectVisible() {
    await expect(this.productName).toBeVisible({ timeout: 10000 })
  }

  async addToCart(quantity: number = 1) {
    if (quantity > 1) {
      const increaseBtn = this.page.locator('button:has-text("+")').first()
      for (let i = 1; i < quantity; i++) {
        await increaseBtn.click()
      }
    }
    await this.addToCartButton.click()
  }

  async buyNow() {
    await this.buyNowButton.click()
  }
}

export class CartPage {
  readonly page: Page
  readonly cartItems: Locator
  readonly selectAllCheckbox: Locator
  readonly checkoutButton: Locator
  readonly totalAmount: Locator

  constructor(page: Page) {
    this.page = page
    this.cartItems = page.locator('tr[class*="cart-item"], [class*="cart-item"]')
    this.selectAllCheckbox = page.locator('button[role="checkbox"], [class*="select-all"]').first()
    this.checkoutButton = page.locator('button:has-text("去结算"), button:has-text("结算")').first()
    this.totalAmount = page.locator('[class*="total"], .total-amount, text=应付金额').first()
  }

  async goto() {
    await this.page.goto('/user/cart')
  }

  async expectVisible() {
    await expect(this.page.locator('text=购物车')).toBeVisible({ timeout: 10000 })
  }

  async selectItem(index: number = 0) {
    const checkbox = this.page.locator('[role="checkbox"]').nth(index)
    await checkbox.click()
  }

  async selectAll() {
    await this.selectAllCheckbox.click()
  }

  async checkout() {
    await this.checkoutButton.click()
  }

  async expectItemCount(count: number) {
    await expect(this.cartItems).toHaveCount(count)
  }
}

export class CheckoutPage {
  readonly page: Page
  readonly submitOrderButton: Locator
  readonly totalAmount: Locator
  readonly addressSection: Locator

  constructor(page: Page) {
    this.page = page
    this.submitOrderButton = page.locator('button:has-text("提交订单"), button:has-text("确认支付")').first()
    this.totalAmount = page.locator('[class*="total"], .total-amount, text=应付金额').first()
    this.addressSection = page.locator('text=收货地址, text=配送地址').first()
  }

  async expectVisible() {
    await expect(this.page.locator('text=确认订单, text=结算信息')).toBeVisible({ timeout: 10000 })
  }

  async submitOrder() {
    await this.submitOrderButton.click()
  }

  async expectOrderSuccess() {
    await expect(this.page.locator('text=提交成功, text=订单提交成功, text=支付')).toBeVisible({ timeout: 10000 })
  }
}

export class ServiceListPage {
  readonly page: Page
  readonly serviceCards: Locator

  constructor(page: Page) {
    this.page = page
    this.serviceCards = page.locator('[class*="service-card"], .service-item, [class*="service"]')
  }

  async goto() {
    await this.page.goto('/user/service-list')
  }

  async expectVisible() {
    await expect(this.page.locator('text=服务, text=预约')).toBeVisible({ timeout: 10000 })
  }

  async clickFirstService() {
    await this.serviceCards.first().click()
  }
}

export class ServiceDetailPage {
  readonly page: Page
  readonly bookButton: Locator
  readonly serviceName: Locator

  constructor(page: Page) {
    this.page = page
    this.bookButton = page.locator('button:has-text("立即预约"), button:has-text("预约服务")').first()
    this.serviceName = page.locator('h1, .service-name, [class*="title"]').first()
  }

  async expectVisible() {
    await expect(this.serviceName).toBeVisible({ timeout: 10000 })
  }

  async bookService() {
    await this.bookButton.click()
  }
}

export class AppointmentPage {
  readonly page: Page
  readonly petSelect: Locator
  readonly dateSelect: Locator
  readonly timeSelect: Locator
  readonly submitButton: Locator

  constructor(page: Page) {
    this.page = page
    this.petSelect = page.locator('select, [class*="pet-select"], [class*="pet"]').first()
    this.dateSelect = page.locator('input[type="date"], [class*="date-picker"]').first()
    this.timeSelect = page.locator('[class*="time-picker"], [class*="time-select"]').first()
    this.submitButton = page.locator('button:has-text("确认预约"), button:has-text("提交预约")').first()
  }

  async expectVisible() {
    await expect(this.page.locator('text=预约服务, text=预约信息')).toBeVisible({ timeout: 10000 })
  }

  async bookAppointment(petName?: string, date?: string) {
    if (petName && await this.petSelect.isVisible()) {
      await this.petSelect.selectOption({ label: petName })
    }
    if (date && await this.dateSelect.isVisible()) {
      await this.dateSelect.fill(date)
    }
    await this.submitButton.click()
  }
}

export class OrderListPage {
  readonly page: Page
  readonly orderCards: Locator
  readonly tabAll: Locator
  readonly tabPending: Locator
  readonly tabCompleted: Locator

  constructor(page: Page) {
    this.page = page
    this.orderCards = page.locator('[class*="order-card"], .order-item, [class*="order"]')
    this.tabAll = page.locator('button:has-text("全部"), [role="tab"]:has-text("全部")').first()
    this.tabPending = page.locator('button:has-text("待支付"), [role="tab"]:has-text("待支付")').first()
    this.tabCompleted = page.locator('button:has-text("已完成"), [role="tab"]:has-text("已完成")').first()
  }

  async goto() {
    await this.page.goto('/user/orders')
  }

  async expectVisible() {
    await expect(this.page.locator('text=我的订单, text=订单列表')).toBeVisible({ timeout: 10000 })
  }

  async switchTab(tab: 'all' | 'pending' | 'completed') {
    switch (tab) {
      case 'all':
        await this.tabAll.click()
        break
      case 'pending':
        await this.tabPending.click()
        break
      case 'completed':
        await this.tabCompleted.click()
        break
    }
    await this.page.waitForTimeout(500)
  }

  async clickFirstOrder() {
    await this.orderCards.first().click()
  }
}

export class OrderDetailPage {
  readonly page: Page
  readonly orderStatus: Locator
  readonly payButton: Locator
  readonly cancelButton: Locator

  constructor(page: Page) {
    this.page = page
    this.orderStatus = page.locator('[class*="order-status"], .status-tag').first()
    this.payButton = page.locator('button:has-text("支付"), button:has-text("立即支付")').first()
    this.cancelButton = page.locator('button:has-text("取消订单"), button:has-text("取消")').first()
  }

  async expectVisible() {
    await expect(this.page.locator('text=订单详情')).toBeVisible({ timeout: 10000 })
  }

  async pay() {
    await this.payButton.click()
  }

  async cancel() {
    await this.cancelButton.click()
    await this.page.on('dialog', dialog => dialog.accept())
  }
}
