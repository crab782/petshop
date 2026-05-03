<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import {
  getExceptionList,
  handleException,
  batchHandleExceptions,
  exportExceptions,
  type ExceptionRecord,
  type ExceptionQueryParams,
  type ExceptionStatus,
  type ExceptionLevel,
  type ExceptionType
} from '@/api/admin/exception-management'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
  Search,
  RefreshCw,
  Eye,
  Play,
  CheckCircle,
  XCircle,
  Download,
  Zap,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-vue-next'

const router = useRouter()
const loading = ref(false)
const exceptionList = ref<ExceptionRecord[]>([])
const total = ref(0)
const batchLoading = ref(false)

const searchForm = reactive<ExceptionQueryParams>({
  page: 1,
  pageSize: 20,
  type: undefined,
  level: undefined,
  status: undefined,
  module: undefined,
  keyword: undefined,
  startDate: undefined,
  endDate: undefined,
  orderBy: 'occurredAt',
  order: 'desc'
})

const exceptionTypeOptions = [
  { value: 'system', label: '系统异常', variant: 'destructive' },
  { value: 'business', label: '业务异常', variant: 'warning' },
  { value: 'data', label: '数据异常', variant: 'secondary' },
  { value: 'security', label: '安全异常', variant: 'destructive' },
  { value: 'performance', label: '性能异常', variant: 'warning' },
  { value: 'other', label: '其他异常', variant: 'secondary' }
]

const exceptionLevelOptions = [
  { value: 'critical', label: '严重', variant: 'destructive' },
  { value: 'major', label: '主要', variant: 'warning' },
  { value: 'minor', label: '次要', variant: 'secondary' },
  { value: 'warning', label: '警告', variant: 'warning' },
  { value: 'info', label: '提示', variant: 'secondary' }
]

const exceptionStatusOptions = [
  { value: 'pending', label: '待处理', variant: 'warning' },
  { value: 'processing', label: '处理中', variant: 'default' },
  { value: 'resolved', label: '已解决', variant: 'success' },
  { value: 'ignored', label: '已忽略', variant: 'secondary' },
  { value: 'escalated', label: '已升级', variant: 'destructive' }
]

const selectedExceptions = ref<number[]>([])
const promptDialog = ref({
  visible: false,
  title: '',
  placeholder: '',
  value: '',
  onConfirm: (value: string) => {}
})

const totalPages = computed(() => {
  return Math.ceil(total.value / searchForm.pageSize)
})

const fetchExceptionList = async () => {
  loading.value = true
  try {
    const data = await getExceptionList(searchForm)
    exceptionList.value = data
    total.value = data.length
  } catch (error) {
    toast.error('获取异常列表失败')
    console.error('Error fetching exception list:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  searchForm.page = 1
  fetchExceptionList()
}

const handleReset = () => {
  searchForm.type = undefined
  searchForm.level = undefined
  searchForm.status = undefined
  searchForm.module = undefined
  searchForm.keyword = undefined
  searchForm.startDate = undefined
  searchForm.endDate = undefined
  searchForm.page = 1
  fetchExceptionList()
}

const handleViewDetail = (row: ExceptionRecord) => {
  router.push(`/admin/exceptions/${row.id}`)
}

const showPrompt = (title: string, placeholder: string, onConfirm: (value: string) => void) => {
  promptDialog.value = {
    visible: true,
    title,
    placeholder,
    value: '',
    onConfirm
  }
}

const handlePromptConfirm = () => {
  promptDialog.value.onConfirm(promptDialog.value.value)
  promptDialog.value.visible = false
}

const handleProcess = async (row: ExceptionRecord) => {
  showPrompt('处理异常', '请输入详细的处理过程和结果...', async (value) => {
    try {
      await handleException(row.id, {
        action: 'process',
        comment: value
      })
      toast.success('处理成功')
      fetchExceptionList()
    } catch (error) {
      toast.error('处理失败')
    }
  })
}

const handleResolve = async (row: ExceptionRecord) => {
  showPrompt('解决异常', '请输入解决方案和预防措施...', async (value) => {
    try {
      await handleException(row.id, {
        action: 'resolve',
        comment: value
      })
      toast.success('解决成功')
      fetchExceptionList()
    } catch (error) {
      toast.error('解决失败')
    }
  })
}

const handleIgnore = async (row: ExceptionRecord) => {
  showPrompt('忽略异常', '请说明忽略此异常的原因...', async (value) => {
    try {
      await handleException(row.id, {
        action: 'ignore',
        comment: value
      })
      toast.success('忽略成功')
      fetchExceptionList()
    } catch (error) {
      toast.error('忽略失败')
    }
  })
}

const handleBatchProcess = async () => {
  if (selectedExceptions.value.length === 0) {
    toast.warning('请至少选择一条记录')
    return
  }

  showPrompt('批量处理异常', '请输入批量处理说明...', async (value) => {
    try {
      batchLoading.value = true
      await batchHandleExceptions(selectedExceptions.value, 'process', { comment: value })
      toast.success(`批量处理成功 ${selectedExceptions.value.length} 条记录`)
      selectedExceptions.value = []
      fetchExceptionList()
    } catch (error) {
      toast.error('批量处理失败')
    } finally {
      batchLoading.value = false
    }
  })
}

const handleExport = async () => {
  try {
    const data = await exportExceptions(searchForm)
    const blob = new Blob([data], { type: 'application/vnd.ms-excel' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `异常数据_${new Date().toISOString().split('T')[0]}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
  }
}

const getLevelVariant = (level: ExceptionLevel) => {
  const option = exceptionLevelOptions.find((opt) => opt.value === level)
  return option?.variant || 'secondary'
}

const getStatusVariant = (status: ExceptionStatus) => {
  const option = exceptionStatusOptions.find((opt) => opt.value === status)
  return option?.variant || 'secondary'
}

const getTypeVariant = (type: ExceptionType) => {
  const option = exceptionTypeOptions.find((opt) => opt.value === type)
  return option?.variant || 'secondary'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const handlePageChange = (page: number) => {
  searchForm.page = page
  fetchExceptionList()
}

const handlePageSizeChange = (size: number) => {
  searchForm.pageSize = size
  searchForm.page = 1
  fetchExceptionList()
}

const isExceptionSelected = (id: number) => {
  return selectedExceptions.value.includes(id)
}

const toggleExceptionSelection = (id: number) => {
  if (isExceptionSelected(id)) {
    selectedExceptions.value = selectedExceptions.value.filter(i => i !== id)
  } else {
    selectedExceptions.value.push(id)
  }
}

const toggleSelectAll = () => {
  if (selectedExceptions.value.length === exceptionList.value.length) {
    selectedExceptions.value = []
  } else {
    selectedExceptions.value = exceptionList.value.map(item => item.id)
  }
}

onMounted(() => {
  fetchExceptionList()
})
</script>

<template>
  <div class="exception-list-page space-y-6">
    <Card>
      <CardHeader class="pb-4">
        <CardTitle class="text-lg">异常搜索</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">关键字</label>
            <Input
              v-model="searchForm.keyword"
              placeholder="搜索标题、描述、错误码"
              class="w-[240px]"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">异常类型</label>
            <Select v-model="searchForm.type">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in exceptionTypeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">异常级别</label>
            <Select v-model="searchForm.level">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in exceptionLevelOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">状态</label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in exceptionStatusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">模块</label>
            <Input v-model="searchForm.module" placeholder="模块名称" class="w-[150px]" />
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">发生时间</label>
            <Input
              v-model="searchForm.startDate"
              type="date"
              class="w-[160px]"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">至</label>
            <Input
              v-model="searchForm.endDate"
              type="date"
              class="w-[160px]"
            />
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

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle class="text-lg">异常列表</CardTitle>
          <div class="flex gap-2">
            <Button
              :disabled="selectedExceptions.length === 0"
              :loading="batchLoading"
              @click="handleBatchProcess"
            >
              <Zap class="h-4 w-4 mr-2" />
              批量处理
            </Button>
            <Button variant="outline" class="bg-green-600 hover:bg-green-700 text-white" @click="handleExport">
              <Download class="h-4 w-4 mr-2" />
              导出
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div class="rounded-md border">
          <div class="relative">
            <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
              <div class="flex items-center gap-2">
                <Loader2 class="h-4 w-4 animate-spin" />
                <span class="text-sm text-muted-foreground">加载中...</span>
              </div>
            </div>
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="h-12 px-4 text-left align-middle font-medium w-[55px]">
                    <Checkbox
                      :model-value="selectedExceptions.length === exceptionList.length && exceptionList.length > 0"
                      @update:model-value="toggleSelectAll"
                    />
                  </th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">异常类型</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">级别</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">状态</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[200px]">标题</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[120px]">模块</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[120px]">错误码</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[160px]">发生时间</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[120px]">处理人</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[280px]">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in exceptionList"
                  :key="row.id"
                  class="border-b transition-colors hover:bg-muted/50"
                >
                  <td class="p-4">
                    <Checkbox
                      :model-value="isExceptionSelected(row.id)"
                      @update:model-value="toggleExceptionSelection(row.id)"
                    />
                  </td>
                  <td class="p-4">{{ row.id }}</td>
                  <td class="p-4">
                    <Badge :variant="getTypeVariant(row.type)">
                      {{ exceptionTypeOptions.find((opt) => opt.value === row.type)?.label }}
                    </Badge>
                  </td>
                  <td class="p-4">
                    <Badge :variant="getLevelVariant(row.level)">
                      {{ exceptionLevelOptions.find((opt) => opt.value === row.level)?.label }}
                    </Badge>
                  </td>
                  <td class="p-4">
                    <Badge :variant="getStatusVariant(row.status)">
                      {{ exceptionStatusOptions.find((opt) => opt.value === row.status)?.label }}
                    </Badge>
                  </td>
                  <td class="p-4 font-medium truncate max-w-[200px]" :title="row.title">{{ row.title }}</td>
                  <td class="p-4 text-muted-foreground">{{ row.module || '-' }}</td>
                  <td class="p-4 text-muted-foreground">{{ row.errorCode || '-' }}</td>
                  <td class="p-4 text-muted-foreground">{{ formatDate(row.occurredAt) }}</td>
                  <td class="p-4 text-muted-foreground">{{ row.assignedToName || '-' }}</td>
                  <td class="p-4">
                    <div class="flex items-center gap-2">
                      <Button variant="outline" size="sm" @click="handleViewDetail(row)">
                        <Eye class="h-4 w-4 mr-1" />
                        详情
                      </Button>
                      <Button
                        v-if="row.status !== 'resolved'"
                        variant="outline"
                        size="sm"
                        class="text-green-600 border-green-600 hover:bg-green-50"
                        @click="handleProcess(row)"
                      >
                        <Play class="h-4 w-4 mr-1" />
                        处理
                      </Button>
                      <Button
                        v-if="row.status !== 'resolved'"
                        variant="outline"
                        size="sm"
                        @click="handleResolve(row)"
                      >
                        <CheckCircle class="h-4 w-4 mr-1" />
                        解决
                      </Button>
                      <Button
                        v-if="row.status !== 'resolved' && row.status !== 'ignored'"
                        variant="outline"
                        size="sm"
                        class="text-gray-600"
                        @click="handleIgnore(row)"
                      >
                        <XCircle class="h-4 w-4 mr-1" />
                        忽略
                      </Button>
                    </div>
                  </td>
                </tr>
                <tr v-if="exceptionList.length === 0 && !loading">
                  <td colspan="11" class="p-8 text-center text-muted-foreground">
                    暂无数据
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <span>共 {{ total }} 条</span>
            <span>每页</span>
            <select
              v-model="searchForm.pageSize"
              class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
              @change="handlePageSizeChange(searchForm.pageSize)"
            >
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="searchForm.page === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="searchForm.page === 1"
              @click="handlePageChange(searchForm.page - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <div class="flex items-center gap-1 mx-2">
              <span class="text-sm">{{ searchForm.page }}</span>
              <span class="text-sm text-muted-foreground">/</span>
              <span class="text-sm text-muted-foreground">{{ totalPages }}</span>
            </div>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="searchForm.page >= totalPages"
              @click="handlePageChange(searchForm.page + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="searchForm.page >= totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="promptDialog.visible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{{ promptDialog.title }}</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <textarea
            v-model="promptDialog.value"
            class="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            :placeholder="promptDialog.placeholder"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" @click="promptDialog.visible = false">
            取消
          </Button>
          <Button @click="handlePromptConfirm">
            确定
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
