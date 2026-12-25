import { test as base, expect, Page } from '@playwright/test'

export type Role = 'user' | 'merchant' | 'admin'

export interface AccountConfig {
  endpoint: string
  identifier: string
  password: string
  tokenKey: string
  infoKey: string
}

/** 与项目现有测试账号保持一致 */
export const ACCOUNTS: Record<Role, AccountConfig> = {
  user: {
    endpoint: '/api/auth/login',
    identifier: '13412340001',
    password: '123456',
    tokenKey: 'user_token',
    infoKey: 'userInfo',
  },
  merchant: {
    endpoint: '/api/auth/merchant/login',
    identifier: '13912340001',
    password: '123456',
    tokenKey: 'merchant_token',
    infoKey: 'merchantInfo',
  },
  admin: {
    endpoint: '/api/auth/admin/login',
    identifier: 'admin',
    password: '123456',
    tokenKey: 'admin_token',
    infoKey: 'adminInfo',
  },
}

/**
 * 通过后端登录接口获取 token，并写入浏览器 localStorage。
 * 用于跳过登录界面，直接验证受保护页面。
 */
export async function loginWithStorage(page: Page, role: Role) {
  const account = ACCOUNTS[role]
  const response = await page.request.post(account.endpoint, {
    data: {
      loginIdentifier: account.identifier,
      password: account.password,
    },
  })

  if (!response.ok()) {
    throw new Error(`登录失败(${role}): HTTP ${response.status()} ${await response.text()}`)
  }

  const body = await response.json()
  const data = body.data ?? body
  const token: string | undefined = data?.token
  const user = data?.user ?? {}

  if (!token) {
    throw new Error(`登录失败(${role}): 响应中没有 token`)
  }

  await page.addInitScript(
    ({ tokenKey, infoKey, token, user }) => {
      localStorage.setItem(tokenKey, token)
      localStorage.setItem(infoKey, JSON.stringify(user))
    },
    { tokenKey: account.tokenKey, infoKey: account.infoKey, token, user }
  )

  return { token, user }
}

/** 打开受保护页面并等待基础渲染完成 */
export async function gotoPage(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('load')
  await page.waitForTimeout(800)
}

/** 校验受保护页面没有被踢回登录页，且页面有可见内容 */
export async function expectProtectedPage(page: Page, role: Role, pathPattern: RegExp) {
  await expect(page).toHaveURL(pathPattern)
  await expect(page).not.toHaveURL(/\/(login|register)(\?|$)/)
  await expect(page.locator('#app')).toBeVisible()
  const text = (await page.locator('#app').innerText()).trim()
  expect(text.length, '页面主体内容为空').toBeGreaterThan(0)
  const expectedPrefix = role === 'user' ? '/user/' : role === 'merchant' ? '/merchant/' : '/admin/'
  expect(new URL(page.url()).pathname).toContain(expectedPrefix)
}

export const test = base.extend({})
export { expect }
