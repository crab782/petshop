/**
 * ERP 系统 - 财务管理 E2E 测试
 */

import { test, expect } from '@playwright/test'
import { adminLogin, verifyBreadcrumb, verifyTable, verifySearchBar, verifyPagination } from './erp-test-helpers'

test.describe('ERP Financial Management', () => {
  test.beforeEach(async ({ page }) => {
    await adminLogin(page)
  })

  test('should display revenue page', async ({ page }) => {
    await page.goto('/admin/erp/finance/revenue')
    
    await expect(page).toHaveURL(/\/admin\/erp\/finance\/revenue/)
    await verifyBreadcrumb(page, ['首页', '财务管理', '平台营收'])
    
    await expect(page.locator('.revenue-overview')).toBeVisible()
    await expect(page.locator('.e-chart')).toBeVisible()
  })

  test('should display revenue data', async ({ page }) => {
    await page.goto('/admin/erp/finance/revenue')
    
    await expect(page.locator('.el-table__body')).toContainText('125000')
    await expect(page.locator('.el-table__body')).toContainText('45000')
    await expect(page.locator('.el-table__body')).toContainText('80000')
  })

  test('should export revenue data', async ({ page }) => {
    await page.goto('/admin/erp/finance/revenue')
    
    const exportButton = page.locator('button:has-text("导出")')
    await expect(exportButton).toBeVisible()
  })

  test('should display commission page', async ({ page }) => {
    await page.goto('/admin/erp/finance/commission')
    
    await expect(page).toHaveURL(/\/admin\/erp\/finance\/commission/)
    await verifyBreadcrumb(page, ['首页', '财务管理', '佣金结算'])
    
    await verifyTable(page, ['商家', '结算周期', '销售总额', '佣金金额', '状态', '操作'])
  })

  test('should settle commission', async ({ page }) => {
    await page.goto('/admin/erp/finance/commission')
    
    const settleButtons = page.locator('button:has-text("结算")')
    const count = await settleButtons.count()
    
    if (count > 0) {
      await settleButtons.first().click()
      
      page.on('dialog', async dialog => {
        await dialog.accept()
      })
      
      await page.waitForTimeout(500)
    }
  })

  test('should display refund page', async ({ page }) => {
    await page.goto('/admin/erp/finance/refund')
    
    await expect(page).toHaveURL(/\/admin\/erp\/finance\/refund/)
    await verifyBreadcrumb(page, ['首页', '财务管理', '退款管理'])
    
    await verifyTable(page, ['退款单号', '用户', '金额', '原因', '状态', '操作'])
  })

  test('should approve refund', async ({ page }) => {
    await page.goto('/admin/erp/finance/refund')
    
    const approveButtons = page.locator('button:has-text("通过")')
    const count = await approveButtons.count()
    
    if (count > 0) {
      await approveButtons.first().click()
      
      page.on('dialog', async dialog => {
        await dialog.accept()
      })
      
      await page.waitForTimeout(500)
    }
  })

  test('should reject refund', async ({ page }) => {
    await page.goto('/admin/erp/finance/refund')
    
    const rejectButtons = page.locator('button:has-text("拒绝")')
    const count = await rejectButtons.count()
    
    if (count > 0) {
      await rejectButtons.first().click()
      
      page.on('dialog', async dialog => {
        await dialog.accept()
      })
      
      await page.waitForTimeout(500)
    }
  })

  test('should display deposit page', async ({ page }) => {
    await page.goto('/admin/erp/finance/deposit')
    
    await expect(page).toHaveURL(/\/admin\/erp\/finance\/deposit/)
    await verifyBreadcrumb(page, ['首页', '财务管理', '保证金管理'])
    
    await verifyTable(page, ['商家', '金额', '支付方式', '状态', '操作'])
  })

  test('should display statement page', async ({ page }) => {
    await page.goto('/admin/erp/finance/statement')
    
    await expect(page).toHaveURL(/\/admin\/erp\/finance\/statement/)
    await verifyBreadcrumb(page, ['首页', '财务管理', '对账单管理'])
    
    await verifyTable(page, ['商家', '结算周期', '销售总额', '结算金额', '状态', '操作'])
  })

  test('should export statement', async ({ page }) => {
    await page.goto('/admin/erp/finance/statement')
    
    const exportButton = page.locator('button:has-text("导出")')
    await expect(exportButton).toBeVisible()
  })
})
