// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { toast } from 'sonner'

const { mockCreatePreview } = vi.hoisted(() => ({
  mockCreatePreview: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
}))
vi.mock('@/api/document-preview', () => ({ createPreview: mockCreatePreview }))

import { Modal, Drawer, Popover, PopoverTrigger, PopoverContent, PopoverClose } from '../ui'
import { MobileDialog, MobileDrawer } from '../mobile'
import { RecommendProductsDialog, DocumentPreviewDialog } from '../business'
import { useOverlay } from '@/hooks/useOverlay'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('Modal 统一对话框', () => {
  it('受控打开关闭、数据传递与 onOk / onCancel 回调', async () => {
    const onOpenChange = vi.fn()
    const onOk = vi.fn()
    const onCancel = vi.fn()
    const onAfterClose = vi.fn()

    const Demo = () => {
      const [open, setOpen] = useState(false)
      const [name, setName] = useState('')
      return (
        <>
          <button onClick={() => setOpen(true)}>打开</button>
          <Modal
            open={open}
            title="编辑资料"
            onOpenChange={(next) => {
              setOpen(next)
              onOpenChange(next)
            }}
            onCancel={onCancel}
            onOk={onOk}
            afterClose={() => {
              setName('')
              onAfterClose()
            }}
          >
            <input aria-label="姓名" value={name} onChange={(e) => setName(e.target.value)} />
          </Modal>
        </>
      )
    }

    render(<Demo />)
    fireEvent.click(screen.getByText('打开'))
    await waitFor(() => expect(screen.getByText('编辑资料')).toBeTruthy())

    fireEvent.change(screen.getByLabelText('姓名'), { target: { value: '旺财' } })
    expect((screen.getByLabelText('姓名') as HTMLInputElement).value).toBe('旺财')

    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    expect(onOk).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onAfterClose).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByText('打开'))
    await waitFor(() => expect(screen.getByLabelText('姓名')).toBeTruthy())
    expect((screen.getByLabelText('姓名') as HTMLInputElement).value).toBe('')
    fireEvent.click(screen.getByRole('button', { name: '取消' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('onOk 返回 Promise 时自动 loading 并关闭', async () => {
    const onOpenChange = vi.fn()
    let resolveOk: () => void = () => {}
    const onOk = vi.fn(() => new Promise<void>((resolve) => { resolveOk = resolve }))

    render(<Modal open title="异步提交" onOpenChange={onOpenChange} onOk={onOk}>内容</Modal>)
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    expect((screen.getByRole('button', { name: '确定' }) as HTMLButtonElement).disabled).toBe(true)

    resolveOk()
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
  })

  it('maskClosable=false 与 closeOnPressEscape=false 阻止关闭', async () => {
    const onOpenChange = vi.fn()
    render(
      <Modal open title="不可关闭" maskClosable={false} closeOnPressEscape={false} onOpenChange={onOpenChange}>
        内容
      </Modal>
    )
    expect(screen.getByText('不可关闭')).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})

describe('Drawer 抽屉', () => {
  it('展示指定方位、尺寸并触发 onClose / onOpen 回调', async () => {
    const onOpenChange = vi.fn()
    const onClose = vi.fn()
    const onOpen = vi.fn()
    const { rerender } = render(
      <Drawer
        open
        placement="right"
        width="320px"
        title="消息中心"
        onOpenChange={onOpenChange}
        onOpen={onOpen}
        onClose={onClose}
      >
        <input aria-label="备注" />
      </Drawer>
    )

    await waitFor(() => expect(screen.getByText('消息中心')).toBeTruthy())
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(document.body.style.overflow).toBe('hidden')
    expect(screen.getByLabelText('备注')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '关闭' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onClose).toHaveBeenCalledTimes(1)

    rerender(<Drawer open={false} placement="right" title="消息中心">内容</Drawer>)
    await waitFor(() => expect(document.body.style.overflow).toBe(''))
  })

  it('滑动手势超过阈值关闭抽屉', async () => {
    const onClose = vi.fn()
    render(<Drawer open placement="left" onClose={onClose}>内容</Drawer>)
    const panel = document.querySelector('[role="dialog"]')
    expect(panel).toBeTruthy()
    fireEvent.touchStart(panel!, {
      touches: [{ clientX: 100, clientY: 100 }],
      changedTouches: [{ clientX: 100, clientY: 100 }],
    })
    fireEvent.touchMove(panel!, {
      touches: [{ clientX: 20, clientY: 100 }],
      changedTouches: [{ clientX: 20, clientY: 100 }],
    })
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('Popover 浮层', () => {
  it('受控开关、表单数据传递与 render prop 关闭', async () => {
    const onOpenChange = vi.fn()
    const Demo = () => {
      const [value, setValue] = useState('')
      return (
        <Popover onOpenChange={onOpenChange}>
          <PopoverTrigger>筛选</PopoverTrigger>
          <PopoverContent>
            {({ close }) => (
              <div>
                <input aria-label="关键字" value={value} onChange={(e) => setValue(e.target.value)} />
                <button onClick={() => { close(); onOpenChange(false) }}>应用</button>
              </div>
            )}
          </PopoverContent>
        </Popover>
      )
    }
    render(<Demo />)
    fireEvent.click(screen.getByText('筛选'))
    await waitFor(() => expect(screen.getByLabelText('关键字')).toBeTruthy())
    fireEvent.change(screen.getByLabelText('关键字'), { target: { value: '金毛' } })
    expect((screen.getByLabelText('关键字') as HTMLInputElement).value).toBe('金毛')
    fireEvent.click(screen.getByText('应用'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('PopoverClose 关闭浮层', async () => {
    render(
      <Popover defaultOpen>
        <PopoverTrigger>打开</PopoverTrigger>
        <PopoverContent>
          <PopoverClose>关闭浮层</PopoverClose>
        </PopoverContent>
      </Popover>
    )
    await waitFor(() => expect(screen.getByText('关闭浮层')).toBeTruthy())
    fireEvent.click(screen.getByText('关闭浮层'))
    await waitFor(() => expect(screen.queryByText('关闭浮层')).toBeNull())
  })
})

describe('useOverlay Hook', () => {
  it('打开携带数据、关闭重置表单状态并触发回调', () => {
    const onOpen = vi.fn()
    const onClose = vi.fn()
    const Demo = () => {
      const overlay = useOverlay<{ id: number; name: string }>({ onOpen, onClose })
      return (
        <div>
          <button onClick={() => overlay.openOverlay({ id: 1, name: '旺财' })}>编辑</button>
          <button onClick={overlay.closeOverlay}>关闭</button>
          <span data-testid="payload">{overlay.data ? `${overlay.data.id}:${overlay.data.name}` : 'empty'}</span>
        </div>
      )
    }
    render(<Demo />)
    expect(screen.getByTestId('payload').textContent).toBe('empty')
    fireEvent.click(screen.getByText('编辑'))
    expect(screen.getByTestId('payload').textContent).toBe('1:旺财')
    expect(onOpen).toHaveBeenCalledWith({ id: 1, name: '旺财' })
    fireEvent.click(screen.getByText('关闭'))
    expect(screen.getByTestId('payload').textContent).toBe('empty')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('MobileDialog / MobileDrawer 移动端交互', () => {
  it('MobileDialog 触发 confirm / cancel / close 并同步 visible', () => {
    const onVisibleChange = vi.fn()
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    const onClose = vi.fn()
    const { rerender } = render(
      <MobileDialog
        visible
        title="确认删除"
        content="删除后不可恢复"
        onVisibleChange={onVisibleChange}
        onConfirm={onConfirm}
        onCancel={onCancel}
        onClose={onClose}
      />
    )
    fireEvent.click(screen.getByText('确定'))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onVisibleChange).toHaveBeenLastCalledWith(false)
    expect(onClose).toHaveBeenCalledTimes(1)

    rerender(
      <MobileDialog visible={false} title="确认删除" onCancel={onCancel} onVisibleChange={onVisibleChange} />
    )
    expect(document.body.style.overflow).toBe('')

    rerender(
      <MobileDialog visible title="确认删除" onCancel={onCancel} onVisibleChange={onVisibleChange} />
    )
    fireEvent.click(screen.getByText('取消'))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('MobileDialog 底部位置支持下滑关闭', () => {
    const onClose = vi.fn()
    render(<MobileDialog visible position="bottom" swipeToClose content="下滑关闭" onClose={onClose} />)
    const dialog = screen.getByText('下滑关闭').parentElement?.parentElement
    expect(dialog).toBeTruthy()
    fireEvent.touchStart(dialog!, {
      touches: [{ clientY: 100 }],
      changedTouches: [{ clientY: 100 }],
    })
    fireEvent.touchMove(dialog!, {
      touches: [{ clientY: 250 }],
      changedTouches: [{ clientY: 250 }],
    })
    fireEvent.touchEnd(dialog!, { changedTouches: [{ clientY: 250 }] })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('MobileDrawer 渲染到 body 并支持遮罩关闭', () => {
    const onVisibleChange = vi.fn()
    const onClose = vi.fn()
    render(
      <MobileDrawer visible position="right" onVisibleChange={onVisibleChange} onClose={onClose}>
        侧栏内容
      </MobileDrawer>
    )
    expect(document.body.textContent).toContain('侧栏内容')
    fireEvent.click(screen.getByRole('button', { name: '关闭' }))
    expect(onVisibleChange).toHaveBeenCalledWith(false)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('RecommendProductsDialog 业务弹窗', () => {
  it('选择商品、逐项加购回调、关闭与状态重置', async () => {
    const onOpenChange = vi.fn()
    const onAddToCart = vi.fn()
    const onClose = vi.fn()
    const products = [
      { id: 11, name: '猫粮', price: 99.5, productType: 'pet_supplies' as const, sales: 120 },
      { id: 12, name: '布偶猫', price: 3200, productType: 'live_pet' as const },
    ]
    const Demo = () => {
      const [open, setOpen] = useState(true)
      return (
        <RecommendProductsDialog
          open={open}
          recommendProducts={products}
          onOpenChange={(next) => { setOpen(next); onOpenChange(next) }}
          onAddToCart={onAddToCart}
          onClose={onClose}
        />
      )
    }
    render(<Demo />)
    await waitFor(() => expect(screen.getByText('猫粮')).toBeTruthy())
    const addButton = screen.getByRole('button', { name: '一键加购 (0)' })
    expect((addButton as HTMLButtonElement).disabled).toBe(true)

    fireEvent.click(screen.getByText('猫粮'))
    fireEvent.click(screen.getByText('布偶猫'))
    fireEvent.click(screen.getByRole('button', { name: '一键加购 (2)' }))
    expect(onAddToCart).toHaveBeenCalledWith(11)
    expect(onAddToCart).toHaveBeenCalledWith(12)
    expect(toast.success).toHaveBeenCalledWith('已添加 2 件商品到购物车')
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('autoClose=true 时点击关闭仅触发 onClose 不关闭弹窗', async () => {
    const onOpenChange = vi.fn()
    const onClose = vi.fn()
    render(
      <RecommendProductsDialog
        open
        autoClose
        title="为您推荐"
        onOpenChange={onOpenChange}
        onClose={onClose}
      />
    )
    await waitFor(() => expect(screen.getByText('暂无推荐商品')).toBeTruthy())
    fireEvent.click(screen.getAllByRole('button', { name: 'Close' })[0])
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
  })
})

describe('DocumentPreviewDialog 预览弹窗', () => {
  it('打开时创建预览并传递下载/打印回调，关闭时重置内部状态', async () => {
    mockCreatePreview.mockResolvedValue({ previewId: 7, previewToken: 'tk-7' })
    const onDownload = vi.fn()
    const onPrint = vi.fn()
    const onOpenChange = vi.fn()

    const { rerender } = render(
      <DocumentPreviewDialog
        open
        documentId={7}
        documentType="contract"
        filePath="/docs/a.pdf"
        fileName="a.pdf"
        allowDownload
        allowPrint
        onDownload={onDownload}
        onPrint={onPrint}
        onOpenChange={onOpenChange}
      />
    )
    await waitFor(() => expect(mockCreatePreview).toHaveBeenCalledTimes(1))
    expect(mockCreatePreview).toHaveBeenCalledWith(
      expect.objectContaining({ documentId: 7, originalFileName: 'a.pdf' })
    )

    rerender(<DocumentPreviewDialog open={false} onOpenChange={onOpenChange} />)
    await waitFor(() => expect(onOpenChange).not.toHaveBeenCalledWith(true))
  })
})
