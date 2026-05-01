<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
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

defineExpose({
  selectedProvider,
  selectedServiceType,
  selectedPayMethod
})
</script>

<template>
  <div class="w-full space-y-4">
    <div class="space-y-2">
      <Label class="flex items-center gap-1">
        物流公司
        <span v-if="required" class="text-destructive">*</span>
      </Label>
      <Select
        :model-value="selectedProvider"
        :disabled="disabled"
        @update:model-value="handleProviderChange"
      >
        <SelectTrigger class="w-full">
          <SelectValue placeholder="请选择物流公司" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="provider in availableProviders"
            :key="provider.code"
            :value="provider.code"
          >
            <div class="flex items-center justify-between w-full gap-4">
              <span>{{ provider.name }}</span>
              <Badge 
                :variant="provider.status === 'healthy' ? 'default' : 'destructive'"
                class="text-xs"
              >
                {{ provider.status === 'healthy' ? '正常' : '异常' }}
              </Badge>
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div v-if="showServiceType" class="space-y-2">
      <Label>服务类型</Label>
      <Select
        :model-value="selectedServiceType"
        :disabled="disabled || !selectedProvider"
        @update:model-value="handleServiceTypeChange"
      >
        <SelectTrigger class="w-full">
          <SelectValue placeholder="请选择服务类型" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="service in serviceTypes"
            :key="service.code"
            :value="service.code"
          >
            {{ service.name }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div v-if="showPayMethod" class="space-y-2">
      <Label>付款方式</Label>
      <div class="flex gap-4">
        <label 
          v-for="method in [{ value: 1, label: '寄付' }, { value: 2, label: '到付' }, { value: 3, label: '月结' }]" 
          :key="method.value"
          :class="cn(
            'flex items-center gap-2 cursor-pointer',
            disabled && 'cursor-not-allowed opacity-50'
          )"
        >
          <input
            type="radio"
            :value="method.value"
            :checked="selectedPayMethod === method.value"
            :disabled="disabled"
            class="h-4 w-4 text-primary"
            @change="handlePayMethodChange(method.value)"
          />
          <span class="text-sm">{{ method.label }}</span>
        </label>
      </div>
    </div>
  </div>
</template>
