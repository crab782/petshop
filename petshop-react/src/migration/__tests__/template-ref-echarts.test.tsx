// @vitest-environment jsdom
import React from 'react'
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { render, cleanup, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { setupApiMocks } from './helpers/migrated-page'

// echarts 全局 mock：init 返回带 spy 的实例，验证 init/setOption/dispose 全链路
const setOptionSpy = vi.fn()
const disposeSpy = vi.fn()
const resizeSpy = vi.fn()
const initSpy = vi.fn(() => ({ setOption: setOptionSpy, resize: resizeSpy, dispose: disposeSpy }))

vi.mock('echarts', () => ({
  init: (...args: any[]) => initSpy(...args),
  getInstanceByDom: vi.fn(() => null),
}))

beforeAll(() => { setupApiMocks() })
afterEach(() => {
  cleanup()
  initSpy.mockClear()
  setOptionSpy.mockClear()
  disposeSpy.mockClear()
  resizeSpy.mockClear()
})

describe('ECharts 图表模板 ref（初始化 / 更新 / 销毁）', () => {
  it('bi-dashboard：ref 挂载后 echarts.init 收到真实 DOM 节点并 setOption', async () => {
    const mod = await import('@/migrated/views/admin/bi-dashboard/index')
    const { container, unmount } = render(<MemoryRouter><mod.default /></MemoryRouter>)

    // 之前 ref 丢失 → regionChartRef.value 恒为 undefined → echarts.init 一次都不被调用
    await vi.waitFor(() => expect(initSpy).toHaveBeenCalled(), { timeout: 3000 })

    const nodes = initSpy.mock.calls.map((c) => c[0]).filter(Boolean)
    expect(nodes.length).toBeGreaterThan(0)
    for (const node of nodes) expect(node.nodeType).toBe(1)

    // 图表容器存在于 DOM 且与 init 收到的节点对应
    const chartDiv = container.querySelector('.h-72')
    expect(chartDiv).toBeTruthy()
    expect(nodes).toContain(chartDiv)

    // setOption 被调用（图表数据写入）
    expect(setOptionSpy).toHaveBeenCalled()
    unmount()
  })

  it('bi-dashboard：卸载时 dispose 被调用（图表销毁）', async () => {
    const mod = await import('@/migrated/views/admin/bi-dashboard/index')
    const { unmount } = render(<MemoryRouter><mod.default /></MemoryRouter>)
    await vi.waitFor(() => expect(initSpy).toHaveBeenCalled(), { timeout: 3000 })
    act(() => { unmount() })
    // onUnmounted → regionChart?.dispose()
    expect(disposeSpy).toHaveBeenCalled()
  })

  it('图表容器 div（ref 宿主）与 init 入参一一对应', async () => {
    const mod = await import('@/migrated/views/admin/bi-dashboard/index')
    const { container } = render(<MemoryRouter><mod.default /></MemoryRouter>)
    await vi.waitFor(() => expect(initSpy).toHaveBeenCalled(), { timeout: 3000 })
    const initedNodes = initSpy.mock.calls.map((c) => c[0])
    const domChartHosts = Array.from(container.querySelectorAll('.h-72'))
    for (const host of domChartHosts) expect(initedNodes).toContain(host)
  })
})
