// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileDrawer.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { computed, ref, watch, onMounted, onUnmounted } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const showMask: any = undefined
const closable: any = undefined




export const MobileDrawer = MobileDrawerPage
export default function MobileDrawerPage() {
  const __vm = useCompatSetup(() => {
type DrawerPosition = 'left' | 'right' | 'top' | 'bottom'

interface Props {
  visible: boolean
  position?: DrawerPosition
  width?: string
  height?: string
  showMask?: boolean
  closable?: boolean
  maskClosable?: boolean
  zIndex?: number
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  position: 'left',
  width: '280px',
  height: '100vh',
  showMask: true,
  closable: true,
  maskClosable: true,
  zIndex: 1000,
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'open'): void
  (e: 'close'): void
}>()

const drawerRef = ref<HTMLElement | null>(null)
const touchStartX = ref(0)
const touchStartY = ref(0)
const isDragging = ref(false)

const drawerStyles = computed(() => {
  const styles: Record<string, string> = {
    zIndex: props.zIndex.toString(),
  }

  if (props.position === 'left' || props.position === 'right') {
    styles.width = props.width
    styles.height = '100vh'
  } else {
    styles.width = '100vw'
    styles.height = props.height
  }

  return styles
})

const drawerClasses = computed(() =>
  cn(
    'fixed bg-background shadow-xl transition-transform duration-300 ease-in-out',
    'dark:bg-background',
    {
      'left-0 top-0': props.position === 'left' || props.position === 'top',
      'right-0 top-0': props.position === 'right',
      'left-0 bottom-0': props.position === 'bottom',
      'translate-x-0': props.visible && (props.position === 'left' || props.position === 'right'),
      '-translate-x-full': !props.visible && props.position === 'left',
      'translate-x-full': !props.visible && props.position === 'right',
      'translate-y-0': props.visible && (props.position === 'top' || props.position === 'bottom'),
      '-translate-y-full': !props.visible && props.position === 'top',
      'translate-y-full': !props.visible && props.position === 'bottom',
    }
  )
)

const maskClasses = computed(() =>
  cn(
    'fixed inset-0 bg-black/50 transition-opacity duration-300',
    props.visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
  )
)

const close = () => {
  emit('update:visible', false)
  emit('close')
}

const handleMaskClick = () => {
  if (props.maskClosable) {
    close()
  }
}

const handleTouchStart = (e: TouchEvent) => {
  touchStartX.value = e.touches[0].clientX
  touchStartY.value = e.touches[0].clientY
  isDragging.value = true
}

const handleTouchMove = (e: TouchEvent) => {
  if (!isDragging.value) return

  const currentX = e.touches[0].clientX
  const currentY = e.touches[0].clientY
  const diffX = currentX - touchStartX.value
  const diffY = currentY - touchStartY.value

  if (props.position === 'left' && diffX < -50) {
    close()
    isDragging.value = false
  } else if (props.position === 'right' && diffX > 50) {
    close()
    isDragging.value = false
  } else if (props.position === 'top' && diffY < -50) {
    close()
    isDragging.value = false
  } else if (props.position === 'bottom' && diffY > 50) {
    close()
    isDragging.value = false
  }
}

const handleTouchEnd = () => {
  isDragging.value = false
}

watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      emit('open')
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  }
)

onUnmounted(() => {
  document.body.style.overflow = ''
})

    return { __jsx: () => (
<ElCompat __tag="Teleport" className="vs-b7cq62">{showMask ? (<div onClick={handleMaskClick} className={cn("", maskClasses.value)} style={[{ zIndex }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />) : null}
<aside ref={__bindRef(drawerRef)} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} className={cn("", drawerClasses.value)} style={[drawerStyles.value].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={"h-full overflow-y-auto"}><SlotCompat  /></div>
{closable ? (<button className={"absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-accent transition-colors"} onClick={close} aria-label={"关闭"}><svg className={"w-5 h-5"} fill={"none"} stroke={"currentColor"} viewBox={"0 0 24 24"}><path strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"2"} d={"M6 18L18 6M6 6l12 12"} /></svg></button>) : null}</aside></ElCompat>
    ) }
  })
  return __vm.__jsx()
}
