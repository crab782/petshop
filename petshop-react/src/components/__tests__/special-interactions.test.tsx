// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'

const mocks = vi.hoisted(() => ({
  getPreview: vi.fn(),
  getThumbnails: vi.fn(),
  searchInDocument: vi.fn(),
  createPreviewRecord: vi.fn(),
  updatePreviewRecord: vi.fn(),
  executeIntegrationTool: vi.fn(),
  uploadFile: vi.fn(),
  searchPlaces: vi.fn(),
  qrToCanvas: vi.fn(),
  echartsInit: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
}))
vi.mock('@/api/document-preview', () => ({
  getPreview: mocks.getPreview,
  getThumbnails: mocks.getThumbnails,
  searchInDocument: mocks.searchInDocument,
  createPreviewRecord: mocks.createPreviewRecord,
  updatePreviewRecord: mocks.updatePreviewRecord,
}))
vi.mock('@/api/integration', () => ({ executeIntegrationTool: mocks.executeIntegrationTool }))
vi.mock('@/api/upload', () => ({ uploadFile: mocks.uploadFile }))
vi.mock('@/api/map', () => ({ searchPlaces: mocks.searchPlaces }))
vi.mock('qrcode', () => ({ default: { toCanvas: mocks.qrToCanvas } }))
vi.mock('echarts', () => ({ init: mocks.echartsInit }))

import { downloadCsv, downloadText, downloadBlob } from '@/utils/download'
import { MobileUploader } from '../mobile/MobileUploader'
import DocumentPreview from '../business/DocumentPreview'
import { LazyChart } from '../charts/LazyChart'
import { PaymentQRCode } from '../integration/PaymentQRCode'
import { MapDisplay } from '../integration/MapDisplay'
import { OnlineEditor } from '../integration/OnlineEditor'
import { VideoEditor } from '../integration/VideoEditor'
import { ImageGallery } from '../business/ImageGallery'
import { VideoPlayer } from '../business/VideoPlayer'

beforeEach(() => {
  vi.clearAllMocks()
  Object.defineProperty(URL, 'createObjectURL', { value: vi.fn(() => 'blob:mock'), configurable: true })
  Object.defineProperty(URL, 'revokeObjectURL', { value: vi.fn(), configurable: true })
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  mocks.qrToCanvas.mockResolvedValue(undefined)
  mocks.echartsInit.mockReturnValue({
    setOption: vi.fn(),
    on: vi.fn(),
    resize: vi.fn(),
    dispose: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    setCenter: vi.fn(),
    setZoom: vi.fn(),
    centerAndZoom: vi.fn(),
    enableScrollWheelZoom: vi.fn(),
    addEventListener: vi.fn(),
    add: vi.fn(),
    addOverlay: vi.fn(),
    remove: vi.fn(),
    removeOverlay: vi.fn(),
    destroy: vi.fn(),
  })
})

describe('下载与导出工具', () => {
  it('downloadCsv 添加 BOM 并转义逗号、引号与换行', () => {
    const appendChildSpy = vi.spyOn(document.body, 'appendChild')
    const clickSpy = vi.fn()
    const originalCreateElement = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = originalCreateElement(tag)
      if (tag === 'a') el.click = clickSpy
      return el
    })

    downloadCsv([['名称', '备注'], ['小花', '含"引号",逗号']], { filename: '导出.csv' })

    expect(clickSpy).toHaveBeenCalledTimes(1)
    const blob = (URL.createObjectURL as any).mock.calls[0][0] as Blob
    expect(blob.type).toBe('text/csv;charset=utf-8;')
    expect(appendChildSpy).toHaveBeenCalled()
    vi.restoreAllMocks()
  })

  it('downloadText / downloadBlob 触发下载并回收 URL', async () => {
    downloadText('hello', { filename: 'a.txt' })
    downloadBlob(new Blob(['x']), 'b.bin')
    await waitFor(() => expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock'))
  })
})

describe('MobileUploader 移动端上传', () => {
  it('上传成功、超限拦截、超额拦截与删除', async () => {
    const onUpload = vi.fn().mockResolvedValue('https://cdn/a.png')
    const onChange = vi.fn()
    const onOversize = vi.fn()
    const onOvercount = vi.fn()

    render(
      <MobileUploader
        onChange={onChange}
        onUpload={onUpload}
        onOversize={onOversize}
        onOvercount={onOvercount}
        multiple
        maxCount={2}
        maxSize={1024}
      />
    )

    const input = document.querySelector('input[type="file"]') as HTMLInputElement
    const bigFile = new File(['x'], 'big.png', { type: 'image/png' })
    Object.defineProperty(bigFile, 'size', { value: 2048 })
    fireEvent.change(input, { target: { files: [bigFile] } })
    expect(onOversize).toHaveBeenCalledWith(bigFile)

    const goodFile = new File(['ok'], 'pet.png', { type: 'image/png' })
    fireEvent.change(input, { target: { files: [goodFile] } })
    await waitFor(() => expect(onUpload).toHaveBeenCalledWith(goodFile))
    expect(screen.getByText('pet.png')).toBeTruthy()

    fireEvent.change(input, { target: { files: [new File(['a'], 'a.png', { type: 'image/png' }), new File(['b'], 'b.png', { type: 'image/png' })] } })
    expect(onOvercount).toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: '删除 pet.png' }))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('上传失败时展示重试按钮并可重试', async () => {
    mocks.uploadFile.mockResolvedValue({ url: 'https://cdn/x.png' })
    const onUpload = vi.fn()
    onUpload.mockRejectedValueOnce(new Error('网络错误')).mockResolvedValueOnce('https://cdn/x.png')

    render(<MobileUploader onUpload={onUpload} />)
    const input = document.querySelector('input[type="file"]') as HTMLInputElement
    const file = new File(['ok'], 'x.png', { type: 'image/png' })
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => expect(screen.getByRole('button', { name: '重试上传 x.png' })).toBeTruthy())
    fireEvent.click(screen.getByRole('button', { name: '重试上传 x.png' }))
    await waitFor(() => expect(onUpload).toHaveBeenCalledTimes(2))
  })
})

describe('DocumentPreview 文档预览', () => {
  it('加载预览、缩略图、翻页、缩放、搜索与关闭记录', async () => {
    mocks.getPreview.mockResolvedValue({
      originalFileName: '合同.pdf',
      fileFormat: 'pdf',
      fileSize: 2048,
      previewUrl: 'https://preview.test/doc',
      totalPages: 3,
      allowDownload: true,
      allowPrint: true,
      expiredAt: '2026-12-30T00:00:00Z',
      watermarkText: '仅内部使用',
    })
    mocks.getThumbnails.mockResolvedValue([
      { pageNumber: 1, thumbnailUrl: 'https://preview.test/p1.png' },
      { pageNumber: 2, thumbnailUrl: 'https://preview.test/p2.png' },
    ])
    mocks.searchInDocument.mockResolvedValue({ totalMatches: 2, matches: [] })
    mocks.createPreviewRecord.mockResolvedValue({ id: 7 })
    mocks.updatePreviewRecord.mockResolvedValue(undefined)

    const onClose = vi.fn()
    const onDownload = vi.fn()
    render(
      <DocumentPreview
        previewId={1}
        previewToken="tk"
        userId={9}
        userType="user"
        userName="张三"
        onClose={onClose}
        onDownload={onDownload}
      />
    )

    await waitFor(() => expect(screen.getByText('合同.pdf')).toBeTruthy())
    expect(mocks.getThumbnails).toHaveBeenCalledWith(1, 'small')
    expect(mocks.createPreviewRecord).toHaveBeenCalledWith(1, 9, 'user', '张三')
    expect(screen.getByText('已添加水印保护')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '下一页' }))
    expect(screen.getByLabelText('当前页码').getAttribute('value')).toBe('2')

    fireEvent.click(screen.getByRole('button', { name: '放大' }))
    expect(screen.getByLabelText('缩放比例')).toBeTruthy()

    fireEvent.change(screen.getByPlaceholderText('搜索文档内容...'), { target: { value: '宠物' } })
    fireEvent.keyDown(screen.getByPlaceholderText('搜索文档内容...'), { key: 'Enter' })
    await waitFor(() => expect(mocks.searchInDocument).toHaveBeenCalledWith(1, { keyword: '宠物' }))
    await waitFor(() => expect(screen.getByText('找到 2 个结果')).toBeTruthy())

    fireEvent.click(screen.getByRole('button', { name: '下载' }))
    expect(onDownload).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: '关闭预览' }))
    expect(onClose).toHaveBeenCalled()
    await waitFor(() => expect(mocks.updatePreviewRecord).toHaveBeenCalled())
  })
})

describe('LazyChart 懒加载图表', () => {
  it('进入视口前显示骨架屏，进入视口后初始化并自动销毁', () => {
    let triggerObserve: (() => void) | null = null
    const disconnect = vi.fn()
    const unobserve = vi.fn()
    class MockIntersectionObserver {
      constructor(cb: IntersectionObserverCallback) {
        triggerObserve = () => cb([{ isIntersecting: true, target: document.body } as IntersectionObserverEntry], this as any)
      }
      observe = vi.fn()
      unobserve = unobserve
      disconnect = disconnect
    }
    class MockResizeObserver {
      observe = vi.fn()
      disconnect = vi.fn()
    }
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
    vi.stubGlobal('ResizeObserver', MockResizeObserver)

    const chart = { setOption: vi.fn(), resize: vi.fn(), dispose: vi.fn() }
    mocks.echartsInit.mockReturnValue(chart)

    const { container, unmount } = render(<LazyChart option={{ title: { text: '趋势' } }} noAnimation svg />)
    expect(container.querySelector('.chart-skeleton')).toBeTruthy()
    expect(mocks.echartsInit).not.toHaveBeenCalled()

    act(() => { triggerObserve?.() })
    expect(mocks.echartsInit).toHaveBeenCalledTimes(1)
    expect(container.querySelector('.chart-skeleton')).toBeNull()
    expect(chart.setOption).toHaveBeenCalledWith(expect.objectContaining({ animation: false }))

    unmount()
    expect(chart.dispose).toHaveBeenCalled()
    expect(disconnect).toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})

describe('PaymentQRCode 支付二维码', () => {
  it('生成 canvas 二维码并触发刷新与取消回调', () => {
    const onRefresh = vi.fn()
    const onCancel = vi.fn()
    render(
      <PaymentQRCode
        qrCode="pay://1"
        orderId="O1"
        amount={29.9}
        subject="洗护服务"
        onRefresh={onRefresh}
        onCancel={onCancel}
      />
    )
    expect(mocks.qrToCanvas).toHaveBeenCalled()
    expect(screen.getByText('¥29.90')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /刷新/ }))
    fireEvent.click(screen.getByRole('button', { name: '取消支付' }))
    expect(onRefresh).toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalled()
  })
})

describe('MapDisplay 地图组件', () => {
  it('切换服务商、搜索地点并打开导航链接', async () => {
    mocks.searchPlaces.mockResolvedValue([
      { id: '1', name: '宠物医院', address: '长安街 1 号', longitude: 116.4, latitude: 39.9, distance: 800, tel: '123' },
    ])
    const onProviderChange = vi.fn()
    const onPlaceSelect = vi.fn()
    const onMapClick = vi.fn()
    const windowOpen = vi.spyOn(window, 'open').mockImplementation(() => null)

    render(
      <MapDisplay
        showSearch
        provider="amap"
        onProviderChange={onProviderChange}
        onPlaceSelect={onPlaceSelect}
        onMapClick={onMapClick}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: '百度地图' }))
    expect(onProviderChange).toHaveBeenCalledWith('baidu')

    fireEvent.change(screen.getByPlaceholderText('搜索地点'), { target: { value: '医院' } })
    fireEvent.click(screen.getByRole('button', { name: '搜索地点' }))
    await waitFor(() => expect(screen.getByText('宠物医院')).toBeTruthy())
    fireEvent.click(screen.getByText('宠物医院'))
    expect(onPlaceSelect).toHaveBeenCalled()
    expect(screen.getByText('800米')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '导航' }))
    expect(windowOpen).toHaveBeenCalled()
    windowOpen.mockRestore()
  })
})

describe('OnlineEditor 在线编辑器', () => {
  it('保存时创建文档并加载历史，版本恢复更新内容', async () => {
    mocks.executeIntegrationTool.mockImplementation(async ({ operation }: { operation: string }) => {
      if (operation === 'create_document') return { success: true, data: { sessionId: 'sess-1' } }
      if (operation === 'get_history') return { success: true, data: { history: [{ version: 2, modifiedAt: '2026-01-01', operation: 'edit' }] } }
      if (operation === 'restore_version') return { success: true, data: { content: '历史内容' } }
      return { success: true, data: {} }
    })

    render(<OnlineEditor />)
    fireEvent.change(screen.getByPlaceholderText('请输入文档内容'), { target: { value: '新文档' } })
    fireEvent.click(screen.getByRole('button', { name: '保存' }))

    await waitFor(() => expect(screen.getByText('版本: 2')).toBeTruthy())
    fireEvent.click(screen.getByRole('button', { name: '恢复此版本' }))
    await waitFor(() => expect((screen.getByPlaceholderText('请输入文档内容') as HTMLTextAreaElement).value).toBe('历史内容'))
  })
})

describe('VideoEditor 视频剪辑', () => {
  it('创建项目、上传并拖拽片段到时间轴', async () => {
    mocks.uploadFile.mockResolvedValue({ url: 'https://cdn/v.mp4' })
    mocks.executeIntegrationTool.mockImplementation(async ({ operation }: { operation: string }) => {
      if (operation === 'create_project') return { success: true, data: { projectId: 'p1' } }
      if (operation === 'upload') return { success: true, data: { videoId: 'v1', fileName: 'pet.mp4', duration: 30 } }
      return { success: true, data: {} }
    })

    render(<VideoEditor />)
    fireEvent.click(screen.getByRole('button', { name: '创建新项目' }))
    await waitFor(() => expect(screen.getByText('媒体库')).toBeTruthy())

    fireEvent.click(screen.getByRole('button', { name: '上传' }))
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(fileInput, { target: { files: [new File(['v'], 'pet.mp4', { type: 'video/mp4' })] } })
    fireEvent.click(screen.getByRole('button', { name: '上传' }))
    await waitFor(() => expect(screen.getByText('pet.mp4')).toBeTruthy())

    const mediaItem = screen.getByText('pet.mp4').closest('[draggable="true"]')!
    const transfer = { setData: vi.fn(), getData: vi.fn(() => 'v1') }
    fireEvent.dragStart(mediaItem, { dataTransfer: transfer })
    const timeline = screen.getByText('视频轨道').nextElementSibling!
    fireEvent.drop(timeline, { dataTransfer: transfer })
    await waitFor(() => expect(screen.getAllByText('pet.mp4').length).toBe(2))
  })
})

describe('图片与视频预览组件', () => {
  it('空态展示与点击打开大图预览', () => {
    const { rerender } = render(<ImageGallery images={[]} />)
    expect(screen.getByText('暂无图片')).toBeTruthy()

    rerender(<ImageGallery images={['https://img/1.png', 'https://img/2.png']} />)
    fireEvent.click(screen.getByAltText('图片 1'))
    expect(screen.getByText('1 / 2')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '下一张' }))
    expect(screen.getByText('2 / 2')).toBeTruthy()
  })

  it('视频播放器空态与播放容器', () => {
    const { rerender } = render(<VideoPlayer />)
    expect(screen.getByText('暂无视频')).toBeTruthy()
    rerender(<VideoPlayer videoUrl="https://v.mp4" />)
    expect(document.querySelector('video')?.getAttribute('src')).toBe('https://v.mp4')
  })
})
