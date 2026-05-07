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
import {
  getAnnouncements,
  addAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  publishAnnouncement,
  unpublishAnnouncement
} from '@/api/announcement'
import type { Announcement } from '@/api/announcement'

defineOptions({
  name: 'AnnouncementManagement'
})

const loading = ref(false)
const announcementList = ref<Announcement[]>([])
const searchQuery = ref('')
const statusFilter = ref('')
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<Announcement[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('添加公告')
const isEdit = ref(false)
const currentId = ref<number | null>(null)
const formData = ref({
  title: '',
  content: ''
})
const formErrors = ref<Record<string, string>>({})

const statusMap: Record<string, { label: string; variant: 'success' | 'secondary' | 'default' | 'destructive' | 'warning' | 'outline' }> = {
  published: { label: '已发布', variant: 'success' },
  draft: { label: '草稿', variant: 'secondary' }
}

const filteredAnnouncements = computed(() => {
  let result = announcementList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.title.toLowerCase().includes(query)
    )
  }

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  return result
})

const paginatedAnnouncements = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredAnnouncements.value.length
  return filteredAnnouncements.value.slice(start, end)
})

const loadAnnouncements = async () => {
  loading.value = true
  try {
    const data = await getAnnouncements()
    announcementList.value = data
    pagination.value.total = filteredAnnouncements.value.length
    pagination.value.current = 1
  } catch (error) {
    toast.error('加载公告列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (row: Announcement, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedRows.value = [...paginatedAnnouncements.value]
  } else {
    selectedRows.value = []
  }
}

const isRowSelected = (row: Announcement) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const isAllSelected = computed(() => {
  return paginatedAnnouncements.value.length > 0 && paginatedAnnouncements.value.every(row => isRowSelected(row))
})

const handleAdd = () => {
  dialogTitle.value = '添加公告'
  isEdit.value = false
  currentId.value = null
  formData.value = { title: '', content: '' }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: Announcement) => {
  dialogTitle.value = '编辑公告'
  isEdit.value = true
  currentId.value = row.id
  formData.value = { title: row.title, content: row.content }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleDelete = async (row: Announcement) => {
  try {
    await deleteAnnouncement(row.id)
    toast.success('删除成功')
    loadAnnouncements()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handlePublish = async (row: Announcement) => {
  try {
    await publishAnnouncement(row.id)
    toast.success('发布成功')
    loadAnnouncements()
  } catch (error) {
    toast.error('发布失败')
  }
}

const handleUnpublish = async (row: Announcement) => {
  try {
    await unpublishAnnouncement(row.id)
    toast.success('下架成功')
    loadAnnouncements()
  } catch (error) {
    toast.error('下架失败')
  }
}

const handleBatchPublish = async () => {
  const drafts = selectedRows.value.filter(row => row.status === 'draft')
  if (drafts.length === 0) {
    toast.info('所选公告都已发布')
    return
  }

  try {
    for (const row of drafts) {
      await publishAnnouncement(row.id)
    }
    toast.success(`成功发布 ${drafts.length} 篇公告`)
    selectedRows.value = []
    loadAnnouncements()
  } catch (error) {
    toast.error('批量发布失败')
  }
}

const handleBatchUnpublish = async () => {
  const published = selectedRows.value.filter(row => row.status === 'published')
  if (published.length === 0) {
    toast.info('所选公告都已下架')
    return
  }

  try {
    for (const row of published) {
      await unpublishAnnouncement(row.id)
    }
    toast.success(`成功下架 ${published.length} 篇公告`)
    selectedRows.value = []
    loadAnnouncements()
  } catch (error) {
    toast.error('批量下架失败')
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}
  if (!formData.value.title.trim()) {
    formErrors.value.title = '请输入公告标题'
  }
  if (!formData.value.content.trim()) {
    formErrors.value.content = '请输入公告内容'
  }
  return Object.keys(formErrors.value).length === 0
}

const handleSave = async () => {
  if (!validateForm()) return

  try {
    if (isEdit.value && currentId.value !== null) {
      await updateAnnouncement(currentId.value, formData.value)
      toast.success('更新成功')
    } else {
      await addAnnouncement(formData.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadAnnouncements()
  } catch (error) {
    toast.error('保存失败')
  }
}

const getContentSummary = (content: string, maxLength = 50) => {
  if (content.length <= maxLength) return content
  return content.substring(0, maxLength) + '...'
}

onMounted(() => {
  loadAnnouncements()
})
</script>

<template>
  <div class="announcement-management p-6 space-y-6">
    <nav class="text-sm text-muted-foreground mb-4">
      <RouterLink to="/admin/dashboard" class="hover:underline">首页</RouterLink>
      <span class="mx-2">/</span>
      <span class="text-foreground">公告管理</span>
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
                v-model="searchQuery"
                placeholder="请输入公告标题"
                class="pl-8"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">状态筛选</label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部状态</SelectItem>
                <SelectItem value="published">已发布</SelectItem>
                <SelectItem value="draft">草稿</SelectItem>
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
          <Button size="sm" @click="handleBatchPublish">批量发布</Button>
          <Button variant="outline" size="sm" @click="handleBatchUnpublish">批量下架</Button>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="pb-3">
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">公告列表</CardTitle>
          <Button size="sm" @click="handleAdd">
            <Plus class="h-4 w-4 mr-2" />
            添加公告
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
                <th class="p-3 text-left w-24">公告 ID</th>
                <th class="p-3 text-left">标题</th>
                <th class="p-3 text-left">内容摘要</th>
                <th class="p-3 text-left w-24">状态</th>
                <th class="p-3 text-left w-48">发布时间</th>
                <th class="p-3 text-left w-80">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedAnnouncements" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="p-3">
                  <Checkbox 
                    :checked="isRowSelected(row)" 
                    @update:checked="(checked) => handleSelectionChange(row, checked)"
                  />
                </td>
                <td class="p-3 text-sm">{{ row.id }}</td>
                <td class="p-3 text-sm font-medium">{{ row.title }}</td>
                <td class="p-3 text-sm truncate max-w-[250px]">{{ getContentSummary(row.content) }}</td>
                <td class="p-3">
                  <Badge :variant="statusMap[row.status]?.variant || 'outline'">
                    {{ statusMap[row.status]?.label || row.status }}
                  </Badge>
                </td>
                <td class="p-3 text-sm">{{ row.publishTime }}</td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button
                      v-if="row.status === 'draft'"
                      class="bg-green-600 hover:bg-green-700"
                      size="sm"
                      @click="handlePublish(row)"
                    >
                      发布
                    </Button>
                    <Button
                      v-else
                      variant="outline"
                      size="sm"
                      @click="handleUnpublish(row)"
                    >
                      下架
                    </Button>
                    <Button variant="outline" size="sm" @click="handleEdit(row)">
                      <Edit class="h-3.5 w-3.5 mr-1" />
                      编辑
                    </Button>
                    <Button variant="destructive" size="sm" @click="handleDelete(row)">
                      <Trash2 class="h-3.5 w-3.5 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
              <tr v-if="paginatedAnnouncements.length === 0">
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
            <label class="text-sm font-medium">标题</label>
            <Input
              v-model="formData.title"
              placeholder="请输入公告标题"
              maxlength="100"
              :class="formErrors.title ? 'border-red-500' : ''"
            />
            <p v-if="formErrors.title" class="text-xs text-red-500">{{ formErrors.title }}</p>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">内容</label>
            <textarea
              v-model="formData.content"
              placeholder="请输入公告内容"
              rows="6"
              maxlength="2000"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              :class="formErrors.content ? 'border-red-500' : ''"
            />
            <p v-if="formErrors.content" class="text-xs text-red-500">{{ formErrors.content }}</p>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSave">保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
