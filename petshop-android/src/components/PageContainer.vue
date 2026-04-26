<template>
  <div class="page-container">
    <HeaderBar
      v-if="showHeader"
      :title="title"
      @back="handleBack"
    >
      <template v-if="$slots.right" #right>
        <slot name="right" />
      </template>
    </HeaderBar>
    <main class="page-content">
      <slot />
    </main>
    <TabBar
      v-if="showFooter"
      v-model="activeTab"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import HeaderBar from './HeaderBar.vue'
import TabBar from './TabBar.vue'

defineProps<{
  title?: string
  showHeader?: boolean
  showFooter?: boolean
}>()

const emit = defineEmits<{
  back: []
}>()

const route = useRoute()

const activeTab = ref(0)

const routeToTabMap: Record<string, number> = {
  '/home': 0,
  '/merchant/list': 1,
  '/appointment/list': 2,
  '/order/list': 3,
  '/profile': 4
}

const updateActiveTab = () => {
  const path = route.path
  if (routeToTabMap[path] !== undefined) {
    activeTab.value = routeToTabMap[path]
  }
}

watch(() => route.path, updateActiveTab, { immediate: true })

const handleBack = () => {
  emit('back')
}
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background-color: #F5F5F5;
}

.page-content {
  padding: 16px;
  padding-bottom: 70px;
}
</style>
