import { useState, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

export interface DataPaginationProps {
  currentPage: number
  pageSize: number
  total: number
  pageSizes?: number[]
  showSizeChanger?: boolean
  showTotal?: boolean
  showJumper?: boolean
  onPageChange: (page: number) => void
  onSizeChange?: (size: number) => void
  className?: string
}

function buildPageItems(current: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1)
  const items: Array<number | 'ellipsis'> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(totalPages - 1, current + 1)
  if (start > 2) items.push('ellipsis')
  for (let page = start; page <= end; page++) items.push(page)
  if (end < totalPages - 1) items.push('ellipsis')
  items.push(totalPages)
  return items
}

/** 对应 Vue el-pagination：total / sizes / prev / pager / next / jumper */
export function DataPagination({
  currentPage,
  pageSize,
  total,
  pageSizes = [10, 20, 50, 100],
  showSizeChanger = true,
  showTotal = true,
  showJumper = false,
  onPageChange,
  onSizeChange,
  className,
}: DataPaginationProps) {
  const [jumperValue, setJumperValue] = useState('')
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safeCurrent = Math.min(Math.max(1, currentPage), totalPages)

  const goToPage = (page: number) => {
    const next = Math.min(Math.max(1, page), totalPages)
    if (next !== safeCurrent) onPageChange(next)
  }

  const handleJumperKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return
    const parsed = Number.parseInt(jumperValue, 10)
    if (Number.isFinite(parsed)) goToPage(parsed)
    setJumperValue('')
  }

  return (
    <nav
      aria-label="分页"
      className={cn('flex flex-wrap items-center justify-end gap-3 text-sm text-muted-foreground', className)}
    >
      {showTotal && <span>共 {total} 条</span>}

      {showSizeChanger && (
        <label className="flex items-center gap-2">
          <span>每页</span>
          <select
            aria-label="每页条数"
            className="h-8 rounded-md border border-input bg-background px-2 text-sm text-foreground"
            value={pageSize}
            onChange={(event) => onSizeChange?.(Number(event.target.value))}
          >
            {pageSizes.map((size) => (
              <option key={size} value={size}>
                {size} 条
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 w-8 p-0"
          aria-label="上一页"
          disabled={safeCurrent <= 1}
          onClick={() => goToPage(safeCurrent - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {buildPageItems(safeCurrent, totalPages).map((item, index) =>
          item === 'ellipsis' ? (
            <span key={`ellipsis-${index}`} className="px-1">
              ...
            </span>
          ) : (
            <Button
              key={item}
              type="button"
              variant={item === safeCurrent ? 'default' : 'outline'}
              size="sm"
              className="h-8 w-8 p-0"
              aria-label={`第 ${item} 页`}
              aria-current={item === safeCurrent ? 'page' : undefined}
              onClick={() => goToPage(item)}
            >
              {item}
            </Button>
          )
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 w-8 p-0"
          aria-label="下一页"
          disabled={safeCurrent >= totalPages}
          onClick={() => goToPage(safeCurrent + 1)}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {showJumper && (
        <label className="flex items-center gap-2">
          <span>前往</span>
          <input
            aria-label="跳转页码"
            type="number"
            min={1}
            max={totalPages}
            value={jumperValue}
            onChange={(event) => setJumperValue(event.target.value)}
            onKeyDown={handleJumperKeyDown}
            className="h-8 w-14 rounded-md border border-input bg-background px-2 text-center text-sm text-foreground"
          />
          <span>页</span>
        </label>
      )}
    </nav>
  )
}

export default DataPagination
