// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/DeliveryMethodSelector.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { AlertTriangle, Truck, Store } from '@/migration/compat/icons'
import { defineProps, defineEmits } from '@/migration/compat'
import { DynamicComponent } from '@/migration/compat/jsx'




export const DeliveryMethodSelector = DeliveryMethodSelectorPage
export default function DeliveryMethodSelectorPage() {
  const __vm = useCompatSetup(() => {
const props = defineProps({
  productType: {
    type: String as () => 'live_pet' | 'pet_supplies',
    required: true,
    validator: (value: string) => ['live_pet', 'pet_supplies'].includes(value)
  },
  modelValue: {
    type: String,
    default: ''
  }
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const deliveryOptions = computed(() => {
  if (props.productType === 'live_pet') {
    return [
      { value: 'pet_specific_logistics', label: '专用物流配送', icon: Truck },
      { value: 'pickup', label: '线下自提', icon: Store }
    ]
  }
  return [
    { value: 'logistics', label: '标准快递配送', icon: Truck },
    { value: 'pickup', label: '线下自提', icon: Store }
  ]
})

const showWarning = computed(() => {
  return props.productType === 'live_pet'
})

const handleChange = (value: string) => {
  emit('update:modelValue', value)
}

const isSelected = (value: string) => {
  return props.modelValue === value
}

    return { __jsx: () => (
<div className={"vs-urm4ri w-full"}>{showWarning.value ? (<div className={"mb-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4"}><AlertTriangle className={"h-5 w-5 flex-shrink-0 text-amber-600"} />
<div ><p className={"text-sm font-medium text-amber-800"}> 活体宠物仅支持专用物流配送或线下自提 </p>
<p className={"mt-1 text-xs text-amber-700"}> 为保障宠物健康和安全，活体宠物不支持普通快递配送 </p></div></div>) : null}
<div className={"flex flex-col gap-3"}>{(deliveryOptions.value)?.map((option) => (<label key={option.value} className={cn("relative flex cursor-pointer items-center rounded-lg border-2 p-4 transition-all duration-200", [
          isSelected(option.value)
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50 hover:bg-muted/50'
        ])}><input className={"sr-only"} type={"radio"} value={option.value} checked={isSelected(option.value)} onChange={(e) => { handleChange(option.value) }} />
<div className={cn("mr-3 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all", [
            isSelected(option.value)
              ? 'border-primary bg-primary'
              : 'border-muted-foreground'
          ])}>{isSelected(option.value) ? (<div className={"h-2 w-2 rounded-full bg-white"} />) : null}</div>
<DynamicComponent is={option.icon} className={cn("mr-3 h-5 w-5", [
            isSelected(option.value) ? 'text-primary' : 'text-muted-foreground'
          ])} />
<span className={cn("text-sm font-medium", [
            isSelected(option.value) ? 'text-primary' : 'text-foreground'
          ])}>{option.label}</span></label>))}</div></div>
    ) }
  })
  return __vm.__jsx()
}
