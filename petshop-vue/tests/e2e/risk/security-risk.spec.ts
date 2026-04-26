/**
 * 风控系统 - 安全风控 E2E 测试
 */

import { test, expect } from '@playwright/test'

test.describe('Security Risk Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login')
    await page.fill('input[placeholder="用户名"]', 'admin')
    await page.fill('input[placeholder="密码"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL(/\/admin\/dashboard/)
    await page.goto('/admin/risk/security/account-security')
  })

  test('should display account security page', async ({ page }) => {
    await expect(page).toHaveURL(/\/admin\/risk\/security\/account-security/)
    await expect(page.locator('h2:has-text("账号安全监控")')).toBeVisible()
    const statCards = page.locator('.stat-card')
    await expect(statCards).not.toHaveCount(0)
  })

  test('should display login records table', async ({ page }) => {
    const loginTable = page.locator('.el-table')
    await expect(loginTable).toBeVisible()
    const headers = page.locator('.el-table__header th')
    await expect(headers.first()).toContainText(['用户', '登录时间', '登录地点', '设备信息', '风险等级', '操作'])
  })

  test('should filter by risk level', async ({ page }) => {
    const riskLevelSelect = page.locator('.el-select:has-text("风险等级")')
    await expect(riskLevelSelect).toBeVisible()
    await riskLevelSelect.click()
    const highRiskOption = page.locator('.el-select-dropdown__item:has-text("高")')
    await expect(highRiskOption).toBeVisible()
    await highRiskOption.click()
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    await page.waitForTimeout(1000)
  })

  test('should force user logout', async ({ page }) => {
    const logoutButtons = page.locator('button:has-text("强制下线")')
    const count = await logoutButtons.count()
    if (count > 0) {
      await logoutButtons.first().click()
      page.on('dialog', async dialog => {
        expect(dialog.type()).toContain('confirm')
        await dialog.accept()
      })
      await page.waitForTimeout(1000)
      const successMessage = page.locator('.el-message--success')
      await expect(successMessage).toBeVisible()
    }
  })

  test('should view login record detail', async ({ page }) => {
    const expandButtons = page.locator('.el-table__expand-icon')
    const count = await expandButtons.count()
    if (count > 0) {
      await expandButtons.first().click()
      await page.waitForTimeout(500)
      const detailRow = page.locator('.el-table__expanded-content')
      await expect(detailRow.first()).toBeVisible()
    }
  })

  test('should navigate to attack detection page', async ({ page }) => {
    await page.goto('/admin/risk/security/attack-detection')
    await expect(page.locator('h2:has-text("攻击检测拦截")')).toBeVisible()
    const attackTable = page.locator('.el-table')
    await expect(attackTable).toBeVisible()
  })

  test('should display system security page', async ({ page }) => {
    await page.goto('/admin/risk/security/system-security')
    await expect(page.locator('h2:has-text("系统安全监控")')).toBeVisible()
    const vulnerabilityTable = page.locator('.el-table')
    await expect(vulnerabilityTable).toBeVisible()
  })

  test('should display payment security page', async ({ page }) => {
    await page.goto('/admin/risk/security/payment-security')
    await expect(page.locator('h2:has-text("支付安全监控")')).toBeVisible()
    const trendChart = page.locator('#payment-trend-chart')
    await expect(trendChart).toBeVisible()
  })
})
