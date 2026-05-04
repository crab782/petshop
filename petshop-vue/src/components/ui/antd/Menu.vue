<script setup lang="ts">
import { Menu as AntMenu } from 'ant-design-vue';
import type { MenuProps as AntMenuProps } from 'ant-design-vue';

export interface MenuProps extends AntMenuProps {
  mode?: 'horizontal' | 'vertical' | 'inline';
  theme?: 'light' | 'dark';
  inlineCollapsed?: boolean;
}

defineProps<MenuProps>();
</script>

<template>
  <AntMenu v-bind="$props">
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData" />
    </template>
  </AntMenu>
</template>
