<script setup lang="ts">
import { computed, watch, onUnmounted } from 'vue'
import { cn } from '@/lib/utils'

interface ActionItem {
  key: string
  label: string
  icon?: string
  disabled?: boolean
  destructive?: boolean
}

interface Props {
  visible: boolean
  title?: string
  actions: ActionItem[]
  showCancel?: boolean
  cancelText?: string
  zIndex?: number
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  title: '',
  showCancel: true,
  cancelText: '取消',
  zIndex: 1000,
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'select', item: ActionItem): void
  (e: 'cancel'): void
}>()

const maskClasses = computed(() =>
  cn(
    'fixed inset-0 bg-black/50 transition-opacity duration-300',
    props.visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
  )
)

const sheetClasses = computed(() =>
  cn(
    'fixed left-0 right-0 bottom-0 bg-background rounded-t-2xl transition-transform duration-300 ease-out',
    'dark:bg-background',
    props.visible ? 'translate-y-0' : 'translate-y-full'
  )
)

const handleSelect = (item: ActionItem) => {
  if (item.disabled) return
  emit('select', item)
  emit('update:visible', false)
}

const handleCancel = () => {
  emit('cancel')
  emit('update:visible', false)
}

const handleMaskClick = () => {
  handleCancel()
}

watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  }
)

onUnmounted(() => {
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <div
      :class="maskClasses"
      :style="{ zIndex }"
      @click="handleMaskClick"
    />
    
    <div
      :class="sheetClasses"
      :style="{ zIndex: zIndex + 1 }"
    >
      <div class="w-12 h-1 bg-muted rounded-full mx-auto mt-3" />
      
      <div v-if="title" class="px-4 py-3 text-center border-b border-border">
        <h3 class="text-base font-semibold">{{ title }}</h3>
      </div>
      
      <div class="py-2">
        <button
          v-for="action in actions"
          :key="action.key"
          @click="handleSelect(action)"
          :disabled="action.disabled"
          :class="[
            'w-full px-4 py-3 text-left transition-colors flex items-center gap-3',
            action.disabled
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-accent active:bg-accent/50',
            action.destructive ? 'text-destructive' : 'text-foreground',
          ]"
        >
          <span v-if="action.icon" class="text-xl">{{ action.icon }}</span>
          <span>{{ action.label }}</span>
        </button>
      </div>
      
      <div v-if="showCancel" class="px-4 py-3 border-t border-border">
        <button
          @click="handleCancel"
          class="w-full py-3 text-center font-medium text-muted-foreground hover:bg-accent rounded-lg transition-colors"
        >
          {{ cancelText }}
        </button>
      </div>
      
      <div class="safe-area-bottom" />
    </div>
  </Teleport>
</template>

<style scoped>
.safe-area-bottom {
  padding-bottom: env(safe-area-inset-bottom, 0);
}
</style>
