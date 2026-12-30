// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/risk-control/price-monitors/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Check, Edit, Trash2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, TrendingUp, Zap, AlertTriangle, CheckCircle } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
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
import { Label } from '@/components/ui/label'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface PriceMonitor {
  id: number
  productId: number
  productName: string
  productImage?: string
  currentPrice: number
  basePrice: number
  deviationRate: number
  abnormalLevel: string
  isFlashSale: boolean
  status: string
  merchantName: string
  createdAt: string
}

const loading = ref(false)
const dialogVisible = ref(false)
const currentMonitor = ref<PriceMonitor | null>(null)
const handleReason = ref('')

const searchForm = reactive({
  productName: '',
  merchantName: '',
  abnormalLevel: '',
  isFlashSale: null as string | null
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<PriceMonitor[]>([])
const stats = ref({
  total: 0,
  flashSale: 0,
  abnormal: 0,
  processed: 0
})

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  onConfirm: () => {}
})

const abnormalLevelOptions = [
  { value: 'normal', label: '正常' },
  { value: 'slight', label: '轻微' },
  { value: 'moderate', label: '中度' },
  { value: 'severe', label: '严重' },
  { value: 'critical', label: '危急' }
]

const statusOptions = [
  { value: 'pending', label: '待处理' },
  { value: 'approved', label: '已批准' },
  { value: 'adjusted', label: '已调整' },
  { value: 'removed', label: '已移除' }
]

const totalPages = computed(() => {
  return Math.ceil(pagination.total / pagination.pageSize)
})

const fetchPriceMonitors = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: (pagination.page - 1).toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.productName && { productName: searchForm.productName }),
      ...(searchForm.merchantName && { merchantName: searchForm.merchantName }),
      ...(searchForm.abnormalLevel && { abnormalLevel: searchForm.abnormalLevel }),
      ...(searchForm.isFlashSale !== null && { isFlashSale: searchForm.isFlashSale })
    })
    
    const response = await fetch(`/api/risk-control/price-monitors?${params}`)
    if (!response.ok) throw new Error('获取价格监控列表失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    toast.error('获取价格监控列表失败')
    console.error('Error fetching price monitors:', error)
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  try {
    const response = await fetch('/api/risk-control/price-monitors/stats')
    if (!response.ok) throw new Error('获取统计数据失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      stats.value = data.data
    }
  } catch (error) {
    console.error('Error fetching stats:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchPriceMonitors()
}

const handleReset = () => {
  searchForm.productName = ''
  searchForm.merchantName = ''
  searchForm.abnormalLevel = ''
  searchForm.isFlashSale = null
  pagination.page = 1
  fetchPriceMonitors()
}

const handleViewDetail = (row: PriceMonitor) => {
  currentMonitor.value = row
  handleReason.value = ''
  dialogVisible.value = true
}

const handleApprove = async () => {
  if (!currentMonitor.value) return
  
  try {
    const response = await fetch(`/api/risk-control/price-monitors/${currentMonitor.value.id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: handleReason.value })
    })
    
    if (!response.ok) throw new Error('批准失败')
    
    toast.success('已批准')
    dialogVisible.value = false
    fetchPriceMonitors()
    fetchStats()
  } catch (error) {
    toast.error('批准失败')
    console.error('Error approving:', error)
  }
}

const handleAdjust = async () => {
  if (!currentMonitor.value) return
  
  if (!handleReason.value.trim()) {
    toast.warning('请输入调整说明')
    return
  }
  
  try {
    const response = await fetch(`/api/risk-control/price-monitors/${currentMonitor.value.id}/adjust`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: handleReason.value })
    })
    
    if (!response.ok) throw new Error('调整失败')
    
    toast.success('已调整')
    dialogVisible.value = false
    fetchPriceMonitors()
    fetchStats()
  } catch (error) {
    toast.error('调整失败')
    console.error('Error adjusting:', error)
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

const handleRemove = async () => {
  if (!currentMonitor.value) return
  
  if (!handleReason.value.trim()) {
    toast.warning('请输入移除原因')
    return
  }
  
  showConfirm(
    '移除确认',
    '确定要移除该价格监控记录吗？',
    async () => {
      try {
        const response = await fetch(`/api/risk-control/price-monitors/${currentMonitor.value!.id}/remove`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason: handleReason.value })
        })
        
        if (!response.ok) throw new Error('移除失败')
        
        toast.success('已移除')
        dialogVisible.value = false
        fetchPriceMonitors()
        fetchStats()
      } catch (error) {
        toast.error('移除失败')
        console.error('Error removing:', error)
      }
    }
  )
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchPriceMonitors()
}

const handlePageSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchPriceMonitors()
}

const getAbnormalLevelColor = (level: string) => {
  const colorMap: Record<string, string> = {
    'normal': 'bg-green-100 text-green-800',
    'slight': 'bg-blue-100 text-blue-800',
    'moderate': 'bg-yellow-100 text-yellow-800',
    'severe': 'bg-orange-100 text-orange-800',
    'critical': 'bg-red-100 text-red-800'
  }
  return colorMap[level] || 'bg-gray-100 text-gray-800'
}

const getAbnormalLevelLabel = (level: string) => {
  const option = abnormalLevelOptions.find(opt => opt.value === level)
  return option?.label || level
}

const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    'pending': 'bg-yellow-100 text-yellow-800',
    'approved': 'bg-green-100 text-green-800',
    'adjusted': 'bg-blue-100 text-blue-800',
    'removed': 'bg-gray-100 text-gray-800'
  }
  return colorMap[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getDeviationColor = (rate: number) => {
  if (Math.abs(rate) >= 50) return 'text-red-600'
  if (Math.abs(rate) >= 30) return 'text-orange-600'
  if (Math.abs(rate) >= 10) return 'text-gray-600'
  return 'text-green-600'
}

onMounted(() => {
  fetchPriceMonitors()
  fetchStats()
})

    return { __jsx: () => (
<div className={"vs-u1qvmo price-monitors-page space-y-6"}><div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0"}><TrendingUp className={"h-7 w-7 text-blue-600"} /></div>
<div ><div className={"text-2xl font-bold"}>{stats.value?.total}</div>
<div className={"text-sm text-muted-foreground"}>总监控数</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0"}><Zap className={"h-7 w-7 text-red-600"} /></div>
<div ><div className={"text-2xl font-bold"}>{stats.value?.flashSale}</div>
<div className={"text-sm text-muted-foreground"}>1 元秒杀</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0"}><AlertTriangle className={"h-7 w-7 text-orange-600"} /></div>
<div ><div className={"text-2xl font-bold"}>{stats.value?.abnormal}</div>
<div className={"text-sm text-muted-foreground"}>价格异常</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0"}><CheckCircle className={"h-7 w-7 text-green-600"} /></div>
<div ><div className={"text-2xl font-bold"}>{stats.value?.processed}</div>
<div className={"text-sm text-muted-foreground"}>已处理</div></div></div></CardContent></Card></div>
<Card ><CardHeader className={"pb-4"}><CardTitle className={"text-xl"}>价格监控</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4 mb-6"}><div className={"flex-1 min-w-[180px]"}><Label className={"text-sm font-medium mb-2 block"}>商品名称</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-10"} value={searchForm.productName ?? ''} onChange={(e) => { searchForm.productName = e.target?.value ?? e }} placeholder={"请输入商品名称"} /></div></div>
<div className={"w-[180px]"}><Label className={"text-sm font-medium mb-2 block"}>商家名称</Label>
<Input value={searchForm.merchantName ?? ''} onChange={(e) => { searchForm.merchantName = e.target?.value ?? e }} placeholder={"请输入商家名称"} /></div>
<div className={"w-[150px]"}><Label className={"text-sm font-medium mb-2 block"}>异常级别</Label>
<Select value={searchForm.abnormalLevel} onValueChange={(v) => { searchForm.abnormalLevel = v }}><SelectTrigger ><SelectValue placeholder={"请选择级别"} /></SelectTrigger>
<SelectContent >{(abnormalLevelOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"w-[150px]"}><Label className={"text-sm font-medium mb-2 block"}>1 元秒杀</Label>
<Select value={searchForm.isFlashSale} onValueChange={(v) => { searchForm.isFlashSale = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"true"}>是</SelectItem>
<SelectItem value={"false"}>否</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div>
<div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"flex items-center gap-2"}><div className={"h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[180px]"}>商品</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>商家</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[150px]"}>价格</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>偏差率</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>异常级别</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>1 元秒杀</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>状态</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[160px]"}>发现时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={row.id}><td className={"p-4"}>{row.id}</td>
<td className={"p-4"}><div className={"flex items-center gap-2"}>{row.productImage ? (<img className={"w-12 h-12 object-cover rounded"} src={row.productImage} alt={true} />) : null}
<span className={"font-medium"}>{row.productName}</span></div></td>
<td className={"p-4"}>{row.merchantName}</td>
<td className={"p-4"}><div ><div className={cn("", ['font-bold', getDeviationColor(row.deviationRate)])}> ¥
{row.currentPrice.toFixed(2)}</div>
<div className={"text-xs text-muted-foreground"}>基准：¥
{row.basePrice.toFixed(2)}</div></div></td>
<td className={"p-4"}><span className={cn("", ['font-bold', getDeviationColor(row.deviationRate)])}>{row.deviationRate > 0 ? '+' : ''}
{row.deviationRate}
% </span></td>
<td className={"p-4"}><Badge className={cn("", getAbnormalLevelColor(row.abnormalLevel))}>{getAbnormalLevelLabel(row.abnormalLevel)}</Badge></td>
<td className={"p-4"}>{row.isFlashSale ? (<Badge className={"bg-red-100 text-red-800"}> 秒杀 </Badge>) : (<span className={"text-muted-foreground"}>-</span>)}
null</td>
<td className={"p-4"}><Badge className={cn("", getStatusColor(row.status))}>{getStatusLabel(row.status)}</Badge></td>
<td className={"p-4 text-muted-foreground"}>{row.createdAt}</td>
<td className={"p-4"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>))}
{tableData.value?.length === 0 && !loading.value ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"10"}> 暂无数据 </td></tr>) : null}</tbody></table></div></div>
<div className={"flex items-center justify-between mt-4"}><div className={"flex items-center gap-2 text-sm text-muted-foreground"}><span >共 
{pagination.total}
 条</span>
<span >每页</span>
<select className={"h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"} value={pagination.pageSize ?? ''} onChange={(e) => { pagination.pageSize = e.target.value }} onChange={(e) => { handlePageSizeChange(pagination.pageSize) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option>
<option value={100}>100</option></select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<div className={"flex items-center gap-1 mx-2"}><span className={"text-sm"}>{pagination.page}</span>
<span className={"text-sm text-muted-foreground"}>/</span>
<span className={"text-sm text-muted-foreground"}>{totalPages.value}</span></div>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page >= totalPages.value} onClick={(e) => { handlePageChange(pagination.page + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page >= totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"sm:max-w-[600px]"}><DialogHeader ><DialogTitle >价格异常详情</DialogTitle></DialogHeader>
{currentMonitor.value ? (<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>商品名称</Label>
<div className={"font-medium"}>{currentMonitor.value?.productName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>商家名称</Label>
<div className={"font-medium"}>{currentMonitor.value?.merchantName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>当前价格</Label>
<div className={cn("", ['font-bold', getDeviationColor(currentMonitor.value?.deviationRate)])}> ¥
{currentMonitor.value?.currentPrice.toFixed(2)}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>基准价格</Label>
<div className={"font-medium"}>¥
{currentMonitor.value?.basePrice.toFixed(2)}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>偏差率</Label>
<div className={cn("", getDeviationColor(currentMonitor.value?.deviationRate))}>{currentMonitor.value?.deviationRate > 0 ? '+' : ''}
{currentMonitor.value?.deviationRate}
% </div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>异常级别</Label>
<Badge className={cn("", getAbnormalLevelColor(currentMonitor.value?.abnormalLevel))}>{getAbnormalLevelLabel(currentMonitor.value?.abnormalLevel)}</Badge></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>是否秒杀</Label>
{currentMonitor.value?.isFlashSale ? (<Badge className={"bg-red-100 text-red-800"}>是</Badge>) : (<span >否</span>)}
null</div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>状态</Label>
<Badge className={cn("", getStatusColor(currentMonitor.value?.status))}>{getStatusLabel(currentMonitor.value?.status)}</Badge></div></div>
<div className={"space-y-2"}><Label htmlFor={"handleReason"}>处理说明</Label>
<textarea className={"flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"handleReason"} value={handleReason.value ?? ''} onChange={(e) => { handleReason.value = e.target.value }} rows={"4"} placeholder={"请输入处理说明"} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
{currentMonitor.value?.status === 'pending' ? (<Button className={"bg-green-600 hover:bg-green-700"} onClick={handleApprove}><Check className={"h-4 w-4 mr-2"} />
 批准 </Button>) : null}
{currentMonitor.value?.status === 'pending' ? (<Button onClick={handleAdjust}><Edit className={"h-4 w-4 mr-2"} />
 调整 </Button>) : null}
{currentMonitor.value?.status === 'pending' ? (<Button variant={"destructive"} onClick={handleRemove}><Trash2 className={"h-4 w-4 mr-2"} />
 移除 </Button>) : null}</DialogFooter></DialogContent></Dialog>
<Dialog open={confirmDialog.value?.visible} onOpenChange={(v) => { confirmDialog.value.visible = v }}><DialogContent className={"sm:max-w-[425px]"}><DialogHeader ><DialogTitle >{confirmDialog.value?.title}</DialogTitle>
<DialogDescription >{confirmDialog.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialog.value.visible = false }}> 取消 </Button>
<Button variant={"destructive"} onClick={handleConfirm}> 确定 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
