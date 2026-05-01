<script setup lang="ts">
import { provide, ref, watch } from 'vue'

interface Props {
  modelValue?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: ''
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const activeTab = ref(props.modelValue)

watch(() => props.modelValue, (newValue) => {
  activeTab.value = newValue
})

watch(activeTab, (newValue) => {
  emit('update:modelValue', newValue)
})

provide('activeTab', activeTab)
</script>

<template>
  <div>
    <slot />
  </div>
</template>
