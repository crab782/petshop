/**
 * ERP 系统 - 供应商管理 E2E 测试
 */

import { test, expect } from '@playwright/test'
import { adminLogin, verifyBreadcrumb, verifyTable, verifySearchBar, verifyPagination } from './erp-test-helpers'

test.describe('ERP Supplier Management', () => {
  test.beforeEach(async ({ page }) => {
    await adminLogin(page)
    await page.goto('/admin/erp/supply/supplier')
  })

  test('should display supplier page', async ({ page }) => {
    await expect(page).toHaveURL(/\/admin\/erp\/supply\/supplier/)
    
    await verifyBreadcrumb(page, ['首页', '供应链管理', '供应商管理'])
    
    await verifySearchBar(page)
    await verifyTable(page, ['供应商 ID', '供应商名称', '联系人', '电话', '评分', '状态', '操作'])
    await verifyPagination(page)
  })

  test('should display supplier information', async ({ page }) => {
    await expect(page.locator('.el-table__body')).toContainText('皇家宠物食品有限公司')
    await expect(page.locator('.el-table__body')).toContainText('赵六')
    await expect(page.locator('.el-table__body')).toContainText('4.8')
  })

  test('should search supplier by name', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="供应商名称"]')
    await searchInput.fill('皇家')
    
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    
    await page.waitForTimeout(500)
    
    await expect(page.locator('.el-table__body')).toContainText('皇家')
  })

  test('should add new supplier', async ({ page }) => {
    const addButton = page.locator('button:has-text("添加供应商")')
    await addButton.click()
    
    const dialog = page.locator('.el-dialog')
    await expect(dialog).toBeVisible()
    
    await expect(dialog.locator('.el-dialog__title')).toContainText('添加供应商')
    
    const nameInput = dialog.locator('input[placeholder*="供应商名称"]')
    await nameInput.fill('测试供应商')
    
    const contactInput = dialog.locator('input[placeholder*="联系人"]')
    await contactInput.fill('测试联系人')
    
    const phoneInput = dialog.locator('input[placeholder*="联系电话"]')
    await phoneInput.fill('13800138000')
    
    const saveButton = dialog.locator('button:has-text("保存")')
    await saveButton.click()
    
    await page.waitForTimeout(500)
  })

  test('should edit supplier', async ({ page }) => {
    const editButtons = page.locator('button:has-text("编辑")')
    await editButtons.first().click()
    
    const dialog = page.locator('.el-dialog')
    await expect(dialog).toBeVisible()
    
    const nameInput = dialog.locator('input[placeholder*="供应商名称"]')
    const currentValue = await nameInput.inputValue()
    expect(currentValue).toBeTruthy()
    
    const closeButton = page.locator('button:has-text("取消")')
    await closeButton.click()
  })

  test('should view supplier detail', async ({ page }) => {
    const viewButtons = page.locator('button:has-text("查看")')
    await viewButtons.first().click()
    
    const dialog = page.locator('.el-dialog')
    await expect(dialog).toBeVisible()
    
    await expect(dialog.locator('.el-dialog__title')).toContainText('供应商详情')
    
    const closeButton = page.locator('button:has-text("关闭")')
    await closeButton.click()
  })

  test('should display supplier rating', async ({ page }) => {
    const ratings = page.locator('.el-rate')
    await expect(ratings.first()).toBeVisible()
  })

  test('should filter by status', async ({ page }) => {
    const statusSelect = page.locator('.el-select').first()
    await statusSelect.click()
    
    const activeOption = page.locator('.el-select-dropdown__item:has-text("启用")')
    await activeOption.click()
    
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    
    await page.waitForTimeout(500)
  })

  test('should delete supplier', async ({ page }) => {
    const deleteButtons = page.locator('button:has-text("删除")')
    const count = await deleteButtons.count()
    
    if (count > 0) {
      await deleteButtons.first().click()
      
      page.on('dialog', async dialog => {
        expect(dialog.type()).toContain('confirm')
        await dialog.accept()
      })
      
      await page.waitForTimeout(500)
      await expect(page.locator('.el-message--success')).toBeVisible()
    }
  })
})
