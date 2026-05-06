<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { cn } from '@/lib/utils'
import { ChevronLeft, MoreVertical } from 'lucide-vue-next'

interface Props {
  title?: string
  showBack?: boolean
  backText?: string
  rightText?: string
  transparent?: boolean
  fixed?: boolean
  showRightButton?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  showBack: true,
  backText: '',
  rightText: '',
  transparent: false,
  fixed: true,
  showRightButton: false,
})

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'rightClick'): void
}>()

const router = useRouter()

const handleBack = () => {
  emit('back')
  if (props.showBack) {
    router.back()
  }
}

const handleRightClick = () => {
  emit('rightClick')
}

const navbarClasses = computed(() =>
  cn(
    'w-full z-50 transition-all duration-300',
    props.fixed && 'fixed top-0 left-0',
    props.transparent
      ? 'bg-transparent'
      : 'bg-background/95 backdrop-blur border-b border-border',
    'dark:bg-background/95 dark:border-border'
  )
)
</script>

<template>
  <header :class="navbarClasses">
    <div class="flex items-center justify-between h-14 px-4">
      <div class="flex items-center min-w-[60px]">
        <button
          v-if="showBack"
          @click="handleBack"
          class="flex items-center justify-center w-8 h-8 rounded-full hover:bg-accent transition-colors"
          aria-label="返回"
        >
          <ChevronLeft class="w-5 h-5" />
        </button>
        <span v-if="backText" class="ml-2 text-sm">{{ backText }}</span>
        <slot name="left" />
      </div>

      <div class="flex-1 text-center">
        <h1 v-if="title" class="text-base font-semibold truncate">
          {{ title }}
        </h1>
        <slot name="center" />
      </div>

      <div class="flex items-center justify-end min-w-[60px]">
        <button
          v-if="showRightButton"
          @click="handleRightClick"
          class="flex items-center justify-center w-8 h-8 rounded-full hover:bg-accent transition-colors"
          aria-label="更多"
        >
          <MoreVertical class="w-5 h-5" />
        </button>
        <span v-if="rightText" class="text-sm text-primary">{{ rightText }}</span>
        <slot name="right" />
      </div>
    </div>
  </header>
</template>
