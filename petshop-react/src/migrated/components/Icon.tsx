// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/Icon.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { computed } from '@/migration/compat'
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
} from '@/migration/compat/icons'
import { defineProps } from '@/migration/compat'
import { DynamicComponent } from '@/migration/compat/jsx'




export const Icon = IconPage
export default function IconPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<DynamicComponent className={"vs-cpvd99"} is={icon.value} />
    ) }
  })
  return __vm.__jsx()
}
