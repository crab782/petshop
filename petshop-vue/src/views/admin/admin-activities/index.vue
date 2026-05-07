﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye } from 'lucide-vue-next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getActivities, addActivity, updateActivity, deleteActivity, toggleActivityStatus } from '@/api/admin'
import type { Activity } from '@/api/admin'

defineOptions({
  name: 'AdminActivityManagement'
})

const loading = ref(false)
const activityList = ref<Activity[]>([])
const searchForm = ref({
  keyword: '',
  status: ''
})
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const dialogTitle = ref('添加活动')
const isEdit = ref(false)
const currentId = ref<number | null>(null)
const selectedRows = ref<Activity[]>([])
const showDeleteConfirm = ref(false)
const pendingDeleteRow = ref<Activity | null>(null)

const formData = ref({
  title: '',
  description: '',
  startTime: '',
  endTime: '',
  status: 'draft' as 'draft' | 'active' | 'completed'
})

const formErrors = ref<Record<string, string>>({})

const statusMap: Record<string, { label: string; variant: 'success' | 'warning' | 'secondary' | 'default' | 'destructive' | 'outline' }> = {
  active: { label: '进行中', variant: 'success' },
  draft: { label: '草稿', variant: 'secondary' },
  completed: { label: '已结束', variant: 'default' }
}

const filteredList = computed(() => {
  let result = activityList.value

  if (searchForm.value.keyword) {
    result = result.filter(item =>
      item.title.toLowerCase().includes(searchForm.value.keyword.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchForm.value.keyword.toLowerCase()))
    )
  }

  if (searchForm.value.status) {
    result = result.filter(item => item.status === searchForm.value.status)
  }

  pagination.value.total = result.length
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return result.slice(start, end)
})

const isAllSelected = computed(() => {
  return filteredList.value.length > 0 && filteredList.value.every(row => selectedRows.value.some(r => r.id === row.id))
})

const loadActivities = async () => {
  loading.value = true
  try {
    const data = await getActivities()
    activityList.value = data || []
    pagination.value.total = activityList.value.length
  } catch (error) {
    toast.error('加载活动列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchForm.value = { keyword: '', status: '' }
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedRows.value = [...filteredList.value]
  } else {
    selectedRows.value = []
  }
}

const handleSelectionChange = (row: Activity, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const isRowSelected = (row: Activity) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const handleAdd = () => {
  dialogTitle.value = '添加活动'
  isEdit.value = false
  currentId.value = null
  formData.value = {
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    status: 'draft'
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: Activity) => {
  dialogTitle.value = '编辑活动'
  isEdit.value = true
  currentId.value = row.id
  formData.value = {
    title: row.title,
    description: row.description || '',
    startTime: row.startTime,
    endTime: row.endTime,
    status: row.status
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const confirmDelete = (row: Activity) => {
  pendingDeleteRow.value = row
  showDeleteConfirm.value = true
}

const handleDelete = async () => {
  if (!pendingDeleteRow.value) return
  try {
    await deleteActivity(pendingDeleteRow.value.id)
    toast.success('删除成功')
    showDeleteConfirm.value = false
    pendingDeleteRow.value = null
    loadActivities()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请选择要删除的活动')
    return
  }
  try {
    for (const row of selectedRows.value) {
      await deleteActivity(row.id)
    }
    toast.success('批量删除成功')
    selectedRows.value = []
    loadActivities()
  } catch (error) {
    toast.error('批量删除失败')
  }
}

const handleToggleStatus = async (row: Activity) => {
  try {
    await toggleActivityStatus(row.id)
    toast.success('状态更新成功')
    loadActivities()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}
  if (!formData.value.title.trim()) {
    formErrors.value.title = '请输入活动标题'
  }
  if (!formData.value.startTime) {
    formErrors.value.startTime = '请选择开始时间'
  }
  if (!formData.value.endTime) {
    formErrors.value.endTime = '请选择结束时间'
  }
  if (formData.value.startTime && formData.value.endTime && formData.value.startTime >= formData.value.endTime) {
    formErrors.value.endTime = '结束时间必须晚于开始时间'
  }
  return Object.keys(formErrors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    if (isEdit.value && currentId.value !== null) {
      await updateActivity(currentId.value, formData.value)
      toast.success('更新成功')
    } else {
      await addActivity(formData.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadActivities()
  } catch (error) {
    toast.error('保存失败')
  }
}

const formatDateTime = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  loadActivities()
})
</script>

<template>
  <div class="activity-management p-6 space-y-6">
    <nav class="text-sm text-muted-foreground mb-4">
      <RouterLink to="/admin/dashboard" class="hover:underline">首页</RouterLink>
      <span class="mx-2">/</span>
      <span class="text-foreground">活动管理</span>
    </nav>

    <Card>
      <CardHeader class="pb-3">
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">关键词搜索</label>
            <div class="relative w-[200px]">
              <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchForm.keyword"
                placeholder="请输入活动标题"
                class="pl-8"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">状态筛选</label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部状态</SelectItem>
                <SelectItem value="active">进行中</SelectItem>
                <SelectItem value="draft">草稿</SelectItem>
                <SelectItem value="completed">已结束</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card v-if="selectedRows.length > 0">
      <CardContent class="pt-6">
        <div class="flex items-center gap-4">
          <span class="text-sm text-muted-foreground">已选择 {{ selectedRows.length }} 项</span>
          <Button variant="destructive" size="sm" @click="handleBatchDelete">
            <Trash2 class="h-3.5 w-3.5 mr-1" />
            批量删除
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="pb-3">
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">活动列表</CardTitle>
          <Button size="sm" @click="handleAdd">
            <Plus class="h-4 w-4 mr-2" />
            添加活动
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b bg-muted/50">
                <th class="p-3 text-left w-12">
                  <Checkbox 
                    :checked="isAllSelected" 
                    @update:checked="handleSelectAll"
                  />
                </th>
                <th class="p-3 text-left w-24">活动 ID</th>
                <th class="p-3 text-left">活动标题</th>
                <th class="p-3 text-left">活动描述</th>
                <th class="p-3 text-left w-48">时间范围</th>
                <th class="p-3 text-left w-24">状态</th>
                <th class="p-3 text-left w-64">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in filteredList" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="p-3">
                  <Checkbox 
                    :checked="isRowSelected(row)" 
                    @update:checked="(checked) => handleSelectionChange(row, checked)"
                  />
                </td>
                <td class="p-3 text-sm">{{ row.id }}</td>
                <td class="p-3 text-sm font-medium">{{ row.title }}</td>
                <td class="p-3 text-sm truncate max-w-[200px]">{{ row.description || '-' }}</td>
                <td class="p-3 text-sm">{{ formatDateTime(row.startTime) }} 至 {{ formatDateTime(row.endTime) }}</td>
                <td class="p-3">
                  <Badge :variant="statusMap[row.status]?.variant || 'outline'">
                    {{ statusMap[row.status]?.label || row.status }}
                  </Badge>
                </td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button variant="outline" size="sm" @click="handleEdit(row)">
                      <Edit class="h-3.5 w-3.5 mr-1" />
                      编辑
                    </Button>
                    <Button
                      :variant="row.status === 'active' ? 'outline' : 'default'"
                      size="sm"
                      @click="handleToggleStatus(row)"
                    >
                      {{ row.status === 'active' ? '停用' : '启用' }}
                    </Button>
                    <Button variant="destructive" size="sm" @click="confirmDelete(row)">
                      <Trash2 class="h-3.5 w-3.5 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredList.length === 0">
                <td colspan="7" class="p-8 text-center text-muted-foreground">暂无数据</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="pagination.total > 0" class="mt-4 flex items-center justify-between">
          <div class="text-sm text-muted-foreground">共 {{ pagination.total }} 条记录</div>
          <div class="flex items-center gap-4">
            <Select v-model:model-value="pagination.pageSize" @update:model-value="handlePageSizeChange">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 / 页</SelectItem>
                <SelectItem value="20">20 / 页</SelectItem>
                <SelectItem value="50">50 / 页</SelectItem>
                <SelectItem value="100">100 / 页</SelectItem>
              </SelectContent>
            </Select>
            <div class="flex gap-1">
              <Button 
                variant="outline" 
                size="sm" 
                :disabled="pagination.current === 1"
                @click="handlePageChange(pagination.current - 1)"
              >
                上一页
              </Button>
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
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">活动标题</label>
            <Input
              v-model="formData.title"
              placeholder="请输入活动标题"
              :class="formErrors.title ? 'border-red-500' : ''"
            />
            <p v-if="formErrors.title" class="text-xs text-red-500">{{ formErrors.title }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">活动描述</label>
            <textarea
              v-model="formData.description"
              placeholder="请输入活动描述"
              rows="4"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium">开始时间</label>
              <Input
                v-model="formData.startTime"
                type="datetime-local"
                :class="formErrors.startTime ? 'border-red-500' : ''"
              />
              <p v-if="formErrors.startTime" class="text-xs text-red-500">{{ formErrors.startTime }}</p>
            </div>
            
            <div class="space-y-2">
              <label class="text-sm font-medium">结束时间</label>
              <Input
                v-model="formData.endTime"
                type="datetime-local"
                :class="formErrors.endTime ? 'border-red-500' : ''"
              />
              <p v-if="formErrors.endTime" class="text-xs text-red-500">{{ formErrors.endTime }}</p>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="showDeleteConfirm">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>删除确认</DialogTitle>
        </DialogHeader>
        <p class="py-4 text-sm">
          确定要删除活动 "{{ pendingDeleteRow?.title }}" 吗？此操作不可恢复！
        </p>
        <DialogFooter>
          <Button variant="outline" @click="showDeleteConfirm = false">取消</Button>
          <Button variant="destructive" @click="handleDelete">确定删除</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
