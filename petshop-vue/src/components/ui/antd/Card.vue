<script setup lang="ts">
import { Card as AntCard } from 'ant-design-vue';
import type { CardProps as AntCardProps } from 'ant-design-vue';

export interface CardProps extends AntCardProps {
  bordered?: boolean;
  hoverable?: boolean;
}

defineProps<CardProps>();
</script>

<template>
  <AntCard v-bind="$props">
    <slot />
  </AntCard>
</template>
