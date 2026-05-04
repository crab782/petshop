import { Page, expect, Locator } from '@playwright/test'

export class LoginPage {
  readonly page: Page
  readonly phoneInput: Locator
  readonly passwordInput: Locator
  readonly submitButton: Locator
  readonly errorMessage: Locator

  constructor(page: Page) {
    this.page = page
    this.phoneInput = page.locator('input[placeholder*="手机号"]').first()
    this.passwordInput = page.locator('input[type="password"]').first()
    this.submitButton = page.locator('button:has-text("登录")').first()
    this.errorMessage = page.locator('.text-red-500, .el-message--error, [class*="error"]')
  }

  async goto() {
    await this.page.goto('/login')
  }

  async login(phone: string, password: string) {
    await this.phoneInput.fill(phone)
    await this.passwordInput.fill(password)
    await this.submitButton.click()
  }

  async expectSuccess() {
    await expect(this.page).toHaveURL(/\/user\/home/)
  }

  async expectError() {
    await expect(this.errorMessage.first()).toBeVisible()
  }
}

export class RegisterPage {
  readonly page: Page
  readonly phoneInput: Locator
  readonly passwordInput: Locator
  readonly confirmPasswordInput: Locator
  readonly submitButton: Locator

  constructor(page: Page) {
    this.page = page
    this.phoneInput = page.locator('input[placeholder*="手机号"]').first()
    this.passwordInput = page.locator('input[placeholder*="密码"]').first()
    this.confirmPasswordInput = page.locator('input[placeholder*="确认密码"]').first()
    this.submitButton = page.locator('button:has-text("注册")').first()
  }

  async goto() {
    await this.page.goto('/register')
  }

  async register(phone: string, password: string, confirmPassword?: string) {
    await this.phoneInput.fill(phone)
    await this.passwordInput.fill(password)
    if (confirmPassword) {
      await this.confirmPasswordInput.fill(confirmPassword)
    }
    await this.submitButton.click()
  }
}

export class MerchantLoginPage {
  readonly page: Page
  readonly phoneInput: Locator
  readonly passwordInput: Locator
  readonly submitButton: Locator
  readonly errorMessage: Locator

  constructor(page: Page) {
    this.page = page
    this.phoneInput = page.locator('input[placeholder*="手机号"]').first()
    this.passwordInput = page.locator('input[type="password"]').first()
    this.submitButton = page.locator('button:has-text("登录")').first()
    this.errorMessage = page.locator('.text-red-500, .el-message--error')
  }

  async goto() {
    await this.page.goto('/merchant/login')
  }

  async login(phone: string, password: string) {
    await this.phoneInput.fill(phone)
    await this.passwordInput.fill(password)
    await this.submitButton.click()
  }

  async expectSuccess() {
    await expect(this.page).toHaveURL(/\/merchant\/home/)
  }
}

export class AdminLoginPage {
  readonly page: Page
  readonly phoneInput: Locator
  readonly passwordInput: Locator
  readonly submitButton: Locator
  readonly errorMessage: Locator

  constructor(page: Page) {
    this.page = page
    this.phoneInput = page.locator('input[placeholder*="手机号"]').first()
    this.passwordInput = page.locator('input[type="password"]').first()
    this.submitButton = page.locator('button:has-text("登录")').first()
    this.errorMessage = page.locator('.text-red-500, .el-message--error')
  }

  async goto() {
    await this.page.goto('/admin/login')
  }

  async login(phone: string, password: string) {
    await this.phoneInput.fill(phone)
    await this.passwordInput.fill(password)
    await this.submitButton.click()
  }

  async expectSuccess() {
    await expect(this.page).toHaveURL(/\/admin/)
  }
}

export async function logout(page: Page) {
  const userMenu = page.locator('[class*="user-menu"], [class*="avatar"], button:has-text("退出")').first()
  if (await userMenu.isVisible()) {
    await userMenu.click()
    const logoutBtn = page.locator('button:has-text("退出"), button:has-text("退出登录"), a:has-text("退出")').first()
    if (await logoutBtn.isVisible()) {
      await logoutBtn.click()
    }
  }
  await page.goto('/login')
}

export async function takeScreenshot(page: Page, name: string) {
  await page.screenshot({ path: `tests/e2e/screenshots/${name}-${Date.now()}.png`, fullPage: true })
}

export async function waitForToast(page: Page, message?: string) {
  if (message) {
    await expect(page.locator(`.el-message--success, .toast:has-text("${message}")`)).toBeVisible({ timeout: 5000 })
  } else {
    await page.waitForTimeout(500)
  }
}
