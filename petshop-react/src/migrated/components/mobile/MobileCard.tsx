// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileCard.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const image: any = undefined
const title: any = undefined
const tag: any = undefined
const $slots: any = undefined
const description: any = undefined
const price: any = undefined
const originalPrice: any = undefined
const actions: any = undefined




export const MobileCard = MobileCardPage
export default function MobileCardPage() {
  const __vm = useCompatSetup(() => {
type CardLayout = 'vertical' | 'horizontal' | 'grid'

interface CardAction {
  text: string
  type?: 'primary' | 'secondary' | 'danger'
  handler?: () => void
}

interface Props {
  layout?: CardLayout
  image?: string
  title?: string
  description?: string
  actions?: CardAction[]
  price?: string | number
  originalPrice?: string | number
  tag?: string
  shadow?: boolean
  clickable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  layout: 'vertical',
  image: '',
  title: '',
  description: '',
  actions: () => [],
  price: '',
  originalPrice: '',
  tag: '',
  shadow: true,
  clickable: false,
})

const emit = defineEmits<{
  (e: 'click'): void
  (e: 'action', action: CardAction): void
}>()

const cardClasses = computed(() =>
  cn(
    'bg-card rounded-xl overflow-hidden',
    props.shadow && 'shadow-sm',
    props.clickable && 'cursor-pointer active:scale-[0.98] transition-transform',
    props.layout === 'horizontal' ? 'flex' : 'flex flex-col'
  )
)

const imageClasses = computed(() =>
  cn(
    'object-cover',
    props.layout === 'horizontal' ? 'w-[120px] h-[120px] flex-shrink-0' : 'w-full h-[180px]',
    props.layout === 'grid' && 'h-[140px]'
  )
)

const actionTypeClasses = (type?: string) => {
  const types: Record<string, string> = {
    primary: 'text-primary',
    secondary: 'text-secondary-foreground',
    danger: 'text-destructive',
  }
  return types[type || 'primary']
}

const handleClick = () => {
  if (props.clickable) {
    emit('click')
  }
}

const handleAction = (action: CardAction) => {
  if (action.handler) {
    action.handler()
  }
  emit('action', action)
}

    return { __jsx: () => (
<div onClick={handleClick} className={cn("vs-4gl50b", cardClasses.value)}>{image ? (<div className={"relative"}><img src={image} alt={title} className={cn("", imageClasses.value)} />
{tag ? (<span className={"absolute top-2 left-2 px-2 py-0.5 text-xs text-white bg-destructive rounded"}>{tag}</span>) : null}</div>) : null}
<div className={"flex-1 p-3 flex flex-col"}>{$slots.header ? (<div className={"mb-2"}><SlotCompat name={"header"} /></div>) : null}
{title ? (<h3 className={"text-base font-medium text-foreground line-clamp-2 mb-1"}>{title}</h3>) : null}
{description ? (<p className={"text-sm text-muted-foreground line-clamp-2 mb-2"}>{description}</p>) : null}
{$slots.content ? (<div className={"flex-1"}><SlotCompat name={"content"} /></div>) : null}
{price || originalPrice ? (<div className={"flex items-baseline gap-2 mt-auto"}>{price ? (<span className={"text-lg font-bold text-destructive"}><span className={"text-sm"}>¥</span>
{price}</span>) : null}
{originalPrice ? (<span className={"text-sm text-muted-foreground line-through"}> ¥
{originalPrice}</span>) : null}</div>) : null}
{$slots.footer ? (<div className={"mt-2"}><SlotCompat name={"footer"} /></div>) : null}
{actions.length > 0 ? (<div className={"flex items-center justify-end gap-3 mt-3 pt-3 border-t border-border"}>{(actions)?.map((action, index) => (<button key={index} onClick={(e) => { e.stopPropagation(); handleAction(action) }} className={cn("text-sm font-medium min-h-[32px] px-3 touch-manipulation", actionTypeClasses(action.type))}>{action.text}</button>))}</div>) : null}</div></div>
    ) }
  })
  return __vm.__jsx()
}
