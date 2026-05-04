import { test as base, Page } from '@playwright/test'

export interface TestUser {
  phone: string
  password: string
  role: 'user' | 'merchant' | 'admin'
}

export const TEST_USERS: Record<string, TestUser> = {
  user: {
    phone: '13800138001',
    password: 'user123456',
    role: 'user'
  },
  merchant: {
    phone: '13800138002',
    password: 'merchant123',
    role: 'merchant'
  },
  admin: {
    phone: '13800138003',
    password: 'admin123',
    role: 'admin'
  }
}

export interface ExtendedFixtures {
  testUser: TestUser
  testMerchant: TestUser
  testAdmin: TestUser
}

export const test = base.extend<ExtendedFixtures>({
  testUser: TEST_USERS.user,
  testMerchant: TEST_USERS.merchant,
  testAdmin: TEST_USERS.admin
})

export { expect } from '@playwright/test'

export async function loginAs(page: Page, userType: 'user' | 'merchant' | 'admin') {
  const user = TEST_USERS[userType]
  await page.goto('/login')
  await page.waitForLoadState('networkidle')

  switch (userType) {
    case 'user':
      await page.locator('input[placeholder*="手机号"]').first().fill(user.phone)
      await page.locator('input[type="password"]').first().fill(user.password)
      await page.locator('button:has-text("登录")').first().click()
      await page.waitForURL(/\/user\/home/, { timeout: 15000 })
      break
    case 'merchant':
      await page.goto('/merchant/login')
      await page.waitForLoadState('networkidle')
      await page.locator('input[placeholder*="手机号"]').first().fill(user.phone)
      await page.locator('input[type="password"]').first().fill(user.password)
      await page.locator('button:has-text("登录")').first().click()
      await page.waitForTimeout(3000)
      break
    case 'admin':
      await page.goto('/admin/login')
      await page.waitForLoadState('networkidle')
      await page.locator('input[placeholder*="手机号"]').first().fill(user.phone)
      await page.locator('input[type="password"]').first().fill(user.password)
      await page.locator('button:has-text("登录")').first().click()
      await page.waitForTimeout(3000)
      break
  }
}

export async function waitForPageLoad(page: Page, timeout: number = 10000) {
  await page.waitForLoadState('networkidle', { timeout })
}

export async function clearAuthStorage(page: Page) {
  await page.evaluate(() => {
    localStorage.removeItem('user_token')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('merchant_token')
    localStorage.removeItem('merchantInfo')
    localStorage.removeItem('admin_token')
    localStorage.removeItem('adminInfo')
  })
}

export async function getElementText(page: Page, selector: string): Promise<string | null> {
  const element = page.locator(selector).first()
  if (await element.isVisible()) {
    return element.textContent()
  }
  return null
}

export async function clickElement(page: Page, selector: string, timeout: number = 5000) {
  const element = page.locator(selector).first()
  await element.waitFor({ state: 'visible', timeout })
  await element.click()
}

export async function fillInput(page: Page, selector: string, value: string) {
  const input = page.locator(selector).first()
  await input.clear()
  await input.fill(value)
}

export async function selectDropdownOption(page: Page, dropdownSelector: string, optionText: string) {
  await clickElement(page, dropdownSelector)
  await page.waitForTimeout(300)
  await clickElement(page, `.el-select-dropdown__item:has-text("${optionText}")`)
  await page.waitForTimeout(300)
}

export async function confirmDialog(page: Page) {
  page.on('dialog', async dialog => {
    await dialog.accept()
  })
}

export async function dismissDialog(page: Page) {
  page.on('dialog', async dialog => {
    await dialog.dismiss()
  })
}
