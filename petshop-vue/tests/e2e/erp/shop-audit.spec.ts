/**
 * ERP 系统 - 店铺审核 E2E 测试
 */

import { test, expect } from '@playwright/test'
import { adminLogin, verifyBreadcrumb, verifyTable, verifySearchBar, verifyPagination, verifyStatusTags } from './erp-test-helpers'

test.describe('ERP Shop Audit Management', () => {
  test.beforeEach(async ({ page }) => {
    await adminLogin(page)
    await page.goto('/admin/erp/shop/audit')
  })

  test('should display shop audit page', async ({ page }) => {
    await expect(page).toHaveURL(/\/admin\/erp\/shop\/audit/)
    
    await verifyBreadcrumb(page, ['首页', '店铺管理', '店铺审核'])
    
    await verifySearchBar(page)
    
    await verifyTable(page, ['审核 ID', '店铺名称', '申请人', '联系电话', '状态', '申请时间', '操作'])
    
    await verifyPagination(page)
  })

  test('should display audit status tags', async ({ page }) => {
    await verifyStatusTags(page, ['待审核', '已通过', '已拒绝'])
  })

  test('should search shop by keyword', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="店铺名称"]')
    await searchInput.fill('宠爱一生')
    
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    
    await page.waitForTimeout(500)
    
    await expect(page.locator('.el-table__body')).toContainText('宠爱一生')
  })

  test('should filter by audit status', async ({ page }) => {
    const statusSelect = page.locator('.el-select').first()
    await statusSelect.click()
    
    const pendingOption = page.locator('.el-select-dropdown__item:has-text("待审核")')
    await pendingOption.click()
    
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    
    await page.waitForTimeout(500)
  })

  test('should view shop detail', async ({ page }) => {
    const viewButtons = page.locator('button:has-text("查看详情")')
    await viewButtons.first().click()
    
    const dialog = page.locator('.el-dialog')
    await expect(dialog).toBeVisible()
    
    const dialogTitle = page.locator('.el-dialog__title')
    await expect(dialogTitle).toContainText('店铺详情')
    
    const closeButton = page.locator('button:has-text("关闭")')
    await closeButton.click()
  })

  test('should approve pending shop', async ({ page }) => {
    const approveButtons = page.locator('button:has-text("审核通过")')
    const count = await approveButtons.count()
    
    if (count > 0) {
      await approveButtons.first().click()
      
      page.on('dialog', async dialog => {
        expect(dialog.type()).toContain('confirm')
        await dialog.accept()
      })
      
      await page.waitForTimeout(500)
      
      await expect(page.locator('.el-message--success')).toBeVisible()
    }
  })

  test('should reject pending shop', async ({ page }) => {
    const rejectButtons = page.locator('button:has-text("审核拒绝")')
    const count = await rejectButtons.count()
    
    if (count > 0) {
      await rejectButtons.first().click()
      
      const dialog = page.locator('.el-dialog')
      await expect(dialog).toBeVisible()
      
      const reasonInput = dialog.locator('textarea')
      await reasonInput.fill('资质不符合要求')
      
      const rejectButton = dialog.locator('button:has-text("拒绝")')
      await rejectButton.click()
      
      await page.waitForTimeout(500)
      
      await expect(page.locator('.el-message--success')).toBeVisible()
    }
  })

  test('should batch approve shops', async ({ page }) => {
    const checkboxes = page.locator('.el-table__body .el-checkbox')
    await checkboxes.first().click()
    
    const batchApproveButton = page.locator('button:has-text("批量通过")')
    await batchApproveButton.click()
    
    page.on('dialog', async dialog => {
      await dialog.accept()
    })
    
    await page.waitForTimeout(500)
  })

  test('should batch reject shops', async ({ page }) => {
    const checkboxes = page.locator('.el-table__body .el-checkbox')
    await checkboxes.first().click()
    
    const batchRejectButton = page.locator('button:has-text("批量拒绝")')
    await batchRejectButton.click()
    
    page.on('dialog', async dialog => {
      await dialog.accept()
    })
    
    await page.waitForTimeout(500)
  })

  test('should reset search form', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="店铺名称"]')
    await searchInput.fill('test')
    
    const statusSelect = page.locator('.el-select').first()
    await statusSelect.click()
    const option = page.locator('.el-select-dropdown__item:has-text("待审核")')
    await option.click()
    
    const resetButton = page.locator('button:has-text("重置")')
    await resetButton.click()
    
    await page.waitForTimeout(300)
    
    await expect(searchInput).toHaveValue('')
  })

  test('should display refresh button', async ({ page }) => {
    const refreshButton = page.locator('button:has-text("刷新列表")')
    await expect(refreshButton).toBeVisible()
    
    await refreshButton.click()
    await page.waitForTimeout(500)
  })

  test('should display license image preview', async ({ page }) => {
    const viewButtons = page.locator('button:has-text("查看详情")')
    await viewButtons.first().click()
    
    const licenseImage = page.locator('.el-image')
    await expect(licenseImage.first()).toBeVisible()
    
    const closeButton = page.locator('button:has-text("关闭")')
    await closeButton.click()
  })
})
