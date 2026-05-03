<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import {
  User,
  Phone,
  MapPin,
  Clock,
  AlertTriangle,
  AlertCircle,
  Flame,
  ArrowLeft
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

interface UrgentTransfer {
  id: number
  title: string
  type: 'cat' | 'dog' | 'supplies' | 'other'
  breed?: string
  age?: number
  gender?: 'male' | 'female'
  originalPrice: number
  transferPrice: number
  image: string
  images?: string[]
  reason: string
  description: string
  condition?: string
  location: string
  contactPhone: string
  userId: number
  userName: string
  urgency: 'normal' | 'urgent' | 'very_urgent'
  status: 'available' | 'sold' | 'reserved'
  createdAt: string
  views?: number
  contactCount?: number
  detailedDescription?: string
  purchaseChannel?: string
  purchaseTime?: string
  warrantyInfo?: string
  deliveryMethod?: string
}

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const transfer = ref<UrgentTransfer | null>(null)
const contactLoading = ref(false)
const contactDialogVisible = ref(false)
const contactForm = ref({
  name: '',
  phone: '',
  message: ''
})

const canContact = computed(() => {
  return transfer.value?.status === 'available'
})

const getDiscountRate = computed(() => {
  if (!transfer.value || !transfer.value.originalPrice || !transfer.value.transferPrice) return 0
  const discount = ((transfer.value.originalPrice - transfer.value.transferPrice) / transfer.value.originalPrice) * 100
  return Math.round(discount)
})

const fetchTransfer = async () => {
  const id = Number(route.params.id)
  if (isNaN(id)) {
    toast.error('无效转让 ID')
    return
  }

  loading.value = true
  try {
    const res = await fetch(`/api/urgent-transfers/${id}`)
    const data = await res.json()
    transfer.value = data.data || data
  } catch {
    toast.error('获取转让详情失败')
  } finally {
    loading.value = false
  }
}

const handleContact = () => {
  if (!transfer.value) return
  
  if (!canContact.value) {
    toast.warning('该转让已结束')
    return
  }
  
  contactDialogVisible.value = true
}

const handleSubmitContact = async () => {
  if (!transfer.value) return

  if (!contactForm.value.phone.trim()) {
    toast.warning('请填写联系电话')
    return
  }

  contactLoading.value = true
  try {
    await fetch(`/api/urgent-transfers/${transfer.value.id}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contactForm.value)
    })
    toast.success('联系信息已发送，卖家会尽快与您联系')
    contactDialogVisible.value = false
    
    if (transfer.value.contactPhone) {
      window.location.href = `tel:${transfer.value.contactPhone}`
    }
  } catch {
    toast.error('发送失败')
  } finally {
    contactLoading.value = false
  }
}

const handleDirectCall = () => {
  if (!transfer.value?.contactPhone) {
    toast.warning('暂无联系方式')
    return
  }
  window.location.href = `tel:${transfer.value.contactPhone}`
}

const getTypeLabel = () => {
  if (!transfer.value) return ''
  const labels: Record<string, string> = {
    cat: '猫',
    dog: '狗',
    supplies: '宠物用品',
    other: '其他'
  }
  return labels[transfer.value.type] || transfer.value.type
}

const getTypeIcon = () => {
  if (!transfer.value) return '🐾'
  const icons: Record<string, string> = {
    cat: '🐱',
    dog: '🐶',
    supplies: '🛍️',
    other: '📦'
  }
  return icons[transfer.value.type] || '🐾'
}

const getUrgencyBadgeVariant = () => {
  if (!transfer.value) return 'secondary'
  const variants: Record<string, 'destructive' | 'warning' | 'secondary'> = {
    very_urgent: 'destructive',
    urgent: 'warning',
    normal: 'secondary'
  }
  return variants[transfer.value.urgency] || 'secondary'
}

const getUrgencyLabel = () => {
  if (!transfer.value) return ''
  const labels: Record<string, string> = {
    very_urgent: '非常紧急',
    urgent: '紧急',
    normal: '普通'
  }
  return labels[transfer.value.urgency] || transfer.value.urgency
}

const getStatusBadgeVariant = () => {
  if (!transfer.value) return 'secondary'
  const variants: Record<string, 'success' | 'secondary' | 'warning'> = {
    available: 'success',
    sold: 'secondary',
    reserved: 'warning'
  }
  return variants[transfer.value.status] || 'secondary'
}

const getStatusLabel = () => {
  if (!transfer.value) return ''
  const labels: Record<string, string> = {
    available: '可转让',
    sold: '已转让',
    reserved: '已预留'
  }
  return labels[transfer.value.status] || transfer.value.status
}

const getGenderLabel = () => {
  if (!transfer.value?.gender) return ''
  return transfer.value.gender === 'male' ? '公' : '母'
}

onMounted(() => {
  fetchTransfer()
})
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 py-6">
    <nav class="flex items-center gap-2 text-sm text-gray-500 mb-6">
      <button @click="router.push('/user/urgent-transfers')" class="hover:text-primary flex items-center gap-1">
        <ArrowLeft class="w-4 h-4" />
        紧急转让
      </button>
      <span>/</span>
      <span class="text-gray-900">转让详情</span>
    </nav>

    <div v-if="loading" class="flex justify-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>

    <div v-else-if="transfer" class="space-y-6">
      <Card>
        <CardContent class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <img
                :src="transfer.image || 'https://placeholder.com/400x400'"
                class="w-full h-80 object-cover rounded-lg"
                alt="转让图片"
              />
            </div>
            <div class="space-y-4">
              <div class="flex items-center gap-3 flex-wrap">
                <h2 class="text-2xl font-bold text-gray-900">
                  {{ transfer.title }}
                </h2>
                <Badge :variant="getUrgencyBadgeVariant()" class="text-base px-3 py-1">
                  {{ getUrgencyLabel() }}
                </Badge>
                <Badge
                  v-if="transfer.urgency === 'very_urgent'"
                  variant="destructive"
                  class="text-base px-3 py-1 animate-pulse"
                >
                  <Flame class="w-4 h-4 mr-1" />
                  急售
                </Badge>
              </div>

              <div class="flex items-center gap-4">
                <Badge :variant="getStatusBadgeVariant()" class="text-base px-3 py-1">
                  {{ getStatusLabel() }}
                </Badge>
                <span class="text-sm text-gray-500 flex items-center gap-1">
                  <Clock class="w-4 h-4" />
                  发布于：{{ new Date(transfer.createdAt).toLocaleDateString() }}
                </span>
              </div>

              <div class="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div class="flex flex-col gap-1">
                  <span class="text-sm text-gray-500">类型</span>
                  <span class="font-semibold text-gray-900">{{ getTypeLabel() }}</span>
                </div>
                <div v-if="transfer.breed" class="flex flex-col gap-1">
                  <span class="text-sm text-gray-500">品种</span>
                  <span class="font-semibold text-gray-900">{{ transfer.breed }}</span>
                </div>
                <div v-if="transfer.age" class="flex flex-col gap-1">
                  <span class="text-sm text-gray-500">年龄</span>
                  <span class="font-semibold text-gray-900">{{ transfer.age }}岁</span>
                </div>
                <div v-if="transfer.gender" class="flex flex-col gap-1">
                  <span class="text-sm text-gray-500">性别</span>
                  <span class="font-semibold text-gray-900">{{ getGenderLabel() }}</span>
                </div>
                <div class="flex flex-col gap-1">
                  <span class="text-sm text-gray-500">位置</span>
                  <span class="font-semibold text-gray-900">{{ transfer.location }}</span>
                </div>
              </div>

              <div class="bg-gradient-to-r from-red-500 to-orange-500 p-5 rounded-lg text-white">
                <div class="flex justify-between items-center mb-3">
                  <span class="text-white/90">原价</span>
                  <span class="text-xl line-through text-white/80">¥{{ transfer.originalPrice }}</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-white/90">转让价</span>
                  <div class="flex items-center gap-2">
                    <span class="text-3xl font-bold">¥{{ transfer.transferPrice }}</span>
                    <Badge v-if="getDiscountRate > 0" variant="destructive" class="text-base px-3 py-1">
                      省{{ getDiscountRate }}%
                    </Badge>
                  </div>
                </div>
              </div>

              <div class="bg-red-50 p-4 rounded-lg border-l-4 border-red-500">
                <h3 class="text-red-500 font-semibold mb-2 flex items-center gap-2">
                  <AlertTriangle class="w-5 h-5" />
                  转让原因
                </h3>
                <p class="text-gray-600 leading-relaxed">{{ transfer.reason }}</p>
              </div>

              <div class="flex gap-3">
                <Button
                  v-if="canContact"
                  size="lg"
                  class="flex-1"
                  @click="handleContact"
                >
                  立即联系
                </Button>
                <Button
                  v-else
                  size="lg"
                  class="flex-1"
                  disabled
                >
                  已结束
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  class="flex-1"
                  @click="handleDirectCall"
                >
                  <Phone class="w-4 h-4 mr-2" />
                  拨打电话
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <Tabs default-value="detail">
          <div class="px-6 pt-4">
            <TabsList class="grid w-full grid-cols-3">
              <TabsTrigger value="detail">详细描述</TabsTrigger>
              <TabsTrigger value="seller">卖家信息</TabsTrigger>
              <TabsTrigger value="notice">转让须知</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="detail" class="p-6 space-y-6">
            <div>
              <h3 class="text-lg font-semibold text-gray-900 mb-4">商品介绍</h3>
              <p class="text-gray-600 leading-relaxed whitespace-pre-wrap">{{ transfer?.detailedDescription || transfer?.description || '暂无详细介绍' }}</p>
            </div>

            <div v-if="transfer?.condition">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">新旧程度</h3>
              <p class="text-gray-600 leading-relaxed">{{ transfer.condition }}</p>
            </div>

            <div v-if="transfer?.purchaseTime">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">购买时间</h3>
              <p class="text-gray-600 leading-relaxed">{{ transfer.purchaseTime }}</p>
            </div>

            <div v-if="transfer?.purchaseChannel">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">购买渠道</h3>
              <p class="text-gray-600 leading-relaxed">{{ transfer.purchaseChannel }}</p>
            </div>

            <div v-if="transfer?.warrantyInfo">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">保修信息</h3>
              <p class="text-gray-600 leading-relaxed">{{ transfer.warrantyInfo }}</p>
            </div>

            <div v-if="transfer?.deliveryMethod">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">交付方式</h3>
              <p class="text-gray-600 leading-relaxed">{{ transfer.deliveryMethod }}</p>
            </div>
          </TabsContent>

          <TabsContent value="seller" class="p-6">
            <div class="space-y-6">
              <div class="flex items-center gap-5">
                <div class="w-15 h-15 rounded-full bg-primary/20 flex items-center justify-center">
                  <User class="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 class="text-lg font-semibold text-gray-900">{{ transfer?.userName || '未知用户' }}</h3>
                  <div class="flex gap-4 mt-2">
                    <div class="flex items-center gap-1 text-sm text-gray-500">
                      <User class="w-4 h-4" />
                      <span>ID: {{ transfer?.userId }}</span>
                    </div>
                    <div class="flex items-center gap-1 text-sm text-gray-500">
                      <MapPin class="w-4 h-4" />
                      <span>{{ transfer?.location }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="border-t pt-4">
                <h4 class="font-semibold text-gray-900 mb-3">联系方式</h4>
                <p v-if="transfer?.contactPhone" class="flex items-center gap-2 text-gray-600 text-lg">
                  <Phone class="w-5 h-5" />
                  {{ transfer.contactPhone }}
                </p>
                <p v-else class="text-gray-500">
                  请通过"立即联系"按钮获取联系方式
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="notice" class="p-6">
            <div class="space-y-6">
              <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div class="flex gap-3">
                  <AlertTriangle class="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 class="font-semibold text-yellow-800">交易安全提示</h4>
                    <p class="text-yellow-700 mt-1">请仔细核实商品信息，建议选择线下当面交易。如遇诈骗请立即报警。</p>
                  </div>
                </div>
              </div>

              <div class="space-y-4">
                <div>
                  <h4 class="font-semibold text-gray-900 mb-2">交易建议：</h4>
                  <ul class="list-disc pl-5 space-y-2 text-gray-600">
                    <li>优先选择公共场所当面交易</li>
                    <li>仔细检查商品质量和真伪</li>
                    <li>不要轻易提前支付定金或全款</li>
                    <li>保留好聊天记录和交易凭证</li>
                    <li>如发现虚假信息请及时举报</li>
                  </ul>
                </div>

                <div>
                  <h4 class="font-semibold text-gray-900 mb-2">注意事项：</h4>
                  <ul class="list-disc pl-5 space-y-2 text-gray-600">
                    <li>活体宠物请确认健康状况和疫苗接种情况</li>
                    <li>贵重物品建议携带专业人士协助验货</li>
                    <li>交易前确认商品与描述是否一致</li>
                    <li>协商好运输方式和费用承担</li>
                  </ul>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>

    <div v-else class="flex flex-col items-center justify-center py-20">
      <AlertCircle class="w-16 h-16 text-gray-300 mb-4" />
      <p class="text-gray-500">转让信息不存在</p>
    </div>

    <Dialog v-model:open="contactDialogVisible">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>联系卖家</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label for="contact-name">您的称呼</Label>
            <Input
              id="contact-name"
              v-model="contactForm.name"
              placeholder="请输入您的称呼"
              maxlength="20"
            />
          </div>
          <div class="space-y-2">
            <Label for="contact-phone">联系电话 <span class="text-red-500">*</span></Label>
            <Input
              id="contact-phone"
              v-model="contactForm.phone"
              placeholder="请输入您的联系电话"
              maxlength="20"
            />
          </div>
          <div class="space-y-2">
            <Label for="contact-message">留言</Label>
            <Input
              id="contact-message"
              v-model="contactForm.message"
              placeholder="请输入您想咨询的问题"
              maxlength="500"
            />
          </div>
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div class="flex gap-2">
              <AlertCircle class="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p class="text-sm text-blue-800 font-medium">温馨提示</p>
                <p class="text-sm text-blue-700 mt-1">提交后您将看到卖家的联系方式，同时卖家也会收到您的联系信息。</p>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="contactDialogVisible = false">取消</Button>
          <Button :loading="contactLoading" @click="handleSubmitContact">
            提交并查看联系方式
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
