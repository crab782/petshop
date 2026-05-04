import { Page, expect, Locator } from '@playwright/test'

export class MerchantHomePage {
  readonly page: Page

  constructor(page: Page) {
    this.page = page
  }

  async goto() {
    await this.page.goto('/merchant/home')
  }

  async expectVisible() {
    await expect(this.page.locator('text=商家中心, text=数据概览')).toBeVisible({ timeout: 10000 })
  }
}

export class ShopManagementPage {
  readonly page: Page
  readonly shopName: Locator
  readonly editButton: Locator
  readonly saveButton: Locator

  constructor(page: Page) {
    this.page = page
    this.shopName = page.locator('input[class*="shop-name"], input[placeholder*="店铺名称"]').first()
    this.editButton = page.locator('button:has-text("编辑"), button:has-text("修改")').first()
    this.saveButton = page.locator('button:has-text("保存"), button:has-text("提交")').first()
  }

  async goto() {
    await this.page.goto('/merchant/shop-info')
  }

  async expectVisible() {
    await expect(this.page.locator('text=店铺信息, text=店铺管理')).toBeVisible({ timeout: 10000 })
  }

  async editShopInfo(name: string) {
    await this.editButton.click()
    await this.shopName.fill(name)
    await this.saveButton.click()
  }
}

export class ServiceManagementPage {
  readonly page: Page
  readonly serviceCards: Locator
  readonly addButton: Locator
  readonly editButton: Locator

  constructor(page: Page) {
    this.page = page
    this.serviceCards = page.locator('[class*="service-card"], .service-item')
    this.addButton = page.locator('button:has-text("添加服务"), button:has-text("新增服务")').first()
    this.editButton = page.locator('button:has-text("编辑"), button:has-text("修改")').first()
  }

  async goto() {
    await this.page.goto('/merchant/services')
  }

  async expectVisible() {
    await expect(this.page.locator('text=服务管理, text=服务项目')).toBeVisible({ timeout: 10000 })
  }

  async expectServiceCount(count: number) {
    await expect(this.serviceCards).toHaveCount(count)
  }

  async clickAddService() {
    await this.addButton.click()
  }

  async editFirstService() {
    await this.editButton.click()
  }
}

export class AppointmentListPage {
  readonly page: Page
  readonly appointmentCards: Locator
  readonly tabPending: Locator
  readonly tabConfirmed: Locator
  readonly tabCompleted: Locator

  constructor(page: Page) {
    this.page = page
    this.appointmentCards = page.locator('[class*="appointment"], .appointment-item, tr[class*="appointment"]')
    this.tabPending = page.locator('button:has-text("待处理"), [role="tab"]:has-text("待处理")').first()
    this.tabConfirmed = page.locator('button:has-text("已确认"), [role="tab"]:has-text("已确认")').first()
    this.tabCompleted = page.locator('button:has-text("已完成"), [role="tab"]:has-text("已完成")').first()
  }

  async goto() {
    await this.page.goto('/merchant/appointments')
  }

  async expectVisible() {
    await expect(this.page.locator('text=预约管理, text=预约列表')).toBeVisible({ timeout: 10000 })
  }

  async switchTab(tab: 'pending' | 'confirmed' | 'completed') {
    switch (tab) {
      case 'pending':
        await this.tabPending.click()
        break
      case 'confirmed':
        await this.tabConfirmed.click()
        break
      case 'completed':
        await this.tabCompleted.click()
        break
    }
    await this.page.waitForTimeout(500)
  }

  async confirmFirstAppointment() {
    const confirmBtn = this.page.locator('button:has-text("确认"), button:has-text("接受预约")').first()
    if (await confirmBtn.isVisible()) {
      await confirmBtn.click()
    }
  }

  async cancelFirstAppointment() {
    const cancelBtn = this.page.locator('button:has-text("取消"), button:has-text("拒绝预约")').first()
    if (await cancelBtn.isVisible()) {
      await cancelBtn.click()
    }
  }
}

export class OrderManagementPage {
  readonly page: Page
  readonly orderCards: Locator
  readonly tabNew: Locator
  readonly tabProcessing: Locator
  readonly tabCompleted: Locator

  constructor(page: Page) {
    this.page = page
    this.orderCards = page.locator('[class*="order-card"], .order-item')
    this.tabNew = page.locator('button:has-text("新订单"), [role="tab"]:has-text("新订单")').first()
    this.tabProcessing = page.locator('button:has-text("处理中"), [role="tab"]:has-text("处理中")').first()
    this.tabCompleted = page.locator('button:has-text("已完成"), [role="tab"]:has-text("已完成")').first()
  }

  async goto() {
    await this.page.goto('/merchant/orders')
  }

  async expectVisible() {
    await expect(this.page.locator('text=订单管理, text=订单列表')).toBeVisible({ timeout: 10000 })
  }

  async switchTab(tab: 'new' | 'processing' | 'completed') {
    switch (tab) {
      case 'new':
        await this.tabNew.click()
        break
      case 'processing':
        await this.tabProcessing.click()
        break
      case 'completed':
        await this.tabCompleted.click()
        break
    }
    await this.page.waitForTimeout(500)
  }

  async processFirstOrder() {
    const processBtn = this.page.locator('button:has-text("处理"), button:has-text("接单")').first()
    if (await processBtn.isVisible()) {
      await processBtn.click()
    }
  }
}

export class SchedulePage {
  readonly page: Page
  readonly calendar: Locator
  readonly addSlotButton: Locator

  constructor(page: Page) {
    this.page = page
    this.calendar = page.locator('.calendar, [class*="calendar"], .fc, [class*="schedule"]')
    this.addSlotButton = page.locator('button:has-text("添加时段"), button:has-text("新增排班")').first()
  }

  async goto() {
    await this.page.goto('/merchant/schedule')
  }

  async expectVisible() {
    await expect(this.page.locator('text=排班管理, text=技师排班')).toBeVisible({ timeout: 10000 })
  }

  async addTimeSlot() {
    await this.addSlotButton.click()
  }
}

export class StaffManagementPage {
  readonly page: Page
  readonly staffCards: Locator
  readonly addButton: Locator

  constructor(page: Page) {
    this.page = page
    this.staffCards = page.locator('[class*="staff-card"], .staff-item')
    this.addButton = page.locator('button:has-text("添加员工"), button:has-text("新增员工")').first()
  }

  async goto() {
    await this.page.goto('/merchant/staff')
  }

  async expectVisible() {
    await expect(this.page.locator('text=员工管理, text=员工列表')).toBeVisible({ timeout: 10000 })
  }

  async clickAddStaff() {
    await this.addButton.click()
  }
}
