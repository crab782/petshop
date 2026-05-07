﻿<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  getPlatformAnnouncements,
  addPlatformAnnouncement,
  updatePlatformAnnouncement,
  deletePlatformAnnouncement,
  togglePlatformAnnouncementTop,
  publishPlatformAnnouncement,
  archivePlatformAnnouncement
} from '@/api/admin/platformInfo'
import type { PlatformAnnouncement } from '@/api/admin/platformInfo'
import { Plus, Edit, Trash2, Search, RefreshCw, ArrowUp, ArrowDown } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'

const loading = ref(false)
const announcementList = ref<PlatformAnnouncement[]>([])
const searchQuery = ref('')
const typeFilter = ref('')
const statusFilter = ref('')
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<PlatformAnnouncement[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('添加公告')
const isEdit = ref(false)
const currentId = ref<number | null>(null)
const formData = ref({
  title: '',
  content: '',
  type: 'notice' as 'system' | 'activity' | 'notice' | 'update',
  status: 'draft' as 'published' | 'draft' | 'archived',
  isTop: false
})

const typeMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  system: { label: '系统公告', variant: 'destructive' },
  activity: { label: '活动公告', variant: 'default' },
  notice: { label: '普通通知', variant: 'outline' },
  update: { label: '更新公告', variant: 'outline' }
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  published: { label: '已发布', variant: 'default' },
  draft: { label: '草稿', variant: 'outline' },
  archived: { label: '已归档', variant: 'secondary' }
}

const filteredAnnouncements = computed(() => {
  let result = announcementList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.title.toLowerCase().includes(query)
    )
  }

  if (typeFilter.value) {
    result = result.filter(item => item.type === typeFilter.value)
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
    const data = await getPlatformAnnouncements()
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
  pagination.value.total = filteredAnnouncements.value.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  typeFilter.value = ''
  statusFilter.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (row: PlatformAnnouncement, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleAdd = () => {
  dialogTitle.value = '添加公告'
  isEdit.value = false
  currentId.value = null
  formData.value = {
    title: '',
    content: '',
    type: 'notice',
    status: 'draft',
    isTop: false
  }
  dialogVisible.value = true
}

const handleEdit = (row: PlatformAnnouncement) => {
  dialogTitle.value = '编辑公告'
  isEdit.value = true
  currentId.value = row.id
  formData.value = {
    title: row.title,
    content: row.content,
    type: row.type,
    status: row.status,
    isTop: row.isTop
  }
  dialogVisible.value = true
}

const handleDelete = async (row: PlatformAnnouncement) => {
  try {
    if (confirm(`确定要删除公告 "${row.title}" 吗？`)) {
      await deletePlatformAnnouncement(row.id)
      toast.success('删除成功')
      loadAnnouncements()
    }
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleTop = async (row: PlatformAnnouncement) => {
  try {
    await togglePlatformAnnouncementTop(row.id)
    row.isTop = !row.isTop
    toast.success(row.isTop ? '置顶成功' : '取消置顶成功')
  } catch (error) {
    toast.error('操作失败')
  }
}

const handlePublish = async (row: PlatformAnnouncement) => {
  try {
    if (confirm(`确定要发布公告 "${row.title}" 吗？`)) {
      await publishPlatformAnnouncement(row.id)
      row.status = 'published'
      row.publishTime = new Date().toISOString()
      toast.success('发布成功')
    }
  } catch (error) {
    toast.error('发布失败')
  }
}

const handleArchive = async (row: PlatformAnnouncement) => {
  try {
    if (confirm(`确定要归档公告 "${row.title}" 吗？`)) {
      await archivePlatformAnnouncement(row.id)
      row.status = 'archived'
      toast.success('归档成功')
    }
  } catch (error) {
    toast.error('归档失败')
  }
}

const handleSave = async () => {
  if (!formData.value.title.trim()) {
    toast.warning('请输入公告标题')
    return
  }
  if (!formData.value.content.trim()) {
    toast.warning('请输入公告内容')
    return
  }

  try {
    if (isEdit.value && currentId.value !== null) {
      await updatePlatformAnnouncement(currentId.value, formData.value)
      toast.success('更新成功')
    } else {
      await addPlatformAnnouncement(formData.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadAnnouncements()
  } catch (error) {
    toast.error('保存失败')
  }
}

const getContentSummary = (content: string, maxLength = 50) => {
  const text = content.replace(/<[^>]*>/g, '')
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

onMounted(() => {
  loadAnnouncements()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span class="mx-2">/</span>
      <span class="text-foreground font-medium">公告管理</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle>筛选搜索</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end">
          <div class="relative w-[200px]">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input v-model="searchQuery" placeholder="请输入公告标题" class="pl-8" @keyup.enter="handleSearch" />
          </div>

          <Select v-model="typeFilter">
            <SelectTrigger class="w-[150px]"><SelectValue placeholder="全部类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="system">系统公告</SelectItem>
              <SelectItem value="activity">活动公告</SelectItem>
              <SelectItem value="notice">普通通知</SelectItem>
              <SelectItem value="update">更新公告</SelectItem>
            </SelectContent>
          </Select>

          <Select v-model="statusFilter">
            <SelectTrigger class="w-[150px]"><SelectValue placeholder="全部状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="published">已发布</SelectItem>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="archived">已归档</SelectItem>
            </SelectContent>
          </Select>

          <div class="flex gap-2">
            <Button @click="handleSearch"><Search class="mr-2 h-4 w-4" />搜索</Button>
            <Button variant="outline" @click="handleReset"><RefreshCw class="mr-2 h-4 w-4" />重置</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <div class="flex gap-2">
            <Button @click="handleAdd"><Plus class="mr-2 h-4 w-4" />添加公告</Button>
          </div>
          <span v-if="selectedRows.length > 0" class="text-sm text-blue-600">已选择 {{ selectedRows.length }} 项</span>
        </div>
      </CardHeader>
      <CardContent>
        <div class="rounded-md border">
          <Table v-if="!loading">
            <TableHeader>
              <TableRow>
                <TableHead class="w-[55px]"></TableHead>
                <TableHead class="w-[100px]">公告 ID</TableHead>
                <TableHead>标题</TableHead>
                <TableHead>内容摘要</TableHead>
                <TableHead class="w-[100px]">类型</TableHead>
                <TableHead class="w-[100px]">状态</TableHead>
                <TableHead class="w-[80px]">置顶</TableHead>
                <TableHead class="w-[180px]">发布时间</TableHead>
                <TableHead class="w-[320px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in paginatedAnnouncements" :key="row.id">
                <TableCell><Checkbox :checked="selectedRows.some(r => r.id === row.id)" @update:checked="(checked: boolean) => handleSelectionChange(row, checked)" /></TableCell>
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.title }}</TableCell>
                <TableCell class="max-w-[250px] truncate">{{ getContentSummary(row.content) }}</TableCell>
                <TableCell>
                  <Badge :variant="typeMap[row.type]?.variant || 'outline'">{{ typeMap[row.type]?.label || row.type }}</Badge>
                </TableCell>
                <TableCell>
                  <Badge :variant="statusMap[row.status]?.variant || 'outline'">{{ statusMap[row.status]?.label || row.status }}</Badge>
                </TableCell>
                <TableCell>
                  <button @click="handleToggleTop(row)" class="cursor-pointer">
                    <ArrowUp v-if="row.isTop" class="h-5 w-5 text-red-500" />
                    <ArrowDown v-else class="h-5 w-5 text-gray-300" />
                  </button>
                </TableCell>
                <TableCell>{{ row.publishTime }}</TableCell>
                <TableCell>
                  <div class="flex gap-2">
                    <Button v-if="row.status === 'draft'" variant="secondary" size="sm" @click="handlePublish(row)">发布</Button>
                    <Button v-else-if="row.status === 'published'" variant="outline" size="sm" @click="handleArchive(row)">归档</Button>
                    <Button variant="outline" size="sm" @click="handleEdit(row)"><Edit class="mr-1 h-3 w-3" />编辑</Button>
                    <Button variant="destructive" size="sm" @click="handleDelete(row)"><Trash2 class="mr-1 h-3 w-3" />删除</Button>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-if="paginatedAnnouncements.length === 0"><TableCell colspan="9" class="text-center text-muted-foreground">暂无数据</TableCell></TableRow>
            </TableBody>
          </Table>
          <div v-else class="flex items-center justify-center py-8"><RefreshCw class="h-8 w-8 animate-spin text-muted-foreground" /></div>
        </div>

        <div class="flex items-center justify-end mt-4 gap-2">
          <span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span>
          <Select :model-value="pagination.pageSize.toString()" @update:model-value="handlePageSizeChange(parseInt($event))">
            <SelectTrigger class="w-[80px]"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="10">10</SelectItem><SelectItem value="20">20</SelectItem><SelectItem value="50">50</SelectItem><SelectItem value="100">100</SelectItem></SelectContent>
          </Select>
          <Button variant="outline" size="sm" :disabled="pagination.current === 1" @click="handlePageChange(pagination.current - 1)">上一页</Button>
          <span class="text-sm">第 {{ pagination.current }} 页</span>
          <Button variant="outline" size="sm" :disabled="pagination.current * pagination.pageSize >= pagination.total" @click="handlePageChange(pagination.current + 1)">下一页</Button>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader><DialogTitle>{{ dialogTitle }}</DialogTitle></DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>标题</Label>
            <Input v-model="formData.title" placeholder="请输入公告标题" maxlength="100" />
          </div>
          <div class="space-y-2">
            <Label>类型</Label>
            <Select v-model="formData.type">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="system">系统公告</SelectItem>
                <SelectItem value="activity">活动公告</SelectItem>
                <SelectItem value="notice">普通通知</SelectItem>
                <SelectItem value="update">更新公告</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="formData.status">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">草稿</SelectItem>
                <SelectItem value="published">已发布</SelectItem>
                <SelectItem value="archived">已归档</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Switch v-model="formData.isTop" />
            <Label>置顶</Label>
          </div>
          <div class="space-y-2">
            <Label>内容</Label>
            <Input v-model="formData.content" type="textarea" placeholder="请输入公告内容（支持 HTML 格式）" maxlength="5000" />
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
