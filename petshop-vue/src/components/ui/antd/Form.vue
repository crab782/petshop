<script setup lang="ts">
import { Form as AntForm } from 'ant-design-vue';
import type { FormProps as AntFormProps } from 'ant-design-vue';

export interface FormProps extends AntFormProps {
  layout?: 'horizontal' | 'vertical' | 'inline';
  size?: 'small' | 'middle' | 'large';
  colon?: boolean;
  labelAlign?: 'left' | 'right';
}

defineProps<FormProps>();
</script>

<template>
  <AntForm v-bind="$props">
    <slot />
  </AntForm>
</template>
