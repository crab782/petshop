// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/LogisticsSelector.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { logisticsApi } from '@/api/logistics'
import { withDefaults, defineProps, defineEmits, defineExpose } from '@/migration/compat'
const LogisticsSelectorPage: any = undefined
const required: any = undefined
const disabled: any = undefined
const showServiceType: any = undefined
const showPayMethod: any = undefined



export const LogisticsSelector = LogisticsSelectorPage
export default React.forwardRef(function LogisticsSelectorPage(_props, __exposeRef) {
  const __vm = useCompatSetup(() => {
interface Provider {
  code: string
  name: string
  status: string
}

interface ServiceType {
  code: string
  name: string
}

interface Props {
  modelValue?: string
  required?: boolean
  disabled?: boolean
  showServiceType?: boolean
  showPayMethod?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  required: true,
  disabled: false,
  showServiceType: true,
  showPayMethod: true
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'provider-change': [provider: string]
  'service-type-change': [serviceType: string]
  'pay-method-change': [payMethod: number]
}>()

const selectedProvider = ref(props.modelValue)
const selectedServiceType = ref('')
const selectedPayMethod = ref(1)
const availableProviders = ref<Provider[]>([])
const loading = ref(false)

const serviceTypes = computed<ServiceType[]>(() => {
  const types: Record<string, ServiceType[]> = {
    SF: [
      { code: '1', name: '顺丰标快' },
      { code: '2', name: '顺丰特快' },
      { code: '3', name: '顺丰即日' },
      { code: '4', name: '顺丰次晨' }
    ],
    JD: [
      { code: 'JD_STANDARD', name: '京东标准快递' },
      { code: 'JD_FAST', name: '京东特快' },
      { code: 'JD_SAME_DAY', name: '京东即日' }
    ],
    ZTO: [
      { code: 'STANDARD', name: '标准快递' },
      { code: 'FAST', name: '快速快递' }
    ],
    YTO: [
      { code: 'STANDARD', name: '标准快递' },
      { code: 'FAST', name: '快速快递' }
    ]
  }
  return types[selectedProvider.value] || []
})

const handleProviderChange = (value: string) => {
  selectedProvider.value = value
  emit('update:modelValue', value)
  emit('provider-change', value)
  selectedServiceType.value = ''
}

const handleServiceTypeChange = (value: string) => {
  selectedServiceType.value = value
  emit('service-type-change', value)
}

const handlePayMethodChange = (value: number) => {
  selectedPayMethod.value = value
  emit('pay-method-change', value)
}

const loadProviders = async () => {
  loading.value = true
  try {
    const response = await logisticsApi.getAvailableProviders()
    availableProviders.value = response.data || []
  } catch (error: any) {
    toast.error('获取物流公司列表失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadProviders()
})

defineExpose({ get selectedProvider() { return selectedProvider }, get selectedServiceType() { return selectedServiceType }, get selectedPayMethod() { return selectedPayMethod } })

    return { __jsx: () => (
<div className={"vs-bcbvbx w-full space-y-4"}><div className={"space-y-2"}><Label className={"flex items-center gap-1"}> 物流公司 
{required ? (<span className={"text-destructive"}>*</span>) : null}</Label>
<Select modelValue={selectedProvider.value} disabled={disabled} onValueChange={(v) => { handleProviderChange }}><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择物流公司"} /></SelectTrigger>
<SelectContent >{(availableProviders.value)?.map((provider) => (<SelectItem key={provider.code} value={provider.code}><div className={"flex items-center justify-between w-full gap-4"}><span >{provider.name}</span>
<Badge className={"text-xs"} variant={provider.status === 'healthy' ? 'default' : 'destructive'}>{provider.status === 'healthy' ? '正常' : '异常'}</Badge></div></SelectItem>))}</SelectContent></Select></div>
{showServiceType ? (<div className={"space-y-2"}><Label >服务类型</Label>
<Select modelValue={selectedServiceType.value} disabled={disabled || !selectedProvider.value} onValueChange={(v) => { handleServiceTypeChange }}><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择服务类型"} /></SelectTrigger>
<SelectContent >{(serviceTypes.value)?.map((service) => (<SelectItem key={service.code} value={service.code}>{service.name}</SelectItem>))}</SelectContent></Select></div>) : null}
{showPayMethod ? (<div className={"space-y-2"}><Label >付款方式</Label>
<div className={"flex gap-4"}>{([{ value: 1, label: '寄付' }, { value: 2, label: '到付' }, { value: 3, label: '月结' }])?.map((method) => (<label key={method.value} className={cn("", cn(
            'flex items-center gap-2 cursor-pointer',
            disabled && 'cursor-not-allowed opacity-50'
          ))}><input className={"h-4 w-4 text-primary"} type={"radio"} value={method.value} checked={selectedPayMethod.value === method.value} disabled={disabled} onChange={(e) => { handlePayMethodChange(method.value) }} />
<span className={"text-sm"}>{method.label}</span></label>))}</div></div>) : null}</div>
    ) }
  })
  // defineExpose 暴露的对象通过 ref 提供给父组件（对应 Vue 组件实例 ref）
  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])
  return __vm.__jsx()
})
