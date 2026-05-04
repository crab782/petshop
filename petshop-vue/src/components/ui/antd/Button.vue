<script setup lang="ts">
import { Button as AntButton } from 'ant-design-vue';
import type { ButtonProps as AntButtonProps } from 'ant-design-vue';

export interface ButtonProps extends AntButtonProps {
  variant?: 'primary' | 'default' | 'dashed' | 'link' | 'text';
  size?: 'small' | 'middle' | 'large';
}

defineProps<ButtonProps>();
</script>

<template>
  <AntButton v-bind="$props">
    <slot />
  </AntButton>
</template>
