// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/textarea/Textarea.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
const modelValue: any = undefined
const placeholder: any = undefined
const disabled: any = undefined
const rows: any = undefined
const maxlength: any = undefined



export const Textarea = TextareaPage
export default function TextareaPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  modelValue?: string
  placeholder?: string
  disabled?: boolean
  class?: string
  rows?: number | string
  maxlength?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '',
  disabled: false,
  rows: 3
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const textareaClass = computed(() =>
  cn(
    'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
    props.class
  )
)

const handleInput = (event: Event) => {
  const target = event.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
}

    return { __jsx: () => (
<textarea value={modelValue} placeholder={placeholder} disabled={disabled} rows={rows} maxLength={maxlength} onInput={handleInput} className={cn("vs-7aendq", textareaClass.value)} />
    ) }
  })
  return __vm.__jsx()
}
