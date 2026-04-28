<script setup lang="ts">
import { Star } from 'lucide-vue-next'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import Avatar from '@/components/ui/avatar/Avatar.vue'

interface Props {
  name: string
  avatar?: string
  rating?: number
  date: string
  content: string
  serviceType: string
}

const props = withDefaults(defineProps<Props>(), {
  avatar: '',
  rating: 5
})
</script>

<template>
  <Card class="transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
    <CardHeader class="pb-3">
      <div class="flex items-start justify-between">
        <div class="flex items-center gap-3">
          <Avatar :src="props.avatar" :alt="`${props.name}的头像`">
            <span class="text-sm font-medium text-muted-foreground">
              {{ props.name.charAt(0) }}
            </span>
          </Avatar>
          <div>
            <h4 class="font-semibold text-foreground">{{ props.name }}</h4>
            <div class="flex items-center gap-0.5">
              <Star
                v-for="i in 5"
                :key="i"
                :size="14"
                :class="i <= props.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'"
              />
            </div>
          </div>
        </div>
        <span class="text-sm text-muted-foreground">{{ props.date }}</span>
      </div>
    </CardHeader>
    <CardContent>
      <p class="text-muted-foreground mb-3">{{ props.content }}</p>
      <div class="text-sm text-muted-foreground">
        服务类型：{{ props.serviceType }}
      </div>
    </CardContent>
  </Card>
</template>
