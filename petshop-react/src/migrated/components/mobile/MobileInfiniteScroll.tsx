// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileInfiniteScroll.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ref, onMounted, onUnmounted, watch } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps, defineEmits, defineExpose } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const MobileInfiniteScrollPage: any = undefined
const loading: any = undefined
const finished: any = undefined




export const MobileInfiniteScroll = MobileInfiniteScrollPage
export default React.forwardRef(function MobileInfiniteScrollPage(_props, __exposeRef) {
  const __vm = useCompatSetup(() => {
interface Props {
  disabled?: boolean
  loading?: boolean
  finished?: boolean
  immediate?: boolean
  threshold?: number
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  loading: false,
  finished: false,
  immediate: false,
  threshold: 100,
})

const emit = defineEmits<{
  (e: 'load'): void
}>()

const containerRef = ref<HTMLElement | null>(null)
const observerRef = ref<HTMLElement | null>(null)
const isLoading = ref(false)

const checkScroll = () => {
  if (props.disabled || props.loading || props.finished || isLoading.value) return
  
  const container = containerRef.value
  if (!container) return
  
  const { scrollTop, scrollHeight, clientHeight } = container
  const distanceToBottom = scrollHeight - scrollTop - clientHeight
  
  if (distanceToBottom <= props.threshold) {
    isLoading.value = true
    emit('load')
  }
}

const handleScroll = () => {
  checkScroll()
}

watch(
  () => props.loading,
  (newVal) => {
    if (!newVal) {
      isLoading.value = false
    }
  }
)

onMounted(() => {
  if (props.immediate) {
    checkScroll()
  }
  
  if (containerRef.value) {
    containerRef.value.addEventListener('scroll', handleScroll, { passive: true })
  }
})

onUnmounted(() => {
  if (containerRef.value) {
    containerRef.value.removeEventListener('scroll', handleScroll)
  }
})

defineExpose({ check: checkScroll })

    return { __jsx: () => (
<div className={"vs-vsoju2 overflow-auto"} ref={__bindRef(containerRef)}><SlotCompat  />
<div className={"py-4 flex items-center justify-center"} ref={__bindRef(observerRef)}>{loading ? (<div className={"flex items-center gap-2 text-muted-foreground"}><svg className={"animate-spin h-5 w-5"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
<span className={"text-sm"}>加载中...</span></div>) : ((finished ? (<div className={"text-muted-foreground text-sm"}> 没有更多了 </div>) : null))}
{finished ? (<div className={"text-muted-foreground text-sm"}> 没有更多了 </div>) : null}</div></div>
    ) }
  })
  // defineExpose 暴露的对象通过 ref 提供给父组件（对应 Vue 组件实例 ref）
  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])
  return __vm.__jsx()
})
