// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/medical-record/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Printer, Download, RefreshCw, Plus, Eye, Edit, Trash2 } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { getMerchantMedicalRecords, deleteMerchantMedicalRecord } from '@/api/merchant-medical'
import { useAsync } from '@/migration/compat/composables'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const searchForm = reactive({
  keyword: '',
  status: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const {
  data: recordsData,
  loading: tableLoading,
  execute: fetchRecords
} = useAsync<any>(async () => {
  const params: any = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: searchForm.keyword || undefined,
    status: searchForm.status || undefined,
    startDate: searchForm.startDate || undefined,
    endDate: searchForm.endDate || undefined
  }
  const res = await getMerchantMedicalRecords(params)
  pagination.total = res.total || 0
  return res.data || []
})

const statusMap: Record<string, { text: string; class: string }> = {
  initial: { text: '初诊', class: 'bg-blue-100 text-blue-800' },
  treatment: { text: '治疗中', class: 'bg-yellow-100 text-yellow-800' },
  completed: { text: '已完成', class: 'bg-green-100 text-green-800' },
  archived: { text: '已归档', class: 'bg-gray-100 text-gray-800' }
}

const handleView = (row: any) => {
  router.push(`/merchant/his/medical-record/detail/${row.id}`)
}

const handleEdit = (row: any) => {
  router.push(`/merchant/his/medical-record/edit/${row.id}`)
}

const handleCreate = () => {
  router.push('/merchant/his/medical-record/edit')
}

const handleDelete = (row: any) => {
  if (confirm('确定要删除该病历吗？')) {
    deleteMerchantMedicalRecord(row.id)
    toast.success('删除成功')
    fetchRecords()
  }
}

const handlePrint = (row: any) => {
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    toast.error('无法打开打印窗口，请检查浏览器设置')
    return
  }
  
  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>病历打印 - ${row.petName}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { text-align: center; color: #333; }
        .info { margin: 20px 0; }
        .info-item { margin: 10px 0; }
        .label { font-weight: bold; color: #666; }
        .section { margin-top: 30px; border-top: 2px solid #333; padding-top: 15px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        th { background-color: #f5f5f5; }
        @media print {
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <h1>宠物病历</h1>
      <div class="info">
        <div class="info-item"><span class="label">病历编号：</span>${row.id}</div>
        <div class="info-item"><span class="label">宠物名称：</span>${row.petName}</div>
        <div class="info-item"><span class="label">宠物类型：</span>${row.petType}</div>
        <div class="info-item"><span class="label">主人姓名：</span>${row.ownerName}</div>
        <div class="info-item"><span class="label">创建时间：</span>${row.createTime}</div>
        <div class="info-item"><span class="label">状态：</span>${statusMap[row.status]?.text || row.status}</div>
      </div>
      <div class="section">
        <h2>诊断信息</h2>
        <p><span class="label">诊断结果：</span>${row.diagnosis || '暂无'}</p>
      </div>
      <div class="section">
        <h2>治疗方案</h2>
        <p>${row.treatmentPlan || '暂无'}</p>
      </div>
      <div class="no-print" style="margin-top: 30px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 30px; font-size: 16px; cursor: pointer;">打印</button>
        <button onclick="window.close()" style="padding: 10px 30px; font-size: 16px; cursor: pointer; margin-left: 10px;">关闭</button>
      </div>
    </body>
    </html>
  `
  
  printWindow.document.write(printContent)
  printWindow.document.close()
}

const handleExport = () => {
  toast.info('导出功能开发中...')
}

const handleSearch = () => {
  pagination.page = 1
  fetchRecords()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  pagination.page = 1
  fetchRecords()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchRecords()
}

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

onMounted(() => {
  fetchRecords()
})

    return { __jsx: () => (
<div className={"vs-llkdy4 p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-bold text-gray-800"}>病历管理</h2>
<div className={"flex gap-2"}><Button onClick={handleCreate}><Plus className={"h-4 w-4 mr-2"} />
 新建病历 </Button>
<Button variant={"outline"} onClick={handleExport}><Download className={"h-4 w-4 mr-2"} />
 导出 </Button></div></div>
<Card className={"mb-6"}><CardContent className={"p-4"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><Label >关键字</Label>
<Input className={"w-48"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"宠物名称/主人姓名"} /></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"initial"}>初诊</SelectItem>
<SelectItem value={"treatment"}>治疗中</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem>
<SelectItem value={"archived"}>已归档</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >开始日期</Label>
<Input className={"w-36"} value={searchForm.startDate ?? ''} onChange={(e) => { searchForm.startDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"space-y-2"}><Label >结束日期</Label>
<Input className={"w-36"} value={searchForm.endDate ?? ''} onChange={(e) => { searchForm.endDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"p-0"}>{tableLoading.value ? (<div className={"flex items-center justify-center py-12"}><RefreshCw className={"h-6 w-6 animate-spin text-gray-400"} />
<span className={"ml-2 text-gray-500"}>加载中...</span></div>) : (<table className={"w-full"}><thead ><tr className={"border-b bg-gray-50"}><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>病历编号</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>宠物名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>宠物类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>主人姓名</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>主诉</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>初步诊断</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>创建时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>操作</th></tr></thead>
<tbody >{(recordsData.value)?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3 text-sm"}>{row.id}</td>
<td className={"px-4 py-3 text-sm"}>{row.petName}</td>
<td className={"px-4 py-3 text-sm"}>{row.petType}</td>
<td className={"px-4 py-3 text-sm"}>{row.ownerName}</td>
<td className={"px-4 py-3 text-sm"}>{row.chiefComplaint}</td>
<td className={"px-4 py-3 text-sm"}>{row.initialDiagnosis}</td>
<td className={"px-4 py-3 text-sm"}><span className={cn("", `px-2 py-1 rounded text-xs font-medium ${statusMap[row.status]?.class}`)}>{statusMap[row.status]?.text}</span></td>
<td className={"px-4 py-3 text-sm text-gray-500"}>{row.createTime}</td>
<td className={"px-4 py-3 text-sm"}><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleView(row) }}><Eye className={"h-3 w-3 mr-1"} />
 查看 </Button>
<Button size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-3 w-3 mr-1"} />
 编辑 </Button>
<Button size={"sm"} variant={"secondary"} onClick={(e) => { handlePrint(row) }}><Printer className={"h-3 w-3 mr-1"} />
 打印 </Button>
<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-3 w-3 mr-1"} />
 删除 </Button></div></td></tr>))}
{!recordsData.value?.length ? (<tr ><td className={"px-4 py-12 text-center text-gray-500"} colSpan={"9"}> 暂无数据 </td></tr>) : null}</tbody></table>)}
null
<div className={"flex items-center justify-between px-4 py-4 border-t"}><div className={"text-sm text-gray-500"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}> 上一页 </Button>
<span className={"text-sm text-gray-600"}>{pagination.page}
 / 
{totalPages.value}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= totalPages.value} onClick={(e) => { handlePageChange(pagination.page + 1) }}> 下一页 </Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
