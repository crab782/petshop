<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Search, Loader2, PawPrint } from 'lucide-vue-next'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import axios from 'axios'

interface Breed {
  id: string
  name: string
  description: string
  image?: string
  size?: string
  temperament?: string
  lifeSpan?: string
  origin?: string
  weight?: string
  height?: string
  characteristics?: string[]
}

const searchKeyword = ref('')
const breeds = ref<Breed[]>([])
const loading = ref(false)
const selectedBreed = ref<Breed | null>(null)
const showDetail = ref(false)

const loadBreeds = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/integration/breeds')
    if (response.data.success) {
      breeds.value = response.data.dataList || []
    }
  } catch (error) {
    toast.error('加载品种数据失败')
    console.error('Failed to load breeds:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = async () => {
  if (!searchKeyword.value) {
    await loadBreeds()
    return
  }

  loading.value = true
  try {
    const response = await axios.get('/api/integration/breeds/search', {
      params: { keyword: searchKeyword.value }
    })
    if (response.data.success) {
      breeds.value = response.data.dataList || []
    }
  } catch (error) {
    toast.error('搜索失败')
    console.error('Search failed:', error)
  } finally {
    loading.value = false
  }
}

const selectBreed = (breed: Breed) => {
  selectedBreed.value = breed
  showDetail.value = true
}

onMounted(() => {
  loadBreeds()
})

defineExpose({
  selectedBreed,
  breeds
})
</script>

<template>
  <div class="p-5">
    <div class="relative mb-5">
      <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        v-model="searchKeyword"
        placeholder="搜索宠物品种"
        class="pl-9"
        @input="handleSearch"
      />
    </div>

    <div v-if="loading" class="flex items-center justify-center py-10 text-muted-foreground">
      <Loader2 class="h-5 w-5 mr-2 animate-spin" />
      <span>加载中...</span>
    </div>

    <div v-else-if="breeds.length > 0" class="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
      <div
        v-for="breed in breeds"
        :key="breed.id"
        :class="cn(
          'flex gap-3 p-4 border rounded-lg cursor-pointer transition-all duration-300',
          'hover:border-primary hover:shadow-md',
          selectedBreed?.id === breed.id && 'border-primary bg-primary/5'
        )"
        @click="selectBreed(breed)"
      >
        <img 
          v-if="breed.image" 
          :src="breed.image" 
          :alt="breed.name" 
          class="w-20 h-20 object-cover rounded" 
        />
        <div class="flex-1 min-w-0">
          <h4 class="text-base font-medium text-foreground mb-2">{{ breed.name }}</h4>
          <p class="text-sm text-muted-foreground line-clamp-2 mb-2">{{ breed.description }}</p>
          <div class="flex gap-2">
            <Badge v-if="breed.size" variant="secondary" class="text-xs">{{ breed.size }}</Badge>
            <Badge v-if="breed.temperament" variant="outline" class="text-xs text-green-600 border-green-200">{{ breed.temperament }}</Badge>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="flex flex-col items-center justify-center py-16 text-muted-foreground">
      <PawPrint class="h-12 w-12 mb-4 text-muted-foreground/50" />
      <p class="text-sm">暂无品种数据</p>
    </div>

    <Dialog :open="showDetail" @update:open="showDetail = $event">
      <DialogContent class="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ selectedBreed?.name || '品种详情' }}</DialogTitle>
        </DialogHeader>
        
        <div v-if="selectedBreed" class="space-y-4">
          <img 
            v-if="selectedBreed.image" 
            :src="selectedBreed.image" 
            :alt="selectedBreed.name" 
            class="w-full max-h-72 object-cover rounded-lg" 
          />
          
          <p class="text-sm text-muted-foreground leading-relaxed">{{ selectedBreed.description }}</p>
          
          <div class="grid grid-cols-2 gap-3 text-sm">
            <div class="flex justify-between py-2 border-b">
              <span class="text-muted-foreground">体型</span>
              <span class="font-medium">{{ selectedBreed.size || '-' }}</span>
            </div>
            <div class="flex justify-between py-2 border-b">
              <span class="text-muted-foreground">寿命</span>
              <span class="font-medium">{{ selectedBreed.lifeSpan || '-' }}</span>
            </div>
            <div class="flex justify-between py-2 border-b">
              <span class="text-muted-foreground">性格</span>
              <span class="font-medium">{{ selectedBreed.temperament || '-' }}</span>
            </div>
            <div class="flex justify-between py-2 border-b">
              <span class="text-muted-foreground">原产地</span>
              <span class="font-medium">{{ selectedBreed.origin || '-' }}</span>
            </div>
            <div class="flex justify-between py-2 border-b">
              <span class="text-muted-foreground">体重</span>
              <span class="font-medium">{{ selectedBreed.weight || '-' }}</span>
            </div>
            <div class="flex justify-between py-2 border-b">
              <span class="text-muted-foreground">身高</span>
              <span class="font-medium">{{ selectedBreed.height || '-' }}</span>
            </div>
          </div>

          <div v-if="selectedBreed.characteristics?.length" class="mt-4">
            <h4 class="text-sm font-medium mb-3">品种特点</h4>
            <ul class="space-y-2">
              <li 
                v-for="(char, index) in selectedBreed.characteristics" 
                :key="index"
                class="py-2 border-b text-sm text-muted-foreground"
              >
                {{ char }}
              </li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
