﻿﻿<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Search, RefreshCw } from 'lucide-vue-next'
import {
  getCampaigns,
  updateCampaign,
  deleteCampaign,
  type Campaign
} from '@/api/crm'
import { usePagination } from '@/composables/usePagination'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'

const router = useRouter()

const campaignList = ref<Campaign[]>([])
const loading = ref(false)
const dialogOpen = ref(false)
const campaignToAction = ref<Campaign | null>(null)

const searchForm = ref({
  keyword: '',
  type: '',
  status: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = usePagination(1, 10)

const fetchCampaigns = async () => {
  loading.value = true
  try {
    const res = await getCampaigns({
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchForm.value.keyword || undefined,
      type: searchForm.value.type || undefined,
      status: searchForm.value.status || undefined
    })
    campaignList.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取活动列表失败:', error)
    toast.error('获取活动列表失败，请稍后重试')
    campaignList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  setPage(1)
  fetchCampaigns()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    type: '',
    status: ''
  }
  resetPagination()
  fetchCampaigns()
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
  fetchCampaigns()
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
  fetchCampaigns()
}

const handleAdd = () => {
  router.push('/merchant/crm/marketing/campaigns/edit')
}

const handleEdit = (row: Campaign) => {
  router.push(`/merchant/crm/marketing/campaigns/edit?id=${row.id}`)
}

const handleToggleStatus = async (row: Campaign) => {
  try {
    await updateCampaign(row.id, {
      ...row,
      status: row.status === 'active' ? 'paused' : 'active'
    })
    toast.success('状态更新成功')
    fetchCampaigns()
  } catch (error: any) {
    console.error('更新失败:', error)
    toast.error('更新失败，请稍后重试')
  }
}

const confirmDelete = (row: Campaign) => {
  campaignToAction.value = row
  dialogOpen.value = true
}

const handleDelete = async () => {
  if (!campaignToAction.value) return
  try {
    await deleteCampaign(campaignToAction.value.id)
    toast.success('删除成功')
    dialogOpen.value = false
    fetchCampaigns()
  } catch (error: any) {
    console.error('删除失败:', error)
    toast.error('删除失败，请稍后重试')
  }
}

const getTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    discount: '折扣活动',
    seckill: '秒杀活动',
    groupbuy: '团购活动',
    points: '积分活动'
  }
  return typeMap[type] || type
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700',
    active: 'bg-green-100 text-green-700',
    paused: 'bg-orange-100 text-orange-700',
    ended: 'bg-blue-100 text-blue-700',
    disabled: 'bg-red-100 text-red-700'
  }
  return statusMap[status] || 'bg-gray-100 text-gray-700'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    draft: '草稿',
    active: '进行中',
    paused: '已暂停',
    ended: '已结束',
    disabled: '已禁用'
  }
  return textMap[status] || status
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return date.split('T')[0]
}

const getParticipationRate = (row: Campaign) => {
  if (!row.targetAudience || row.targetAudience === 0) return 0
  return ((row.participants || 0) / row.targetAudience) * 100
}

onMounted(() => {
  fetchCampaigns()
})
</script>

<template>
  <div class="campaigns-page p-6">
    <Card class="rounded-xl mb-4">
      <CardHeader class="flex flex-row items-center justify-between pb-2">
        <CardTitle class="text-xl">营销活动管理</CardTitle>
        <Button variant="default" @click="handleAdd">
          <Plus class="h-4 w-4 mr-1" />
          创建活动
        </Button>
      </CardHeader>
    </Card>

    <Card class="rounded-xl mb-4">
      <CardContent class="p-4">
        <div class="flex flex-wrap gap-3">
          <Input
            v-model="searchForm.keyword"
            placeholder="请输入活动名称"
            class="max-w-[180px]"
          />
          <select
            v-model="searchForm.type"
            class="px-3 py-2 border rounded-md text-sm max-w-[140px]"
          >
            <option value="">全部类型</option>
            <option value="discount">折扣活动</option>
            <option value="seckill">秒杀活动</option>
            <option value="groupbuy">团购活动</option>
            <option value="points">积分活动</option>
          </select>
          <select
            v-model="searchForm.status"
            class="px-3 py-2 border rounded-md text-sm max-w-[120px]"
          >
            <option value="">全部状态</option>
            <option value="draft">草稿</option>
            <option value="active">进行中</option>
            <option value="paused">已暂停</option>
            <option value="ended">已结束</option>
            <option value="disabled">已禁用</option>
          </select>
          <Button variant="default" @click="handleSearch">
            <Search class="h-4 w-4 mr-1" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="h-4 w-4 mr-1" />
            重置
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card class="rounded-xl">
      <CardContent class="p-0">
        <div v-if="loading" class="flex justify-center py-12">
          <RefreshCw class="h-8 w-8 animate-spin text-blue-500" />
        </div>

        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="min-w-[150px]">活动名称</TableHead>
              <TableHead class="w-[100px]">类型</TableHead>
              <TableHead class="w-[200px]">活动时间</TableHead>
              <TableHead class="w-[120px]">参与人数</TableHead>
              <TableHead class="w-[100px]">转化率</TableHead>
              <TableHead class="w-[120px]">收益</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[220px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in campaignList" :key="row.id">
              <TableCell class="truncate max-w-[150px]" :title="row.name">{{ row.name }}</TableCell>
              <TableCell>
                <Badge variant="outline">{{ getTypeText(row.type) }}</Badge>
              </TableCell>
              <TableCell>
                <div class="text-xs text-gray-500">
                  {{ formatDate(row.startTime) }} ~ {{ formatDate(row.endTime) }}
                </div>
              </TableCell>
              <TableCell>
                {{ row.participants || 0 }}
                <span class="text-gray-400 text-xs">/ {{ row.targetAudience || '-' }}</span>
              </TableCell>
              <TableCell>
                <div class="w-full bg-gray-200 rounded-full h-1.5 max-w-[80px]">
                  <div
                    class="h-1.5 rounded-full bg-blue-500"
                    :style="{ width: `${Math.min(getParticipationRate(row), 100)}%` }"
                  />
                </div>
                <span class="text-xs text-gray-400">{{ getParticipationRate(row).toFixed(1) }}%</span>
              </TableCell>
              <TableCell>
                <span class="text-green-600 font-semibold">¥{{ row.revenue?.toFixed(2) || '0.00' }}</span>
              </TableCell>
              <TableCell>
                <Badge :class="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </Badge>
              </TableCell>
              <TableCell>
                <div class="flex gap-2">
                  <Button variant="link" size="sm" @click="handleEdit(row)">
                    <Pencil class="h-4 w-4 mr-1" />
                    编辑
                  </Button>
                  <Button
                    v-if="row.status === 'active'"
                    variant="link"
                    size="sm"
                    class="text-orange-600"
                    @click="handleToggleStatus(row)"
                  >
                    暂停
                  </Button>
                  <Button
                    v-else-if="row.status === 'paused' || row.status === 'draft'"
                    variant="link"
                    size="sm"
                    class="text-green-600"
                    @click="handleToggleStatus(row)"
                  >
                    启动
                  </Button>
                  <Button variant="link" size="sm" class="text-red-600" @click="confirmDelete(row)">
                    <Trash2 class="h-4 w-4 mr-1" />
                    删除
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="campaignList.length === 0">
              <TableCell colspan="8" class="text-center py-12 text-gray-500">
                暂无活动数据
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="total > 0" class="flex justify-end items-center gap-2 p-4">
          <span class="text-sm text-gray-500">共 {{ total }} 条</span>
          <select
            v-model.number="pageSize"
            @change="handleSizeChange(Number(pageSize))"
            class="px-2 py-1 border rounded text-sm"
          >
            <option :value="10">10 条/页</option>
            <option :value="20">20 条/页</option>
            <option :value="50">50 条/页</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            :disabled="page <= 1"
            @click="handlePageChange(page - 1)"
          >
            上一页
          </Button>
          <span class="text-sm">第 {{ page }} 页</span>
          <Button
            variant="outline"
            size="sm"
            :disabled="page * pageSize >= total"
            @click="handlePageChange(page + 1)"
          >
            下一页
          </Button>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>删除确认</DialogTitle>
          <DialogDescription>
            确定要删除活动"{{ campaignToAction?.name }}"吗？此操作不可撤销。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="dialogOpen = false">取消</Button>
          <Button variant="destructive" @click="handleDelete">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
