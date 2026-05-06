<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

type CardLayout = 'vertical' | 'horizontal' | 'grid'

interface CardAction {
  text: string
  type?: 'primary' | 'secondary' | 'danger'
  handler?: () => void
}

interface Props {
  layout?: CardLayout
  image?: string
  title?: string
  description?: string
  actions?: CardAction[]
  price?: string | number
  originalPrice?: string | number
  tag?: string
  shadow?: boolean
  clickable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  layout: 'vertical',
  image: '',
  title: '',
  description: '',
  actions: () => [],
  price: '',
  originalPrice: '',
  tag: '',
  shadow: true,
  clickable: false,
})

const emit = defineEmits<{
  (e: 'click'): void
  (e: 'action', action: CardAction): void
}>()

const cardClasses = computed(() =>
  cn(
    'bg-card rounded-xl overflow-hidden',
    props.shadow && 'shadow-sm',
    props.clickable && 'cursor-pointer active:scale-[0.98] transition-transform',
    props.layout === 'horizontal' ? 'flex' : 'flex flex-col'
  )
)

const imageClasses = computed(() =>
  cn(
    'object-cover',
    props.layout === 'horizontal' ? 'w-[120px] h-[120px] flex-shrink-0' : 'w-full h-[180px]',
    props.layout === 'grid' && 'h-[140px]'
  )
)

const actionTypeClasses = (type?: string) => {
  const types: Record<string, string> = {
    primary: 'text-primary',
    secondary: 'text-secondary-foreground',
    danger: 'text-destructive',
  }
  return types[type || 'primary']
}

const handleClick = () => {
  if (props.clickable) {
    emit('click')
  }
}

const handleAction = (action: CardAction) => {
  if (action.handler) {
    action.handler()
  }
  emit('action', action)
}
</script>

<template>
  <div :class="cardClasses" @click="handleClick">
    <div v-if="image" class="relative">
      <img :src="image" :alt="title" :class="imageClasses" />
      <span
        v-if="tag"
        class="absolute top-2 left-2 px-2 py-0.5 text-xs text-white bg-destructive rounded"
      >
        {{ tag }}
      </span>
    </div>

    <div class="flex-1 p-3 flex flex-col">
      <div v-if="$slots.header" class="mb-2">
        <slot name="header" />
      </div>

      <h3 v-if="title" class="text-base font-medium text-foreground line-clamp-2 mb-1">
        {{ title }}
      </h3>

      <p v-if="description" class="text-sm text-muted-foreground line-clamp-2 mb-2">
        {{ description }}
      </p>

      <div v-if="$slots.content" class="flex-1">
        <slot name="content" />
      </div>

      <div v-if="price || originalPrice" class="flex items-baseline gap-2 mt-auto">
        <span v-if="price" class="text-lg font-bold text-destructive">
          <span class="text-sm">¥</span>{{ price }}
        </span>
        <span v-if="originalPrice" class="text-sm text-muted-foreground line-through">
          ¥{{ originalPrice }}
        </span>
      </div>

      <div v-if="$slots.footer" class="mt-2">
        <slot name="footer" />
      </div>

      <div v-if="actions.length > 0" class="flex items-center justify-end gap-3 mt-3 pt-3 border-t border-border">
        <button
          v-for="(action, index) in actions"
          :key="index"
          class="text-sm font-medium min-h-[32px] px-3 touch-manipulation"
          :class="actionTypeClasses(action.type)"
          @click.stop="handleAction(action)"
        >
          {{ action.text }}
        </button>
      </div>
    </div>
  </div>
</template>
