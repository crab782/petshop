import * as React from 'react'
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const WEEK_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export interface DatePickerProps {
  value?: Date | null
  modelValue?: Date | null
  defaultValue?: Date | null
  onChange?: (value: Date | null) => void
  placeholder?: string
  disabled?: boolean
  id?: string
  className?: string
  format?: string
  showTime?: boolean
}

const formatDate = (date: Date | null, showTime = false): string => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  if (!showTime) return `${year}-${month}-${day}`
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

const isSameDay = (a: Date, b: Date): boolean =>
  a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()

/** 对应 Vue DatePicker.vue：v-model → value + onChange，ref/computed → useState/useMemo */
const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(
  (
    {
      value,
      modelValue,
      defaultValue = null,
      onChange,
      placeholder = 'Select date',
      disabled = false,
      id,
      className,
      showTime = false,
    },
    ref
  ) => {
    const isControlled = value !== undefined || modelValue !== undefined
    const selectedDate = value ?? modelValue ?? defaultValue
    const [isOpen, setIsOpen] = React.useState(false)
    const [viewDate, setViewDate] = React.useState(() => selectedDate || new Date())
    const rootRef = React.useRef<HTMLDivElement | null>(null)

    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement)

    const emitChange = React.useCallback((next: Date | null) => {
      if (!isControlled) {
        // 未受控时通过内部状态触发重绘
        setViewDate(next || new Date())
      }
      onChange?.(next)
    }, [isControlled, onChange])

    React.useEffect(() => {
      if (!isOpen) return
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') setIsOpen(false)
      }
      const onClickOutside = (event: MouseEvent) => {
        if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
          setIsOpen(false)
        }
      }
      document.addEventListener('keydown', onKeyDown)
      document.addEventListener('mousedown', onClickOutside)
      return () => {
        document.removeEventListener('keydown', onKeyDown)
        document.removeEventListener('mousedown', onClickOutside)
      }
    }, [isOpen])

    const monthDays = React.useMemo<(Date | null)[]>(() => {
      const year = viewDate.getFullYear()
      const month = viewDate.getMonth()
      const firstDay = new Date(year, month, 1)
      const lastDay = new Date(year, month + 1, 0)
      const days: (Date | null)[] = []
      for (let i = 0; i < firstDay.getDay(); i++) days.push(null)
      for (let i = 1; i <= lastDay.getDate(); i++) days.push(new Date(year, month, i))
      return days
    }, [viewDate])

    const toggleOpen = () => {
      if (disabled) return
      if (!isOpen) setViewDate(selectedDate || new Date())
      setIsOpen((prev) => !prev)
    }

    const navigateMonth = (direction: number) => {
      setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + direction, 1))
    }

    const selectDay = (day: Date | null) => {
      if (!day) return
      const next = new Date(viewDate.getFullYear(), viewDate.getMonth(), day.getDate())
      if (showTime && selectedDate) {
        next.setHours(selectedDate.getHours())
        next.setMinutes(selectedDate.getMinutes())
      }
      emitChange(next)
      setIsOpen(false)
    }

    const today = new Date()
    const displayValue = formatDate(selectedDate, showTime) || placeholder

    return (
      <div ref={rootRef} className="relative" onKeyDown={(e) => { if (e.key === 'Escape') setIsOpen(false) }}>
        <button
          type="button"
          id={id}
          disabled={disabled}
          className={cn(
            'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
            className
          )}
          onClick={toggleOpen}
        >
          <span className={cn('text-muted-foreground', selectedDate && 'text-foreground')}>
            {displayValue}
          </span>
          <Calendar className="h-4 w-4 opacity-50" />
        </button>

        {isOpen && (
          <div
            className="absolute z-50 mt-2 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none"
            style={{ minWidth: 280 }}
          >
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-md p-1 hover:bg-accent hover:text-accent-foreground"
                onClick={() => navigateMonth(-1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-medium">{`${MONTHS[viewDate.getMonth()]} ${viewDate.getFullYear()}`}</span>
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-md p-1 hover:bg-accent hover:text-accent-foreground"
                onClick={() => navigateMonth(1)}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {WEEK_DAYS.map((day) => (
                <div key={day} className="h-8 w-8 text-center text-xs font-medium text-muted-foreground">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {monthDays.map((day, index) => {
                if (!day) return <div key={index} className="h-8 w-8" />
                const selected = !!selectedDate && isSameDay(day, selectedDate)
                const todayFlag = isSameDay(day, today)
                return (
                  <button
                    key={index}
                    type="button"
                    className={cn(
                      'h-8 w-8 text-center text-sm rounded-md hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      selected && 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
                      !selected && !todayFlag && 'text-muted-foreground',
                      todayFlag && !selected && 'bg-accent text-accent-foreground'
                    )}
                    onClick={() => selectDay(day)}
                  >
                    {day.getDate()}
                  </button>
                )
              })}
            </div>

            {showTime && (
              <div className="mt-4 pt-4 border-t">
                <input
                  type="time"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={selectedDate
                    ? `${String(selectedDate.getHours()).padStart(2, '0')}:${String(selectedDate.getMinutes()).padStart(2, '0')}`
                    : ''}
                  onChange={(e) => {
                    const [hours, minutes] = e.target.value.split(':').map(Number)
                    if (Number.isNaN(hours) || Number.isNaN(minutes)) return
                    const next = selectedDate ? new Date(selectedDate) : new Date()
                    next.setHours(hours)
                    next.setMinutes(minutes)
                    emitChange(next)
                  }}
                />
              </div>
            )}

            <div className="mt-4 pt-4 border-t flex justify-between">
              <button
                type="button"
                className="text-xs text-muted-foreground hover:text-foreground"
                onClick={() => { emitChange(new Date()); setIsOpen(false) }}
              >
                Today
              </button>
              {selectedDate && (
                <button
                  type="button"
                  className="text-xs text-muted-foreground hover:text-destructive"
                  onClick={() => { emitChange(null); setIsOpen(false) }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }
)
DatePicker.displayName = 'DatePicker'

export { DatePicker }
