<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { Store, Clock, Info, AlertTriangle } from 'lucide-vue-next'
import { useAsync } from '@/composables'
import {
  getMerchantShopStatus,
  updateMerchantShopStatus,
  type MerchantShopStatus
} from '@/api/merchant'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import Alert from '@/components/ui/alert/Alert.vue'
import AlertDescription from '@/components/ui/alert/AlertDescription.vue'
import AlertTitle from '@/components/ui/alert/AlertTitle.vue'

const statusDescription = ref('')

const shopStatusAsync = useAsync<MerchantShopStatus>(async () => {
  try {
    const result = await getMerchantShopStatus()
    return result
  } catch (error) {
    toast.error('获取店铺状态失败')
    return {
      isOpen: false,
      status: 'closed',
      statusDescription: '',
      lastStatusChange: new Date().toISOString()
    }
  }
})

const loading = computed(() => shopStatusAsync.loading.value)
const shopStatus = computed(() => shopStatusAsync.data.value)

const fetchShopStatus = async () => {
  const result = await shopStatusAsync.execute()
  if (result) {
    statusDescription.value = result.statusDescription || ''
  }
}

const handleToggleStatus = async () => {
  if (!shopStatus.value) return

  const newStatus = shopStatus.value.isOpen ? 'closed' : 'open'
  const actionText = shopStatus.value.isOpen ? '关闭店铺' : '开启店铺'

  if (!confirm(`确定要${actionText}吗？${shopStatus.value.isOpen ? '关闭后顾客将无法下单' : '开启后顾客可以正常下单'}`)) {
    return
  }

  try {
    await updateMerchantShopStatus({
      isOpen: !shopStatus.value.isOpen,
      status: newStatus,
      statusDescription: statusDescription.value
    })

    toast.success(`${actionText}成功`)
    await fetchShopStatus()
  } catch (error: any) {
    toast.error('操作失败，请稍后重试')
  }
}

const handleSetPauseStatus = async () => {
  if (!shopStatus.value) return

  if (!confirm('确定要暂停营业吗？暂停营业期间顾客将无法下单，但店铺信息仍然可见。')) {
    return
  }

  try {
    await updateMerchantShopStatus({
      isOpen: false,
      status: 'paused',
      statusDescription: statusDescription.value
    })

    toast.success('已暂停营业')
    await fetchShopStatus()
  } catch (error: any) {
    toast.error('操作失败，请稍后重试')
  }
}

const handleSaveDescription = async () => {
  try {
    await updateMerchantShopStatus({
      isOpen: shopStatus.value?.isOpen || false,
      status: shopStatus.value?.status || 'closed',
      statusDescription: statusDescription.value
    })

    toast.success('状态说明保存成功')
  } catch (error) {
    toast.error('保存失败，请稍后重试')
  }
}

const getStatusTagType = (status: string) => {
  const statusMap: Record<string, any> = {
    open: 'success',
    closed: 'secondary',
    paused: 'warning'
  }
  return statusMap[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    open: '营业中',
    closed: '已关闭',
    paused: '暂停营业'
  }
  return statusMap[status] || status
}

const getStatusTip = (status: string) => {
  const tipMap: Record<string, string> = {
    open: '店铺正在营业中，顾客可以正常下单',
    closed: '店铺已关闭，顾客无法下单',
    paused: '店铺暂停营业，顾客无法下单但店铺信息可见'
  }
  return tipMap[status] || ''
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchShopStatus()
})
</script>

<template>
  <div class="shop-status p-6 space-y-6">
    <div class="page-header">
      <h2 class="text-2xl font-semibold">店铺状态管理</h2>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Store class="h-5 w-5" />
            当前状态
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex items-center justify-center py-12">
            <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
          <div v-else class="space-y-6">
            <div class="flex items-center gap-6">
              <div
                class="w-[120px] h-[120px] rounded-full flex items-center justify-center transition-all"
                :class="shopStatus?.isOpen ? 'bg-blue-50 text-green-600' : 'bg-gray-100 text-gray-400'"
              >
                <Store class="h-[60px] w-[60px]" />
              </div>
              <div class="flex-1 space-y-3">
                <div>
                  <Badge :variant="getStatusTagType(shopStatus?.status || 'closed')" class="text-base px-4 py-1">
                    {{ getStatusText(shopStatus?.status || 'closed') }}
                  </Badge>
                </div>
                <div class="text-muted-foreground">
                  {{ shopStatus?.statusDescription || '暂无状态说明' }}
                </div>
                <div class="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock class="h-4 w-4" />
                  <span>上次状态变更：{{ formatDate(shopStatus?.lastStatusChange || '') }}</span>
                </div>
              </div>
            </div>

            <div class="border-t pt-6">
              <div class="flex gap-3 justify-center">
                <Button
                  v-if="shopStatus?.isOpen"
                  variant="destructive"
                  size="lg"
                  :disabled="loading"
                  @click="handleToggleStatus"
                >
                  关闭店铺
                </Button>
                <Button
                  v-else
                  variant="default"
                  size="lg"
                  :disabled="loading"
                  @click="handleToggleStatus"
                >
                  开启店铺
                </Button>
                <Button
                  v-if="shopStatus?.status !== 'paused'"
                  variant="outline"
                  size="lg"
                  :disabled="loading"
                  @click="handleSetPauseStatus"
                >
                  暂停营业
                </Button>
                <Button
                  v-else
                  variant="secondary"
                  size="lg"
                  :disabled="loading"
                  @click="handleToggleStatus"
                >
                  恢复营业
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Info class="h-5 w-5" />
            状态说明
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex items-center justify-center py-12">
            <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
          <div v-else class="space-y-4">
            <textarea
              v-model="statusDescription"
              :disabled="loading"
              class="flex min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入状态说明，如：休息中、临时有事等"
              maxlength="200"
            />
            <div class="flex justify-end">
              <Button :disabled="loading" @click="handleSaveDescription">
                保存说明
              </Button>
            </div>

            <div class="border-t pt-4">
              <Alert>
                <Info class="h-4 w-4" />
                <AlertTitle>状态说明提示</AlertTitle>
                <AlertDescription>
                  <p class="mb-2">状态说明会在以下场景展示：</p>
                  <ul class="list-disc list-inside space-y-1 text-sm">
                    <li>店铺首页状态提示</li>
                    <li>用户下单前的提醒</li>
                    <li>系统通知中</li>
                  </ul>
                </AlertDescription>
              </Alert>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <AlertTriangle class="h-5 w-5" />
          状态说明
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex items-center justify-center py-12">
          <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>
        <div v-else class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="border rounded-lg p-4">
              <div class="flex items-center gap-2 mb-2">
                <Badge variant="success">营业中</Badge>
              </div>
              <p class="text-sm text-muted-foreground">{{ getStatusTip('open') }}</p>
            </div>
            <div class="border rounded-lg p-4">
              <div class="flex items-center gap-2 mb-2">
                <Badge variant="secondary">已关闭</Badge>
              </div>
              <p class="text-sm text-muted-foreground">{{ getStatusTip('closed') }}</p>
            </div>
            <div class="border rounded-lg p-4">
              <div class="flex items-center gap-2 mb-2">
                <Badge variant="warning">暂停营业</Badge>
              </div>
              <p class="text-sm text-muted-foreground">{{ getStatusTip('paused') }}</p>
            </div>
          </div>

          <div class="border-t pt-6">
            <h4 class="font-semibold mb-3">注意事项：</h4>
            <ul class="list-disc list-inside space-y-2 text-sm text-muted-foreground">
              <li>关闭店铺后，顾客将无法在首页和列表页找到您的店铺</li>
              <li>暂停营业期间，店铺信息仍然可见，但无法下单</li>
              <li>状态变更会立即生效，请谨慎操作</li>
              <li>建议在非营业时间关闭店铺，避免顾客投诉</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
