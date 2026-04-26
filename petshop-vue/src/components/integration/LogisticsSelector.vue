<template>
  <div class="logistics-selector">
    <el-form-item label="物流公司" :required="required">
      <el-select
        v-model="selectedProvider"
        placeholder="请选择物流公司"
        :disabled="disabled"
        @change="handleProviderChange"
        style="width: 100%"
      >
        <el-option
          v-for="provider in availableProviders"
          :key="provider.code"
          :label="provider.name"
          :value="provider.code"
        >
          <div class="provider-option">
            <span class="provider-name">{{ provider.name }}</span>
            <el-tag
              v-if="provider.status === 'healthy'"
              type="success"
              size="small"
            >
              正常
            </el-tag>
            <el-tag
              v-else-if="provider.status === 'unhealthy'"
              type="danger"
              size="small"
            >
              异常
            </el-tag>
          </div>
        </el-option>
      </el-select>
    </el-form-item>

    <el-form-item v-if="showServiceType" label="服务类型">
      <el-select
        v-model="selectedServiceType"
        placeholder="请选择服务类型"
        :disabled="disabled || !selectedProvider"
        style="width: 100%"
      >
        <el-option
          v-for="service in serviceTypes"
          :key="service.code"
          :label="service.name"
          :value="service.code"
        />
      </el-select>
    </el-form-item>

    <el-form-item v-if="showPayMethod" label="付款方式">
      <el-radio-group v-model="selectedPayMethod" :disabled="disabled">
        <el-radio :label="1">寄付</el-radio>
        <el-radio :label="2">到付</el-radio>
        <el-radio :label="3">月结</el-radio>
      </el-radio-group>
    </el-form-item>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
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
  emit('update:modelValue', value)
  emit('provider-change', value)
  selectedServiceType.value = ''
}

const loadProviders = async () => {
  loading.value = true
  try {
    const response = await logisticsApi.getAvailableProviders()
    availableProviders.value = response.data || []
  } catch (error: any) {
    ElMessage.error('获取物流公司列表失败: ' + error.message)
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

<style scoped>
.logistics-selector {
  width: 100%;
}

.provider-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.provider-name {
  flex: 1;
}
</style>
