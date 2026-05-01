<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { getMerchantDetailById, updateMerchantStatus, type MerchantDetail } from '@/api/admin'
import { ArrowLeft, Check, X, Eye, Package, Ticket } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const merchantDetail = ref<MerchantDetail | null>(null)

const merchantId = () => Number(route.params.id)

const fetchMerchantDetail = async () => {
  if (!merchantId()) return
  loading.value = true
  try {
    const response = await fetch(`/api/admin/merchants/${merchantId()}`)
    if (!response.ok) throw new Error('获取店铺详情失败')
    const merchant = await response.json()
    merchantDetail.value = {
      id: merchant.id,
      name: merchant.name,
      contactPerson: merchant.contactPerson,
      phone: merchant.phone,
      address: merchant.address,
      status: merchant.status,
      createTime: merchant.createdAt ? new Date(merchant.createdAt).toLocaleString('zh-CN') : '',
      serviceCount: 0,
      productCount: 0,
      orderCount: 0,
      rating: '-' 
    }
  } catch (error) {
    toast.error('获取店铺详情失败')
    console.error('Error fetching merchant detail:', error)
  } finally {
    loading.value = false
  }
}

const handleDisableMerchant = async () => {
  try {
    if (!confirm(`确定要禁用店铺 "${merchantDetail.value?.name}" 吗？`)) return
    const response = await fetch(`/api/admin/merchants/${merchantId()}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: 'disabled' })
    })
    if (!response.ok) throw new Error('操作失败')
    toast.success('店铺已禁用')
    fetchMerchantDetail()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error disabling merchant:', error)
  }
}

const handleEnableMerchant = async () => {
  try {
    if (!confirm(`确定要启用店铺 "${merchantDetail.value?.name}" 吗？`)) return
    const response = await fetch(`/api/admin/merchants/${merchantId()}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: 'approved' })
    })
    if (!response.ok) throw new Error('操作失败')
    toast.success('店铺已启用')
    fetchMerchantDetail()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error enabling merchant:', error)
  }
}

const handleViewServices = () => {
  router.push({ path: '/admin/services', query: { merchantId: String(merchantId()) } })
}

const handleViewProducts = () => {
  router.push({ path: '/admin/products', query: { merchantId: String(merchantId()) } })
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  fetchMerchantDetail()
})
</script>

<template>
  <div class="merchant-detail space-y-6 p-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/merchants" class="flex items-center hover:text-foreground transition-colors">
        商家管理
      </router-link>
      <span>/</span>
      <span class="text-foreground font-medium">
        店铺详情
      </span>
    </nav>

    <Card>
      <CardContent class="pt-6 pb-6">
        <Button variant="outline" @click="handleBack">
          <ArrowLeft class="h-4 w-4 mr-2" />
          返回
        </Button>
      </CardContent>
    </Card>

    <Card v-if="loading">
      <CardContent class="pt-6 pb-6 flex items-center justify-center min-h-[200px]">
        <div class="flex items-center gap-2">
          <div class="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span class="text-sm text-muted-foreground">加载中...</span>
        </div>
      </CardContent>
    </Card>

    <Card v-else-if="merchantDetail">
      <CardHeader class="pb-4">
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">店铺详情</CardTitle>
          <div class="flex gap-2">
            <Button
              v-if="merchantDetail?.status === 'approved'"
              variant="destructive"
              @click="handleDisableMerchant"
            >
              <X class="h-4 w-4 mr-2" />
              禁用店铺
            </Button>
            <Button
              v-else-if="merchantDetail?.status === 'disabled'"
              variant="default"
              class="bg-green-600 hover:bg-green-700"
              @click="handleEnableMerchant"
            >
              <Check class="h-4 w-4 mr-2" />
              启用店铺
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent class="space-y-6">
        <Card>
          <CardHeader class="pb-3">
            <CardTitle class="text-base">基本信息</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex items-center gap-6 mb-6">
              <img
                :src="merchantDetail.avatar || '/placeholder-merchant.png'"
                alt="Merchant avatar"
                class="h-20 w-20 rounded-lg object-cover border"
              />
              <div class="flex flex-col gap-2">
                <h2 class="text-xl font-semibold">{{ merchantDetail.name }}</h2>
                <Badge
                  v-if="merchantDetail.status === 'approved'"
                  variant="default"
                  class="w-fit bg-green-100 text-green-800 hover:bg-green-100"
                >
                  营业中
                </Badge>
                <Badge
                  v-else-if="merchantDetail.status === 'pending'"
                  variant="secondary"
                  class="w-fit bg-yellow-100 text-yellow-800 hover:bg-yellow-100"
                >
                  待审核
                </Badge>
                <Badge
                  v-else
                  variant="destructive"
                  class="w-fit"
                >
                  已禁用
                </Badge>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="flex flex-col">
                <span class="text-sm text-muted-foreground mb-1">店铺ID</span>
                <span class="text-sm font-medium">{{ merchantDetail.id }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-sm text-muted-foreground mb-1">店铺名称</span>
                <span class="text-sm font-medium">{{ merchantDetail.name }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-sm text-muted-foreground mb-1">联系人</span>
                <span class="text-sm">{{ merchantDetail.contactPerson || '-' }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-sm text-muted-foreground mb-1">联系电话</span>
                <span class="text-sm">{{ merchantDetail.phone || '-' }}</span>
              </div>
              <div class="flex flex-col col-span-2">
                <span class="text-sm text-muted-foreground mb-1">店铺地址</span>
                <span class="text-sm">{{ merchantDetail.address || '-' }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-sm text-muted-foreground mb-1">营业时间</span>
                <span class="text-sm">{{ (merchantDetail as any).businessHours || '-' }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-sm text-muted-foreground mb-1">创建时间</span>
                <span class="text-sm">{{ merchantDetail.createTime }}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="pb-3">
            <CardTitle class="text-base">店铺统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="grid grid-cols-4 gap-4">
              <div class="flex items-center gap-4 p-5 rounded-lg bg-muted">
                <Ticket class="h-8 w-8 text-blue-500 flex-shrink-0" />
                <div class="flex flex-col">
                  <div class="text-2xl font-bold text-foreground">{{ merchantDetail.serviceCount || 0 }}</div>
                  <div class="text-sm text-muted-foreground mt-1">服务数量</div>
                </div>
              </div>
              <div class="flex items-center gap-4 p-5 rounded-lg bg-muted">
                <Package class="h-8 w-8 text-green-500 flex-shrink-0" />
                <div class="flex flex-col">
                  <div class="text-2xl font-bold text-foreground">{{ merchantDetail.productCount || 0 }}</div>
                  <div class="text-sm text-muted-foreground mt-1">商品数量</div>
                </div>
              </div>
              <div class="flex items-center gap-4 p-5 rounded-lg bg-muted">
                <Eye class="h-8 w-8 text-orange-500 flex-shrink-0" />
                <div class="flex flex-col">
                  <div class="text-2xl font-bold text-foreground">{{ merchantDetail.orderCount || 0 }}</div>
                  <div class="text-sm text-muted-foreground mt-1">订单数量</div>
                </div>
              </div>
              <div class="flex items-center gap-4 p-5 rounded-lg bg-muted">
                <Check class="h-8 w-8 text-red-500 flex-shrink-0" />
                <div class="flex flex-col">
                  <div class="text-2xl font-bold text-foreground">{{ merchantDetail.rating || '-' }}</div>
                  <div class="text-sm text-muted-foreground mt-1">评分</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="pb-3">
            <CardTitle class="text-base">快捷操作</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex gap-4">
              <Button variant="default" @click="handleViewServices">
                <Ticket class="h-4 w-4 mr-2" />
                查看服务列表
              </Button>
              <Button variant="default" class="bg-green-600 hover:bg-green-700" @click="handleViewProducts">
                <Package class="h-4 w-4 mr-2" />
                查看商品列表
              </Button>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>

    <Card v-else>
      <CardContent class="pt-6 pb-6 flex items-center justify-center min-h-[200px]">
        <span class="text-muted-foreground">店铺不存在</span>
      </CardContent>
    </Card>
  </div>
</template>
