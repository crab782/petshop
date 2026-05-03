<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getCategoryLogs,
  exportCategoryLogs
} from '@/api/categoryLog'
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
  Download,
  Search,
  RefreshCw,
  Eye,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Home,
  FileText
} from 'lucide-vue-next'
import type { CategoryLog } from '@/api/categoryLog'

const loading = ref(false)
const tableData = ref<CategoryLog[]>([])
const total = ref(0)
const selectedRows = ref<CategoryLog[]>([])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  operatorName: '',
  operationType: '',
  operationModule: '',
  startDate: '',
  endDate: ''
})

const operationTypeMap: Record<string, { label: string; variant: string }> = {
  CREATE: { label: '创建', variant: 'success' },
  UPDATE: { label: '修改', variant: 'warning' },
  DELETE: { label: '删除', variant: 'destructive' },
  QUERY: { label: '查询', variant: 'secondary' },
  EXPORT: { label: '导出', variant: 'outline' },
  IMPORT: { label: '导入', variant: 'outline' },
  AUDIT: { label: '审核', variant: 'warning' },
  APPROVE: { label: '通过', variant: 'success' },
  REJECT: { label: '拒绝', variant: 'destructive' }
}

const operationModuleMap: Record<string, string> = {
  CATEGORY: '分类管理',
  SERVICE: '服务管理',
  PRODUCT: '商品管理',
  USER: '用户管理',
  MERCHANT: '商家管理',
  ORDER: '订单管理',
  APPOINTMENT: '预约管理',
  REVIEW: '评价管理',
  SYSTEM: '系统管理'
}

const totalPages = computed(() => {
  return Math.ceil(total.value / queryParams.pageSize)
})

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  onConfirm: () => {}
})

const loadLogs = async () => {
  loading.value = true
  try {
    const res = await getCategoryLogs(queryParams)
    if (res.code === 200) {
      tableData.value = res.data.records || []
      total.value = res.data.total || 0
    } else {
      toast.error(res.message || '加载日志失败')
    }
  } catch (error: any) {
    toast.error(error.message || '加载日志失败')
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNum = 1
  loadLogs()
}

const resetQuery = () => {
  queryParams.operatorName = ''
  queryParams.operationType = ''
  queryParams.operationModule = ''
  queryParams.startDate = ''
  queryParams.endDate = ''
  queryParams.pageNum = 1
  loadLogs()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  loadLogs()
}

const handlePageSizeChange = (size: number) => {
  queryParams.pageSize = size
  queryParams.pageNum = 1
  loadLogs()
}

const handleSelectionChange = (rows: CategoryLog[]) => {
  selectedRows.value = rows
}

const isRowSelected = (row: CategoryLog) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const toggleRowSelection = (row: CategoryLog) => {
  if (isRowSelected(row)) {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  } else {
    selectedRows.value.push(row)
  }
}

const toggleSelectAll = () => {
  if (selectedRows.value.length === tableData.value.length) {
    selectedRows.value = []
  } else {
    selectedRows.value = [...tableData.value]
  }
}

const handleDetail = (row: CategoryLog) => {
  window.open(`#/admin/category-logs/detail?id=${row.id}`, '_blank')
}

const handleExport = async () => {
  try {
    const res = await exportCategoryLogs(queryParams)
    if (res) {
      const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `操作日志_${new Date().getTime()}.xlsx`
      link.click()
      window.URL.revokeObjectURL(url)
      toast.success('导出成功')
    }
  } catch (error: any) {
    toast.error(error.message || '导出失败')
  }
}

const showConfirm = (title: string, message: string, onConfirm: () => void) => {
  confirmDialog.value = {
    visible: true,
    title,
    message,
    onConfirm
  }
}

const handleConfirm = () => {
  confirmDialog.value.onConfirm()
  confirmDialog.value.visible = false
}

const handleBatchExport = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要导出的日志')
    return
  }

  showConfirm(
    '批量导出确认',
    `确定要导出选中的 ${selectedRows.value.length} 条日志吗？`,
    async () => {
      try {
        const ids = selectedRows.value.map(row => row.id).join(',')
        const res = await exportCategoryLogs({ ids })
        if (res) {
          const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
          const url = window.URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = `操作日志_批量_${new Date().getTime()}.xlsx`
          link.click()
          window.URL.revokeObjectURL(url)
          toast.success(`成功导出 ${selectedRows.value.length} 条日志`)
          selectedRows.value = []
        }
      } catch (error) {
        toast.error('批量导出失败')
      }
    }
  )
}

onMounted(() => {
  loadLogs()
})
</script>

<template>
  <div class="category-log-management space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="flex items-center hover:text-foreground transition-colors">
        <Home class="h-4 w-4" />
      </router-link>
      <span>/</span>
      <span class="flex items-center text-foreground font-medium">
        <FileText class="h-4 w-4 mr-1" />
        分类日志管理
      </span>
    </nav>

    <Card>
      <CardHeader class="pb-4">
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">操作人</label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="queryParams.operatorName"
                placeholder="请输入操作人"
                class="w-[200px] pl-10"
                @keyup.enter="handleQuery"
              />
            </div>
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">操作类型</label>
            <Select v-model="queryParams.operationType">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="CREATE">创建</SelectItem>
                <SelectItem value="UPDATE">修改</SelectItem>
                <SelectItem value="DELETE">删除</SelectItem>
                <SelectItem value="QUERY">查询</SelectItem>
                <SelectItem value="IMPORT">导入</SelectItem>
                <SelectItem value="EXPORT">导出</SelectItem>
                <SelectItem value="AUDIT">审核</SelectItem>
                <SelectItem value="APPROVE">通过</SelectItem>
                <SelectItem value="REJECT">拒绝</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">操作模块</label>
            <Select v-model="queryParams.operationModule">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="CATEGORY">分类管理</SelectItem>
                <SelectItem value="SERVICE">服务管理</SelectItem>
                <SelectItem value="PRODUCT">商品管理</SelectItem>
                <SelectItem value="USER">用户管理</SelectItem>
                <SelectItem value="MERCHANT">商家管理</SelectItem>
                <SelectItem value="ORDER">订单管理</SelectItem>
                <SelectItem value="APPOINTMENT">预约管理</SelectItem>
                <SelectItem value="REVIEW">评价管理</SelectItem>
                <SelectItem value="SYSTEM">系统管理</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">时间范围</label>
            <Input
              v-model="queryParams.startDate"
              type="date"
              class="w-[160px]"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">至</label>
            <Input
              v-model="queryParams.endDate"
              type="date"
              class="w-[160px]"
            />
          </div>
          <div class="flex gap-2">
            <Button @click="handleQuery">
              <Search class="h-4 w-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" @click="resetQuery">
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
          <div class="flex gap-2">
            <Button variant="outline" class="bg-green-600 hover:bg-green-700 text-white" @click="handleExport">
              <Download class="h-4 w-4 mr-2" />
              导出全部
            </Button>
            <Button
              variant="outline"
              class="bg-yellow-600 hover:bg-yellow-700 text-white"
              :disabled="selectedRows.length === 0"
              @click="handleBatchExport"
            >
              批量导出选中
            </Button>
          </div>
          <div v-if="selectedRows.length > 0" class="text-sm text-primary">
            已选择 {{ selectedRows.length }} 项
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
                      :model-value="selectedRows.length === tableData.length && tableData.length > 0"
                      @update:model-value="toggleSelectAll"
                    />
                  </th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">日志 ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[120px]">操作人</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[120px]">操作模块</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">操作类型</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[200px]">操作详情</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[140px]">IP 地址</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[180px]">操作时间</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in tableData"
                  :key="row.id"
                  class="border-b transition-colors hover:bg-muted/50"
                >
                  <td class="p-4">
                    <Checkbox
                      :model-value="isRowSelected(row)"
                      @update:model-value="toggleRowSelection(row)"
                    />
                  </td>
                  <td class="p-4">{{ row.id }}</td>
                  <td class="p-4">{{ row.operatorName }}</td>
                  <td class="p-4">
                    <Badge variant="outline">
                      {{ operationModuleMap[row.operationModule] || row.operationModule }}
                    </Badge>
                  </td>
                  <td class="p-4">
                    <Badge :variant="operationTypeMap[row.operationType]?.variant || 'secondary'">
                      {{ operationTypeMap[row.operationType]?.label || row.operationType }}
                    </Badge>
                  </td>
                  <td class="p-4 text-muted-foreground truncate max-w-[200px]" :title="row.operationDescription">{{ row.operationDescription || '-' }}</td>
                  <td class="p-4 font-mono text-sm">{{ row.ipAddress }}</td>
                  <td class="p-4 text-muted-foreground">{{ row.createdAt }}</td>
                  <td class="p-4">
                    <Button variant="outline" size="sm" @click="handleDetail(row)">
                      <Eye class="h-4 w-4 mr-1" />
                      详情
                    </Button>
                  </td>
                </tr>
                <tr v-if="tableData.length === 0 && !loading">
                  <td colspan="9" class="p-8 text-center text-muted-foreground">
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
              v-model="queryParams.pageSize"
              class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
              @change="handlePageSizeChange(queryParams.pageSize)"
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
              :disabled="queryParams.pageNum === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="queryParams.pageNum === 1"
              @click="handlePageChange(queryParams.pageNum - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <div class="flex items-center gap-1 mx-2">
              <span class="text-sm">{{ queryParams.pageNum }}</span>
              <span class="text-sm text-muted-foreground">/</span>
              <span class="text-sm text-muted-foreground">{{ totalPages }}</span>
            </div>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="queryParams.pageNum >= totalPages"
              @click="handlePageChange(queryParams.pageNum + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="queryParams.pageNum >= totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="confirmDialog.visible">
      <DialogContent class="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{{ confirmDialog.title }}</DialogTitle>
          <DialogDescription>{{ confirmDialog.message }}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialog.visible = false">
            取消
          </Button>
          <Button @click="handleConfirm">
            确定
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
