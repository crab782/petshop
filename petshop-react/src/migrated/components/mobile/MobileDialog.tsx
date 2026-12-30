// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileDialog.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, watch } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const position: any = undefined
const title: any = undefined
const content: any = undefined
const showConfirm: any = undefined
const showCancel: any = undefined
const cancelText: any = undefined
const confirmText: any = undefined




export const MobileDialog = MobileDialogPage
export default function MobileDialogPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  visible?: boolean
  title?: string
  content?: string
  showConfirm?: boolean
  showCancel?: boolean
  confirmText?: string
  cancelText?: string
  closeOnClickOverlay?: boolean
  swipeToClose?: boolean
  position?: 'center' | 'bottom'
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  title: '',
  content: '',
  showConfirm: true,
  showCancel: true,
  confirmText: '确定',
  cancelText: '取消',
  closeOnClickOverlay: true,
  swipeToClose: true,
  position: 'center',
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
  (e: 'close'): void
}>()

const startY = ref(0)
const currentY = ref(0)
const isDragging = ref(false)
const dragOffset = ref(0)

const transformStyle = computed(() => {
  if (props.position === 'bottom' && isDragging.value) {
    return `translateY(${Math.max(0, dragOffset.value)}px)`
  }
  return ''
})

const overlayClasses = computed(() =>
  cn(
    'fixed inset-0 bg-black/50 z-50 transition-opacity duration-300',
    props.visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
  )
)

const dialogClasses = computed(() =>
  cn(
    'fixed z-50 bg-background rounded-xl overflow-hidden shadow-lg',
    'transition-all duration-300',
    props.position === 'center'
      ? [
          'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
          'w-[85%] max-w-[320px]',
          props.visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none',
        ]
      : [
          'bottom-0 left-0 right-0 rounded-b-none rounded-t-2xl',
          props.visible ? 'translate-y-0' : 'translate-y-full',
        ]
  )
)

const handleTouchStart = (event: TouchEvent) => {
  if (!props.swipeToClose || props.position !== 'bottom') return
  isDragging.value = true
  startY.value = event.touches[0].clientY
  currentY.value = startY.value
}

const handleTouchMove = (event: TouchEvent) => {
  if (!isDragging.value) return
  currentY.value = event.touches[0].clientY
  dragOffset.value = currentY.value - startY.value
}

const handleTouchEnd = () => {
  if (!isDragging.value) return

  if (dragOffset.value > 100) {
    close()
  }

  isDragging.value = false
  dragOffset.value = 0
}

const handleConfirm = () => {
  emit('confirm')
  close()
}

const handleCancel = () => {
  emit('cancel')
  close()
}

const handleOverlayClick = () => {
  if (props.closeOnClickOverlay) {
    close()
  }
}

const close = () => {
  emit('update:visible', false)
  emit('close')
}

watch(
  () => props.visible,
  (val) => {
    if (val) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  }
)

    return { __jsx: () => (
<div className={"vs-twkrx9 mobile-dialog"}><div onClick={handleOverlayClick} className={cn("", overlayClasses.value)} />
<div onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} className={cn("", dialogClasses.value)} style={[{ transform: transformStyle.value || undefined }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{position === 'bottom' ? (<div className={"flex justify-center pt-3 pb-1"}><div className={"w-10 h-1 rounded-full bg-muted"} /></div>) : null}
{title ? (<div className={"px-6 py-4 text-center border-b border-border"}><h3 className={"text-lg font-medium text-foreground"}>{title}</h3></div>) : null}
<div className={"px-6 py-4"}><SlotCompat >{content ? (<p className={"text-base text-muted-foreground text-center leading-relaxed"}>{content}</p>) : null}</SlotCompat></div>
{showConfirm || showCancel ? (<div className={"flex border-t border-border"}>{showCancel ? (<button className={"flex-1 py-4 text-base text-muted-foreground active:bg-accent/50 transition-colors touch-manipulation border-r border-border"} onClick={handleCancel}>{cancelText}</button>) : null}
{showConfirm ? (<button className={"flex-1 py-4 text-base text-primary font-medium active:bg-accent/50 transition-colors touch-manipulation"} onClick={handleConfirm}>{confirmText}</button>) : null}</div>) : null}
{position === 'bottom' ? (<div className={"h-[env(safe-area-inset-bottom)]"} />) : null}</div></div>
    ) }
  })
  return __vm.__jsx()
}
