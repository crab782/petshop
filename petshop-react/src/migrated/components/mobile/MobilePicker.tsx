// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobilePicker.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef, __bindIndexedRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, watch, onMounted, nextTick } from '@/migration/compat'
import { cn } from '@/lib/utils'
import './MobilePicker.migrated.css'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
const showToolbar: any = undefined
const cancelText: any = undefined
const title: any = undefined
const confirmText: any = undefined
const columns: any = undefined



export const MobilePicker = MobilePickerPage
export default function MobilePickerPage() {
  const __vm = useCompatSetup(() => {
interface PickerColumn {
  values: (string | number)[]
  defaultIndex?: number
}

interface Props {
  visible?: boolean
  columns?: PickerColumn[]
  modelValue?: (string | number)[]
  title?: string
  showToolbar?: boolean
  confirmText?: string
  cancelText?: string
  cascade?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  columns: () => [],
  modelValue: () => [],
  title: '',
  showToolbar: true,
  confirmText: '确定',
  cancelText: '取消',
  cascade: false,
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'update:modelValue', value: (string | number)[]): void
  (e: 'confirm', value: (string | number)[], index: number[]): void
  (e: 'cancel'): void
  (e: 'change', column: number, value: string | number, index: number): void
}>()

const columnRefs = ref<(HTMLDivElement | null)[]>([])
const currentIndexes = ref<number[]>([])
const isDragging = ref(false)
const startY = ref(0)
const currentY = ref(0)
const activeColumn = ref(-1)

const ITEM_HEIGHT = 44
const VISIBLE_ITEMS = 5

onMounted(() => {
  initIndexes()
})

watch(
  () => props.modelValue,
  () => {
    initIndexes()
  },
  { deep: true }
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

function initIndexes() {
  if (props.modelValue.length > 0) {
    currentIndexes.value = props.columns.map((col, idx) => {
      const value = props.modelValue[idx]
      const index = col.values.findIndex((v) => v === value)
      return index >= 0 ? index : col.defaultIndex || 0
    })
  } else {
    currentIndexes.value = props.columns.map((col) => col.defaultIndex || 0)
  }
}

function scrollToSelected() {
  columnRefs.value.forEach((el, idx) => {
    if (el) {
      const index = currentIndexes.value[idx] || 0
      el.scrollTop = index * ITEM_HEIGHT
    }
  })
}

function getColumnOffset(index: number): number {
  return -((currentIndexes.value[index] || 0) * ITEM_HEIGHT)
}

function handleTouchStart(event: TouchEvent, columnIndex: number) {
  isDragging.value = true
  activeColumn.value = columnIndex
  startY.value = event.touches[0].clientY
  currentY.value = startY.value
}

function handleTouchMove(event: TouchEvent) {
  if (!isDragging.value || activeColumn.value < 0) return
  event.preventDefault()
  currentY.value = event.touches[0].clientY
}

function handleTouchEnd() {
  if (!isDragging.value || activeColumn.value < 0) {
    isDragging.value = false
    return
  }

  const deltaY = currentY.value - startY.value
  const column = props.columns[activeColumn.value]
  if (!column) {
    isDragging.value = false
    activeColumn.value = -1
    return
  }

  const maxIndex = column.values.length - 1
  const deltaIndex = Math.round(-deltaY / ITEM_HEIGHT)
  let newIndex = currentIndexes.value[activeColumn.value] + deltaIndex

  newIndex = Math.max(0, Math.min(newIndex, maxIndex))

  if (newIndex !== currentIndexes.value[activeColumn.value]) {
    currentIndexes.value[activeColumn.value] = newIndex
    const value = column.values[newIndex]
    emit('change', activeColumn.value, value, newIndex)

    if (props.cascade) {
      handleCascadeChange(activeColumn.value)
    }
  }

  isDragging.value = false
  activeColumn.value = -1
}

function handleCascadeChange(columnIndex: number) {
}

function handleScroll(event: Event, columnIndex: number) {
  if (isDragging.value) return

  const target = event.target as HTMLDivElement
  const scrollTop = target.scrollTop
  const index = Math.round(scrollTop / ITEM_HEIGHT)
  const column = props.columns[columnIndex]

  if (column && index !== currentIndexes.value[columnIndex]) {
    currentIndexes.value[columnIndex] = Math.max(0, Math.min(index, column.values.length - 1))
  }
}

function handleConfirm() {
  const values = props.columns.map((col, idx) => col.values[currentIndexes.value[idx] || 0])
  emit('update:modelValue', values)
  emit('confirm', values, [...currentIndexes.value])
  emit('update:visible', false)
}

function handleCancel() {
  emit('cancel')
  emit('update:visible', false)
}

function handleOverlayClick() {
  handleCancel()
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
<div className={"vs-tb1cwz mobile-picker"}><div onClick={handleOverlayClick} className={cn("", overlayClasses.value)} />
<div className={cn("", pickerClasses.value)}>{showToolbar ? (<div className={"flex items-center justify-between px-4 py-3 border-b border-border"}><button className={"text-muted-foreground text-base min-h-[44px] px-2 touch-manipulation"} onClick={handleCancel}>{cancelText}</button>
{title ? (<span className={"text-base font-medium text-foreground"}>{title}</span>) : null}
<button className={"text-primary text-base font-medium min-h-[44px] px-2 touch-manipulation"} onClick={handleConfirm}>{confirmText}</button></div>) : null}
<div className={"flex relative overflow-hidden"} style={[{ height: `${ITEM_HEIGHT * VISIBLE_ITEMS}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={"absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[44px] border-y border-primary/30 bg-primary/5 pointer-events-none z-0"} />
{(columns)?.map((column, colIndex) => (<div className={"flex-1 relative overflow-y-auto snap-y snap-mandatory scrollbar-hide"} key={colIndex} ref={__bindIndexedRef(columnRefs, colIndex)} onScroll={(e) => { handleScroll(e, colIndex) }} onTouchStart={(e) => { handleTouchStart(e, colIndex) }} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} style={[{ scrollSnapType: 'y mandatory' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={"py-[88px]"}>{(column.values)?.map((value, idx) => (<div key={idx} className={cn("h-[44px] flex items-center justify-center text-base snap-center transition-all duration-150", [
                currentIndexes.value[colIndex] === idx
                  ? 'text-foreground font-medium'
                  : 'text-muted-foreground',
              ])}>{value}</div>))}</div></div>))}</div>
<div className={"h-[env(safe-area-inset-bottom)]"} /></div></div>
    ) }
  })
  return __vm.__jsx()
}
