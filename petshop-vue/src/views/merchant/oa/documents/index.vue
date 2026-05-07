﻿<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Plus, Eye, Edit, Trash2, RefreshCw, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from 'lucide-vue-next'
import type { Document, DocumentQuery, DocumentListResponse } from '@/api/oa'
import { getDocuments, deleteDocument, publishDocument } from '@/api/oa'
import { usePagination } from '@/composables/usePagination'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

const router = useRouter()

const loading = ref(false)
const documentList = ref<Document[]>([])
const total = ref(0)
const confirmDialog = ref(false)
const pendingAction = ref<{ type: 'delete' | 'publish', row: Document } | null>(null)

const queryParams = reactive<DocumentQuery>({
  page: 1,
  pageSize: 10,
  type: undefined,
  status: undefined,
  keyword: undefined
})

const typeOptions = [
  { value: 'notice', label: '通知' },
  { value: 'announcement', label: '公告' },
  { value: 'policy', label: '政策' },
  { value: 'report', label: '报告' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'draft', label: '草稿', class: 'bg-gray-100 text-gray-800' },
  { value: 'published', label: '已发布', class: 'bg-green-100 text-green-800' },
  { value: 'archived', label: '已归档', class: 'bg-yellow-100 text-yellow-800' }
]

const totalPages = computed(() => Math.ceil(total.value / queryParams.pageSize))

const getDocumentList = async () => {
  loading.value = true
  try {
    const res = await getDocuments(queryParams)
    documentList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取公文列表失败:', error)
    toast.error('获取公文列表失败')
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.page = 1
  queryParams.pageSize = 10
  queryParams.type = undefined
  queryParams.status = undefined
  queryParams.keyword = undefined
  getDocumentList()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  getDocumentList()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getDocumentList()
}

const viewDetail = (row: Document) => {
  router.push(`/merchant/oa/documents/detail?id=${row.id}`)
}

const handleEdit = (row: Document) => {
  router.push(`/merchant/oa/documents/create?id=${row.id}`)
}

const handleDelete = (row: Document) => {
  pendingAction.value = { type: 'delete', row }
  confirmDialog.value = true
}

const handlePublish = (row: Document) => {
  pendingAction.value = { type: 'publish', row }
  confirmDialog.value = true
}

const confirmAction = async () => {
  if (!pendingAction.value) return

  try {
    if (pendingAction.value.type === 'delete') {
      await deleteDocument(pendingAction.value.row.id)
      toast.success('删除成功')
    } else if (pendingAction.value.type === 'publish') {
      await publishDocument(pendingAction.value.row.id)
      toast.success('发布成功')
    }
    confirmDialog.value = false
    pendingAction.value = null
    getDocumentList()
  } catch (error: any) {
    console.error('操作失败:', error)
    toast.error('操作失败')
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  getDocumentList()
})
</script>

<template>
  <div class="oa-documents p-6">
    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-center mb-5">
          <h2 class="text-xl font-semibold text-gray-900">公文管理</h2>
          <Button class="bg-primary" @click="$router.push('/merchant/oa/documents/create')">
            <Plus class="h-4 w-4 mr-1" />
            发布公文
          </Button>
        </div>

        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">公文类型</label>
            <Select v-model="queryParams.type">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in typeOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">状态</label>
            <Select v-model="queryParams.status">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in statusOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">搜索</label>
            <Input
              v-model="queryParams.keyword"
              placeholder="搜索公文标题"
              class="w-[200px]"
              @keyup.enter="getDocumentList"
            />
          </div>
          <div class="flex gap-2">
            <Button class="bg-primary" @click="getDocumentList">
              <Search class="h-4 w-4 mr-1" />
              查询
            </Button>
            <Button variant="outline" @click="resetQuery">
              <RefreshCw class="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="documentList.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无公文数据</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">标题</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">发布人</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-600">阅读数</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">发布时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">创建时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in documentList" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.id }}</td>
                <td class="py-3 px-4 text-sm font-medium text-gray-900 max-w-[200px] truncate">{{ row.title }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ typeOptions.find(opt => opt.value === row.type)?.label || row.type }}</td>
                <td class="py-3 px-4">
                  <Badge :class="statusOptions.find(opt => opt.value === row.status)?.class">
                    {{ statusOptions.find(opt => opt.value === row.status)?.label || row.status }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.publisherName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700 text-center">{{ row.readCount }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.publishedAt ? formatDate(row.publishedAt) : '-' }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ formatDate(row.createdAt) }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="viewDetail(row)">
                      <Eye class="h-4 w-4 mr-1" />
                      查看
                    </Button>
                    <Button
                      v-if="row.status === 'draft'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-primary"
                      @click="handleEdit(row)"
                    >
                      <Edit class="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button
                      v-if="row.status === 'draft'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-green-600"
                      @click="handlePublish(row)"
                    >
                      发布
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-red-600" @click="handleDelete(row)">
                      <Trash2 class="h-4 w-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="total > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>共 {{ total }} 条</span>
            <span>每页</span>
            <Select :model-value="queryParams.pageSize.toString()" @update:model-value="(v) => handlePageSizeChange(Number(v))">
              <SelectTrigger class="w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="queryParams.page === 1" @click="handlePageChange(1)">
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="queryParams.page === 1" @click="handlePageChange(queryParams.page - 1)">
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">{{ queryParams.page }} / {{ totalPages }}</span>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="queryParams.page === totalPages" @click="handlePageChange(queryParams.page + 1)">
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="queryParams.page === totalPages" @click="handlePageChange(totalPages)">
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="confirmDialog">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>确认操作</DialogTitle>
        </DialogHeader>
        <p class="py-4 text-gray-600">
          确定要{{ pendingAction?.type === 'delete' ? '删除' : '发布' }}该公文吗？
        </p>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialog = false">取消</Button>
          <Button class="bg-primary" @click="confirmAction">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
