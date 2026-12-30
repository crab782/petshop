// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileDateTimePicker.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef, __bindIndexedRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, watch, onMounted, nextTick } from '@/migration/compat'
import { cn } from '@/lib/utils'
import './MobileDateTimePicker.migrated.css'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
const cancelText: any = undefined
const title: any = undefined
const confirmText: any = undefined



export const MobileDateTimePicker = MobileDateTimePickerPage
export default function MobileDateTimePickerPage() {
  const __vm = useCompatSetup(() => {
type DateTimeType = 'date' | 'time' | 'datetime' | 'year-month' | 'month-day' | 'time-second'

interface Props {
  visible?: boolean
  modelValue?: Date | string
  type?: DateTimeType
  minDate?: Date | string
  maxDate?: Date | string
  title?: string
  confirmText?: string
  cancelText?: string
  format?: string
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  modelValue: undefined,
  type: 'date',
  title: '',
  confirmText: '确定',
  cancelText: '取消',
  format: '',
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'update:modelValue', value: Date): void
  (e: 'confirm', value: Date): void
  (e: 'cancel'): void
}>()

const ITEM_HEIGHT = 44
const VISIBLE_ITEMS = 5

const columnRefs = ref<(HTMLDivElement | null)[]>([])
const currentYear = ref(0)
const currentMonth = ref(0)
const currentDay = ref(0)
const currentHour = ref(0)
const currentMinute = ref(0)
const currentSecond = ref(0)

const minDateValue = computed(() => {
  if (props.minDate) {
    return typeof props.minDate === 'string' ? new Date(props.minDate) : props.minDate
  }
  const d = new Date()
  d.setFullYear(d.getFullYear() - 10)
  return d
})

const maxDateValue = computed(() => {
  if (props.maxDate) {
    return typeof props.maxDate === 'string' ? new Date(props.maxDate) : props.maxDate
  }
  const d = new Date()
  d.setFullYear(d.getFullYear() + 10)
  return d
})

const years = computed(() => {
  const minYear = minDateValue.value.getFullYear()
  const maxYear = maxDateValue.value.getFullYear()
  const arr: number[] = []
  for (let i = minYear; i <= maxYear; i++) {
    arr.push(i)
  }
  return arr
})

const months = computed(() => {
  const minMonth = currentYear.value === minDateValue.value.getFullYear() ? minDateValue.value.getMonth() + 1 : 1
  const maxMonth = currentYear.value === maxDateValue.value.getFullYear() ? maxDateValue.value.getMonth() + 1 : 12
  const arr: number[] = []
  for (let i = minMonth; i <= maxMonth; i++) {
    arr.push(i)
  }
  return arr
})

const days = computed(() => {
  const daysInMonth = new Date(currentYear.value, currentMonth.value, 0).getDate()
  const minDay =
    currentYear.value === minDateValue.value.getFullYear() &&
    currentMonth.value === minDateValue.value.getMonth() + 1
      ? minDateValue.value.getDate()
      : 1
  const maxDay =
    currentYear.value === maxDateValue.value.getFullYear() &&
    currentMonth.value === maxDateValue.value.getMonth() + 1
      ? maxDateValue.value.getDate()
      : daysInMonth
  const arr: number[] = []
  for (let i = minDay; i <= maxDay; i++) {
    arr.push(i)
  }
  return arr
})

const hours = computed(() => {
  const arr: number[] = []
  for (let i = 0; i < 24; i++) {
    arr.push(i)
  }
  return arr
})

const minutes = computed(() => {
  const arr: number[] = []
  for (let i = 0; i < 60; i++) {
    arr.push(i)
  }
  return arr
})

const seconds = computed(() => {
  const arr: number[] = []
  for (let i = 0; i < 60; i++) {
    arr.push(i)
  }
  return arr
})

const columns = computed(() => {
  const cols: { values: (string | number)[]; type: string }[] = []

  switch (props.type) {
    case 'date':
      cols.push({ values: years.value.map((y) => `${y}年`), type: 'year' })
      cols.push({ values: months.value.map((m) => `${m}月`), type: 'month' })
      cols.push({ values: days.value.map((d) => `${d}日`), type: 'day' })
      break
    case 'time':
      cols.push({ values: hours.value.map((h) => `${h}`.padStart(2, '0')), type: 'hour' })
      cols.push({ values: minutes.value.map((m) => `${m}`.padStart(2, '0')), type: 'minute' })
      break
    case 'time-second':
      cols.push({ values: hours.value.map((h) => `${h}`.padStart(2, '0')), type: 'hour' })
      cols.push({ values: minutes.value.map((m) => `${m}`.padStart(2, '0')), type: 'minute' })
      cols.push({ values: seconds.value.map((s) => `${s}`.padStart(2, '0')), type: 'second' })
      break
    case 'datetime':
      cols.push({ values: years.value.map((y) => `${y}年`), type: 'year' })
      cols.push({ values: months.value.map((m) => `${m}月`), type: 'month' })
      cols.push({ values: days.value.map((d) => `${d}日`), type: 'day' })
      cols.push({ values: hours.value.map((h) => `${h}`.padStart(2, '0')), type: 'hour' })
      cols.push({ values: minutes.value.map((m) => `${m}`.padStart(2, '0')), type: 'minute' })
      break
    case 'year-month':
      cols.push({ values: years.value.map((y) => `${y}年`), type: 'year' })
      cols.push({ values: months.value.map((m) => `${m}月`), type: 'month' })
      break
    case 'month-day':
      cols.push({ values: months.value.map((m) => `${m}月`), type: 'month' })
      cols.push({ values: days.value.map((d) => `${d}日`), type: 'day' })
      break
  }

  return cols
})

const currentIndexes = ref<number[]>([])

onMounted(() => {
  initDate()
})

watch(
  () => props.modelValue,
  () => {
    initDate()
  }
)

watch(
  () => props.visible,
  (val) => {
    if (val) {
      nextTick(() => {
        scrollToSelected()
      })
    }
  }
)

function initDate() {
  const date = props.modelValue
    ? typeof props.modelValue === 'string'
      ? new Date(props.modelValue)
      : props.modelValue
    : new Date()

  currentYear.value = date.getFullYear()
  currentMonth.value = date.getMonth() + 1
  currentDay.value = date.getDate()
  currentHour.value = date.getHours()
  currentMinute.value = date.getMinutes()
  currentSecond.value = date.getSeconds()

  updateIndexes()
}

function updateIndexes() {
  const indexes: number[] = []

  switch (props.type) {
    case 'date':
      indexes.push(years.value.indexOf(currentYear.value))
      indexes.push(months.value.indexOf(currentMonth.value))
      indexes.push(days.value.indexOf(currentDay.value))
      break
    case 'time':
      indexes.push(hours.value.indexOf(currentHour.value))
      indexes.push(minutes.value.indexOf(currentMinute.value))
      break
    case 'time-second':
      indexes.push(hours.value.indexOf(currentHour.value))
      indexes.push(minutes.value.indexOf(currentMinute.value))
      indexes.push(seconds.value.indexOf(currentSecond.value))
      break
    case 'datetime':
      indexes.push(years.value.indexOf(currentYear.value))
      indexes.push(months.value.indexOf(currentMonth.value))
      indexes.push(days.value.indexOf(currentDay.value))
      indexes.push(hours.value.indexOf(currentHour.value))
      indexes.push(minutes.value.indexOf(currentMinute.value))
      break
    case 'year-month':
      indexes.push(years.value.indexOf(currentYear.value))
      indexes.push(months.value.indexOf(currentMonth.value))
      break
    case 'month-day':
      indexes.push(months.value.indexOf(currentMonth.value))
      indexes.push(days.value.indexOf(currentDay.value))
      break
  }

  currentIndexes.value = indexes.map((i) => Math.max(0, i))
}

function scrollToSelected() {
  columnRefs.value.forEach((el, idx) => {
    if (el) {
      const index = currentIndexes.value[idx] || 0
      el.scrollTop = index * ITEM_HEIGHT
    }
  })
}

function handleScroll(event: Event, columnIndex: number) {
  const target = event.target as HTMLDivElement
  const scrollTop = target.scrollTop
  const index = Math.round(scrollTop / ITEM_HEIGHT)
  const col = columns.value[columnIndex]

  if (col && index !== currentIndexes.value[columnIndex]) {
    currentIndexes.value[columnIndex] = Math.max(0, Math.min(index, col.values.length - 1))

    const value = col.values[index]
    switch (col.type) {
      case 'year':
        currentYear.value = parseInt(String(value))
        break
      case 'month':
        currentMonth.value = parseInt(String(value))
        break
      case 'day':
        currentDay.value = parseInt(String(value))
        break
      case 'hour':
        currentHour.value = parseInt(String(value))
        break
      case 'minute':
        currentMinute.value = parseInt(String(value))
        break
      case 'second':
        currentSecond.value = parseInt(String(value))
        break
    }
  }
}

function handleConfirm() {
  const date = new Date()
  date.setFullYear(currentYear.value)
  date.setMonth(currentMonth.value - 1)
  date.setDate(currentDay.value)
  date.setHours(currentHour.value)
  date.setMinutes(currentMinute.value)
  date.setSeconds(currentSecond.value)
  date.setMilliseconds(0)

  emit('update:modelValue', date)
  emit('confirm', date)
  emit('update:visible', false)
}

function handleCancel() {
  emit('cancel')
  emit('update:visible', false)
}

const overlayClasses = computed(() =>
  cn(
    'fixed inset-0 bg-black/50 z-50 transition-opacity duration-300',
    props.visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
  )
)

const pickerClasses = computed(() =>
  cn(
    'fixed bottom-0 left-0 right-0 bg-background rounded-t-2xl z-50',
    'transform transition-transform duration-300',
    props.visible ? 'translate-y-0' : 'translate-y-full'
  )
)

    return { __jsx: () => (
<div className={"vs-3q5hum mobile-datetime-picker"}><div onClick={handleCancel} className={cn("", overlayClasses.value)} />
<div className={cn("", pickerClasses.value)}><div className={"flex items-center justify-between px-4 py-3 border-b border-border"}><button className={"text-muted-foreground text-base min-h-[44px] px-2 touch-manipulation"} onClick={handleCancel}>{cancelText}</button>
{title ? (<span className={"text-base font-medium text-foreground"}>{title}</span>) : null}
<button className={"text-primary text-base font-medium min-h-[44px] px-2 touch-manipulation"} onClick={handleConfirm}>{confirmText}</button></div>
<div className={"flex relative overflow-hidden"} style={[{ height: `${ITEM_HEIGHT * VISIBLE_ITEMS}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={"absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[44px] border-y border-primary/30 bg-primary/5 pointer-events-none z-0"} />
{(columns.value)?.map((column, colIndex) => (<div className={"flex-1 relative overflow-y-auto snap-y snap-mandatory scrollbar-hide"} key={colIndex} ref={__bindIndexedRef(columnRefs, colIndex)} onScroll={(e) => { handleScroll(e, colIndex) }} style={[{ scrollSnapType: 'y mandatory' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={"py-[88px]"}>{(column.values)?.map((value, idx) => (<div key={idx} className={cn("h-[44px] flex items-center justify-center text-base snap-center transition-all duration-150", [
                currentIndexes.value[colIndex] === idx
                  ? 'text-foreground font-medium'
                  : 'text-muted-foreground',
              ])}>{value}</div>))}</div></div>))}</div>
<div className={"h-[env(safe-area-inset-bottom)]"} /></div></div>
    ) }
  })
  return __vm.__jsx()
}
