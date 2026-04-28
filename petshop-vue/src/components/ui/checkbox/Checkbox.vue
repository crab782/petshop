<script setup lang="ts">
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

interface Props {
  modelValue?: boolean
  disabled?: boolean
  id?: string
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  disabled: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const toggle = () => {
  if (!props.disabled) {
    emit('update:modelValue', !props.modelValue)
  }
}

const checkboxClass = computed(() =>
  cn(
    'peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
    props.modelValue ? 'bg-primary text-primary-foreground' : 'bg-background',
    props.class
  )
)
</script>

<template>
  <button
    type="button"
    role="checkbox"
    :aria-checked="modelValue"
    :id="id"
    :disabled="disabled"
    :class="checkboxClass"
    @click="toggle"
  >
    <Check v-if="modelValue" class="h-4 w-4" />
  </button>
</template>
