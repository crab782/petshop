<script setup lang="ts">
import { computed } from 'vue'
import { WarningFilled, Van, Shop } from '@element-plus/icons-vue'

// 定义 props 类型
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

// 定义 emits
const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

// 计算配送方式选项
const deliveryOptions = computed(() => {
  if (props.productType === 'live_pet') {
    return [
      { value: 'pet_specific_logistics', label: '专用物流配送', icon: Van },
      { value: 'pickup', label: '线下自提', icon: Shop }
    ]
  }
  return [
    { value: 'logistics', label: '标准快递配送', icon: Van },
    { value: 'pickup', label: '线下自提', icon: Shop }
  ]
})

// 计算是否显示警告提示
const showWarning = computed(() => {
  return props.productType === 'live_pet'
})

// 处理选择变化
const handleChange = (value: string) => {
  emit('update:modelValue', value)
}
</script>

<template>
  <div class="delivery-method-selector">
    <!-- 警告提示 -->
    <el-alert
      v-if="showWarning"
      title="活体宠物仅支持专用物流配送或线下自提"
      type="warning"
      :closable="false"
      show-icon
      class="warning-notice"
    >
      <template #default>
        <p class="notice-content">为保障宠物健康和安全，活体宠物不支持普通快递配送</p>
      </template>
    </el-alert>

    <!-- 配送方式选择 -->
    <div class="delivery-options">
      <el-radio-group :model-value="modelValue" @update:model-value="handleChange">
        <el-radio
          v-for="option in deliveryOptions"
          :key="option.value"
          :value="option.value"
          border
          class="delivery-option"
        >
          <component :is="option.icon" class="option-icon" />
          <span class="option-label">{{ option.label }}</span>
        </el-radio>
      </el-radio-group>
    </div>
  </div>
</template>

<style scoped>
.delivery-method-selector {
  width: 100%;
}

.warning-notice {
  margin-bottom: 16px;
}

.notice-content {
  margin: 4px 0 0;
  font-size: 12px;
  color: #666;
}

.delivery-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.delivery-option {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 8px;
  transition: all 0.3s ease;
}

.delivery-option:hover {
  background-color: #f5f7fa;
}

.option-icon {
  width: 18px;
  height: 18px;
  margin-right: 8px;
  color: #409eff;
}

.option-label {
  font-size: 14px;
  font-weight: 500;
}

:deep(.el-radio__input.is-checked + .el-radio__label) {
  color: #409eff;
}

:deep(.el-radio.is-bordered.is-checked) {
  border-color: #409eff;
  background-color: #ecf5ff;
}
</style>
