<script setup lang="ts">
import { computed } from 'vue'
import { AlertTriangle, Truck, Store } from 'lucide-vue-next'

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
</script>

<template>
  <div class="w-full">
    <div
      v-if="showWarning"
      class="mb-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4"
    >
      <AlertTriangle class="h-5 w-5 flex-shrink-0 text-amber-600" />
      <div>
        <p class="text-sm font-medium text-amber-800">
          活体宠物仅支持专用物流配送或线下自提
        </p>
        <p class="mt-1 text-xs text-amber-700">
          为保障宠物健康和安全，活体宠物不支持普通快递配送
        </p>
      </div>
    </div>

    <div class="flex flex-col gap-3">
      <label
        v-for="option in deliveryOptions"
        :key="option.value"
        class="relative flex cursor-pointer items-center rounded-lg border-2 p-4 transition-all duration-200"
        :class="[
          isSelected(option.value)
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50 hover:bg-muted/50'
        ]"
      >
        <input
          type="radio"
          :value="option.value"
          :checked="isSelected(option.value)"
          class="sr-only"
          @change="handleChange(option.value)"
        />
        <div
          class="mr-3 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all"
          :class="[
            isSelected(option.value)
              ? 'border-primary bg-primary'
              : 'border-muted-foreground'
          ]"
        >
          <div
            v-if="isSelected(option.value)"
            class="h-2 w-2 rounded-full bg-white"
          />
        </div>
        <component
          :is="option.icon"
          class="mr-3 h-5 w-5"
          :class="[
            isSelected(option.value) ? 'text-primary' : 'text-muted-foreground'
          ]"
        />
        <span
          class="text-sm font-medium"
          :class="[
            isSelected(option.value) ? 'text-primary' : 'text-foreground'
          ]"
        >
          {{ option.label }}
        </span>
      </label>
    </div>
  </div>
</template>
