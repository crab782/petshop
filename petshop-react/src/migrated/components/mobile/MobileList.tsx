// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileList.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, onUnmounted, watch } from '@/migration/compat'
import { cn } from '@/lib/utils'
import './MobileList.migrated.css'
import { withDefaults, defineProps, defineEmits, defineExpose } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const MobileListPage: any = undefined
const virtualScroll: any = undefined
const stickyHeader: any = undefined
const item: any = undefined
const index: any = undefined
const showIndex: any = undefined




export const MobileList = MobileListPage
export default React.forwardRef(function MobileListPage(_props, __exposeRef) {
  const __vm = useCompatSetup(() => {
interface ListItem {
  id: string | number
  [key: string]: unknown
}

interface Props {
  items?: ListItem[]
  groupKey?: string
  showIndex?: boolean
  virtualScroll?: boolean
  itemHeight?: number
  height?: string | number
  stickyHeader?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  groupKey: '',
  showIndex: false,
  virtualScroll: false,
  itemHeight: 48,
  height: 'auto',
  stickyHeader: true,
})

const emit = defineEmits<{
  (e: 'click', item: ListItem, index: number): void
  (e: 'scroll', scrollTop: number): void
}>()

const containerRef = ref<HTMLDivElement | null>(null)
const scrollTop = ref(0)
const visibleStart = ref(0)
const visibleEnd = ref(20)

const ITEM_HEIGHT = props.itemHeight
const BUFFER_SIZE = 5

const groupedItems = computed(() => {
  if (!props.groupKey) {
    return { '': props.items }
  }

  const groups: Record<string, ListItem[]> = {}
  props.items.forEach((item) => {
    const key = String(item[props.groupKey] || '')
    if (!groups[key]) {
      groups[key] = []
    }
    groups[key].push(item)
  })

  return groups
})

const groupKeys = computed(() => Object.keys(groupedItems.value))

const indexList = computed(() => {
  if (!props.showIndex) return []
  return groupKeys.value.filter((k) => k !== '')
})

const containerHeight = computed(() => {
  if (typeof props.height === 'number') {
    return `${props.height}px`
  }
  return props.height
})

const totalHeight = computed(() => {
  if (!props.virtualScroll) return 'auto'

  let height = 0
  groupKeys.value.forEach((key) => {
    height += 32
    height += groupedItems.value[key].length * ITEM_HEIGHT
  })
  return `${height}px`
})

const visibleItems = computed(() => {
  if (!props.virtualScroll) return null

  const result: Array<{ group: string; items: Array<{ item: ListItem; index: number }> }> = []
  let currentIndex = 0
  let currentHeight = 0

  groupKeys.value.forEach((key) => {
    currentHeight += 32

    const groupItems: Array<{ item: ListItem; index: number }> = []
    groupedItems.value[key].forEach((item) => {
      if (currentHeight >= visibleStart.value && currentHeight <= visibleEnd.value) {
        groupItems.push({ item, index: currentIndex })
      }
      currentHeight += ITEM_HEIGHT
      currentIndex++
    })

    if (groupItems.length > 0) {
      result.push({ group: key, items: groupItems })
    }
  })

  return result
})

const handleScroll = () => {
  if (!containerRef.value) return

  const top = containerRef.value.scrollTop
  scrollTop.value = top
  emit('scroll', top)

  if (props.virtualScroll) {
    visibleStart.value = Math.max(0, top - BUFFER_SIZE * ITEM_HEIGHT)
    visibleEnd.value = top + (containerRef.value.clientHeight || 0) + BUFFER_SIZE * ITEM_HEIGHT
  }
}

const scrollToIndex = (index: number) => {
  if (!containerRef.value) return

  let targetTop = 0
  let currentIndex = 0

  for (const key of groupKeys.value) {
    if (currentIndex + groupedItems.value[key].length > index) {
      targetTop += 32
      targetTop += (index - currentIndex) * ITEM_HEIGHT
      break
    }
    targetTop += 32
    targetTop += groupedItems.value[key].length * ITEM_HEIGHT
    currentIndex += groupedItems.value[key].length
  }

  containerRef.value.scrollTop = targetTop
}

const scrollToGroup = (groupKey: string) => {
  if (!containerRef.value) return

  let targetTop = 0
  for (const key of groupKeys.value) {
    if (key === groupKey) break
    targetTop += 32
    targetTop += groupedItems.value[key].length * ITEM_HEIGHT
  }

  containerRef.value.scrollTop = targetTop
}

const handleItemClick = (item: ListItem, index: number) => {
  emit('click', item, index)
}

const handleIndexClick = (key: string) => {
  scrollToGroup(key)
}

onMounted(() => {
  if (containerRef.value) {
    visibleEnd.value = visibleStart.value + (containerRef.value.clientHeight || 0) + BUFFER_SIZE * ITEM_HEIGHT
  }
})

defineExpose({ get scrollToIndex() { return scrollToIndex }, get scrollToGroup() { return scrollToGroup } })

    return { __jsx: () => (
<div className={"vs-hxhgc3 mobile-list relative"}><div className={"overflow-y-auto scrollbar-hide"} ref={__bindRef(containerRef)} onScroll={handleScroll} style={[{ height: containerHeight.value }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div style={[{ height: virtualScroll ? totalHeight.value : 'auto' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><>{(visibleItems.value)?.map((group, gIndex) => (<div className={"relative"} key={gIndex}>{group.group ? (<div className={cn("sticky top-0 z-10 px-4 py-2 text-sm font-medium text-muted-foreground bg-muted/50", { 'sticky': stickyHeader })}>{group.group}</div>) : null}
<div className={"flex items-center px-4 bg-background border-b border-border last:border-b-0 active:bg-accent/50 transition-colors touch-manipulation"} key={item.id} onClick={(e) => { handleItemClick(item, index) }} style={[{ height: `${ITEM_HEIGHT}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><SlotCompat name={"item"} item={item} index={index}><span className={"text-foreground"}>{item}</span></SlotCompat></div></div>))}</>
<>{(groupedItems.value)?.map((items, key) => (<div className={"relative"} key={key}>{key ? (<div className={cn("sticky top-0 z-10 px-4 py-2 text-sm font-medium text-muted-foreground bg-muted/50", { 'sticky': stickyHeader })}>{key}</div>) : null}
{(items)?.map((item, index) => (<div className={"flex items-center px-4 bg-background border-b border-border last:border-b-0 active:bg-accent/50 transition-colors touch-manipulation"} key={item.id} onClick={(e) => { handleItemClick(item, index) }} style={[{ height: `${ITEM_HEIGHT}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><SlotCompat name={"item"} item={item} index={index}><span className={"text-foreground"}>{item}</span></SlotCompat></div>))}</div>))}</></div></div>
{showIndex && indexList.value?.length > 0 ? (<div className={"absolute right-1 top-1/2 -translate-y-1/2 flex flex-col items-center z-20"}>{(indexList.value)?.map((key) => (<button className={"w-6 h-6 flex items-center justify-center text-xs text-muted-foreground hover:text-primary active:bg-accent rounded touch-manipulation"} key={key} onClick={(e) => { handleIndexClick(key) }}>{key.slice(0, 1)}</button>))}</div>) : null}</div>
    ) }
  })
  // defineExpose 暴露的对象通过 ref 提供给父组件（对应 Vue 组件实例 ref）
  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])
  return __vm.__jsx()
})
