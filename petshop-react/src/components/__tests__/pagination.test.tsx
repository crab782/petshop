// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { DataPagination } from '@/components/business/DataPagination'

describe('DataPagination：Vue el-pagination 等价实现', () => {
  it('渲染总数并触发上一页/下一页/页码切换', () => {
    const onPageChange = vi.fn()
    render(
      <DataPagination
        currentPage={2}
        pageSize={10}
        total={35}
        onPageChange={onPageChange}
      />
    )

    expect(screen.getByText('共 35 条')).toBeTruthy()
    expect(screen.getByRole('button', { name: '第 2 页' }).getAttribute('aria-current')).toBe('page')

    fireEvent.click(screen.getByRole('button', { name: '第 3 页' }))
    expect(onPageChange).toHaveBeenCalledWith(3)

    fireEvent.click(screen.getByRole('button', { name: '上一页' }))
    expect(onPageChange).toHaveBeenCalledWith(1)
  })

  it('边界页禁用上一页/下一页，并触发每页条数切换', () => {
    const onPageChange = vi.fn()
    const onSizeChange = vi.fn()
    render(
      <DataPagination
        currentPage={1}
        pageSize={10}
        total={12}
        showJumper
        onPageChange={onPageChange}
        onSizeChange={onSizeChange}
      />
    )

    expect((screen.getByRole('button', { name: '上一页' }) as HTMLButtonElement).disabled).toBe(true)
    expect((screen.getByRole('button', { name: '下一页' }) as HTMLButtonElement).disabled).toBe(false)

    fireEvent.change(screen.getByRole('combobox', { name: '每页条数' }), { target: { value: '20' } })
    expect(onSizeChange).toHaveBeenCalledWith(20)

    fireEvent.change(screen.getByLabelText('跳转页码'), { target: { value: '2' } })
    fireEvent.keyDown(screen.getByLabelText('跳转页码'), { key: 'Enter' })
    expect(onPageChange).toHaveBeenCalledWith(2)
  })
})
