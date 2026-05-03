<template>
  <Dialog :open="internalOpen" @update:open="setOpen">
    <DialogContent class="sm:max-w-[425px]" @interact-outside="event.preventDefault()">
      <slot />
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'

const internalOpen = inject<Ref<boolean>>('alertDialogOpen') ?? ref(false)
const setOpen = inject<(value: boolean) => void>('alertDialogSetOpen') ?? (() => {})
</script>
