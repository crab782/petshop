<script setup lang="ts">
import { provide, ref } from 'vue'

interface Props {
  open?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  open: false
})

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const internalOpen = ref(props.open)

const setOpen = (value: boolean) => {
  internalOpen.value = value
  emit('update:open', value)
}

provide('alertDialogOpen', internalOpen)
provide('alertDialogSetOpen', setOpen)
</script>

<template>
  <slot />
</template>
