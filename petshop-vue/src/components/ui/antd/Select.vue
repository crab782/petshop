<script setup lang="ts">
import { Select as AntSelect } from 'ant-design-vue';
import type { SelectProps as AntSelectProps } from 'ant-design-vue';

export interface SelectProps extends AntSelectProps {
  size?: 'small' | 'middle' | 'large';
  bordered?: boolean;
  disabled?: boolean;
  mode?: 'multiple' | 'tags';
}

defineProps<SelectProps>();
</script>

<template>
  <AntSelect v-bind="$props">
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData" />
    </template>
  </AntSelect>
</template>
