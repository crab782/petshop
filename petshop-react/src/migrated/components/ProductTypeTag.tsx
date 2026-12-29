// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ProductTypeTag.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { PawPrint, Package } from '@/migration/compat/icons'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { DynamicComponent } from '@/migration/compat/jsx'




export const ProductTypeTag = ProductTypeTagPage
export default function ProductTypeTagPage() {
  const __vm = useCompatSetup(() => {
const props = defineProps({
  type: {
    type: String as () => 'live_pet' | 'pet_supplies',
    required: true,
    validator: (value: string) => ['live_pet', 'pet_supplies'].includes(value)
  }
})

const tagConfig = computed(() => {
  if (props.type === 'live_pet') {
    return {
      text: '活体宠物',
      icon: PawPrint,
      class: 'bg-amber-500 text-white hover:bg-amber-600 border-transparent'
    }
  }
  return {
    text: '宠物周边',
    icon: Package,
    class: 'bg-emerald-500 text-white hover:bg-emerald-600 border-transparent'
  }
})

    return { __jsx: () => (
<Badge className={cn("vs-frxohn", cn('inline-flex items-center gap-1 px-3 py-1 font-medium', tagConfig.value?.class))}><DynamicComponent className={"w-3.5 h-3.5"} is={tagConfig.value?.icon} />
<span className={"text-xs"}>{tagConfig.value?.text}</span></Badge>
    ) }
  })
  return __vm.__jsx()
}
