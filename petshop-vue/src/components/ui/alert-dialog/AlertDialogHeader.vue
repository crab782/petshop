<template>
  <DialogHeader>
    <DialogTitle><slot /></DialogTitle>
  </DialogHeader>
</template>

<script setup lang="ts">
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
</script>
