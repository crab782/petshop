<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  getDocumentList,
  deleteDocument,
  publishDocument,
  withdrawDocument,
  archiveDocument,
  batchPublish,
  batchDelete,
  batchArchive,
  type Document,
  type DocumentQuery
} from '@/api/admin/oa'
import { Plus, Edit, Trash2, Search, RefreshCw, Eye, Send, Archive, RotateCcw } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'

const router = useRouter()

const loading = ref(false)
const documentList = ref<Document[]>([])
const searchQuery = ref('')
const typeFilter = ref('')
const statusFilter = ref('')
const selectedIds = ref<number[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const confirmDialogVisible = ref(false)
const confirmTitle = ref('')
const confirmMessage = ref('')
const confirmCallback = ref<() => void>(() => {})

const promptDialogVisible = ref(false)
const promptTitle = ref('')
const promptValue = ref('')
const promptCallback = ref<(value: string) => void>(() => {})

const typeMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  notice: { label: '通知', variant: 'default' },
  announcement: { label: '公告', variant: 'default' },
  policy: { label: '制度', variant: 'outline' },
  report: { label: '报告', variant: 'secondary' },
  circular: { label: '通报', variant: 'secondary' },
  decision: { label: '决定', variant: 'destructive' },
  other: { label: '其他', variant: 'secondary' }
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  draft: { label: '草稿', variant: 'secondary' },
  pending: { label: '待发布', variant: 'outline' },
  published: { label: '已发布', variant: 'default' },
  archived: { label: '已归档', variant: 'secondary' },
  withdrawn: { label: '已撤回', variant: 'destructive' }
}

const secretLevelMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  public: { label: '公开', variant: 'secondary' },
  internal: { label: '内部', variant: 'secondary' },
  confidential: { label: '机密', variant: 'outline' },
  secret: { label: '秘密', variant: 'destructive' },
  top_secret: { label: '绝密', variant: 'destructive' }
}

const priorityMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  normal: { label: '普通', variant: 'secondary' },
  urgent: { label: '紧急', variant: 'outline' },
  very_urgent: { label: '特急', variant: 'destructive' }
}

const filteredDocuments = computed(() => {
  let result = documentList.value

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

const paginatedDocuments = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredDocuments.value.slice(start, end)
})

const loadDocuments = async () => {
  loading.value = true
  try {
    const params: DocumentQuery = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (typeFilter.value) params.type = typeFilter.value
    if (statusFilter.value) params.status = statusFilter.value

    const response = await getDocumentList(params)
    documentList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载公文列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadDocuments()
}

const handleReset = () => {
  searchQuery.value = ''
  typeFilter.value = ''
  statusFilter.value = ''
  pagination.value.current = 1
  loadDocuments()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadDocuments()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadDocuments()
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedIds.value = paginatedDocuments.value.map(d => d.id)
  } else {
    selectedIds.value = []
  }
}

const handleSelectOne = (id: number, checked: boolean) => {
  if (checked) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  } else {
    selectedIds.value = selectedIds.value.filter(i => i !== id)
  }
}

const isAllSelected = computed(() => {
  return paginatedDocuments.value.length > 0 && 
    paginatedDocuments.value.every(d => selectedIds.value.includes(d.id))
})

const handleCreate = () => {
  router.push('/admin/document/create')
}

const handleEdit = (row: Document) => {
  router.push({ path: '/admin/document/create', query: { id: row.id } })
}

const handleViewDetail = (row: Document) => {
  router.push({ path: '/admin/document/detail', query: { id: row.id } })
}

const showConfirm = (title: string, message: string, callback: () => void) => {
  confirmTitle.value = title
  confirmMessage.value = message
  confirmCallback.value = callback
  confirmDialogVisible.value = true
}

const handleConfirmAction = () => {
  confirmDialogVisible.value = false
  confirmCallback.value()
}

const showPrompt = (title: string, callback: (value: string) => void) => {
  promptTitle.value = title
  promptValue.value = ''
  promptCallback.value = callback
  promptDialogVisible.value = true
}

const handlePromptAction = () => {
  if (!promptValue.value.trim()) {
    toast.warning('请输入撤回原因')
    return
  }
  promptDialogVisible.value = false
  promptCallback.value(promptValue.value)
}

const handleDelete = (row: Document) => {
  showConfirm('删除确认', `确定要删除公文 "${row.title}" 吗？`, async () => {
    try {
      await deleteDocument(row.id)
      toast.success('删除成功')
      loadDocuments()
    } catch (error) {
      toast.error('删除失败')
    }
  })
}

const handlePublish = (row: Document) => {
  showConfirm('发布确认', `确定要发布公文 "${row.title}" 吗？`, async () => {
    try {
      await publishDocument(row.id)
      toast.success('发布成功')
      loadDocuments()
    } catch (error) {
      toast.error('发布失败')
    }
  })
}

const handleWithdraw = (row: Document) => {
  showPrompt('撤回确认', async (value) => {
    try {
      await withdrawDocument(row.id, value)
      toast.success('撤回成功')
      loadDocuments()
    } catch (error) {
      toast.error('撤回失败')
    }
  })
}

const handleArchive = (row: Document) => {
  showConfirm('归档确认', `确定要归档公文 "${row.title}" 吗？`, async () => {
    try {
      await archiveDocument(row.id)
      toast.success('归档成功')
      loadDocuments()
    } catch (error) {
      toast.error('归档失败')
    }
  })
}

const handleBatchPublish = () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要发布的公文')
    return
  }

  const drafts = paginatedDocuments.value.filter(row => 
    selectedIds.value.includes(row.id) && (row.status === 'draft' || row.status === 'pending')
  )
  if (drafts.length === 0) {
    toast.info('所选公文都已发布')
    return
  }

  showConfirm('批量发布确认', `确定要发布选中的 ${drafts.length} 篇公文吗？`, async () => {
    try {
      await batchPublish(drafts.map(d => d.id))
      toast.success(`成功发布 ${drafts.length} 篇公文`)
      selectedIds.value = []
      loadDocuments()
    } catch (error) {
      toast.error('批量发布失败')
    }
  })
}

const handleBatchDelete = () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要删除的公文')
    return
  }

  showConfirm('批量删除确认', `确定要删除选中的 ${selectedIds.value.length} 篇公文吗？此操作不可恢复！`, async () => {
    try {
      await batchDelete(selectedIds.value)
      toast.success(`成功删除 ${selectedIds.value.length} 篇公文`)
      selectedIds.value = []
      loadDocuments()
    } catch (error) {
      toast.error('批量删除失败')
    }
  })
}

const handleBatchArchive = () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要归档的公文')
    return
  }

  const published = paginatedDocuments.value.filter(row => 
    selectedIds.value.includes(row.id) && row.status === 'published'
  )
  if (published.length === 0) {
    toast.info('所选公文都已归档或不是已发布状态')
    return
  }

  showConfirm('批量归档确认', `确定要归档选中的 ${published.length} 篇公文吗？`, async () => {
    try {
      await batchArchive(published.map(d => d.id))
      toast.success(`成功归档 ${published.length} 篇公文`)
      selectedIds.value = []
      loadDocuments()
    } catch (error) {
      toast.error('批量归档失败')
    }
  })
}

const getContentSummary = (content: string, maxLength = 50) => {
  if (content.length <= maxLength) return content
  return content.substring(0, maxLength) + '...'
}

const totalPages = () => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
}

onMounted(() => {
  loadDocuments()
})
</script>

<template>
  <div class="p-5">
    <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span class="text-foreground">公文管理</span>
    </div>

    <Card class="mb-4">
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-end gap-4">
          <div class="flex flex-col gap-2">
            <Label>关键词搜索</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                v-model="searchQuery"
                placeholder="请输入公文标题"
                class="w-[200px] pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          <div class="flex flex-col gap-2">
            <Label>公文类型</Label>
            <Select v-model="typeFilter">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部类型</SelectItem>
                <SelectItem value="notice">通知</SelectItem>
                <SelectItem value="announcement">公告</SelectItem>
                <SelectItem value="policy">制度</SelectItem>
                <SelectItem value="report">报告</SelectItem>
                <SelectItem value="circular">通报</SelectItem>
                <SelectItem value="decision">决定</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-2">
            <Label>状态</Label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部状态</SelectItem>
                <SelectItem value="draft">草稿</SelectItem>
                <SelectItem value="pending">待发布</SelectItem>
                <SelectItem value="published">已发布</SelectItem>
                <SelectItem value="archived">已归档</SelectItem>
                <SelectItem value="withdrawn">已撤回</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button @click="handleSearch">
            <Search class="w-4 h-4 mr-2" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <div class="flex gap-2">
            <Button :disabled="selectedIds.length > 0" @click="handleCreate">
              <Plus class="w-4 h-4 mr-2" />
              创建公文
            </Button>
            <Button
              variant="default"
              class="bg-green-600 hover:bg-green-700"
              :disabled="selectedIds.length === 0"
              @click="handleBatchPublish"
            >
              <Send class="w-4 h-4 mr-2" />
              批量发布
            </Button>
            <Button
              variant="outline"
              :disabled="selectedIds.length === 0"
              @click="handleBatchArchive"
            >
              <Archive class="w-4 h-4 mr-2" />
              批量归档
            </Button>
            <Button
              variant="destructive"
              :disabled="selectedIds.length === 0"
              @click="handleBatchDelete"
            >
              <Trash2 class="w-4 h-4 mr-2" />
              批量删除
            </Button>
          </div>
          <div v-if="selectedIds.length > 0" class="text-sm text-blue-500">
            已选择 {{ selectedIds.length }} 项
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                  <Checkbox
                    :checked="isAllSelected"
                    @update:checked="handleSelectAll"
                  />
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">公文 ID</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标题</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">内容摘要</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">密级</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">紧急程度</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">阅读人数</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">发布时间</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="loading">
                <td colspan="11" class="px-6 py-4 text-center text-gray-500">加载中...</td>
              </tr>
              <tr v-else-if="paginatedDocuments.length === 0">
                <td colspan="11" class="px-6 py-4 text-center text-gray-500">暂无数据</td>
              </tr>
              <tr v-for="row in paginatedDocuments" :key="row.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <Checkbox
                    :checked="selectedIds.includes(row.id)"
                    @update:checked="handleSelectOne(row.id, $event)"
                  />
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.id }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.title }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ getContentSummary(row.content) }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge :variant="typeMap[row.type]?.variant || 'secondary'">
                    {{ typeMap[row.type]?.label || row.type }}
                  </Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge :variant="statusMap[row.status]?.variant || 'secondary'">
                    {{ statusMap[row.status]?.label || row.status }}
                  </Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge :variant="secretLevelMap[row.secretLevel]?.variant || 'secondary'">
                    {{ secretLevelMap[row.secretLevel]?.label || row.secretLevel }}
                  </Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge :variant="priorityMap[row.priority]?.variant || 'secondary'">
                    {{ priorityMap[row.priority]?.label || row.priority }}
                  </Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.readCount }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.publishedAt }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm space-x-1">
                  <Button variant="outline" size="sm" @click="handleViewDetail(row)">
                    <Eye class="w-4 h-4 mr-1" />
                    详情
                  </Button>
                  <Button
                    v-if="row.status === 'draft' || row.status === 'pending'"
                    variant="default"
                    size="sm"
                    class="bg-green-600 hover:bg-green-700"
                    @click="handlePublish(row)"
                  >
                    发布
                  </Button>
                  <Button
                    v-if="row.status === 'published'"
                    variant="outline"
                    size="sm"
                    @click="handleWithdraw(row)"
                  >
                    <RotateCcw class="w-4 h-4 mr-1" />
                    撤回
                  </Button>
                  <Button
                    v-if="row.status === 'published'"
                    variant="outline"
                    size="sm"
                    @click="handleArchive(row)"
                  >
                    <Archive class="w-4 h-4 mr-1" />
                    归档
                  </Button>
                  <Button
                    v-if="row.status === 'draft'"
                    variant="outline"
                    size="sm"
                    @click="handleEdit(row)"
                  >
                    <Edit class="w-4 h-4 mr-1" />
                    编辑
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    @click="handleDelete(row)"
                  >
                    <Trash2 class="w-4 h-4 mr-1" />
                    删除
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="mt-4 flex items-center justify-between">
          <div class="text-sm text-gray-500">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center space-x-2">
            <select
              v-model="pagination.pageSize"
              @change="handlePageSizeChange(pagination.pageSize)"
              class="border border-gray-300 rounded-md px-2 py-1 text-sm"
            >
              <option :value="10">10条/页</option>
              <option :value="20">20条/页</option>
              <option :value="50">50条/页</option>
              <option :value="100">100条/页</option>
            </select>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.current === 1"
              @click="handlePageChange(pagination.current - 1)"
            >
              上一页
            </Button>
            <span class="text-sm text-gray-500">第 {{ pagination.current }} / {{ totalPages() }} 页</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.current >= totalPages()"
              @click="handlePageChange(pagination.current + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="confirmDialogVisible" @update:open="confirmDialogVisible = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>{{ confirmTitle }}</DialogTitle>
        </DialogHeader>
        <p class="text-gray-600">{{ confirmMessage }}</p>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialogVisible = false">取消</Button>
          <Button @click="handleConfirmAction">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="promptDialogVisible" @update:open="promptDialogVisible = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>{{ promptTitle }}</DialogTitle>
        </DialogHeader>
        <div>
          <Label>撤回原因 <span class="text-red-500">*</span></Label>
          <textarea
            v-model="promptValue"
            placeholder="请输入撤回原因"
            rows="4"
            class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 mt-2"
          ></textarea>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="promptDialogVisible = false">取消</Button>
          <Button @click="handlePromptAction">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
