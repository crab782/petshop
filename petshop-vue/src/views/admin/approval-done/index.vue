<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  getDoneList,
  getInstanceRecords,
  type ApprovalDone,
  type ApprovalRecord,
  type DoneQuery
} from '@/api/admin/oa'
import { Search, RefreshCw, Eye, FileText, Check, X } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

const loading = ref(false)
const doneList = ref<ApprovalDone[]>([])
const searchQuery = ref('')
const actionFilter = ref('')
const dateRange = ref<[string, string] | null>(null)
const selectedRow = ref<ApprovalDone | null>(null)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const detailDialogVisible = ref(false)
const currentDone = ref<ApprovalDone | null>(null)
const approvalRecords = ref<ApprovalRecord[]>([])

const actionMap: Record<string, { label: string; variant: 'default' | 'destructive' | 'secondary' | 'outline' }> = {
  approve: { label: '已同意', variant: 'default' },
  reject: { label: '已拒绝', variant: 'destructive' }
}

const filteredDones = computed(() => {
  let result = doneList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.processName.toLowerCase().includes(query) ||
      item.applicantName.toLowerCase().includes(query)
    )
  }

  if (actionFilter.value) {
    result = result.filter(item => item.action === actionFilter.value)
  }

  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = new Date(dateRange.value[0]).getTime()
    const endDate = new Date(dateRange.value[1]).getTime() + 24 * 60 * 60 * 1000
    result = result.filter(item => {
      const itemTime = new Date(item.operatedAt).getTime()
      return itemTime >= startDate && itemTime <= endDate
    })
  }

  return result
})

const paginatedDones = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredDones.value.slice(start, end)
})

const loadDones = async () => {
  loading.value = true
  try {
    const params: DoneQuery = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (actionFilter.value) params.action = actionFilter.value
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }

    const response = await getDoneList(params)
    doneList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载已办审批失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadDones()
}

const handleReset = () => {
  searchQuery.value = ''
  actionFilter.value = ''
  dateRange.value = null
  pagination.value.current = 1
  loadDones()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadDones()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadDones()
}

const handleViewDetail = async (row: ApprovalDone) => {
  currentDone.value = row
  try {
    const records = await getInstanceRecords(row.instanceId)
    approvalRecords.value = records
    detailDialogVisible.value = true
  } catch (error) {
    toast.error('加载审批记录失败')
  }
}

onMounted(() => {
  loadDones()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <Card>
      <CardHeader>
        <CardTitle class="text-xl">已办审批</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4">
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium">关键词搜索</label>
            <Input
              v-model="searchQuery"
              placeholder="请输入流程名称或申请人"
              class="w-[200px]"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium">审批操作</label>
            <Select v-model="actionFilter">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部操作" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部操作</SelectItem>
                <SelectItem value="approve">已同意</SelectItem>
                <SelectItem value="reject">已拒绝</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium">审批时间</label>
            <input
              v-model="dateRange"
              type="date"
              class="border rounded px-3 py-2 text-sm"
              @change="handleSearch"
            />
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-1" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-1" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="p-0">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium">记录 ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium">流程名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium">申请人</th>
                <th class="px-4 py-3 text-left text-sm font-medium">审批操作</th>
                <th class="px-4 py-3 text-left text-sm font-medium">审批意见</th>
                <th class="px-4 py-3 text-left text-sm font-medium">审批时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedDones" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ row.id }}</td>
                <td class="px-4 py-3 text-sm">{{ row.processName }}</td>
                <td class="px-4 py-3 text-sm">{{ row.applicantName }}</td>
                <td class="px-4 py-3 text-sm">
                  <Badge :variant="actionMap[row.action]?.variant || 'secondary'">
                    {{ actionMap[row.action]?.label || row.action }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm max-w-[200px] truncate">{{ row.opinion || '-' }}</td>
                <td class="px-4 py-3 text-sm">{{ row.operatedAt }}</td>
                <td class="px-4 py-3 text-sm">
                  <Button variant="outline" size="sm" @click="handleViewDetail(row)">
                    <Eye class="w-4 h-4 mr-1" />
                    详情
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div class="flex items-center justify-between px-4 py-3 border-t">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <select
              v-model="pagination.pageSize"
              class="border rounded px-2 py-1 text-sm"
              @change="handlePageSizeChange(pagination.pageSize)"
            >
              <option :value="10">10条/页</option>
              <option :value="20">20条/页</option>
              <option :value="50">50条/页</option>
              <option :value="100">100条/页</option>
            </select>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.current <= 1"
              @click="handlePageChange(pagination.current - 1)"
            >
              上一页
            </Button>
            <span class="text-sm">第 {{ pagination.current }} 页</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.current * pagination.pageSize >= pagination.total"
              @click="handlePageChange(pagination.current + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 详情对话框 -->
    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>审批详情</DialogTitle>
        </DialogHeader>

        <div v-if="currentDone" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium text-muted-foreground">流程名称</label>
              <p class="text-sm">{{ currentDone.processName }}</p>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-muted-foreground">申请人</label>
              <p class="text-sm">{{ currentDone.applicantName }}</p>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-muted-foreground">审批操作</label>
              <Badge :variant="actionMap[currentDone.action]?.variant || 'secondary'">
                {{ actionMap[currentDone.action]?.label || currentDone.action }}
              </Badge>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-muted-foreground">审批时间</label>
              <p class="text-sm">{{ currentDone.operatedAt }}</p>
            </div>
            <div class="space-y-2 col-span-2">
              <label class="text-sm font-medium text-muted-foreground">审批意见</label>
              <p class="text-sm">{{ currentDone.opinion || '-' }}</p>
            </div>
          </div>

          <Separator />

          <div class="space-y-4">
            <h3 class="text-lg font-medium">完整审批记录</h3>
            <div v-if="approvalRecords.length > 0" class="space-y-3">
              <div
                v-for="record in approvalRecords"
                :key="record.id"
                class="border rounded-lg p-4 space-y-2"
              >
                <div class="flex justify-between">
                  <span class="font-medium">{{ record.nodeName }}</span>
                  <span class="text-sm text-muted-foreground">{{ record.operatedAt }}</span>
                </div>
                <p class="text-sm">{{ record.operatorName }}</p>
                <p class="text-sm">
                  {{ record.action === 'approve' ? '同意' : record.action === 'reject' ? '拒绝' : '转交' }}
                </p>
                <p v-if="record.opinion" class="text-sm text-muted-foreground">意见：{{ record.opinion }}</p>
              </div>
            </div>
            <div v-else class="text-center py-8 text-muted-foreground">
              <FileText class="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>暂无审批记录</p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button @click="detailDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
/* Additional styles if needed */
</style>