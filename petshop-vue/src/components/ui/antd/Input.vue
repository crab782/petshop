<script setup lang="ts">
import { Input as AntInput } from 'ant-design-vue';
import type { InputProps as AntInputProps } from 'ant-design-vue';

export interface InputProps extends AntInputProps {
  size?: 'small' | 'middle' | 'large';
  type?: 'text' | 'password' | 'textarea' | 'search';
  bordered?: boolean;
  disabled?: boolean;
}

defineProps<InputProps>();
</script>

<template>
  <AntInput v-bind="$props">
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData" />
    </template>
  </AntInput>
</template>
