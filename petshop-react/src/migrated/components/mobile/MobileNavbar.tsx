// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileNavbar.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { cn } from '@/lib/utils'
import { ChevronLeft, MoreVertical } from '@/migration/compat/icons'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const showBack: any = undefined
const backText: any = undefined
const title: any = undefined
const showRightButton: any = undefined
const rightText: any = undefined




export const MobileNavbar = MobileNavbarPage
export default function MobileNavbarPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  title?: string
  showBack?: boolean
  backText?: string
  rightText?: string
  transparent?: boolean
  fixed?: boolean
  showRightButton?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  showBack: true,
  backText: '',
  rightText: '',
  transparent: false,
  fixed: true,
  showRightButton: false,
})

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'rightClick'): void
}>()

const router = useRouter()

const handleBack = () => {
  emit('back')
  if (props.showBack) {
    router.back()
  }
}

const handleRightClick = () => {
  emit('rightClick')
}

const navbarClasses = computed(() =>
  cn(
    'w-full z-50 transition-all duration-300',
    props.fixed && 'fixed top-0 left-0',
    props.transparent
      ? 'bg-transparent'
      : 'bg-background/95 backdrop-blur border-b border-border',
    'dark:bg-background/95 dark:border-border'
  )
)

    return { __jsx: () => (
<header className={cn("vs-lq34d7", navbarClasses.value)}><div className={"flex items-center justify-between h-14 px-4"}><div className={"flex items-center min-w-[60px]"}>{showBack ? (<button className={"flex items-center justify-center w-8 h-8 rounded-full hover:bg-accent transition-colors"} onClick={handleBack} aria-label={"返回"}><ChevronLeft className={"w-5 h-5"} /></button>) : null}
{backText ? (<span className={"ml-2 text-sm"}>{backText}</span>) : null}
<SlotCompat name={"left"} /></div>
<div className={"flex-1 text-center"}>{title ? (<h1 className={"text-base font-semibold truncate"}>{title}</h1>) : null}
<SlotCompat name={"center"} /></div>
<div className={"flex items-center justify-end min-w-[60px]"}>{showRightButton ? (<button className={"flex items-center justify-center w-8 h-8 rounded-full hover:bg-accent transition-colors"} onClick={handleRightClick} aria-label={"更多"}><MoreVertical className={"w-5 h-5"} /></button>) : null}
{rightText ? (<span className={"text-sm text-primary"}>{rightText}</span>) : null}
<SlotCompat name={"right"} /></div></div></header>
    ) }
  })
  return __vm.__jsx()
}
