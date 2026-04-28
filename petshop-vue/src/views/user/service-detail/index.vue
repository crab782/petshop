<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Star, Clock, User, MapPin, Phone, Calendar, Plus, MessageCircle, AlertTriangle, ChevronRight, ArrowLeft } from 'lucide-vue-next'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Avatar from '@/components/ui/avatar/Avatar.vue'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import Input from '@/components/ui/input/Input.vue'
import {
  getServiceById,
  getMerchantInfo,
  getMerchantReviews,
  getUserPets,
  createAppointment,
  addFavorite,
  removeFavorite,
  type Service,
  type MerchantInfo,
  type MerchantReview,
  type Pet
} from '@/api/user'

const serviceTypeLabels: Record<string, string> = {
  grooming: '美容洗护',
  medical: '医疗服务',
  boarding: '寄养服务',
  training: '训练服务',
  transportation: '出行服务',
  funeral: '殡葬服务',
  other: '其他服务'
}

const serviceTypeColors: Record<string, string> = {
  grooming: 'bg-green-100 text-green-700 border-green-200',
  medical: 'bg-blue-100 text-blue-700 border-blue-200',
  boarding: 'bg-amber-100 text-amber-700 border-amber-200',
  training: 'bg-gray-100 text-gray-700 border-gray-200',
  transportation: 'bg-red-100 text-red-700 border-red-200',
  funeral: 'bg-slate-100 text-slate-700 border-slate-200',
  other: 'bg-gray-100 text-gray-500 border-gray-200'
}

const getServiceTypeLabel = (type?: string) => {
  if (!type) return '其他服务'
  return serviceTypeLabels[type] || '其他服务'
}

const getServiceTypeColor = (type?: string) => {
  if (!type) return serviceTypeColors.other
  return serviceTypeColors[type] || serviceTypeColors.other
}

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const service = ref<Service | null>(null)
const merchant = ref<MerchantInfo | null>(null)
const reviews = ref<MerchantReview[]>([])
const pets = ref<Pet[]>([])
const activeTab = ref('description')

const selectedPetId = ref<number | null>(null)
const appointmentTime = ref<string>('')
const remark = ref('')
const submitting = ref(false)
const bookDialogVisible = ref(false)

const isFavorited = ref(false)
const favoriteLoading = ref(false)

const averageRating = computed(() => {
  if (reviews.value.length === 0) return 5
  const sum = reviews.value.reduce((acc, r) => acc + r.rating, 0)
  return (sum / reviews.value.length).toFixed(1)
})

const fetchService = async () => {
  const id = Number(route.params.id)
  loading.value = true
  try {
    if (isNaN(id)) {
      toast.error('无效的服务ID')
      loading.value = false
      return
    }

    const res = await getServiceById(id)
    service.value = res
    if (service.value?.merchantId) {
      await fetchMerchant(service.value.merchantId)
      await fetchReviews(service.value.merchantId)
    }
  } catch {
    toast.error('获取服务详情失败')
  } finally {
    loading.value = false
  }
}

const fetchMerchant = async (merchantId: number) => {
  try {
    const res = await getMerchantInfo(merchantId)
    merchant.value = res
    isFavorited.value = merchant.value?.isFavorited || false
  } catch {
    merchant.value = null
  }
}

const fetchReviews = async (merchantId: number) => {
  try {
    const res = await getMerchantReviews(merchantId)
    reviews.value = res || []
  } catch {
    reviews.value = []
  }
}

const fetchPets = async () => {
  try {
    const res = await getUserPets()
    pets.value = res || []
    if (pets.value.length > 0 && pets.value[0]) {
      selectedPetId.value = pets.value[0].id
    }
  } catch {
    pets.value = []
  }
}

const handleBook = () => {
  if (pets.value.length === 0) {
    toast.warning('请先添加宠物信息')
    router.push('/user/pets')
    return
  }
  bookDialogVisible.value = true
}

const handleSubmitAppointment = async () => {
  if (!selectedPetId.value) {
    toast.warning('请选择预约宠物')
    return
  }
  if (!appointmentTime.value) {
    toast.warning('请选择预约时间')
    return
  }
  if (!service.value) return

  submitting.value = true
  try {
    await createAppointment({
      serviceId: service.value.id,
      petId: selectedPetId.value,
      appointmentTime: appointmentTime.value,
      remark: remark.value
    })
    toast.success('预约成功')
    bookDialogVisible.value = false
    router.push('/user/book')
  } catch {
    toast.error('预约失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleToggleFavorite = async () => {
  if (!merchant.value) return
  favoriteLoading.value = true
  try {
    if (isFavorited.value) {
      await removeFavorite(merchant.value.id)
      isFavorited.value = false
      toast.success('已取消收藏')
    } else {
      await addFavorite(merchant.value.id)
      isFavorited.value = true
      toast.success('收藏成功')
    }
  } catch {
    toast.error('操作失败')
  } finally {
    favoriteLoading.value = false
  }
}

const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 8.64e7
}

const getStarArray = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating)
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  fetchService()
  fetchPets()
})
</script>

<template>
  <div class="max-w-[1200px] mx-auto">
    <nav class="flex items-center gap-2 text-sm text-gray-500 mb-5">
      <router-link to="/user/services" class="hover:text-primary">服务项目</router-link>
      <ChevronRight class="w-4 h-4" />
      <span class="text-gray-800">服务详情</span>
    </nav>

    <Card class="overflow-hidden">
      <CardContent class="p-5">
        <div v-if="loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="service" class="service-content">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div class="md:col-span-5">
              <div class="w-full h-[400px] rounded-lg overflow-hidden bg-gray-100">
                <div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
                  <span class="text-[120px]">🐾</span>
                </div>
              </div>
            </div>
            <div class="md:col-span-7">
              <div class="service-info">
                <div class="flex items-start justify-between gap-4 flex-wrap mb-4">
                  <h2 class="text-2xl font-bold text-gray-800 m-0 flex-1">{{ service.name }}</h2>
                  <Badge
                    v-if="service.serviceType"
                    :class="['px-3 py-1 text-sm font-medium', getServiceTypeColor(service.serviceType)]"
                  >
                    {{ getServiceTypeLabel(service.serviceType) }}
                  </Badge>
                </div>

                <div class="flex items-center gap-2 mb-4">
                  <div class="flex items-center gap-1">
                    <Star
                      v-for="(isFilled, index) in getStarArray(Math.round(Number(averageRating)))"
                      :key="index"
                      :class="['w-4 h-4', isFilled ? 'text-amber-400 fill-amber-400' : 'text-gray-300']"
                    />
                  </div>
                  <span class="text-sm text-gray-400">({{ reviews.length }}条评价)</span>
                </div>

                <div class="flex items-center gap-5 mb-4">
                  <span class="text-red-500 text-3xl font-bold">¥{{ service.price }}</span>
                  <span class="flex items-center gap-1 text-gray-600 text-sm">
                    <Clock class="w-4 h-4" />
                    {{ service.duration || 60 }}分钟
                  </span>
                </div>

                <div v-if="service.serviceType === 'boarding'" class="flex items-center gap-2 p-3 bg-gray-50 rounded-lg mb-4 text-amber-600 text-sm">
                  <span>床位容量：{{ service.availableCapacity }}/{{ service.maxCapacity }}</span>
                  <span class="text-gray-400 text-xs">（剩余 {{ service.availableCapacity }} 个床位）</span>
                </div>

                <div v-if="service.serviceType === 'transportation'" class="flex items-center gap-2 p-3 bg-gray-50 rounded-lg mb-4 text-blue-600 text-sm">
                  <MapPin class="w-4 h-4" />
                  <span>服务距离：{{ service.distance }}km</span>
                </div>

                <div v-if="service.requirements" class="flex items-center gap-2 p-3 bg-amber-50 border-l-4 border-amber-400 rounded mb-4 text-amber-600 text-sm">
                  <AlertTriangle class="w-4 h-4" />
                  <span>此服务有特殊要求，请查看详情</span>
                </div>

                <p class="text-gray-600 text-sm leading-relaxed mb-6">{{ service.description || '暂无描述' }}</p>

                <div class="flex gap-4">
                  <Button
                    size="lg"
                    @click="handleBook"
                    class="flex items-center gap-2"
                  >
                    <Calendar class="w-4 h-4" />
                    立即预约
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    :loading="favoriteLoading"
                    @click="handleToggleFavorite"
                    class="flex items-center gap-2"
                  >
                    <Star :class="['w-4 h-4', { 'fill-amber-400 text-amber-400': isFavorited }]" />
                    {{ isFavorited ? '已收藏' : '收藏' }}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="flex flex-col items-center justify-center py-20 text-gray-400">
          <p>服务不存在</p>
        </div>
      </CardContent>
    </Card>

    <Card v-if="merchant" class="mt-5">
      <CardHeader class="border-b">
        <div class="flex justify-between items-center">
          <span class="text-base font-medium text-gray-800">商家信息</span>
          <Button variant="link" @click="router.push(`/user/shop?id=${merchant.id}`)">
            查看店铺
          </Button>
        </div>
      </CardHeader>
      <CardContent class="p-5">
        <div class="flex gap-5">
          <div class="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0">
            <img v-if="merchant.logo" :src="merchant.logo" :alt="merchant.name" class="w-full h-full object-cover" />
            <User v-else class="w-10 h-10 text-gray-400" />
          </div>
          <div class="flex-1">
            <h3 class="text-lg font-medium text-gray-800 m-0 mb-3">{{ merchant.name }}</h3>
            <div class="flex flex-wrap gap-4 mb-3">
              <div class="flex items-center gap-2 text-sm text-gray-600">
                <Star class="w-4 h-4 text-gray-400" />
                <span>评分: {{ merchant.rating || averageRating }}</span>
              </div>
              <div v-if="merchant.address" class="flex items-center gap-2 text-sm text-gray-600">
                <MapPin class="w-4 h-4 text-gray-400" />
                <span>{{ merchant.address }}</span>
              </div>
              <div v-if="merchant.phone" class="flex items-center gap-2 text-sm text-gray-600">
                <Phone class="w-4 h-4 text-gray-400" />
                <span>{{ merchant.phone }}</span>
              </div>
            </div>
            <p v-if="merchant.description" class="text-sm text-gray-400 leading-relaxed m-0">
              {{ merchant.description }}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="mt-5">
      <CardContent class="p-0">
        <div class="border-b">
          <div class="flex">
            <button
              :class="['px-6 py-4 text-sm font-medium border-b-2 transition-colors', activeTab === 'description' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700']"
              @click="activeTab = 'description'"
            >
              服务介绍
            </button>
            <button
              :class="['px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2', activeTab === 'reviews' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700']"
              @click="activeTab = 'reviews'"
            >
              <MessageCircle class="w-4 h-4" />
              评价列表 ({{ reviews.length }})
            </button>
          </div>
        </div>

        <div v-if="activeTab === 'description'" class="p-5">
          <div class="mb-6">
            <h4 class="text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100">服务详情</h4>
            <p class="text-gray-600 text-sm leading-relaxed">{{ service?.description || '暂无服务介绍' }}</p>
          </div>

          <div v-if="service?.requirements" class="p-4 bg-amber-50 border-l-4 border-amber-400 rounded mb-6">
            <h4 class="text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100 flex items-center gap-2">
              <AlertTriangle class="w-4 h-4" />
              服务要求
            </h4>
            <div class="flex items-start gap-2 p-3 bg-amber-100 border border-amber-200 rounded text-amber-700 mb-3">
              <AlertTriangle class="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span class="text-sm">预约前请仔细阅读服务要求</span>
            </div>
            <p class="text-gray-600 text-sm leading-relaxed">{{ service.requirements }}</p>
          </div>

          <div v-if="service?.equipment" class="p-4 bg-blue-50 border-l-4 border-blue-400 rounded mb-6">
            <h4 class="text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100 flex items-center gap-2">
              <Plus class="w-4 h-4" />
              设备设施
            </h4>
            <div class="flex items-start gap-2 p-3 bg-blue-100 border border-blue-200 rounded text-blue-700 mb-3">
              <span class="text-sm">先进的设备设施确保服务质量</span>
            </div>
            <p class="text-gray-600 text-sm leading-relaxed">{{ service.equipment }}</p>
          </div>

          <div v-if="service?.serviceType === 'boarding'" class="p-4 bg-gray-50 border-l-4 border-gray-400 rounded mb-6">
            <h4 class="text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100 flex items-center gap-2">
              <span>🏠</span>
              寄养详情
            </h4>
            <div class="grid grid-cols-2 gap-4">
              <div class="p-3 bg-white border rounded">
                <span class="text-gray-400 text-sm">最大容量</span>
                <p class="text-gray-800 font-medium m-0">{{ service.maxCapacity }} 个床位</p>
              </div>
              <div class="p-3 bg-white border rounded">
                <span class="text-gray-400 text-sm">剩余床位</span>
                <p class="text-gray-800 font-medium m-0">{{ service.availableCapacity || 0 }} 个</p>
              </div>
              <div class="p-3 bg-white border rounded col-span-2">
                <span class="text-gray-400 text-sm">床位使用率</span>
                <p class="text-gray-800 font-medium m-0">{{ ((1 - (service.availableCapacity || 0) / (service.maxCapacity || 1)) * 100).toFixed(1) }}%</p>
              </div>
            </div>
          </div>

          <div v-if="service?.serviceType === 'transportation'" class="p-4 bg-red-50 border-l-4 border-red-400 rounded mb-6">
            <h4 class="text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100 flex items-center gap-2">
              <MapPin class="w-4 h-4" />
              出行详情
            </h4>
            <div class="grid grid-cols-2 gap-4">
              <div class="p-3 bg-white border rounded">
                <span class="text-gray-400 text-sm">服务距离</span>
                <p class="text-gray-800 font-medium m-0">{{ service.distance }} km</p>
              </div>
              <div class="p-3 bg-white border rounded">
                <span class="text-gray-400 text-sm">服务时间</span>
                <p class="text-gray-800 font-medium m-0">根据距离计算</p>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="p-5">
          <div v-if="reviews.length > 0">
            <div v-for="review in reviews" :key="review.id" class="py-4 border-b border-gray-100 last:border-b-0">
              <div class="flex justify-between items-start mb-3">
                <div class="flex items-center gap-3">
                  <Avatar class="bg-blue-500 text-white">
                    {{ review.userName?.charAt(0) || 'U' }}
                  </Avatar>
                  <div class="flex flex-col gap-1">
                    <span class="font-medium text-gray-800">{{ review.userName }}</span>
                    <div class="flex gap-0.5">
                      <Star
                        v-for="(isFilled, index) in getStarArray(review.rating)"
                        :key="index"
                        :class="['w-4 h-4', isFilled ? 'text-red-400 fill-red-400' : 'text-gray-300']"
                      />
                    </div>
                  </div>
                </div>
                <span class="text-xs text-gray-400">{{ formatDate(review.createTime) }}</span>
              </div>
              <p class="text-gray-600 text-sm leading-relaxed m-0 pl-13">{{ review.content }}</p>
            </div>
          </div>
          <div v-else class="flex flex-col items-center justify-center py-10 text-gray-400">
            <p>暂无评价</p>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="bookDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>预约服务</DialogTitle>
        </DialogHeader>
        <div class="py-4" v-if="service">
          <div class="bg-gray-50 rounded-lg p-4 mb-4">
            <div class="flex justify-between py-2">
              <span class="text-gray-400">服务名称：</span>
              <span class="font-medium text-gray-800">{{ service.name }}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-gray-400">服务价格：</span>
              <span class="text-red-500 text-lg font-bold">¥{{ service.price }}</span>
            </div>
          </div>

          <hr class="border-gray-200 mb-4" />

          <div class="space-y-4">
            <div>
              <label class="text-sm font-medium text-gray-700 mb-2 block">选择宠物 <span class="text-red-500">*</span></label>
              <Select v-model="selectedPetId" placeholder="请选择预约宠物">
                <SelectTrigger class="w-full">
                  <SelectValue placeholder="请选择预约宠物" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="pet in pets"
                    :key="pet.id"
                    :value="pet.id"
                  >
                    {{ pet.name }} ({{ pet.type }})
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label class="text-sm font-medium text-gray-700 mb-2 block">预约时间 <span class="text-red-500">*</span></label>
              <input
                type="datetime-local"
                v-model="appointmentTime"
                class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div>
              <label class="text-sm font-medium text-gray-700 mb-2 block">备注信息</label>
              <textarea
                v-model="remark"
                rows="3"
                maxlength="200"
                placeholder="如有特殊要求，请在此说明..."
                class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
              ></textarea>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="bookDialogVisible = false">取消</Button>
          <Button :loading="submitting" @click="handleSubmitAppointment">确认预约</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
@media (max-width: 768px) {
  .service-content .grid {
    gap: 1.5rem;
  }

  .service-info h2 {
    font-size: 1.25rem;
  }

  .flex.gap-5 {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .pl-13 {
    padding-left: 0;
  }
}
</style>
