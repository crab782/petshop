// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileActionSheet.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { computed, watch, onUnmounted } from '@/migration/compat'
import { cn } from '@/lib/utils'
import './MobileActionSheet.migrated.css'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
const zIndex: any = undefined
const title: any = undefined
const actions: any = undefined
const showCancel: any = undefined
const cancelText: any = undefined



export const MobileActionSheet = MobileActionSheetPage
export default function MobileActionSheetPage() {
  const __vm = useCompatSetup(() => {
interface ActionItem {
  key: string
  label: string
  icon?: string
  disabled?: boolean
  destructive?: boolean
}

interface Props {
  visible: boolean
  title?: string
  actions: ActionItem[]
  showCancel?: boolean
  cancelText?: string
  zIndex?: number
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  title: '',
  showCancel: true,
  cancelText: '取消',
  zIndex: 1000,
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'select', item: ActionItem): void
  (e: 'cancel'): void
}>()

const maskClasses = computed(() =>
  cn(
    'fixed inset-0 bg-black/50 transition-opacity duration-300',
    props.visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
  )
)

const sheetClasses = computed(() =>
  cn(
    'fixed left-0 right-0 bottom-0 bg-background rounded-t-2xl transition-transform duration-300 ease-out',
    'dark:bg-background',
    props.visible ? 'translate-y-0' : 'translate-y-full'
  )
)

const handleSelect = (item: ActionItem) => {
  if (item.disabled) return
  emit('select', item)
  emit('update:visible', false)
}

const handleCancel = () => {
  emit('cancel')
  emit('update:visible', false)
}

const handleMaskClick = () => {
  handleCancel()
}

watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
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
<ElCompat __tag="Teleport" className="vs-7x4324"><div onClick={handleMaskClick} className={cn("", maskClasses.value)} style={[{ zIndex }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<div className={cn("", sheetClasses.value)} style={[{ zIndex: zIndex + 1 }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={"w-12 h-1 bg-muted rounded-full mx-auto mt-3"} />
{title ? (<div className={"px-4 py-3 text-center border-b border-border"}><h3 className={"text-base font-semibold"}>{title}</h3></div>) : null}
<div className={"py-2"}>{(actions)?.map((action) => (<button key={action.key} onClick={(e) => { handleSelect(action) }} disabled={action.disabled} className={cn("", [
            'w-full px-4 py-3 text-left transition-colors flex items-center gap-3',
            action.disabled
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-accent active:bg-accent/50',
            action.destructive ? 'text-destructive' : 'text-foreground',
          ])}>{action.icon ? (<span className={"text-xl"}>{action.icon}</span>) : null}
<span >{action.label}</span></button>))}</div>
{showCancel ? (<div className={"px-4 py-3 border-t border-border"}><button className={"w-full py-3 text-center font-medium text-muted-foreground hover:bg-accent rounded-lg transition-colors"} onClick={handleCancel}>{cancelText}</button></div>) : null}
<div className={"safe-area-bottom"} /></div></ElCompat>
    ) }
  })
  return __vm.__jsx()
}
