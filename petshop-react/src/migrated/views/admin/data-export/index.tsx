// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/data-export/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Download, FileSpreadsheet, Calendar } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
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

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-1ppoc6 p-6"}><Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle className={"flex items-center gap-2"}><FileSpreadsheet className={"w-5 h-5"} />
 数据导出 </CardTitle>
<Button onClick={openExportDialog}><Download className={"w-4 h-4 mr-2"} />
 导出数据 </Button></div></CardHeader>
<CardContent >{exportStats.value ? (<div className={"grid grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 rounded-lg"}><div className={"p-3 bg-white rounded shadow-sm"}><p className={"text-sm text-gray-500"}>总导出次数</p>
<p className={"text-2xl font-bold"}>{exportStats.value?.totalExports}</p></div>
<div className={"p-3 bg-white rounded shadow-sm"}><p className={"text-sm text-gray-500"}>成功次数</p>
<p className={"text-2xl font-bold text-green-600"}>{exportStats.value?.successfulExports}</p></div>
<div className={"p-3 bg-white rounded shadow-sm"}><p className={"text-sm text-gray-500"}>失败次数</p>
<p className={"text-2xl font-bold text-red-600"}>{exportStats.value?.failedExports}</p></div>
<div className={"p-3 bg-white rounded shadow-sm"}><p className={"text-sm text-gray-500"}>总记录数</p>
<p className={"text-2xl font-bold"}>{exportStats.value?.totalRecords}</p></div></div>) : null}
{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"} /></div>) : (<div ><h3 className={"text-lg font-semibold mb-4"}>导出历史</h3>
<Table ><TableHeader ><TableRow ><TableHead className={"w-[80px]"}>导出 ID</TableHead>
<TableHead className={"w-[120px]"}>导出类型</TableHead>
<TableHead >文件名</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[100px]"}>记录数</TableHead>
<TableHead className={"w-[160px]"}>创建时间</TableHead>
<TableHead className={"w-[160px]"}>完成时间</TableHead>
<TableHead className={"w-[120px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(exportRecords.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{getTypeLabel(row.type)}</TableCell>
<TableCell >{row.filename}</TableCell>
<TableCell ><Badge className={cn("", getStatusBadgeClass(row.status))}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell >{row.recordCount}</TableCell>
<TableCell >{new Date(row.createdAt).toLocaleString('zh-CN')}</TableCell>
<TableCell >{row.completedAt ? new Date(row.completedAt).toLocaleString('zh-CN') : '-'}</TableCell>
<TableCell className={"text-right"}>{row.status === 'completed' && row.downloadUrl ? (<Button variant={"link"} size={"sm"} onClick={(e) => { handleDownload(row) }}> 下载 </Button>) : (<span className={"text-sm text-gray-400"}>不可下载</span>)}
null</TableCell></TableRow>))}</TableBody></Table>
{!loading.value && exportRecords.value?.length === 0 ? (<div className={"text-center py-8 text-gray-500"}> 暂无导出记录 </div>) : null}</div>)}
null</CardContent></Card>
<Dialog open={exportDialogVisible.value} onOpenChange={(v) => { exportDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >导出数据</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >导出类型 
<span className={"text-red-500"}>*</span></Label>
<Select value={exportForm.type} onValueChange={(v) => { exportForm.type = v }} onValueChange={(v) => { handleExportTypeChange }}><SelectTrigger ><SelectValue placeholder={"请选择导出类型"} /></SelectTrigger>
<SelectContent >{(exportTypes)?.map((type) => (<SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>))}</SelectContent></Select></div>
{exportForm.type === 'merchants' ? (<div className={"space-y-2"}><Label >商家 ID</Label>
<Input value={exportForm.merchantId ?? ''} onChange={(e) => { exportForm.merchantId = e.target?.value ?? e }} type={"number"} min={1} placeholder={"请输入商家 ID"} /></div>) : null}
{exportForm.type === 'surveys' ? (<div className={"space-y-2"}><Label >调查 ID</Label>
<Input value={exportForm.surveyId ?? ''} onChange={(e) => { exportForm.surveyId = e.target?.value ?? e }} type={"number"} min={1} placeholder={"请输入调查 ID"} /></div>) : null}
<div className={"space-y-2"}><Label >日期范围 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex items-center gap-2"}><input className={"flex-1 p-2 border rounded-md"} type={"date"} value={exportForm.startDate ?? ''} onChange={(e) => { exportForm.startDate = e.target.value }} />
<span className={"text-gray-500"}>至</span>
<input className={"flex-1 p-2 border rounded-md"} type={"date"} value={exportForm.endDate ?? ''} onChange={(e) => { exportForm.endDate = e.target.value }} /></div></div>
<div className={"space-y-2"}><Label >导出格式</Label>
<div className={"flex items-center gap-2"}><span className={"text-sm"}>Excel (.xlsx)</span>
<Badge variant={"outline"}>仅支持 Excel 格式</Badge></div></div>
{exporting.value ? (<div className={"p-4 bg-gray-50 rounded-lg"}><div className={"w-full bg-gray-200 rounded-full h-2"}><div className={"bg-blue-600 h-2 rounded-full transition-all"} style={[{ width: `${exportProgress}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<p className={"text-sm text-center text-gray-600 mt-2"}>正在导出数据，请稍候...</p></div>) : null}</div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { exportDialogVisible.value = false }} disabled={exporting.value}>取消</Button>
<Button onClick={handleExport} disabled={exporting.value}><Download className={"w-4 h-4 mr-2"} />
 开始导出 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
