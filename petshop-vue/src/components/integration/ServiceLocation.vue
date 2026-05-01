<template>
  <div>
    <div class="flex justify-between items-center mb-5">
      <h3 class="text-xl font-medium">{{ serviceType === 'foster' ? '宠物寄养' : '宠物医院' }}</h3>
      <div class="flex border rounded-md overflow-hidden">
        <Button
          :variant="serviceType === 'foster' ? 'default' : 'ghost'"
          class="rounded-none"
          @click="handleServiceTypeChange('foster')"
        >
          寄养服务
        </Button>
        <Button
          :variant="serviceType === 'hospital' ? 'default' : 'ghost'"
          class="rounded-none border-l"
          @click="handleServiceTypeChange('hospital')"
        >
          宠物医院
        </Button>
      </div>
    </div>
    
    <div class="flex gap-3 mb-5">
      <Input
        v-model="searchKeyword"
        :placeholder="`搜索${serviceType === 'foster' ? '寄养' : '医院'}服务`"
        class="flex-1"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <Search class="h-4 w-4 text-muted-foreground" />
        </template>
      </Input>
      <Button @click="handleSearch">搜索</Button>
      
      <Select v-model="sortBy" class="w-40" @update:model-value="handleSortChange">
        <SelectTrigger>
          <SelectValue placeholder="排序方式" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="distance">距离优先</SelectItem>
          <SelectItem value="rating">评分优先</SelectItem>
          <SelectItem value="price">价格优先</SelectItem>
        </SelectContent>
      </Select>
    </div>
    
    <div class="flex gap-5 min-h-[600px]">
      <div class="flex-none w-[400px] bg-white rounded-lg p-4 overflow-y-auto max-h-[600px]">
        <div v-if="loading" class="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Loader2 class="h-8 w-8 animate-spin mb-3" />
          <span>加载中...</span>
        </div>
        
        <div v-else-if="services.length > 0" class="space-y-3">
          <div 
            v-for="service in services" 
            :key="service.id"
            :class="[
              'flex gap-3 p-3 rounded-lg cursor-pointer transition-all border',
              selectedService?.id === service.id 
                ? 'bg-primary/5 border-primary' 
                : 'border-transparent hover:bg-muted'
            ]"
            @click="selectService(service)"
          >
            <div class="w-[100px] h-[100px] rounded-lg overflow-hidden bg-muted flex items-center justify-center flex-none">
              <img v-if="service.image" :src="service.image" :alt="service.name" class="w-full h-full object-cover" />
              <Store v-else class="h-10 w-10 text-muted-foreground/50" />
            </div>
            
            <div class="flex-1 min-w-0">
              <div class="font-medium truncate">{{ service.name }}</div>
              <div class="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin class="h-3 w-3" />
                {{ service.address }}
              </div>
              <div class="flex justify-between items-center mt-2">
                <div class="flex items-center gap-1">
                  <Star class="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  <span class="text-sm">{{ service.rating }}</span>
                </div>
                <span class="text-xs text-primary">{{ formatDistance(service.distance) }}</span>
              </div>
              <div v-if="service.price" class="mt-2">
                <span class="text-xs text-muted-foreground">{{ serviceType === 'foster' ? '寄养费用' : '诊疗费用' }}</span>
                <span class="text-lg font-semibold text-red-500 ml-2">¥{{ service.price }}</span>
                <span class="text-xs text-muted-foreground">/天</span>
              </div>
              <div class="flex flex-wrap gap-1 mt-2">
                <Badge v-for="tag in service.tags" :key="tag" variant="secondary" class="text-xs">
                  {{ tag }}
                </Badge>
              </div>
            </div>
          </div>
        </div>
        
        <div v-else class="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Store class="h-12 w-12 mb-2 text-muted-foreground/50" />
          <p>暂无服务信息</p>
        </div>
      </div>
      
      <div class="flex-1 rounded-lg overflow-hidden">
        <MapDisplay
          ref="mapRef"
          :center="mapCenter"
          :zoom="13"
          :markers="mapMarkers"
          :show-search="false"
          @marker-click="handleMarkerClick"
        />
      </div>
    </div>
    
    <Dialog :open="drawerVisible" @update:open="drawerVisible = $event">
      <DialogContent class="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ selectedService?.name }}</DialogTitle>
        </DialogHeader>
        <div v-if="selectedService" class="space-y-6">
          <div>
            <h4 class="font-medium mb-3 pb-2 border-b">基本信息</h4>
            <div class="space-y-3">
              <div class="flex items-center gap-2 text-sm">
                <MapPin class="h-4 w-4 text-primary" />
                {{ selectedService.address }}
              </div>
              <div class="flex items-center gap-2 text-sm">
                <Phone class="h-4 w-4 text-primary" />
                {{ selectedService.phone }}
              </div>
              <div class="flex items-center gap-2 text-sm">
                <Clock class="h-4 w-4 text-primary" />
                {{ selectedService.businessHours }}
              </div>
            </div>
          </div>
          
          <div>
            <h4 class="font-medium mb-3 pb-2 border-b">服务项目</h4>
            <div class="flex flex-wrap gap-2">
              <Badge v-for="item in selectedService.serviceItems" :key="item">
                {{ item }}
              </Badge>
            </div>
          </div>
          
          <div>
            <h4 class="font-medium mb-3 pb-2 border-b">设施环境</h4>
            <div class="flex flex-wrap gap-2">
              <img
                v-for="(img, index) in selectedService.facilityImages"
                :key="index"
                :src="img"
                class="w-[100px] h-[100px] rounded object-cover cursor-pointer"
                @click="previewImage(img)"
              />
            </div>
          </div>
          
          <div>
            <h4 class="font-medium mb-3 pb-2 border-b">用户评价</h4>
            <div class="space-y-3">
              <div 
                v-for="review in selectedService.reviews" 
                :key="review.id"
                class="p-3 bg-muted rounded-lg"
              >
                <div class="flex items-center gap-3 mb-2">
                  <Avatar class="h-8 w-8">
                    <img v-if="review.userAvatar" :src="review.userAvatar" />
                    <span v-else class="text-xs">{{ review.userName?.charAt(0) }}</span>
                  </Avatar>
                  <div>
                    <div class="text-sm font-medium">{{ review.userName }}</div>
                    <div class="flex items-center gap-1">
                      <Star v-for="i in 5" :key="i" class="h-3 w-3" :class="i <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-muted'" />
                    </div>
                  </div>
                </div>
                <div class="text-sm text-muted-foreground">{{ review.content }}</div>
                <div class="text-xs text-muted-foreground mt-2">{{ review.createTime }}</div>
              </div>
            </div>
          </div>
          
          <div class="flex gap-3 pt-4 border-t">
            <Button @click="navigateToService">
              <Navigation class="h-4 w-4 mr-1" />
              导航前往
            </Button>
            <Button variant="outline" @click="callService">
              <Phone class="h-4 w-4 mr-1" />
              联系商家
            </Button>
            <Button v-if="serviceType === 'foster'" variant="secondary" @click="bookService">
              <Calendar class="h-4 w-4 mr-1" />
              预约寄养
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, Loader2, Store, MapPin, Star, Phone, Clock, Navigation, Calendar } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import MapDisplay from './MapDisplay.vue'
import { searchPlaces } from '@/api/map'

interface Service {
  id: string
  name: string
  address: string
  longitude: number
  latitude: number
  phone: string
  image?: string
  rating: number
  distance: number
  price?: number
  tags: string[]
  businessHours: string
  serviceItems: string[]
  facilityImages: string[]
  reviews: any[]
}

const serviceType = ref('foster')
const searchKeyword = ref('')
const sortBy = ref('distance')
const services = ref<Service[]>([])
const selectedService = ref<Service | null>(null)
const loading = ref(false)
const drawerVisible = ref(false)
const mapRef = ref()

const mapCenter = computed(() => {
  if (selectedService.value) {
    return {
      lng: selectedService.value.longitude,
      lat: selectedService.value.latitude
    }
  }
  return { lng: 116.397428, lat: 39.90923 }
})

const mapMarkers = computed(() => {
  return services.value.map(service => ({
    id: service.id,
    name: service.name,
    lng: service.longitude,
    lat: service.latitude
  }))
})

const handleServiceTypeChange = (type: string) => {
  serviceType.value = type
  searchKeyword.value = ''
  loadServices()
}

const handleSearch = () => {
  loadServices()
}

const handleSortChange = () => {
  sortServices()
}

const loadServices = async () => {
  loading.value = true
  
  try {
    const keywords = serviceType.value === 'foster' ? '宠物寄养' : '宠物医院'
    const results = await searchPlaces({
      keywords: searchKeyword.value || keywords,
      longitude: 116.397428,
      latitude: 39.90923,
      radius: 5000,
      pageSize: 20
    })
    
    services.value = results.map((place: any) => ({
      id: place.id,
      name: place.name,
      address: place.address,
      longitude: place.longitude,
      latitude: place.latitude,
      phone: place.tel || '暂无电话',
      image: '',
      rating: parseFloat(place.rating) || 4.5,
      distance: place.distance || 0,
      price: serviceType.value === 'foster' ? 50 + Math.random() * 100 : undefined,
      tags: serviceType.value === 'foster' 
        ? ['24小时看护', '独立空间', '专业喂养'] 
        : ['专业诊疗', '疫苗接种', '急诊服务'],
      businessHours: '09:00-21:00',
      serviceItems: serviceType.value === 'foster'
        ? ['日托', '寄养', '美容', '训练']
        : ['诊疗', '疫苗', '手术', '体检'],
      facilityImages: [],
      reviews: []
    }))
    
    sortServices()
  } catch (error) {
    console.error('加载服务失败:', error)
    toast.error('加载服务失败')
  } finally {
    loading.value = false
  }
}

const sortServices = () => {
  if (sortBy.value === 'distance') {
    services.value.sort((a, b) => a.distance - b.distance)
  } else if (sortBy.value === 'rating') {
    services.value.sort((a, b) => b.rating - a.rating)
  } else if (sortBy.value === 'price') {
    services.value.sort((a, b) => (a.price || 0) - (b.price || 0))
  }
}

const selectService = (service: Service) => {
  selectedService.value = service
  drawerVisible.value = true
  
  if (mapRef.value && mapRef.value.mapInstance) {
    const map = mapRef.value.mapInstance
    if (map.setCenter) {
      map.setCenter([service.longitude, service.latitude])
      map.setZoom(16)
    }
  }
}

const handleMarkerClick = (marker: any) => {
  const service = services.value.find(s => s.id === marker.id)
  if (service) {
    selectService(service)
  }
}

const navigateToService = () => {
  if (!selectedService.value) return
  
  const url = `https://uri.amap.com/marker?position=${selectedService.value.longitude},${selectedService.value.latitude}&name=${encodeURIComponent(selectedService.value.name)}`
  window.open(url, '_blank')
}

const callService = () => {
  if (selectedService.value && selectedService.value.phone) {
    window.location.href = `tel:${selectedService.value.phone}`
  }
}

const bookService = () => {
  toast.info('预约功能开发中')
}

const previewImage = (img: string) => {
  window.open(img, '_blank')
}

const formatDistance = (distance: number) => {
  if (!distance) return ''
  if (distance < 1000) {
    return `${distance.toFixed(0)}米`
  } else {
    return `${(distance / 1000).toFixed(1)}公里`
  }
}

onMounted(() => {
  loadServices()
})
</script>
