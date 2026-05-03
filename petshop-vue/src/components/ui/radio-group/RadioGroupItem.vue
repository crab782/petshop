<template>
  <div class="inline-flex flex-col">
    <label class="flex items-center gap-2 cursor-pointer">
      <input type="radio" :value="props.value" :checked="isChecked" class="h-4 w-4" @change="onChange" />
      <slot />
    </label>
  </div>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue'

interface Props {
  value: string
}

const props = defineProps<Props>()

const groupValue = inject<ReturnType<typeof ref<string>>>('radioGroupValue')

const isChecked = () => {
  return groupValue?.value === props.value
}

const onChange = () => {
  if (groupValue) {
    groupValue.value = props.value
  }
}
</script>
