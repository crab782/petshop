// @vitest-environment jsdom
import React from 'react'
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { render, cleanup, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { setupApiMocks } from './helpers/migrated-page'

beforeAll(() => { setupApiMocks() })
afterEach(() => { cleanup(); vi.restoreAllMocks() })

describe('文件上传模板 ref（$refs 与 input ref 点击链路）', () => {
  it('$refs.fileInput?.click()：medical-record/edit 点击上传区触发隐藏 input', async () => {
    const mod = await import('@/migrated/views/merchant/medical-record/edit')
    const clickSpy = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {})
    // compat 的 getRoute() 是 setup 时快照，需先导航再渲染，recordId 才能取到 id
    const { getRouter } = await import('@/migration/compat/router')
    await act(async () => { getRouter().push('/merchant/medical-record/edit?id=1') })
    const { container } = render(
      <MemoryRouter initialEntries={['/merchant/medical-record/edit?id=1']}>
        <mod.default />
      </MemoryRouter>
    )
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    expect(input).toBeTruthy()
    // 上传触发区：携带 onClick={... $refs.fileInput?.click()} 的 div（input 的前一个兄弟或祖先）
    const zone = input.closest('div.border-dashed') as HTMLDivElement
    expect(zone).toBeTruthy()
    fireEvent.click(zone)
    // $refs.fileInput 现在解析为真实 DOM 节点（此前 $refs={} 空对象 → 静默 no-op）
    expect(clickSpy).toHaveBeenCalledTimes(1)
    expect(clickSpy.mock.instances[0]).toBe(input)
  })

  it('avatarInput.value?.click()：technicians/edit 点击头像上传区触发 input', async () => {
    const mod = await import('@/migrated/views/merchant/pms/technicians/edit')
    const clickSpy = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {})
    const { container } = render(
      <MemoryRouter initialEntries={['/merchant/pms/technicians/edit']}>
        <mod.default />
      </MemoryRouter>
    )
    const avatarInput = container.querySelector('input[accept="image/*"]') as HTMLInputElement
    expect(avatarInput).toBeTruthy()
    // 头像上传触发区：onClick={triggerAvatarUpload} → avatarInput.value?.click()
    const zone = avatarInput.previousElementSibling as HTMLDivElement
    expect(zone?.className).toContain('border-dashed')
    fireEvent.click(zone)
    expect(clickSpy).toHaveBeenCalledTimes(1)
    expect(clickSpy.mock.instances[0]).toBe(avatarInput)
  })

  it('$refs 在 oa/approvals/create 同样生效', async () => {
    const mod = await import('@/migrated/views/merchant/oa/approvals/create')
    const clickSpy = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {})
    const { container } = render(
      <MemoryRouter initialEntries={['/merchant/oa/approvals/create']}>
        <mod.default />
      </MemoryRouter>
    )
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    expect(input).toBeTruthy()
    const zone = input.closest('div.border-dashed') as HTMLDivElement
    expect(zone).toBeTruthy()
    fireEvent.click(zone)
    expect(clickSpy).toHaveBeenCalledTimes(1)
  })
})
