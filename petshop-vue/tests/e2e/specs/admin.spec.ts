import { test, expect, loginWithStorage, gotoPage, expectProtectedPage } from './fixtures'

const ADMIN_PAGES = [
  { name: '管理后台首页', path: '/admin/dashboard' },
  { name: '用户管理', path: '/admin/users' },
  { name: '商家管理', path: '/admin/merchants' },
  { name: '商家审核', path: '/admin/merchants/audit' },
  { name: '服务管理', path: '/admin/services' },
  { name: '商品管理', path: '/admin/products' },
  { name: '领养宠物管理', path: '/admin/adoption-pets' },
  { name: '公告管理', path: '/admin/announcements' },
  { name: '评价审核', path: '/admin/reviews' },
  { name: 'KYC 审核', path: '/admin/kyc/review' },
  { name: '角色管理', path: '/admin/system/roles' },
  { name: '系统日志', path: '/admin/system/logs' },
  { name: '数据统计', path: '/admin/data-statistics' },
  // 业务模块
  { name: 'BI 仪表板', path: '/admin/bi/dashboard' },
  { name: 'BI 数据分析', path: '/admin/bi/analysis' },
  { name: 'BI 报表', path: '/admin/bi/reports' },
  { name: '风控首页', path: '/admin/risk/dashboard' },
  { name: '虚假交易检测', path: '/admin/risk/transaction/false-trade' },
  { name: '风控告警配置', path: '/admin/risk/warning/config' },
  { name: '安全审计概览', path: '/admin/audit/dashboard' },
  { name: '操作日志', path: '/admin/audit/operation-log' },
  { name: 'CRM 用户管理', path: '/admin/crm/users' },
  { name: 'CRM 会员管理', path: '/admin/crm/member-management' },
  { name: 'CRM 营销活动', path: '/admin/crm/marketing/campaigns' },
  { name: 'OA 审批流程', path: '/admin/oa/approval-process' },
  { name: '工作流定义', path: '/admin/workflow/definitions' },
  { name: '开放平台应用', path: '/admin/api-management/applications' },
  { name: '金融概览', path: '/admin/finance/overview' },
]

test.describe('平台端页面', () => {
  test.beforeEach(async ({ page }) => {
    await loginWithStorage(page, 'admin')
  })

  for (const item of ADMIN_PAGES) {
    test(`平台端 - ${item.name} 可以打开`, async ({ page }) => {
      await gotoPage(page, item.path)
      await expectProtectedPage(page, 'admin', new RegExp(`${item.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`))
      await expect(page.locator('body')).toBeVisible()
    })
  }
})
