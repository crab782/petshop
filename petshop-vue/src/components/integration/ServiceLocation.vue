<template>
  <div class="service-location">
    <div class="service-header">
      <h3>{{ serviceType === 'foster' ? '宠物寄养' : '宠物医院' }}</h3>
      <el-radio-group v-model="serviceType" @change="handleServiceTypeChange">
        <el-radio-button value="foster">寄养服务</el-radio-button>
        <el-radio-button value="hospital">宠物医院</el-radio-button>
      </el-radio-group>
    </div>
    
    <div class="search-bar">
      <el-input
        v-model="searchKeyword"
        :placeholder="`搜索${serviceType === 'foster' ? '寄养' : '医院'}服务`"
        clearable
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
        <template #append>
          <el-button @click="handleSearch">搜索</el-button>
        </template>
      </el-input>
      
      <el-select
        v-model="sortBy"
        placeholder="排序方式"
        style="margin-left: 12px; width: 150px;"
        @change="handleSortChange"
      >
        <el-option label="距离优先" value="distance" />
        <el-option label="评分优先" value="rating" />
        <el-option label="价格优先" value="price" />
      </el-select>
    </div>
    
    <div class="service-content">
      <div class="service-list">
        <div v-if="loading" class="loading-state">
          <el-icon class="is-loading"><Loading /></el-icon>
          <span>加载中...</span>
        </div>
        
        <div v-else-if="services.length > 0" class="service-items">
          <div 
            v-for="service in services" 
            :key="service.id"
            class="service-item"
            :class="{ active: selectedService?.id === service.id }"
            @click="selectService(service)"
          >
            <div class="service-image">
              <img v-if="service.image" :src="service.image" :alt="service.name" />
              <el-icon v-else class="placeholder-icon"><Shop /></el-icon>
            </div>
            
            <div class="service-info">
              <div class="service-name">{{ service.name }}</div>
              <div class="service-address">
                <el-icon><Location /></el-icon>
                {{ service.address }}
              </div>
              <div class="service-meta">
                <el-rate 
                  v-model="service.rating" 
                  disabled 
                  show-score 
                  text-color="#ff9900"
                  score-template="{value}分"
                />
                <span class="distance">{{ formatDistance(service.distance) }}</span>
              </div>
              <div v-if="service.price" class="service-price">
                <span class="price-label">{{ serviceType === 'foster' ? '寄养费用' : '诊疗费用' }}</span>
                <span class="price-value">¥{{ service.price }}</span>
                <span class="price-unit">/天</span>
              </div>
              <div class="service-tags">
                <el-tag 
                  v-for="tag in service.tags" 
                  :key="tag"
                  size="small"
                  style="margin-right: 4px;"
                >
                  {{ tag }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
        
        <el-empty v-else description="暂无服务信息" />
      </div>
      
      <div class="service-map">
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
    
    <el-drawer
      v-model="drawerVisible"
      :title="selectedService?.name"
      direction="rtl"
      size="500px"
    >
      <div v-if="selectedService" class="service-detail">
        <div class="detail-section">
          <h4>基本信息</h4>
          <div class="info-item">
            <el-icon><Location /></el-icon>
            <span>{{ selectedService.address }}</span>
          </div>
          <div class="info-item">
            <el-icon><Phone /></el-icon>
            <span>{{ selectedService.phone }}</span>
          </div>
          <div class="info-item">
            <el-icon><Clock /></el-icon>
            <span>{{ selectedService.businessHours }}</span>
          </div>
        </div>
        
        <div class="detail-section">
          <h4>服务项目</h4>
          <el-tag 
            v-for="item in selectedService.serviceItems" 
            :key="item"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ item }}
          </el-tag>
        </div>
        
        <div class="detail-section">
          <h4>设施环境</h4>
          <div class="facility-images">
            <el-image
              v-for="(img, index) in selectedService.facilityImages"
              :key="index"
              :src="img"
              :preview-src-list="selectedService.facilityImages"
              fit="cover"
              style="width: 100px; height: 100px; margin-right: 8px; border-radius: 4px;"
            />
          </div>
        </div>
        
        <div class="detail-section">
          <h4>用户评价</h4>
          <div class="review-list">
            <div 
              v-for="review in selectedService.reviews" 
              :key="review.id"
              class="review-item"
            >
              <div class="review-header">
                <el-avatar :size="32" :src="review.userAvatar" />
                <div class="review-user">
                  <div class="user-name">{{ review.userName }}</div>
                  <el-rate v-model="review.rating" disabled size="small" />
                </div>
              </div>
              <div class="review-content">{{ review.content }}</div>
              <div class="review-time">{{ review.createTime }}</div>
            </div>
          </div>
        </div>
        
        <div class="detail-actions">
          <el-button type="primary" @click="navigateToService">
            <el-icon><Position /></el-icon>
            导航前往
          </el-button>
          <el-button @click="callService">
            <el-icon><Phone /></el-icon>
            联系商家
          </el-button>
          <el-button v-if="serviceType === 'foster'" type="success" @click="bookService">
            <el-icon><Calendar /></el-icon>
            预约寄养
          </el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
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

const handleServiceTypeChange = () => {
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
    ElMessage.error('加载服务失败')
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
  ElMessage.info('预约功能开发中')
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

<style scoped lang="scss">
.service-location {
  .service-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h3 {
      margin: 0;
      font-size: 20px;
      color: #333;
    }
  }
  
  .search-bar {
    display: flex;
    margin-bottom: 20px;
  }
  
  .service-content {
    display: flex;
    gap: 20px;
    min-height: 600px;
    
    .service-list {
      flex: 0 0 400px;
      background: white;
      border-radius: 8px;
      padding: 16px;
      overflow-y: auto;
      max-height: 600px;
      
      .loading-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 60px;
        color: #999;
        
        .el-icon {
          font-size: 32px;
          margin-bottom: 12px;
        }
      }
      
      .service-items {
        .service-item {
          display: flex;
          gap: 12px;
          padding: 12px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s;
          border: 1px solid transparent;
          margin-bottom: 12px;
          
          &:hover {
            background-color: #f5f7fa;
          }
          
          &.active {
            background-color: #ecf5ff;
            border-color: #409eff;
          }
          
          .service-image {
            width: 100px;
            height: 100px;
            border-radius: 8px;
            overflow: hidden;
            background: #f0f0f0;
            display: flex;
            align-items: center;
            justify-content: center;
            
            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }
            
            .placeholder-icon {
              font-size: 40px;
              color: #ccc;
            }
          }
          
          .service-info {
            flex: 1;
            
            .service-name {
              font-size: 16px;
              font-weight: 500;
              color: #333;
              margin-bottom: 8px;
            }
            
            .service-address {
              font-size: 12px;
              color: #999;
              margin-bottom: 8px;
              display: flex;
              align-items: center;
              gap: 4px;
            }
            
            .service-meta {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 8px;
              
              .distance {
                font-size: 12px;
                color: #409eff;
              }
            }
            
            .service-price {
              margin-bottom: 8px;
              
              .price-label {
                font-size: 12px;
                color: #999;
                margin-right: 8px;
              }
              
              .price-value {
                font-size: 18px;
                font-weight: 600;
                color: #ff6b6b;
              }
              
              .price-unit {
                font-size: 12px;
                color: #999;
              }
            }
            
            .service-tags {
              display: flex;
              flex-wrap: wrap;
            }
          }
        }
      }
    }
    
    .service-map {
      flex: 1;
      border-radius: 8px;
      overflow: hidden;
    }
  }
  
  .service-detail {
    .detail-section {
      margin-bottom: 24px;
      
      h4 {
        margin: 0 0 12px 0;
        font-size: 16px;
        color: #333;
        padding-bottom: 8px;
        border-bottom: 1px solid #f0f0f0;
      }
      
      .info-item {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        font-size: 14px;
        color: #666;
        
        .el-icon {
          color: #409eff;
        }
      }
      
      .facility-images {
        display: flex;
        flex-wrap: wrap;
      }
      
      .review-list {
        .review-item {
          padding: 12px;
          background: #f5f7fa;
          border-radius: 8px;
          margin-bottom: 12px;
          
          .review-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 8px;
            
            .review-user {
              .user-name {
                font-size: 14px;
                font-weight: 500;
                color: #333;
                margin-bottom: 4px;
              }
            }
          }
          
          .review-content {
            font-size: 14px;
            color: #666;
            line-height: 1.6;
            margin-bottom: 8px;
          }
          
          .review-time {
            font-size: 12px;
            color: #999;
          }
        }
      }
    }
    
    .detail-actions {
      display: flex;
      gap: 12px;
      padding-top: 16px;
      border-top: 1px solid #f0f0f0;
    }
  }
}
</style>
