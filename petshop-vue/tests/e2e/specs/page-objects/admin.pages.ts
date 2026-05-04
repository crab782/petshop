import { Page, expect, Locator } from '@playwright/test'

export class AdminDashboardPage {
  readonly page: Page

  constructor(page: Page) {
    this.page = page
  }

  async goto() {
    await this.page.goto('/admin/dashboard')
  }

  async expectVisible() {
    await expect(this.page.locator('text=平台概览, text=数据统计')).toBeVisible({ timeout: 10000 })
  }
}

export class UserManagementPage {
  readonly page: Page
  readonly userCards: Locator
  readonly searchInput: Locator
  readonly addButton: Locator

  constructor(page: Page) {
    this.page = page
    this.userCards = page.locator('[class*="user-card"], .user-item, tr[class*="user"]')
    this.searchInput = page.locator('input[placeholder*="搜索用户"], input[placeholder*="手机号"]').first()
    this.addButton = page.locator('button:has-text("添加用户"), button:has-text("新增用户")').first()
  }

  async goto() {
    await this.page.goto('/admin/users')
  }

  async expectVisible() {
    await expect(this.page.locator('text=用户管理, text=用户列表')).toBeVisible({ timeout: 10000 })
  }

  async search(keyword: string) {
    await this.searchInput.fill(keyword)
    await this.page.locator('button:has-text("搜索")').first().click()
    await this.page.waitForTimeout(500)
  }

  async expectUserCount(count: number) {
    await expect(this.userCards).toHaveCount(count)
  }

  async clickFirstUser() {
    await this.userCards.first().click()
  }
}

export class UserDetailPage {
  readonly page: Page
  readonly editButton: Locator
  readonly statusTag: Locator

  constructor(page: Page) {
    this.page = page
    this.editButton = page.locator('button:has-text("编辑"), button:has-text("修改")').first()
    this.statusTag = page.locator('[class*="status-tag"], .el-tag').first()
  }

  async expectVisible() {
    await expect(this.page.locator('text=用户详情, text=用户信息')).toBeVisible({ timeout: 10000 })
  }

  async editUser() {
    await this.editButton.click()
  }

  async expectStatus(status: string) {
    await expect(this.statusTag).toContainText(status)
  }
}

export class MerchantAuditPage {
  readonly page: Page
  readonly merchantCards: Locator
  readonly searchInput: Locator
  readonly tabPending: Locator
  readonly tabApproved: Locator
  readonly tabRejected: Locator

  constructor(page: Page) {
    this.page = page
    this.merchantCards = page.locator('[class*="merchant-card"], .merchant-item, tr[class*="merchant"]')
    this.searchInput = page.locator('input[placeholder*="搜索商家"], input[placeholder*="商家名称"]').first()
    this.tabPending = page.locator('button:has-text("待审核"), [role="tab"]:has-text("待审核")').first()
    this.tabApproved = page.locator('button:has-text("已通过"), [role="tab"]:has-text("已通过")').first()
    this.tabRejected = page.locator('button:has-text("已拒绝"), [role="tab"]:has-text("已拒绝")').first()
  }

  async goto() {
    await this.page.goto('/admin/merchant-audit')
  }

  async expectVisible() {
    await expect(this.page.locator('text=商家审核, text=商家管理')).toBeVisible({ timeout: 10000 })
  }

  async switchTab(tab: 'pending' | 'approved' | 'rejected') {
    switch (tab) {
      case 'pending':
        await this.tabPending.click()
        break
      case 'approved':
        await this.tabApproved.click()
        break
      case 'rejected':
        await this.tabRejected.click()
        break
    }
    await this.page.waitForTimeout(500)
  }

  async approveFirstMerchant() {
    const approveBtn = this.page.locator('button:has-text("审核通过"), button:has-text("通过")').first()
    if (await approveBtn.isVisible()) {
      await approveBtn.click()
      await this.page.on('dialog', dialog => dialog.accept())
    }
  }

  async rejectFirstMerchant() {
    const rejectBtn = this.page.locator('button:has-text("审核拒绝"), button:has-text("拒绝")').first()
    if (await rejectBtn.isVisible()) {
      await rejectBtn.click()
      await this.page.waitForTimeout(300)
      const reasonInput = this.page.locator('textarea, input[placeholder*="原因"]').first()
      if (await reasonInput.isVisible()) {
        await reasonInput.fill('资质不符合要求')
      }
      await this.page.locator('button:has-text("确认"), button:has-text("提交")').first().click()
    }
  }

  async viewFirstDetail() {
    const detailBtn = this.page.locator('button:has-text("查看详情"), button:has-text("详情")').first()
    if (await detailBtn.isVisible()) {
      await detailBtn.click()
    }
  }
}

export class ProductAuditPage {
  readonly page: Page
  readonly productCards: Locator
  readonly searchInput: Locator

  constructor(page: Page) {
    this.page = page
    this.productCards = page.locator('[class*="product-card"], .product-item, tr[class*="product"]')
    this.searchInput = page.locator('input[placeholder*="搜索商品"], input[placeholder*="商品名称"]').first()
  }

  async goto() {
    await this.page.goto('/admin/product-audit')
  }

  async expectVisible() {
    await expect(this.page.locator('text=商品审核, text=商品管理')).toBeVisible({ timeout: 10000 })
  }

  async approveFirstProduct() {
    const approveBtn = this.page.locator('button:has-text("审核通过"), button:has-text("通过")').first()
    if (await approveBtn.isVisible()) {
      await approveBtn.click()
    }
  }

  async rejectFirstProduct() {
    const rejectBtn = this.page.locator('button:has-text("审核拒绝"), button:has-text("拒绝")').first()
    if (await rejectBtn.isVisible()) {
      await rejectBtn.click()
    }
  }
}

export class ShopAuditPage {
  readonly page: Page
  readonly shopCards: Locator

  constructor(page: Page) {
    this.page = page
    this.shopCards = page.locator('[class*="shop-card"], .shop-item, tr[class*="shop"]')
  }

  async goto() {
    await this.page.goto('/admin/shop-audit')
  }

  async expectVisible() {
    await expect(this.page.locator('text=店铺审核, text=店铺管理')).toBeVisible({ timeout: 10000 })
  }
}
