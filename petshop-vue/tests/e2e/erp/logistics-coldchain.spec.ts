/**
 * ERP 系统 - 物流和冷链管理 E2E 测试
 */

import { test, expect } from '@playwright/test'
import { adminLogin, verifyBreadcrumb, verifyTable, verifySearchBar } from './erp-test-helpers'

test.describe('ERP Logistics and Cold Chain', () => {
  test.beforeEach(async ({ page }) => {
    await adminLogin(page)
  })

  test('should display logistics page', async ({ page }) => {
    await page.goto('/admin/erp/supply/logistics')
    
    await expect(page).toHaveURL(/\/admin\/erp\/supply\/logistics/)
    await verifyBreadcrumb(page, ['首页', '供应链管理', '物流管理'])
    
    await verifySearchBar(page)
    await verifyTable(page, ['物流单号', '物流公司', '起点', '终点', '状态', '操作'])
  })

  test('should display logistics information', async ({ page }) => {
    await page.goto('/admin/erp/supply/logistics')
    
    await expect(page.locator('.el-table__body')).toContainText('SF1234567890')
    await expect(page.locator('.el-table__body')).toContainText('顺丰速运')
    await expect(page.locator('.el-table__body')).toContainText('北京市')
    await expect(page.locator('.el-table__body')).toContainText('上海市')
  })

  test('should track logistics', async ({ page }) => {
    await page.goto('/admin/erp/supply/logistics')
    
    const trackButtons = page.locator('button:has-text("追踪")')
    const count = await trackButtons.count()
    
    if (count > 0) {
      await trackButtons.first().click()
      
      const dialog = page.locator('.el-dialog')
      await expect(dialog).toBeVisible()
      
      await expect(dialog.locator('.el-dialog__title')).toContainText('物流追踪')
      
      const closeButton = page.locator('button:has-text("关闭")')
      await closeButton.click()
    }
  })

  test('should filter by logistics company', async ({ page }) => {
    await page.goto('/admin/erp/supply/logistics')
    
    const companySelect = page.locator('.el-select').first()
    await companySelect.click()
    
    const sfOption = page.locator('.el-select-dropdown__item:has-text("顺丰")')
    await sfOption.click()
    
    const searchButton = page.locator('button:has-text("搜索")')
    await searchButton.click()
    
    await page.waitForTimeout(500)
  })

  test('should display cold chain page', async ({ page }) => {
    await page.goto('/admin/erp/supply/cold-chain')
    
    await expect(page).toHaveURL(/\/admin\/erp\/supply\/cold-chain/)
    await verifyBreadcrumb(page, ['首页', '供应链管理', '冷链管理'])
    
    await verifySearchBar(page)
    await verifyTable(page, ['物流单号', '商品', '温度', '湿度', '位置', '状态', '操作'])
  })

  test('should display cold chain temperature', async ({ page }) => {
    await page.goto('/admin/erp/supply/cold-chain')
    
    await expect(page.locator('.el-table__body')).toContainText('4.5')
    await expect(page.locator('.el-table__body')).toContainText('8.2')
  })

  test('should display cold chain humidity', async ({ page }) => {
    await page.goto('/admin/erp/supply/cold-chain')
    
    await expect(page.locator('.el-table__body')).toContainText('60')
    await expect(page.locator('.el-table__body')).toContainText('65')
  })

  test('should display temperature warning', async ({ page }) => {
    await page.goto('/admin/erp/supply/cold-chain')
    
    const warningTag = page.locator('.el-tag--warning:has-text("温度异常")')
    await expect(warningTag.first()).toBeVisible()
  })

  test('should handle cold chain warning', async ({ page }) => {
    await page.goto('/admin/erp/supply/cold-chain')
    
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

  test('should display cold chain location', async ({ page }) => {
    await page.goto('/admin/erp/supply/cold-chain')
    
    await expect(page.locator('.el-table__body')).toContainText('北京市顺义区')
    await expect(page.locator('.el-table__body')).toContainText('天津市武清区')
  })

  test('should view cold chain detail', async ({ page }) => {
    await page.goto('/admin/erp/supply/cold-chain')
    
    const viewButtons = page.locator('button:has-text("查看")')
    await viewButtons.first().click()
    
    const dialog = page.locator('.el-dialog')
    await expect(dialog).toBeVisible()
    
    const closeButton = page.locator('button:has-text("关闭")')
    await closeButton.click()
  })
})
