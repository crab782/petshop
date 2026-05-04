<script setup lang="ts">
import { Breadcrumb as AntBreadcrumb } from 'ant-design-vue';
import type { BreadcrumbProps as AntBreadcrumbProps } from 'ant-design-vue';

export interface BreadcrumbProps extends AntBreadcrumbProps {
  separator?: string;
}

defineProps<BreadcrumbProps>();
</script>

<template>
  <AntBreadcrumb v-bind="$props">
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData" />
    </template>
  </AntBreadcrumb>
</template>
