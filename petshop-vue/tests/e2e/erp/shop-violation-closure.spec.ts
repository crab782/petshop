/**
 * ERP 系统 - 店铺违规和闭店管理 E2E 测试
 */

import { test, expect } from '@playwright/test'
import { adminLogin, verifyBreadcrumb, verifyTable, verifySearchBar } from './erp-test-helpers'

test.describe('ERP Shop Violation and Closure', () => {
  test.beforeEach(async ({ page }) => {
    await adminLogin(page)
  })

  test('should display violation page', async ({ page }) => {
    await page.goto('/admin/erp/shop/violation')
    
    await expect(page).toHaveURL(/\/admin\/erp\/shop\/violation/)
    await verifyBreadcrumb(page, ['首页', '店铺管理', '违规管理'])
    
    await verifySearchBar(page)
    await verifyTable(page, ['店铺', '违规类型', '描述', '状态', '操作'])
  })

  test('should display violation information', async ({ page }) => {
    await page.goto('/admin/erp/shop/violation')
    
    await expect(page.locator('.el-table__body')).toContainText('虚假宣传')
    await expect(page.locator('.el-table__body')).toContainText('延迟发货')
  })

  test('should handle violation', async ({ page }) => {
    await page.goto('/admin/erp/shop/violation')
    
    const handleButtons = page.locator('button:has-text("处理")')
    const count = await handleButtons.count()
    
    if (count > 0) {
      await handleButtons.first().click()
      
      const dialog = page.locator('.el-dialog')
      await expect(dialog).toBeVisible()
      
      const penaltySelect = dialog.locator('.el-select').first()
      await penaltySelect.click()
      
      const closeButton = page.locator('button:has-text("取消")')
      await closeButton.click()
    }
  })

  test('should view violation evidence', async ({ page }) => {
    await page.goto('/admin/erp/shop/violation')
    
    const viewButtons = page.locator('button:has-text("查看")')
    await viewButtons.first().click()
    
    const dialog = page.locator('.el-dialog')
    await expect(dialog).toBeVisible()
    
    const evidenceImages = dialog.locator('.el-image')
    await expect(evidenceImages.first()).toBeVisible()
    
    const closeButton = page.locator('button:has-text("关闭")')
    await closeButton.click()
  })

  test('should display closure page', async ({ page }) => {
    await page.goto('/admin/erp/shop/closure')
    
    await expect(page).toHaveURL(/\/admin\/erp\/shop\/closure/)
    await verifyBreadcrumb(page, ['首页', '店铺管理', '闭店管理'])
    
    await verifySearchBar(page)
    await verifyTable(page, ['店铺', '闭店类型', '原因', '开始时间', '状态', '操作'])
  })

  test('should display closure types', async ({ page }) => {
    await page.goto('/admin/erp/shop/closure')
    
    await expect(page.locator('.el-table__body')).toContainText('temporary')
    await expect(page.locator('.el-table__body')).toContainText('permanent')
  })

  test('should approve closure', async ({ page }) => {
    await page.goto('/admin/erp/shop/closure')
    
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

  test('should reject closure', async ({ page }) => {
    await page.goto('/admin/erp/shop/closure')
    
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

  test('should filter by closure type', async ({ page }) => {
    await page.goto('/admin/erp/shop/closure')
    
    const typeSelect = page.locator('.el-select').first()
    await typeSelect.click()
    
    const temporaryOption = page.locator('.el-select-dropdown__item:has-text("临时")')
    await temporaryOption.click()
    
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    
    await page.waitForTimeout(500)
  })

  test('should display closure reason', async ({ page }) => {
    await page.goto('/admin/erp/shop/closure')
    
    await expect(page.locator('.el-table__body')).toContainText('店铺装修')
    await expect(page.locator('.el-table__body')).toContainText('经营不善')
  })
})
