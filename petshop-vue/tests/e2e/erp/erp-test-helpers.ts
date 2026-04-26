/**
 * ERP 系统 E2E 测试辅助函数
 */

import { Page, expect } from '@playwright/test'

/**
 * 模拟管理员登录
 */
export async function adminLogin(page: Page) {
  await page.goto('/admin/login')
  
  await page.fill('input[name="username"]', 'admin')
  await page.fill('input[name="password"]', 'admin123')
  await page.click('button[type="submit"]')
  
  await page.waitForURL(/\/admin/)
}

/**
 * 验证页面面包屑导航
 */
export async function verifyBreadcrumb(page: Page, items: string[]) {
  const breadcrumbItems = page.locator('.el-breadcrumb__item')
  await expect(breadcrumbItems).toHaveCount(items.length)
  
  for (let i = 0; i < items.length; i++) {
    await expect(breadcrumbItems.nth(i)).toContainText(items[i])
  }
}

/**
 * 验证表格基本元素
 */
export async function verifyTable(page: Page, expectedColumns: string[]) {
  const table = page.locator('.el-table')
  await expect(table).toBeVisible()
  
  const headers = page.locator('.el-table__header th')
  await expect(headers).toHaveCount(expectedColumns.length)
  
  for (let i = 0; i < expectedColumns.length; i++) {
    await expect(headers.nth(i)).toContainText(expectedColumns[i])
  }
}

/**
 * 验证分页组件
 */
export async function verifyPagination(page: Page) {
  const pagination = page.locator('.el-pagination')
  await expect(pagination).toBeVisible()
}

/**
 * 验证搜索栏
 */
export async function verifySearchBar(page: Page) {
  const searchBar = page.locator('.search-bar')
  await expect(searchBar).toBeVisible()
}

/**
 * 验证状态标签
 */
export async function verifyStatusTags(page: Page, statuses: string[]) {
  for (const status of statuses) {
    const tag = page.locator(`.el-tag:has-text("${status}")`)
    await expect(tag.first()).toBeVisible()
  }
}

/**
 * 执行搜索操作
 */
export async function performSearch(page: Page, keyword: string) {
  const searchInput = page.locator('input[placeholder*="搜索"]')
  await searchInput.fill(keyword)
  
  const searchButton = page.locator('button:has-text("搜索")')
  await searchButton.click()
  
  await page.waitForTimeout(500)
}

/**
 * 执行重置操作
 */
export async function performReset(page: Page) {
  const resetButton = page.locator('button:has-text("重置")')
  await resetButton.click()
  
  await page.waitForTimeout(300)
}

/**
 * 验证对话框
 */
export async function verifyDialog(page: Page, title: string) {
  const dialog = page.locator('.el-dialog')
  await expect(dialog).toBeVisible()
  
  const dialogTitle = page.locator('.el-dialog__title')
  await expect(dialogTitle).toContainText(title)
}

/**
 * 关闭对话框
 */
export async function closeDialog(page: Page) {
  const closeButton = page.locator('.el-dialog__headerbtn')
  await closeButton.click()
  
  await page.waitForTimeout(300)
}

/**
 * 验证卡片头部
 */
export async function verifyCardHeader(page: Page, title: string) {
  const cardHeader = page.locator('.card-header')
  await expect(cardHeader).toBeVisible()
  await expect(cardHeader.locator('.title')).toContainText(title)
}

/**
 * 验证空状态
 */
export async function verifyEmptyState(page: Page) {
  const empty = page.locator('.el-empty')
  await expect(empty).toBeVisible()
}
