<script setup lang="ts">
import { Modal as AntModal } from 'ant-design-vue';
import type { ModalProps as AntModalProps } from 'ant-design-vue';

export interface ModalProps extends AntModalProps {
  width?: number | string;
  centered?: boolean;
  closable?: boolean;
  destroyOnClose?: boolean;
}

defineProps<ModalProps>();
</script>

<template>
  <AntModal v-bind="$props">
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData" />
    </template>
  </AntModal>
</template>
