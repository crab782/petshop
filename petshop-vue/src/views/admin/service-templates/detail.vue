<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Edit, Copy, Eye, Trash2, Store, Stethoscope, GraduationCap, Home, Camera, HelpCircle } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  getServiceTemplateDetail,
  getServiceTemplateUsageStats,
  deleteServiceTemplate,
  toggleServiceTemplate,
  copyServiceTemplate
} from '@/api/serviceTemplate'
import type { Component } from 'vue'

interface ServiceItem {
  name: string
  description: string
  price: number
  duration: number
  sort: number
}

interface TemplateData {
  id: number | string
  name: string
  description: string
  category: string
  status: 'enabled' | 'disabled'
  serviceItems: ServiceItem[]
  serviceItemCount: number
  usageCount: number
  createdAt: string
  updatedAt: string
}

interface UsageStats {
  usageCount: number
  serviceCount: number
  merchantCount: number
  lastUsedAt: string
  merchants: Array<{
    merchantName: string
    serviceCount: number
    appliedAt: string
  }>
}

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const previewVisible = ref(false)

const templateData = reactive<TemplateData>({
  id: '',
  name: '',
  description: '',
  category: '',
  status: 'enabled',
  serviceItems: [],
  serviceItemCount: 0,
  usageCount: 0,
  createdAt: '',
  updatedAt: ''
})

const usageStats = reactive<UsageStats>({
  usageCount: 0,
  serviceCount: 0,
  merchantCount: 0,
  lastUsedAt: '',
  merchants: []
})

const totalDuration = computed(() => {
  return templateData.serviceItems.reduce((sum, item) => sum + item.duration, 0)
})

const totalPrice = computed(() => {
  return templateData.serviceItems.reduce((sum, item) => sum + item.price, 0)
})

const categoryMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'; icon: Component; color: string }> = {
  grooming: { label: '宠物美容', variant: 'default', icon: Store, color: '#3b82f6' },
  medical: { label: '宠物医疗', variant: 'destructive', icon: Stethoscope, color: '#ef4444' },
  training: { label: '宠物训练', variant: 'warning', icon: GraduationCap, color: '#f59e0b' },
  boarding: { label: '宠物寄养', variant: 'secondary', icon: Home, color: '#6b7280' },
  photography: { label: '宠物摄影', variant: 'success', icon: Camera, color: '#22c55e' },
  other: { label: '其他', variant: 'outline', icon: HelpCircle, color: '#6b7280' }
}

const getCategoryLabel = (category: string): string => {
  return categoryMap[category]?.label || category
}

const getCategoryVariant = (category: string): 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' => {
  return categoryMap[category]?.variant || 'outline'
}

const getCategoryIcon = (category: string): Component => {
  return categoryMap[category]?.icon || HelpCircle
}

const getCategoryColor = (category: string): string => {
  return categoryMap[category]?.color || '#6b7280'
}

const formatDate = (dateString: string): string => {
  if (!dateString) return '暂无数据'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatRelativeTime = (dateString: string): string => {
  if (!dateString) return '暂无数据'
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days === 0) return '今天'
  if (days === 1) return '1 天前'
  if (days < 7) return `${days}天前`
  if (days < 30) return `${Math.floor(days / 7)}周前`
  if (days < 365) return `${Math.floor(days / 30)}月前`
  return `${Math.floor(days / 365)}年前`
}

const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours > 0) {
    return `${hours}小时${mins}分钟`
  }
  return `${mins}分钟`
}

const loadTemplateDetail = async () => {
  loading.value = true
  try {
    const res = await getServiceTemplateDetail(route.query.id)
    const data = res.data
    
    Object.assign(templateData, data)
  } catch (error) {
    toast.error('加载模板详情失败')
  } finally {
    loading.value = false
  }
}

const loadUsageStats = async () => {
  try {
    const res = await getServiceTemplateUsageStats(route.query.id)
    const data = res.data
    Object.assign(usageStats, data)
  } catch (error) {
    console.error('加载使用统计失败', error)
  }
}

const handleBack = () => {
  router.back()
}

const handleEditTemplate = () => {
  router.push(`/admin/service-templates/edit?id=${templateData.id}`)
}

const handleCopyTemplate = async () => {
  if (!confirm('确定要复制该模板吗？')) return
  
  try {
    await copyServiceTemplate(templateData.id)
    toast.success('复制成功')
  } catch (error: any) {
    toast.error('复制失败')
  }
}

const handlePreview = () => {
  previewVisible.value = true
}

const handleToggleStatus = async () => {
  const newStatus = templateData.status === 'enabled' ? 'disabled' : 'enabled'
  const action = newStatus === 'enabled' ? '启用' : '禁用'
  
  if (!confirm(`确定要${action}该模板吗？`)) return
  
  try {
    await toggleServiceTemplate(templateData.id, { status: newStatus })
    templateData.status = newStatus
    toast.success(`${action}成功`)
  } catch (error: any) {
    toast.error(`${action}失败`)
  }
}

const handleDelete = async () => {
  if (!confirm('确定要删除该模板吗？此操作不可恢复！')) return
  
  try {
    await deleteServiceTemplate(templateData.id)
    toast.success('删除成功')
    router.push('/admin/service-templates')
  } catch (error: any) {
    toast.error('删除失败')
  }
}

onMounted(() => {
  if (route.query.id) {
    loadTemplateDetail()
    loadUsageStats()
  } else {
    toast.error('模板 ID 不能为空')
    router.back()
  }
})
</script>

<template>
  <div class="p-6">
    <div class="flex items-center gap-4 mb-6">
      <Button variant="ghost" @click="handleBack">
        <ArrowLeft class="h-4 w-4 mr-2" />
        返回
      </Button>
      <h2 class="text-xl font-semibold">服务模板详情</h2>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div class="flex justify-between items-center">
              <CardTitle>基本信息</CardTitle>
              <Badge :variant="templateData.status === 'enabled' ? 'success' : 'secondary'">
                {{ templateData.status === 'enabled' ? '已启用' : '已禁用' }}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-1">
                <span class="text-sm text-muted-foreground">模板 ID</span>
                <div class="font-medium">{{ templateData.id }}</div>
              </div>
              <div class="space-y-1">
                <span class="text-sm text-muted-foreground">模板名称</span>
                <div class="font-medium">{{ templateData.name }}</div>
              </div>
              <div class="space-y-1 col-span-2">
                <span class="text-sm text-muted-foreground">适用类目</span>
                <div>
                  <Badge :variant="getCategoryVariant(templateData.category)">
                    {{ getCategoryLabel(templateData.category) }}
                  </Badge>
                </div>
              </div>
              <div class="space-y-1 col-span-2">
                <span class="text-sm text-muted-foreground">模板描述</span>
                <div>{{ templateData.description || '暂无描述' }}</div>
              </div>
              <div class="space-y-1">
                <span class="text-sm text-muted-foreground">创建时间</span>
                <div>{{ formatDate(templateData.createdAt) }}</div>
              </div>
              <div class="space-y-1">
                <span class="text-sm text-muted-foreground">更新时间</span>
                <div>{{ formatDate(templateData.updatedAt) }}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div class="flex justify-between items-center">
              <CardTitle>服务项列表</CardTitle>
              <Button size="sm" @click="handleEditTemplate">编辑模板</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b">
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-16">序号</th>
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">服务名称</th>
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">服务描述</th>
                    <th class="py-3 px-4 text-right text-sm font-medium text-muted-foreground w-28">价格 (元)</th>
                    <th class="py-3 px-4 text-right text-sm font-medium text-muted-foreground w-28">时长 (分钟)</th>
                    <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20">排序</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in templateData.serviceItems" :key="index" class="border-b last:border-0 hover:bg-muted/50">
                    <td class="py-3 px-4 text-sm text-center">{{ index + 1 }}</td>
                    <td class="py-3 px-4 text-sm font-medium">{{ item.name }}</td>
                    <td class="py-3 px-4 text-sm text-muted-foreground">{{ item.description || '-' }}</td>
                    <td class="py-3 px-4 text-sm text-right text-red-500 font-medium">¥{{ item.price.toFixed(2) }}</td>
                    <td class="py-3 px-4 text-sm text-right">{{ item.duration }}</td>
                    <td class="py-3 px-4 text-sm text-center">{{ item.sort }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="grid grid-cols-3 gap-4 mt-4 p-4 bg-muted/50 rounded-lg">
              <div class="text-center">
                <div class="text-xl font-bold">{{ templateData.serviceItems.length }}</div>
                <div class="text-sm text-muted-foreground">服务项数量</div>
              </div>
              <div class="text-center">
                <div class="text-xl font-bold">{{ totalDuration }}</div>
                <div class="text-sm text-muted-foreground">总时长 (分钟)</div>
              </div>
              <div class="text-center">
                <div class="text-xl font-bold text-red-500">¥{{ totalPrice.toFixed(2) }}</div>
                <div class="text-sm text-muted-foreground">总价 (元)</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>使用统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="grid grid-cols-3 gap-4 mb-6">
              <div class="text-center">
                <div class="text-2xl font-bold">{{ usageStats.usageCount }}</div>
                <div class="text-sm text-muted-foreground">使用次数</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold">{{ usageStats.serviceCount }}</div>
                <div class="text-sm text-muted-foreground">创建服务数</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold">{{ formatRelativeTime(usageStats.lastUsedAt) }}</div>
                <div class="text-sm text-muted-foreground">最近使用时间</div>
              </div>
            </div>

            <hr class="border-border mb-4" />

            <h4 class="font-medium mb-4">使用商家列表</h4>
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b">
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">商家名称</th>
                    <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-28">创建服务数</th>
                    <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-36">应用时间</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(merchant, index) in usageStats.merchants" :key="index" class="border-b last:border-0 hover:bg-muted/50">
                    <td class="py-3 px-4 text-sm">{{ merchant.merchantName }}</td>
                    <td class="py-3 px-4 text-sm text-center">{{ merchant.serviceCount }}</td>
                    <td class="py-3 px-4 text-sm text-center">{{ formatDate(merchant.appliedAt) }}</td>
                  </tr>
                  <tr v-if="usageStats.merchants.length === 0">
                    <td colspan="3" class="py-8 text-center text-muted-foreground">暂无数据</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <div class="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>快捷操作</CardTitle>
          </CardHeader>
          <CardContent class="space-y-3">
            <Button class="w-full" @click="handleEditTemplate">
              <Edit class="h-4 w-4 mr-2" />
              编辑模板
            </Button>
            <Button variant="outline" class="w-full" @click="handleCopyTemplate">
              <Copy class="h-4 w-4 mr-2" />
              复制模板
            </Button>
            <Button variant="outline" class="w-full" @click="handlePreview">
              <Eye class="h-4 w-4 mr-2" />
              预览模板
            </Button>
            <Button 
              :variant="templateData.status === 'enabled' ? 'secondary' : 'default'" 
              class="w-full"
              @click="handleToggleStatus"
            >
              {{ templateData.status === 'enabled' ? '禁用模板' : '启用模板' }}
            </Button>
            <hr class="border-border" />
            <Button variant="destructive" class="w-full" @click="handleDelete">
              <Trash2 class="h-4 w-4 mr-2" />
              删除模板
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>类目信息</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex items-center gap-4">
              <component 
                :is="getCategoryIcon(templateData.category)" 
                class="h-12 w-12" 
                :style="{ color: getCategoryColor(templateData.category) }"
              />
              <div>
                <h4 class="font-medium">{{ getCategoryLabel(templateData.category) }}</h4>
                <p class="text-sm text-muted-foreground">适用商家数量：{{ usageStats.merchantCount || 0 }}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <Dialog v-model:open="previewVisible">
      <DialogContent class="max-w-[700px]">
        <DialogHeader>
          <DialogTitle>模板预览</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <h3 class="text-lg font-semibold">{{ templateData.name }}</h3>
          <p class="text-muted-foreground">{{ templateData.description }}</p>
          <hr class="border-border" />
          <div class="flex flex-wrap gap-4 text-sm">
            <span>类目：{{ getCategoryLabel(templateData.category) }}</span>
            <span>服务项：{{ templateData.serviceItems.length }} 个</span>
            <span>总时长：{{ formatDuration(totalDuration) }}</span>
            <span>总价：¥{{ totalPrice.toFixed(2) }}</span>
          </div>
          <hr class="border-border" />
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b">
                  <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">服务名称</th>
                  <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">描述</th>
                  <th class="py-3 px-4 text-right text-sm font-medium text-muted-foreground">价格 (元)</th>
                  <th class="py-3 px-4 text-right text-sm font-medium text-muted-foreground">时长 (分钟)</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in templateData.serviceItems" :key="index" class="border-b last:border-0">
                  <td class="py-3 px-4 text-sm">{{ item.name }}</td>
                  <td class="py-3 px-4 text-sm text-muted-foreground">{{ item.description || '-' }}</td>
                  <td class="py-3 px-4 text-sm text-right">¥{{ item.price.toFixed(2) }}</td>
                  <td class="py-3 px-4 text-sm text-right">{{ item.duration }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="previewVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
