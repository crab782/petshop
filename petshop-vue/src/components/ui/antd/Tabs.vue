<script setup lang="ts">
import { Tabs as AntTabs } from 'ant-design-vue';
import type { TabsProps as AntTabsProps } from 'ant-design-vue';

export interface TabsProps extends AntTabsProps {
  size?: 'small' | 'middle' | 'large';
  type?: 'line' | 'card' | 'editable-card';
  centered?: boolean;
}

defineProps<TabsProps>();
</script>

<template>
  <AntTabs v-bind="$props">
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData" />
    </template>
  </AntTabs>
</template>
