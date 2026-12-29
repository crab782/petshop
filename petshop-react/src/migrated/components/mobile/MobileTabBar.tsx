// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileTabBar.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import { cn } from '@/lib/utils'
import './MobileTabBar.migrated.css'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
import { DynamicComponent } from '@/migration/compat/jsx'
const items: any = undefined





export const MobileTabBar = MobileTabBarPage
export default function MobileTabBarPage() {
  const __vm = useCompatSetup(() => {
interface TabBarItem {
  key: string
  label: string
  icon: string
  activeIcon?: string
  path?: string
  badge?: number | string
}

interface Props {
  items: TabBarItem[]
  activeIndex?: number
  fixed?: boolean
  showBadge?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  activeIndex: 0,
  fixed: true,
  showBadge: true,
})

const emit = defineEmits<{
  (e: 'change', index: number, item: TabBarItem): void
}>()

const router = getRouter()
const route = getRoute()

const handleItemClick = (index: number, item: TabBarItem) => {
  emit('change', index, item)
  if (item.path) {
    router.push(item.path)
  }
}

const isActive = (index: number, item: TabBarItem): boolean => {
  if (item.path && route.path === item.path) {
    return true
  }
  return index === props.activeIndex
}

const tabbarClasses = computed(() =>
  cn(
    'w-full bg-background border-t border-border transition-all duration-300',
    props.fixed && 'fixed bottom-0 left-0 z-50',
    'dark:bg-background dark:border-border',
    'safe-area-bottom'
  )
)

    return { __jsx: () => (
<nav className={cn("vs-lwknu5", tabbarClasses.value)}><div className={"flex items-center justify-around h-14"}>{(items)?.map((item, index) => (<button key={item.key} onClick={(e) => { handleItemClick(index, item) }} className={cn("flex flex-col items-center justify-center flex-1 h-full relative", [
          isActive(index, item)
            ? 'text-primary'
            : 'text-muted-foreground',
        ])}><div className={"relative"}><DynamicComponent className={"w-6 h-6"} is={item.icon} />
null
<span className={"absolute -top-1 -right-1 min-w-[16px] h-4 px-1 text-xs text-white bg-destructive rounded-full flex items-center justify-center"}>{typeof item.badge === 'number' && item.badge > 99 ? '99+' : item.badge}</span></div>
<span className={"text-xs mt-1"}>{item.label}</span></button>))}</div></nav>
    ) }
  })
  return __vm.__jsx()
}
