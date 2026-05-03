<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Download, FileSpreadsheet, Calendar } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/card/Card.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  exportReviews,
  exportServices,
  exportPlatformSurveys,
  exportAppointments,
  exportProducts,
  exportUsers,
  exportSurveyResponses,
  getExportStats,
  type ExportRecord
} from '@/api/platform-operations'

const loading = ref(false)
const exporting = ref(false)
const exportProgress = ref(0)
const exportDialogVisible = ref(false)

const exportForm = reactive({
  type: 'reviews',
  startDate: '',
  endDate: '',
  merchantId: '',
  surveyId: '',
  format: 'excel'
})

const exportTypes = [
  { value: 'reviews', label: '评价数据' },
  { value: 'services', label: '服务数据' },
  { value: 'surveys', label: '调查数据' },
  { value: 'appointments', label: '预约数据' },
  { value: 'merchants', label: '商家数据' },
  { value: 'products', label: '商品数据' },
  { value: 'users', label: '用户数据' }
]

const exportRecords = ref<ExportRecord[]>([])
const exportStats = ref<any>(null)

const dateRange = ref<[Date, Date] | null>(null)

const fetchExportRecords = async () => {
  loading.value = true
  try {
    const response = await getExportStats('all', {
      startDate: exportForm.startDate,
      endDate: exportForm.endDate
    })
    if (response.data && response.data.data) {
      exportRecords.value = response.data.data || []
    }
  } catch (error) {
    console.error('Error fetching export records:', error)
  } finally {
    loading.value = false
  }
}

const handleExportTypeChange = () => {
  exportForm.merchantId = ''
  exportForm.surveyId = ''
}

const handleExport = async () => {
  if (!exportForm.startDate || !exportForm.endDate) {
    toast.warning('请选择日期范围')
    return
  }

  exporting.value = true
  exportProgress.value = 0
  
  try {
    const params: any = {
      startDate: exportForm.startDate,
      endDate: exportForm.endDate
    }
    
    if (exportForm.merchantId) {
      params.merchantId = Number(exportForm.merchantId)
    }
    
    let response
    let filename = ''
    
    switch (exportForm.type) {
      case 'reviews':
        response = await exportReviews(params)
        filename = `评价数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      case 'services':
        response = await exportServices(params)
        filename = `服务数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      case 'surveys':
        if (!exportForm.surveyId) {
          toast.warning('请选择要导出的调查')
          exporting.value = false
          return
        }
        response = await exportPlatformSurveys(Number(exportForm.surveyId))
        filename = `调查数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      case 'appointments':
        response = await exportAppointments(params)
        filename = `预约数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      case 'merchants':
        if (!exportForm.merchantId) {
          toast.warning('请输入商家 ID')
          exporting.value = false
          return
        }
        response = await exportProducts({ merchantId: Number(exportForm.merchantId) })
        filename = `商家数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      case 'products':
        response = await exportProducts(params)
        filename = `商品数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      case 'users':
        response = await exportUsers(params)
        filename = `用户数据_${exportForm.startDate}_${exportForm.endDate}.xlsx`
        break
      default:
        toast.error('未知的导出类型')
        exporting.value = false
        return
    }
    
    if (response.data && response.data.data) {
      const blob = new Blob([response.data.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      window.URL.revokeObjectURL(url)
      
      toast.success('导出成功')
      exportDialogVisible.value = false
      fetchExportRecords()
    }
  } catch (error) {
    toast.error('导出失败')
    console.error('Error exporting data:', error)
  } finally {
    exporting.value = false
    exportProgress.value = 0
  }
}

const handleDownload = (record: ExportRecord) => {
  if (!record.downloadUrl) {
    toast.warning('该文件已过期或不可下载')
    return
  }
  
  const link = document.createElement('a')
  link.href = record.downloadUrl
  link.download = record.filename
  link.click()
}

const getStatusBadgeClass = (status: string) => {
  const classMap: Record<string, string> = {
    pending: 'bg-gray-100 text-gray-800',
    processing: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800'
  }
  return classMap[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '等待中',
    processing: '处理中',
    completed: '已完成',
    failed: '失败'
  }
  return textMap[status] || status
}

const getTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    reviews: '评价数据',
    services: '服务数据',
    surveys: '调查数据',
    appointments: '预约数据',
    merchants: '商家数据',
    products: '商品数据',
    users: '用户数据'
  }
  return typeMap[type] || type
}

const handleDateRangeChange = (range: any) => {
  if (range && Array.isArray(range) && range.length === 2) {
    exportForm.startDate = range[0].toISOString().split('T')[0]
    exportForm.endDate = range[1].toISOString().split('T')[0]
  } else {
    exportForm.startDate = ''
    exportForm.endDate = ''
  }
}

const openExportDialog = () => {
  exportForm.type = 'reviews'
  exportForm.startDate = ''
  exportForm.endDate = ''
  exportForm.merchantId = ''
  exportForm.surveyId = ''
  exportForm.format = 'excel'
  dateRange.value = null
  exportDialogVisible.value = true
}

onMounted(() => {
  fetchExportRecords()
})
</script>

<template>
  <div class="p-6">
    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle class="flex items-center gap-2">
            <FileSpreadsheet class="w-5 h-5" /> 数据导出
          </CardTitle>
          <Button @click="openExportDialog">
            <Download class="w-4 h-4 mr-2" /> 导出数据
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="exportStats" class="grid grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
          <div class="p-3 bg-white rounded shadow-sm">
            <p class="text-sm text-gray-500">总导出次数</p>
            <p class="text-2xl font-bold">{{ exportStats.totalExports }}</p>
          </div>
          <div class="p-3 bg-white rounded shadow-sm">
            <p class="text-sm text-gray-500">成功次数</p>
            <p class="text-2xl font-bold text-green-600">{{ exportStats.successfulExports }}</p>
          </div>
          <div class="p-3 bg-white rounded shadow-sm">
            <p class="text-sm text-gray-500">失败次数</p>
            <p class="text-2xl font-bold text-red-600">{{ exportStats.failedExports }}</p>
          </div>
          <div class="p-3 bg-white rounded shadow-sm">
            <p class="text-sm text-gray-500">总记录数</p>
            <p class="text-2xl font-bold">{{ exportStats.totalRecords }}</p>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
        <div v-else>
          <h3 class="text-lg font-semibold mb-4">导出历史</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-[80px]">导出 ID</TableHead>
                <TableHead class="w-[120px]">导出类型</TableHead>
                <TableHead>文件名</TableHead>
                <TableHead class="w-[100px]">状态</TableHead>
                <TableHead class="w-[100px]">记录数</TableHead>
                <TableHead class="w-[160px]">创建时间</TableHead>
                <TableHead class="w-[160px]">完成时间</TableHead>
                <TableHead class="w-[120px] text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in exportRecords" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ getTypeLabel(row.type) }}</TableCell>
                <TableCell>{{ row.filename }}</TableCell>
                <TableCell>
                  <Badge :class="getStatusBadgeClass(row.status)">
                    {{ getStatusLabel(row.status) }}
                  </Badge>
                </TableCell>
                <TableCell>{{ row.recordCount }}</TableCell>
                <TableCell>{{ new Date(row.createdAt).toLocaleString('zh-CN') }}</TableCell>
                <TableCell>{{ row.completedAt ? new Date(row.completedAt).toLocaleString('zh-CN') : '-' }}</TableCell>
                <TableCell class="text-right">
                  <Button
                    v-if="row.status === 'completed' && row.downloadUrl"
                    variant="link"
                    size="sm"
                    @click="handleDownload(row)"
                  >
                    下载
                  </Button>
                  <span v-else class="text-sm text-gray-400">不可下载</span>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>

          <div v-if="!loading && exportRecords.length === 0" class="text-center py-8 text-gray-500">
            暂无导出记录
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="exportDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>导出数据</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>导出类型 <span class="text-red-500">*</span></Label>
            <Select v-model="exportForm.type" @update:model-value="handleExportTypeChange">
              <SelectTrigger>
                <SelectValue placeholder="请选择导出类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="type in exportTypes"
                  :key="type.value"
                  :value="type.value"
                >
                  {{ type.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div v-if="exportForm.type === 'merchants'" class="space-y-2">
            <Label>商家 ID</Label>
            <Input
              v-model="exportForm.merchantId"
              type="number"
              :min="1"
              placeholder="请输入商家 ID"
            />
          </div>
          
          <div v-if="exportForm.type === 'surveys'" class="space-y-2">
            <Label>调查 ID</Label>
            <Input
              v-model="exportForm.surveyId"
              type="number"
              :min="1"
              placeholder="请输入调查 ID"
            />
          </div>
          
          <div class="space-y-2">
            <Label>日期范围 <span class="text-red-500">*</span></Label>
            <div class="flex items-center gap-2">
              <input
                type="date"
                v-model="exportForm.startDate"
                class="flex-1 p-2 border rounded-md"
              />
              <span class="text-gray-500">至</span>
              <input
                type="date"
                v-model="exportForm.endDate"
                class="flex-1 p-2 border rounded-md"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <Label>导出格式</Label>
            <div class="flex items-center gap-2">
              <span class="text-sm">Excel (.xlsx)</span>
              <Badge variant="outline">仅支持 Excel 格式</Badge>
            </div>
          </div>

          <div v-if="exporting" class="p-4 bg-gray-50 rounded-lg">
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div class="bg-blue-600 h-2 rounded-full transition-all" :style="{ width: `${exportProgress}%` }"></div>
            </div>
            <p class="text-sm text-center text-gray-600 mt-2">正在导出数据，请稍候...</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="exportDialogVisible = false" :disabled="exporting">取消</Button>
          <Button @click="handleExport" :disabled="exporting">
            <Download class="w-4 h-4 mr-2" /> 开始导出
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
