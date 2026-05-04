<script setup lang="ts">
import { Table as AntTable } from 'ant-design-vue';
import type { TableProps as AntTableProps } from 'ant-design-vue';

export interface TableProps extends AntTableProps {
  size?: 'small' | 'middle' | 'large';
  bordered?: boolean;
  showHeader?: boolean;
  loading?: boolean;
  pagination?: boolean | object;
}

defineProps<TableProps>();
</script>

<template>
  <AntTable v-bind="$props">
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData" />
    </template>
  </AntTable>
</template>
