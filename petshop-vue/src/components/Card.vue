<script setup lang="ts">
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'

interface Props {
  title: string
  description?: string
  icon?: string
  image?: string
  buttonText?: string
  buttonLink?: string
}

const props = withDefaults(defineProps<Props>(), {
  description: '',
  icon: '',
  image: '',
  buttonText: '了解详情',
  buttonLink: '#'
})
</script>

<template>
  <Card class="group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer">
    <CardHeader v-if="icon || image" class="p-0">
      <div v-if="icon" class="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4 mx-6 mt-6">
        <i :class="icon" class="text-primary text-2xl"></i>
      </div>
      <img v-else-if="image" :src="image" alt="" class="w-full h-48 object-cover rounded-t-lg">
    </CardHeader>
    
    <CardContent :class="{ 'pt-0': icon || image }">
      <CardTitle class="text-xl mb-3">{{ props.title }}</CardTitle>
      <CardDescription v-if="props.description" class="text-base">
        {{ props.description }}
      </CardDescription>
    </CardContent>
    
    <CardFooter v-if="props.buttonLink" class="pt-0">
      <a
        :href="props.buttonLink"
        class="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {{ props.buttonText }}
      </a>
    </CardFooter>
  </Card>
</template>
