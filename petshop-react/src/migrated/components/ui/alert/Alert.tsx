// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/alert/Alert.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { cva, type VariantProps } from 'class-variance-authority'
import { withDefaults, defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const Alert = AlertPage
export default function AlertPage() {
  const __vm = useCompatSetup(() => {
const alertVariants = cva(
  'relative w-full rounded-lg border p-4 [&>svg~*]:pl-7 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground',
  {
    variants: {
      variant: {
        default: 'bg-background text-foreground',
        destructive: 'border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

type AlertVariants = VariantProps<typeof alertVariants>

interface Props {
  variant?: AlertVariants['variant']
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
})

    return { __jsx: () => (
<div role={"alert"} className={cn("vs-wo155k", cn(alertVariants({ variant }), props.class))}><SlotCompat  /></div>
    ) }
  })
  return __vm.__jsx()
}
