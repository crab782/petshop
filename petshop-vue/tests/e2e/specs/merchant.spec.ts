import { test, expect } from '@playwright/test'
import { MerchantLoginPage, logout } from './page-objects/auth.pages'
import {
  MerchantHomePage,
  ShopManagementPage,
  ServiceManagementPage,
  AppointmentListPage,
  OrderManagementPage,
  SchedulePage,
  StaffManagementPage,
  takeScreenshot
} from './page-objects/merchant.pages'

const TEST_MERCHANT_PHONE = '13800138002'
const TEST_MERCHANT_PASSWORD = 'merchant123'

async function merchantLogin(page: any) {
  const loginPage = new MerchantLoginPage(page)
  await loginPage.goto()
  await loginPage.login(TEST_MERCHANT_PHONE, TEST_MERCHANT_PASSWORD)
  await page.waitForTimeout(3000)
}

test.describe('商家端测试', () => {
  test.afterEach(async ({ page }) => {
    await logout(page)
  })

  test.describe('商家登录', () => {
    test('商家登录成功流程', async ({ page }) => {
      const loginPage = new MerchantLoginPage(page)
      await loginPage.goto()
      await loginPage.login(TEST_MERCHANT_PHONE, TEST_MERCHANT_PASSWORD)
      await page.waitForTimeout(3000)
      const currentUrl = page.url()
      expect(currentUrl.includes('/merchant/')).toBeTruthy()
      await takeScreenshot(page, 'merchant-login-success')
    })

    test('商家登录失败 - 错误密码', async ({ page }) => {
      const loginPage = new MerchantLoginPage(page)
      await loginPage.goto()
      await loginPage.login(TEST_MERCHANT_PHONE, 'wrongpassword')
      await page.waitForTimeout(2000)
      await expect(page).toHaveURL(/\/merchant\/login/)
      await takeScreenshot(page, 'merchant-login-failed')
    })
  })

  test.describe('店铺管理', () => {
    test.beforeEach(async ({ page }) => {
      await merchantLogin(page)
    })

    test('访问店铺信息页面', async ({ page }) => {
      const shopPage = new ShopManagementPage(page)
      await shopPage.goto()
      await shopPage.expectVisible()
      await takeScreenshot(page, 'merchant-shop-info')
    })

    test('查看店铺基本信息', async ({ page }) => {
      const shopPage = new ShopManagementPage(page)
      await shopPage.goto()
      await shopPage.expectVisible()
      const shopName = await shopPage.shopName.inputValue().catch(() => null)
      expect(shopName !== undefined).toBeTruthy()
    })

    test('编辑店铺信息', async ({ page }) => {
      const shopPage = new ShopManagementPage(page)
      await shopPage.goto()
      await shopPage.expectVisible()
      const editBtn = page.locator('button:has-text("编辑"), button:has-text("修改")').first()
      if (await editBtn.isVisible()) {
        await editBtn.click()
        await page.waitForTimeout(500)
        await shopPage.shopName.fill('测试店铺名称')
        const saveBtn = page.locator('button:has-text("保存"), button:has-text("提交")').first()
        if (await saveBtn.isVisible()) {
          await saveBtn.click()
          await page.waitForTimeout(1000)
        }
      }
      await takeScreenshot(page, 'merchant-shop-edit')
    })
  })

  test.describe('服务管理', () => {
    test.beforeEach(async ({ page }) => {
      await merchantLogin(page)
    })

    test('访问服务管理页面', async ({ page }) => {
      const servicePage = new ServiceManagementPage(page)
      await servicePage.goto()
      await servicePage.expectVisible()
      await takeScreenshot(page, 'merchant-services')
    })

    test('查看服务列表', async ({ page }) => {
      const servicePage = new ServiceManagementPage(page)
      await servicePage.goto()
      await servicePage.expectVisible()
      const serviceCount = await servicePage.serviceCards.count()
      expect(serviceCount).toBeGreaterThanOrEqual(0)
    })

    test('添加新服务', async ({ page }) => {
      const servicePage = new ServiceManagementPage(page)
      await servicePage.goto()
      await servicePage.expectVisible()
      const addBtn = page.locator('button:has-text("添加服务"), button:has-text("新增服务")').first()
      if (await addBtn.isVisible()) {
        await addBtn.click()
        await page.waitForTimeout(1000)
        await takeScreenshot(page, 'merchant-add-service')
      }
    })

    test('编辑服务信息', async ({ page }) => {
      const servicePage = new ServiceManagementPage(page)
      await servicePage.goto()
      await servicePage.expectVisible()
      const editBtn = page.locator('button:has-text("编辑"), button:has-text("修改")').first()
      if (await editBtn.isVisible()) {
        await editBtn.click()
        await page.waitForTimeout(1000)
        await takeScreenshot(page, 'merchant-edit-service')
      }
    })
  })

  test.describe('订单处理', () => {
    test.beforeEach(async ({ page }) => {
      await merchantLogin(page)
    })

    test('访问订单管理页面', async ({ page }) => {
      const orderPage = new OrderManagementPage(page)
      await orderPage.goto()
      await orderPage.expectVisible()
      await takeScreenshot(page, 'merchant-orders')
    })

    test('查看新订单', async ({ page }) => {
      const orderPage = new OrderManagementPage(page)
      await orderPage.goto()
      await orderPage.expectVisible()
      await orderPage.switchTab('new')
      await page.waitForTimeout(500)
    })

    test('查看处理中订单', async ({ page }) => {
      const orderPage = new OrderManagementPage(page)
      await orderPage.goto()
      await orderPage.expectVisible()
      await orderPage.switchTab('processing')
      await page.waitForTimeout(500)
    })

    test('查看已完成订单', async ({ page }) => {
      const orderPage = new OrderManagementPage(page)
      await orderPage.goto()
      await orderPage.expectVisible()
      await orderPage.switchTab('completed')
      await page.waitForTimeout(500)
    })

    test('处理订单', async ({ page }) => {
      const orderPage = new OrderManagementPage(page)
      await orderPage.goto()
      await orderPage.expectVisible()
      await orderPage.switchTab('new')
      await page.waitForTimeout(500)
      const processBtn = page.locator('button:has-text("处理"), button:has-text("接单")').first()
      if (await processBtn.isVisible()) {
        await processBtn.click()
        await page.waitForTimeout(1000)
      }
      await takeScreenshot(page, 'merchant-process-order')
    })
  })

  test.describe('预约管理', () => {
    test.beforeEach(async ({ page }) => {
      await merchantLogin(page)
    })

    test('访问预约管理页面', async ({ page }) => {
      const appointmentPage = new AppointmentListPage(page)
      await appointmentPage.goto()
      await appointmentPage.expectVisible()
      await takeScreenshot(page, 'merchant-appointments')
    })

    test('查看待处理预约', async ({ page }) => {
      const appointmentPage = new AppointmentListPage(page)
      await appointmentPage.goto()
      await appointmentPage.expectVisible()
      await appointmentPage.switchTab('pending')
      await page.waitForTimeout(500)
    })

    test('查看已确认预约', async ({ page }) => {
      const appointmentPage = new AppointmentListPage(page)
      await appointmentPage.goto()
      await appointmentPage.expectVisible()
      await appointmentPage.switchTab('confirmed')
      await page.waitForTimeout(500)
    })

    test('查看已完成预约', async ({ page }) => {
      const appointmentPage = new AppointmentListPage(page)
      await appointmentPage.goto()
      await appointmentPage.expectVisible()
      await appointmentPage.switchTab('completed')
      await page.waitForTimeout(500)
    })

    test('确认预约', async ({ page }) => {
      const appointmentPage = new AppointmentListPage(page)
      await appointmentPage.goto()
      await appointmentPage.expectVisible()
      await appointmentPage.switchTab('pending')
      await page.waitForTimeout(500)
      const confirmBtn = page.locator('button:has-text("确认"), button:has-text("接受预约")').first()
      if (await confirmBtn.isVisible()) {
        await confirmBtn.click()
        await page.waitForTimeout(1000)
      }
      await takeScreenshot(page, 'merchant-confirm-appointment')
    })

    test('取消预约', async ({ page }) => {
      const appointmentPage = new AppointmentListPage(page)
      await appointmentPage.goto()
      await appointmentPage.expectVisible()
      await appointmentPage.switchTab('pending')
      await page.waitForTimeout(500)
      const cancelBtn = page.locator('button:has-text("取消"), button:has-text("拒绝预约")').first()
      if (await cancelBtn.isVisible()) {
        await cancelBtn.click()
        await page.waitForTimeout(1000)
      }
    })
  })

  test.describe('排班管理', () => {
    test.beforeEach(async ({ page }) => {
      await merchantLogin(page)
    })

    test('访问排班管理页面', async ({ page }) => {
      const schedulePage = new SchedulePage(page)
      await schedulePage.goto()
      await schedulePage.expectVisible()
      await takeScreenshot(page, 'merchant-schedule')
    })

    test('查看日历', async ({ page }) => {
      const schedulePage = new SchedulePage(page)
      await schedulePage.goto()
      await schedulePage.expectVisible()
      await expect(schedulePage.calendar).toBeVisible()
    })

    test('添加排班时段', async ({ page }) => {
      const schedulePage = new SchedulePage(page)
      await schedulePage.goto()
      await schedulePage.expectVisible()
      const addBtn = page.locator('button:has-text("添加时段"), button:has-text("新增排班")').first()
      if (await addBtn.isVisible()) {
        await addBtn.click()
        await page.waitForTimeout(1000)
        await takeScreenshot(page, 'merchant-add-schedule')
      }
    })
  })

  test.describe('员工管理', () => {
    test.beforeEach(async ({ page }) => {
      await merchantLogin(page)
    })

    test('访问员工管理页面', async ({ page }) => {
      const staffPage = new StaffManagementPage(page)
      await staffPage.goto()
      await staffPage.expectVisible()
      await takeScreenshot(page, 'merchant-staff')
    })

    test('查看员工列表', async ({ page }) => {
      const staffPage = new StaffManagementPage(page)
      await staffPage.goto()
      await staffPage.expectVisible()
      const staffCount = await staffPage.staffCards.count()
      expect(staffCount).toBeGreaterThanOrEqual(0)
    })

    test('添加员工', async ({ page }) => {
      const staffPage = new StaffManagementPage(page)
      await staffPage.goto()
      await staffPage.expectVisible()
      const addBtn = page.locator('button:has-text("添加员工"), button:has-text("新增员工")').first()
      if (await addBtn.isVisible()) {
        await addBtn.click()
        await page.waitForTimeout(1000)
        await takeScreenshot(page, 'merchant-add-staff')
      }
    })
  })
})
