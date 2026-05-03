<template>
  <Button variant="outline" @click="setOpen(false)">
    <slot />
  </Button>
</template>

<script setup lang="ts">
import { inject } from 'vue'
import Button from '@/components/ui/button/Button.vue'

const setOpen = inject<(value: boolean) => void>('alertDialogSetOpen') ?? (() => {})
</script>
