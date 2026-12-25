<script setup lang="ts">
import { computed } from 'vue'
import {
  AlertTriangle,
  VideoOff,
  MapPin,
  CheckCircle,
  Search,
  LogOut,
  Lock,
  Key,
  Bell,
  Timer
} from 'lucide-vue-next'

const props = defineProps<{
  name: string
}>()

const icons = {
  'alert-triangle': AlertTriangle,
  'video-off': VideoOff,
  'map-pin': MapPin,
  'check-circle': CheckCircle,
  search: Search,
  'log-out': LogOut,
  lock: Lock,
  key: Key,
  bell: Bell,
  timer: Timer
} as Record<string, typeof AlertTriangle>

const icon = computed(() => icons[props.name] || AlertTriangle)
</script>

<template>
  <component :is="icon" />
</template>
