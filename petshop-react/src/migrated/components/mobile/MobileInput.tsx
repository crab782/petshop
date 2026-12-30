// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/mobile/MobileInput.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, watch } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps, defineEmits, defineExpose, readonly } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const MobileInputPage: any = undefined
const label: any = undefined
const $slots: any = undefined
const placeholder: any = undefined
const disabled: any = undefined
const maxlength: any = undefined
const type: any = undefined
const showPassword: any = undefined
const error: any = undefined




export const MobileInput = MobileInputPage
export default React.forwardRef(function MobileInputPage(_props, __exposeRef) {
  const __vm = useCompatSetup(() => {
type InputType = 'text' | 'password' | 'number' | 'tel' | 'email' | 'url' | 'search'

interface Props {
  modelValue?: string | number
  type?: InputType
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  maxlength?: number
  showClear?: boolean
  showPassword?: boolean
  label?: string
  error?: string
  clearable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  type: 'text',
  placeholder: '',
  disabled: false,
  readonly: false,
  showClear: true,
  showPassword: false,
  label: '',
  error: '',
  clearable: true,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
  (e: 'input', event: Event): void
  (e: 'clear'): void
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const isFocused = ref(false)
const showPasswordValue = ref(false)
const inputValue = ref(props.modelValue)

watch(
  () => props.modelValue,
  (val) => {
    inputValue.value = val
  }
)

const inputType = computed(() => {
  if (props.type === 'password') {
    return showPasswordValue.value ? 'text' : 'password'
  }
  return props.type
})

const showClearButton = computed(() => {
  return props.showClear && props.clearable && inputValue.value && !props.disabled && !props.readonly
})

const charCount = computed(() => {
  if (props.maxlength && inputValue.value) {
    return String(inputValue.value).length
  }
  return 0
})

const inputClasses = computed(() =>
  cn(
    'w-full bg-transparent outline-none text-base text-foreground',
    'placeholder:text-muted-foreground',
    props.disabled && 'cursor-not-allowed opacity-50',
    props.readonly && 'cursor-default'
  )
)

const wrapperClasses = computed(() =>
  cn(
    'relative flex items-center min-h-[44px] px-4 rounded-lg border transition-all duration-200',
    'bg-background',
    isFocused.value ? 'border-primary ring-1 ring-primary/20' : 'border-input',
    props.disabled && 'opacity-50 bg-muted',
    props.error && 'border-destructive ring-1 ring-destructive/20',
    'touch-manipulation'
  )
)

const handleFocus = (event: FocusEvent) => {
  if (props.disabled || props.readonly) return
  isFocused.value = true
  emit('focus', event)
}

const handleBlur = (event: FocusEvent) => {
  isFocused.value = false
  emit('blur', event)
}

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  inputValue.value = target.value
  emit('update:modelValue', target.value)
  emit('input', event)
}

const handleClear = () => {
  inputValue.value = ''
  emit('update:modelValue', '')
  emit('clear')
  inputRef.value?.focus()
}

const togglePassword = () => {
  showPasswordValue.value = !showPasswordValue.value
}

const focus = () => {
  inputRef.value?.focus()
}

const blur = () => {
  inputRef.value?.blur()
}

defineExpose({ get focus() { return focus }, get blur() { return blur }, get inputRef() { return inputRef } })

    return { __jsx: () => (
<div className={"vs-y8oo8r mobile-input w-full"}>{label ? (<label className={"block text-sm font-medium text-foreground mb-2"}>{label}</label>) : null}
<div className={cn("", wrapperClasses.value)}>{$slots.prefix ? (<div className={"mr-2 flex-shrink-0"}><SlotCompat name={"prefix"} /></div>) : null}
<input ref={__bindRef(inputRef)} type={inputType.value} value={inputValue.value} placeholder={placeholder} disabled={disabled} readOnly={readonly} maxLength={maxlength} onFocus={handleFocus} onBlur={handleBlur} onInput={handleInput} className={cn("", inputClasses.value)} />
<div className={"flex items-center gap-2 ml-2 flex-shrink-0"}>{showClearButton.value ? (<button className={"p-1 rounded-full hover:bg-accent active:bg-accent/50 transition-colors touch-manipulation"} type={"button"} onClick={handleClear}><svg className={"w-5 h-5 text-muted-foreground"} fill={"currentColor"} viewBox={"0 0 20 20"}><path fillRule={"evenodd"} d={"M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"} clipRule={"evenodd"} /></svg></button>) : null}
{type === 'password' && showPassword ? (<button className={"p-1 rounded-full hover:bg-accent active:bg-accent/50 transition-colors touch-manipulation"} type={"button"} onClick={togglePassword}>{!showPasswordValue.value ? (<svg className={"w-5 h-5 text-muted-foreground"} fill={"none"} stroke={"currentColor"} viewBox={"0 0 24 24"}><path strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"2"} d={"M15 12a3 3 0 11-6 0 3 3 0 016 0z"} />
<path strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"2"} d={"M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"} /></svg>) : (<svg className={"w-5 h-5 text-muted-foreground"} fill={"none"} stroke={"currentColor"} viewBox={"0 0 24 24"}><path strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"2"} d={"M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"} /></svg>)}
null</button>) : null}
{$slots.suffix ? (<div className={"flex-shrink-0"}><SlotCompat name={"suffix"} /></div>) : null}</div></div>
{error || maxlength ? (<div className={"flex justify-between items-center mt-1 px-1"}>{error ? (<span className={"text-sm text-destructive"}>{error}</span>) : (<span  />)}
null
{maxlength ? (<span className={"text-sm text-muted-foreground"}>{charCount.value}
/
{maxlength}</span>) : null}</div>) : null}</div>
    ) }
  })
  // defineExpose 暴露的对象通过 ref 提供给父组件（对应 Vue 组件实例 ref）
  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])
  return __vm.__jsx()
})
