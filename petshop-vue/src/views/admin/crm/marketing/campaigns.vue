﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Eye, Edit, Trash2, Play, Pause, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import {
  getCampaigns,
  deleteCampaign,
  updateCampaignStatus
} from '@/api/admin/crm'
import type { Campaign, CampaignListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'

const router = useRouter()

const loading = ref(false)
const campaignList = ref<Campaign[]>([])

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const typeOptions = [
  { label: '满减活动', value: 'discount' },
  { label: '优惠券活动', value: 'coupon' },
  { label: '积分活动', value: 'points' },
  { label: '会员活动', value: 'member' },
  { label: '新用户活动', value: 'newuser' }
]

const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '进行中', value: 'active' },
  { label: '已暂停', value: 'paused' },
  { label: '已结束', value: 'ended' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadCampaigns()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadCampaigns()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadCampaigns()
}

const loadCampaigns = async () => {
  loading.value = true
  try {
    const params: CampaignListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getCampaigns(params)
    campaignList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载活动列表失败')
    console.error('Error loading campaigns:', error)
  } finally {
    loading.value = false
  }
}

const handleCreate = () => {
  router.push({ name: 'admin-crm-campaign-edit' })
}

const handleEdit = (campaign: Campaign) => {
  router.push({ name: 'admin-crm-campaign-edit', params: { id: campaign.id } })
}

const handleToggleStatus = async (campaign: Campaign) => {
  const newStatus = campaign.status === 'active' ? 'paused' : 'active'
  
  try {
    await updateCampaignStatus(campaign.id, newStatus)
    toast.success(newStatus === 'active' ? '活动已启动' : '活动已暂停')
    await loadCampaigns()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error updating campaign status:', error)
  }
}

const handleDelete = async (campaign: Campaign) => {
  if (!confirm(`确定要删除活动「${campaign.name}」吗？`)) return
  
  try {
    await deleteCampaign(campaign.id)
    toast.success('删除成功')
    await loadCampaigns()
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting campaign:', error)
  }
}

const getTypeBadge = (type: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    discount: { variant: 'default', label: '满减' },
    coupon: { variant: 'secondary', label: '优惠券' },
    points: { variant: 'outline', label: '积分' },
    member: { variant: 'default', label: '会员' },
    newuser: { variant: 'destructive', label: '新用户' }
  }
  return map[type] || { variant: 'secondary', label: type }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    draft: { variant: 'outline', label: '草稿' },
    active: { variant: 'default', label: '进行中' },
    paused: { variant: 'secondary', label: '已暂停' },
    ended: { variant: 'destructive', label: '已结束' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadCampaigns()
})
</script>

<template>
  <div class="campaign-management space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>CRM 管理</span>
      <span>/</span>
      <span class="text-foreground">营销活动</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div class="space-y-2">
            <Label>关键词</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchForm.keyword"
                placeholder="活动名称"
                class="pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <Label>活动类型</Label>
            <Select v-model="searchForm.type">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="flex items-end gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" /> 搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" /> 重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">活动列表</CardTitle>
          <Button @click="handleCreate">
            <Plus class="h-4 w-4 mr-2" /> 新建活动
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium">活动 ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium">活动名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium">类型</th>
                <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium">活动时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium">参与人数</th>
                <th class="px-4 py-3 text-left text-sm font-medium">转化率</th>
                <th class="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="loading">
                <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="campaignList.length === 0">
                <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-for="campaign in campaignList" :key="campaign.id" class="hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ campaign.id }}</td>
                <td class="px-4 py-3 text-sm">{{ campaign.name }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getTypeBadge(campaign.type).variant">
                    {{ getTypeBadge(campaign.type).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadge(campaign.status).variant">
                    {{ getStatusBadge(campaign.status).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">
                  <div>{{ campaign.startTime }}</div>
                  <div class="text-muted-foreground">至 {{ campaign.endTime }}</div>
                </td>
                <td class="px-4 py-3 text-sm">{{ campaign.participants || 0 }}</td>
                <td class="px-4 py-3 text-sm">{{ (campaign.conversionRate || 0).toFixed(2) }}%</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Button size="sm" variant="outline" @click="handleEdit(campaign)">
                      <Edit class="h-4 w-4 mr-1" /> 编辑
                    </Button>
                    <Button
                      v-if="campaign.status === 'active' || campaign.status === 'paused'"
                      size="sm"
                      variant="outline"
                      @click="handleToggleStatus(campaign)"
                    >
                      <Pause v-if="campaign.status === 'active'" class="h-4 w-4 mr-1" />
                      <Play v-else class="h-4 w-4 mr-1" />
                      {{ campaign.status === 'active' ? '暂停' : '启动' }}
                    </Button>
                    <Button size="sm" variant="destructive" @click="handleDelete(campaign)">
                      <Trash2 class="h-4 w-4 mr-1" /> 删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Select v-model="pagination.pageSize" @update:model-value="handlePageSizeChange">
              <SelectTrigger class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="10">10</SelectItem>
                <SelectItem :value="20">20</SelectItem>
                <SelectItem :value="50">50</SelectItem>
                <SelectItem :value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <div class="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current === 1"
                @click="handlePageChange(1)"
              >
                <ChevronsLeft class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current === 1"
                @click="handlePageChange(pagination.current - 1)"
              >
                <ChevronLeft class="h-4 w-4" />
              </Button>
              <span class="px-4 text-sm">
                {{ pagination.current }} / {{ totalPages() }}
              </span>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current >= totalPages()"
                @click="handlePageChange(pagination.current + 1)"
              >
                <ChevronRight class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current >= totalPages()"
                @click="handlePageChange(totalPages())"
              >
                <ChevronsRight class="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
