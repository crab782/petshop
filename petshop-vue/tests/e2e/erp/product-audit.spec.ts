/**
 * ERP 系统 - 商品审核 E2E 测试
 */

import { test, expect } from '@playwright/test'
import { adminLogin, verifyBreadcrumb, verifyTable, verifySearchBar, verifyPagination } from './erp-test-helpers'

test.describe('ERP Product Audit Management', () => {
  test.beforeEach(async ({ page }) => {
    await adminLogin(page)
    await page.goto('/admin/erp/product/audit')
  })

  test('should display product audit page', async ({ page }) => {
    await expect(page).toHaveURL(/\/admin\/erp\/product\/audit/)
    
    await verifyBreadcrumb(page, ['首页', '商品管理', '商品审核'])
    
    await verifySearchBar(page)
    await verifyTable(page, ['审核 ID', '商品名称', '商家', '审核类型', '状态', '创建时间', '操作'])
    await verifyPagination(page)
  })

  test('should display product audit information', async ({ page }) => {
    await expect(page.locator('.el-table__body')).toContainText('皇家狗粮')
    await expect(page.locator('.el-table__body')).toContainText('麦富迪猫粮')
  })

  test('should search product by name', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="商品名称"]')
    await searchInput.fill('狗粮')
    
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    
    await page.waitForTimeout(500)
    
    await expect(page.locator('.el-table__body')).toContainText('狗粮')
  })

  test('should filter by audit type', async ({ page }) => {
    const typeSelects = page.locator('.el-select')
    await typeSelects.nth(1).click()
    
    const createOption = page.locator('.el-select-dropdown__item:has-text("创建")')
    await createOption.click()
    
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    
    await page.waitForTimeout(500)
  })

  test('should view product audit detail', async ({ page }) => {
    const viewButtons = page.locator('button:has-text("查看详情")')
    await viewButtons.first().click()
    
    const dialog = page.locator('.el-dialog')
    await expect(dialog).toBeVisible()
    
    await expect(dialog.locator('.el-dialog__title')).toContainText('商品审核详情')
    
    const closeButton = page.locator('button:has-text("关闭")')
    await closeButton.click()
  })

  test('should approve pending product audit', async ({ page }) => {
    const approveButtons = page.locator('button:has-text("审核通过")')
    const count = await approveButtons.count()
    
    if (count > 0) {
      await approveButtons.first().click()
      
      page.on('dialog', async dialog => {
        await dialog.accept()
      })
      
      await page.waitForTimeout(500)
      await expect(page.locator('.el-message--success')).toBeVisible()
    }
  })

  test('should reject product audit with reason', async ({ page }) => {
    const rejectButtons = page.locator('button:has-text("审核拒绝")')
    const count = await rejectButtons.count()
    
    if (count > 0) {
      await rejectButtons.first().click()
      
      const dialog = page.locator('.el-dialog')
      await expect(dialog).toBeVisible()
      
      const reasonInput = dialog.locator('textarea')
      await reasonInput.fill('价格调整不合理')
      
      const rejectButton = dialog.locator('button:has-text("拒绝")')
      await rejectButton.click()
      
      await page.waitForTimeout(500)
    }
  })

  test('should display audit status tags', async ({ page }) => {
    const pendingTag = page.locator('.el-tag--warning:has-text("待审核")')
    await expect(pendingTag.first()).toBeVisible()
    
    const approvedTag = page.locator('.el-tag--success:has-text("已通过")')
    await expect(approvedTag.first()).toBeVisible()
    
    const rejectedTag = page.locator('.el-tag--danger:has-text("已拒绝")')
    await expect(rejectedTag.first()).toBeVisible()
  })

  test('should display data comparison', async ({ page }) => {
    const viewButtons = page.locator('button:has-text("查看详情")')
    await viewButtons.first().click()
    
    const dialog = page.locator('.el-dialog')
    await expect(dialog).toBeVisible()
    
    await expect(dialog.locator('.audit-comparison')).toBeVisible()
    
    const closeButton = page.locator('button:has-text("关闭")')
    await closeButton.click()
  })
})
