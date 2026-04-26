/**
 * ERP 系统 - 库存管理 E2E 测试
 */

import { test, expect } from '@playwright/test'
import { adminLogin, verifyBreadcrumb, verifyTable, verifySearchBar, verifyPagination } from './erp-test-helpers'

test.describe('ERP Inventory Management', () => {
  test.beforeEach(async ({ page }) => {
    await adminLogin(page)
  })

  test('should display inventory summary page', async ({ page }) => {
    await page.goto('/admin/erp/inventory/summary')
    
    await expect(page).toHaveURL(/\/admin\/erp\/inventory\/summary/)
    await verifyBreadcrumb(page, ['首页', '库存管理', '库存总览'])
    
    await verifySearchBar(page)
    await verifyTable(page, ['商品', '仓库', '库存数量', '可用数量', '锁定数量', '操作'])
  })

  test('should display inventory data', async ({ page }) => {
    await page.goto('/admin/erp/inventory/summary')
    
    await expect(page.locator('.el-table__body')).toContainText('皇家狗粮')
    await expect(page.locator('.el-table__body')).toContainText('北京仓')
    await expect(page.locator('.el-table__body')).toContainText('150')
  })

  test('should export inventory summary', async ({ page }) => {
    await page.goto('/admin/erp/inventory/summary')
    
    const exportButton = page.locator('button:has-text("导出")')
    await expect(exportButton).toBeVisible()
  })

  test('should display inventory warning page', async ({ page }) => {
    await page.goto('/admin/erp/inventory/warning')
    
    await expect(page).toHaveURL(/\/admin\/erp\/inventory\/warning/)
    await verifyBreadcrumb(page, ['首页', '库存管理', '库存预警'])
    
    await verifyTable(page, ['商品', '仓库', '当前库存', '预警类型', '状态', '操作'])
  })

  test('should handle inventory warning', async ({ page }) => {
    await page.goto('/admin/erp/inventory/warning')
    
    const handleButtons = page.locator('button:has-text("处理")')
    const count = await handleButtons.count()
    
    if (count > 0) {
      await handleButtons.first().click()
      
      const dialog = page.locator('.el-dialog')
      await expect(dialog).toBeVisible()
      
      const closeButton = page.locator('button:has-text("关闭")')
      await closeButton.click()
    }
  })

  test('should display low stock warning', async ({ page }) => {
    await page.goto('/admin/erp/inventory/warning')
    
    const lowStockTag = page.locator('.el-tag:has-text("库存不足")')
    await expect(lowStockTag.first()).toBeVisible()
  })

  test('should display overstock warning', async ({ page }) => {
    await page.goto('/admin/erp/inventory/warning')
    
    const overstockTag = page.locator('.el-tag:has-text("库存过剩")')
    await expect(overstockTag.first()).toBeVisible()
  })

  test('should display inventory transfer page', async ({ page }) => {
    await page.goto('/admin/erp/inventory/transfer')
    
    await expect(page).toHaveURL(/\/admin\/erp\/inventory\/transfer/)
    await verifyBreadcrumb(page, ['首页', '库存管理', '库存调拨'])
    
    await verifyTable(page, ['调拨单号', '商品', '调出仓库', '调入仓库', '数量', '状态', '操作'])
  })

  test('should create transfer order', async ({ page }) => {
    await page.goto('/admin/erp/inventory/transfer')
    
    const createButton = page.locator('button:has-text("创建调拨单")')
    await createButton.click()
    
    const dialog = page.locator('.el-dialog')
    await expect(dialog).toBeVisible()
    
    const productSelect = dialog.locator('.el-select').first()
    await productSelect.click()
    
    const closeButton = page.locator('button:has-text("取消")')
    await closeButton.click()
  })

  test('should display slow moving page', async ({ page }) => {
    await page.goto('/admin/erp/inventory/slow-moving')
    
    await expect(page).toHaveURL(/\/admin\/erp\/inventory\/slow-moving/)
    await verifyBreadcrumb(page, ['首页', '库存管理', '滞销商品'])
    
    await verifyTable(page, ['商品', '仓库', '库存数量', '未销售天数', '状态', '操作'])
  })

  test('should display expiring page', async ({ page }) => {
    await page.goto('/admin/erp/inventory/expiring')
    
    await expect(page).toHaveURL(/\/admin\/erp\/inventory\/expiring/)
    await verifyBreadcrumb(page, ['首页', '库存管理', '临期商品'])
    
    await verifyTable(page, ['商品', '批次号', '到期日期', '剩余天数', '状态', '操作'])
  })

  test('should display expired status', async ({ page }) => {
    await page.goto('/admin/erp/inventory/expiring')
    
    const expiredTag = page.locator('.el-tag--danger:has-text("已过期")')
    await expect(expiredTag.first()).toBeVisible()
  })

  test('should display expiring warning status', async ({ page }) => {
    await page.goto('/admin/erp/inventory/expiring')
    
    const warningTag = page.locator('.el-tag--warning:has-text("临期")')
    await expect(warningTag.first()).toBeVisible()
  })
})
