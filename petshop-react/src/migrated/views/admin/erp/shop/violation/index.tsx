// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/shop/violation/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { DynamicComponent, RouterLinkCompat } from '@/migration/compat/jsx'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getShopViolationList, handleShopViolation, type ShopViolation } from '@/api/erp/shop-violation'
import { TriangleAlert, Eye, Edit, Search, RotateCcw, RefreshCw, AlertCircle, AlertTriangle, AlertOctagon, Info } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import './index.migrated.css'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'ShopViolation'
})

















const loading = ref(false)
const violations = ref<ShopViolation[]>([])
const detailDialogVisible = ref(false)
const handleDialogVisible = ref(false)
const appealDialogVisible = ref(false)
const selectedViolation = ref<ShopViolation | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ShopViolation[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 违规类型筛选
const violationTypeFilter = ref('')

// 违规等级筛选
const violationLevelFilter = ref('')

// 状态筛选
const statusFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

// 处理表单
const handleForm = ref({
  penaltyType: '',
  penaltyAmount: undefined as number | undefined,
  penaltyPoints: 0,
  remark: ''
})

// 统计数据
const statsCards = ref([
  { title: '总违规数', value: 0, icon: AlertTriangle, iconColor: 'text-red-500', bgColor: 'bg-red-50' },
  { title: '轻微违规', value: 0, icon: Info, iconColor: 'text-blue-500', bgColor: 'bg-blue-50' },
  { title: '一般违规', value: 0, icon: AlertCircle, iconColor: 'text-amber-500', bgColor: 'bg-amber-50' },
  { title: '严重违规', value: 0, icon: AlertOctagon, iconColor: 'text-red-600', bgColor: 'bg-red-50' }
])

const fetchViolationList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (violationTypeFilter.value) {
      params.violationType = violationTypeFilter.value
    }
    
    if (violationLevelFilter.value) {
      params.violationLevel = violationLevelFilter.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getShopViolationList(params)
    violations.value = res.data || []
    total.value = res.total || 0
    
    updateStatsCards()
  } catch {
    toast.error('获取店铺违规列表失败')
  } finally {
    loading.value = false
  }
}

const updateStatsCards = () => {
  const total = violations.value.length
  const minor = violations.value.filter(v => v.violationLevel === 'minor').length
  const moderate = violations.value.filter(v => v.violationLevel === 'moderate').length
  const serious = violations.value.filter(v => v.violationLevel === 'serious' || v.violationLevel === 'critical').length
  
  statsCards.value[0].value = total
  statsCards.value[1].value = minor
  statsCards.value[2].value = moderate
  statsCards.value[3].value = serious
}

const handleSearch = () => {
  currentPage.value = 1
  fetchViolationList()
}

const handleReset = () => {
  searchKeyword.value = ''
  violationTypeFilter.value = ''
  violationLevelFilter.value = ''
  statusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchViolationList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchViolationList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchViolationList()
}

const handleSelectionChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const rowId = target.value
  const row = violations.value.find(v => v.id.toString() === rowId)
  if (row && target.checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else if (row) {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleViewDetail = (row: ShopViolation) => {
  selectedViolation.value = row
  detailDialogVisible.value = true
}

const handleViolation = (row: ShopViolation) => {
  selectedViolation.value = row
  handleForm.value = {
    penaltyType: '',
    penaltyAmount: undefined,
    penaltyPoints: 0,
    remark: ''
  }
  handleDialogVisible.value = true
}

const handleViewAppeal = (row: ShopViolation) => {
  selectedViolation.value = row
  appealDialogVisible.value = true
}

const handleSaveHandle = async () => {
  if (!selectedViolation.value) return
  
  if (!handleForm.value.penaltyType) {
    toast.warning('请选择处罚类型')
    return
  }
  
  try {
    await handleShopViolation(selectedViolation.value.id, handleForm.value)
    toast.success('处理成功')
    handleDialogVisible.value = false
    fetchViolationList()
  } catch {
    toast.error('操作失败')
  }
}

// 等级标签颜色
const getLevelVariant = (level: string): Badge['variant'] => {
  switch (level) {
    case 'minor':
      return 'secondary'
    case 'moderate':
      return 'warning'
    case 'serious':
      return 'destructive'
    case 'critical':
      return 'destructive'
    default:
      return 'secondary'
  }
}

// 等级文本转换
const getLevelText = (level: string) => {
  switch (level) {
    case 'minor':
      return '轻微'
    case 'moderate':
      return '一般'
    case 'serious':
      return '严重'
    case 'critical':
      return '危急'
    default:
      return level
  }
}

// 状态标签颜色
const getStatusVariant = (status: string): Badge['variant'] => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'processing':
      return 'default'
    case 'completed':
      return 'success'
    case 'appealed':
      return 'secondary'
    default:
      return 'secondary'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待处理'
    case 'processing':
      return '处理中'
    case 'completed':
      return '已完成'
    case 'appealed':
      return '已申诉'
    default:
      return status
  }
}

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchViolationList()
})

    return { __jsx: () => (
<div className={"vs-6341np violation-page p-6 space-y-6"}><div className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin"}>首页</RouterLinkCompat>
<span >/</span>
<span >店铺管理</span>
<span >/</span>
<span className={"text-foreground font-medium"}>店铺违规</span></div>
<div className={"grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"}>{(statsCards.value)?.map((stat, index) => (<Card key={index}><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={cn("", cn('w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0', stat.bgColor))}><DynamicComponent is={stat.icon} className={cn("", cn('h-7 w-7', stat.iconColor))} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{stat.value}</div>
<div className={"text-sm text-muted-foreground"}>{stat.title}</div></div></div></CardContent></Card>))}</div>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap items-center gap-3"}><Input className={"max-w-[300px]"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索店铺名称或违规描述"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Select value={violationTypeFilter.value} onValueChange={(v) => { violationTypeFilter.value = v }}><SelectTrigger className={"max-w-[150px]"}><SelectValue placeholder={"违规类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"false_advertising"}>虚假宣传</SelectItem>
<SelectItem value={"counterfeit"}>售假</SelectItem>
<SelectItem value={"service_violation"}>服务违规</SelectItem>
<SelectItem value={"price_violation"}>价格违规</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select>
<Select value={violationLevelFilter.value} onValueChange={(v) => { violationLevelFilter.value = v }}><SelectTrigger className={"max-w-[120px]"}><SelectValue placeholder={"违规等级"} /></SelectTrigger>
<SelectContent ><SelectItem value={"minor"}>轻微</SelectItem>
<SelectItem value={"moderate"}>一般</SelectItem>
<SelectItem value={"serious"}>严重</SelectItem>
<SelectItem value={"critical"}>危急</SelectItem></SelectContent></Select>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"max-w-[120px]"}><SelectValue placeholder={"状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待处理</SelectItem>
<SelectItem value={"processing"}>处理中</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem>
<SelectItem value={"appealed"}>已申诉</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RotateCcw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >店铺违规列表</CardTitle>
<Button onClick={fetchViolationList} loading={loading.value}><RefreshCw className={"h-4 w-4 mr-2"} />
 刷新列表 </Button></div></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"w-[50px]"}>选择</TableHead>
<TableHead className={"w-[80px]"}>违规 ID</TableHead>
<TableHead >店铺名称</TableHead>
<TableHead className={"w-[120px]"}>违规类型</TableHead>
<TableHead className={"w-[100px]"}>等级</TableHead>
<TableHead >违规描述</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[180px]"}>创建时间</TableHead>
<TableHead className={"w-[220px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(violations.value)?.map((violation) => (<TableRow key={violation.id}><TableCell ><input className={"h-4 w-4 rounded border-gray-300"} type={"checkbox"} value={violation.id} onChange={handleSelectionChange} /></TableCell>
<TableCell className={"font-mono text-sm"}>{violation.id}</TableCell>
<TableCell >{violation.shopName}</TableCell>
<TableCell >{violation.violationType}</TableCell>
<TableCell ><Badge variant={getLevelVariant(violation.violationLevel)} size={"sm"}>{getLevelText(violation.violationLevel)}</Badge></TableCell>
<TableCell className={"max-w-[200px] truncate"}>{violation.violationDescription}</TableCell>
<TableCell ><Badge variant={getStatusVariant(violation.status)}>{getStatusText(violation.status)}</Badge></TableCell>
<TableCell >{formatDate(violation.createTime)}</TableCell>
<TableCell ><div className={"flex items-center gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(violation) }}><Eye className={"h-4 w-4 mr-1"} />
 查看 </Button>
{violation.status === 'pending' || violation.status === 'processing' ? (<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViolation(violation) }}><Edit className={"h-4 w-4 mr-1"} />
 处理 </Button>) : null}
{violation.status === 'appealed' ? (<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewAppeal(violation) }}> 查看申诉 </Button>) : null}</div></TableCell></TableRow>))}</TableBody></Table>
{!loading.value && violations.value?.length === 0 ? (<div className={"flex items-center justify-center py-10"}><p className={"text-muted-foreground"}>暂无店铺违规记录</p></div>) : null}
{total.value > 0 ? (<div className={"flex items-center justify-end gap-2 mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{total.value}
 条 </div>
<Select value={pageSize.value} onValueChange={(v) => { pageSize.value = v }} onValueChange={(v) => { handleSizeChange }}><SelectTrigger className={"w-[80px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"sm"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(currentPage.value - 1) }}> 上一页 </Button>
<span className={"text-sm px-2"}>{currentPage.value}
 / 
{Math.ceil(total.value / pageSize.value)}</span>
<Button variant={"outline"} size={"sm"} disabled={currentPage.value >= Math.ceil(total.value / pageSize.value)} onClick={(e) => { handlePageChange(currentPage.value + 1) }}> 下一页 </Button></div></div>) : null}</CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >违规详情</DialogTitle>
<DialogDescription >查看店铺违规的详细信息</DialogDescription></DialogHeader>
{selectedViolation.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label >违规 ID</Label>
<div className={"text-sm font-mono"}>{selectedViolation.value?.id}</div></div>
<div className={"space-y-1"}><Label >店铺名称</Label>
<div className={"text-sm"}>{selectedViolation.value?.shopName}</div></div>
<div className={"space-y-1"}><Label >违规类型</Label>
<div className={"text-sm"}>{selectedViolation.value?.violationType}</div></div>
<div className={"space-y-1"}><Label >违规等级</Label>
<Badge variant={getLevelVariant(selectedViolation.value?.violationLevel)}>{getLevelText(selectedViolation.value?.violationLevel)}</Badge></div>
<div className={"space-y-1"}><Label >处罚类型</Label>
<div className={"text-sm"}>{selectedViolation.value?.penaltyType || '-'}</div></div>
<div className={"space-y-1"}><Label >处罚金额</Label>
<div className={"text-sm"}>{selectedViolation.value?.penaltyAmount ? `¥${selectedViolation.penaltyAmount}` : '-'}</div></div>
<div className={"space-y-1"}><Label >扣分</Label>
<div className={"text-sm"}>{selectedViolation.value?.penaltyPoints}</div></div>
<div className={"space-y-1"}><Label >状态</Label>
<Badge variant={getStatusVariant(selectedViolation.value?.status)}>{getStatusText(selectedViolation.value?.status)}</Badge></div>
<div className={"col-span-2 space-y-1"}><Label >违规描述</Label>
<div className={"text-sm"}>{selectedViolation.value?.violationDescription}</div></div>
{selectedViolation.value?.handleTime ? (<div className={"space-y-1"}><Label >处理时间</Label>
<div className={"text-sm"}>{selectedViolation.value?.handleTime}</div></div>) : null}
{selectedViolation.value?.handlerName ? (<div className={"space-y-1"}><Label >处理人</Label>
<div className={"text-sm"}>{selectedViolation.value?.handlerName}</div></div>) : null}
{selectedViolation.value?.handleRemark ? (<div className={"col-span-2 space-y-1"}><Label >处理备注</Label>
<div className={"text-sm"}>{selectedViolation.value?.handleRemark}</div></div>) : null}
{selectedViolation.value?.appealReason ? (<div className={"col-span-2 space-y-1"}><Label >申诉原因</Label>
<div className={"text-sm"}>{selectedViolation.value?.appealReason}</div></div>) : null}
{selectedViolation.value?.appealTime ? (<div className={"space-y-1"}><Label >申诉时间</Label>
<div className={"text-sm"}>{selectedViolation.value?.appealTime}</div></div>) : null}
{selectedViolation.value?.appealResult ? (<div className={"space-y-1"}><Label >申诉结果</Label>
<div className={"text-sm"}>{selectedViolation.value?.appealResult}</div></div>) : null}</div>
{selectedViolation.value?.evidence && selectedViolation.value?.evidence.length > 0 ? (<div className={"space-y-2"}><Label >证据材料</Label>
<div className={"flex flex-wrap gap-2"}>{(selectedViolation.value?.evidence)?.map((img, index) => (<img className={"w-[150px] h-[150px] object-cover rounded-md cursor-pointer hover:opacity-80"} key={index} src={img} />))}</div></div>) : null}</div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={handleDialogVisible.value} onOpenChange={(v) => { handleDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >处理违规</DialogTitle>
<DialogDescription >对店铺违规进行处理</DialogDescription></DialogHeader>
{selectedViolation.value ? (<div className={"space-y-4"}><div className={"rounded-md bg-amber-50 border border-amber-200 p-4 space-y-2"}><p className={"text-sm"}><strong >店铺：</strong>
{selectedViolation.value?.shopName}</p>
<p className={"text-sm"}><strong >违规类型：</strong>
{selectedViolation.value?.violationType}</p>
<p className={"text-sm"}><strong >违规等级：</strong>
<Badge variant={getLevelVariant(selectedViolation.value?.violationLevel)} size={"sm"}>{getLevelText(selectedViolation.value?.violationLevel)}</Badge></p>
<p className={"text-sm"}><strong >违规描述：</strong>
{selectedViolation.value?.violationDescription}</p></div>
<div className={"space-y-2"}><Label htmlFor={"penaltyType"}>处罚类型 
<span className={"text-destructive"}>*</span></Label>
<Select value={handleForm.value?.penaltyType} onValueChange={(v) => { handleForm.value.penaltyType = v }}><SelectTrigger ><SelectValue placeholder={"请选择处罚类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"warning"}>警告</SelectItem>
<SelectItem value={"fine"}>罚款</SelectItem>
<SelectItem value={"point_deduction"}>扣分</SelectItem>
<SelectItem value={"suspension"}>停业整顿</SelectItem>
<SelectItem value={"closure"}>关闭店铺</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label htmlFor={"penaltyAmount"}>处罚金额</Label>
<Input id={"penaltyAmount"} value={handleForm.value?.penaltyAmount ?? ''} onChange={(e) => { handleForm.value.penaltyAmount = e.target?.value ?? e }} type={"number"} min={"0"} step={"0.01"} /></div>
<div className={"space-y-2"}><Label htmlFor={"penaltyPoints"}>扣分 
<span className={"text-destructive"}>*</span></Label>
<Input id={"penaltyPoints"} value={handleForm.value?.penaltyPoints ?? ''} onChange={(e) => { handleForm.value.penaltyPoints = e.target?.value ?? e }} type={"number"} min={"0"} max={"100"} /></div>
<div className={"space-y-2"}><Label htmlFor={"remark"}>处理备注</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"} id={"remark"} value={handleForm.value?.remark ?? ''} onChange={(e) => { handleForm.value.remark = e.target.value }} placeholder={"请输入处理备注"} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { handleDialogVisible.value = false }}>取消</Button>
<Button loading={loading.value} onClick={handleSaveHandle}> 保存 </Button></DialogFooter></DialogContent></Dialog>
<Dialog open={appealDialogVisible.value} onOpenChange={(v) => { appealDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >查看申诉</DialogTitle>
<DialogDescription >查看店铺的申诉信息</DialogDescription></DialogHeader>
{selectedViolation.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label >店铺名称</Label>
<div className={"text-sm"}>{selectedViolation.value?.shopName}</div></div>
<div className={"space-y-1"}><Label >违规类型</Label>
<div className={"text-sm"}>{selectedViolation.value?.violationType}</div></div>
<div className={"col-span-2 space-y-1"}><Label >申诉原因</Label>
<div className={"text-sm"}>{selectedViolation.value?.appealReason || '-'}</div></div>
<div className={"space-y-1"}><Label >申诉时间</Label>
<div className={"text-sm"}>{selectedViolation.value?.appealTime || '-'}</div></div>
<div className={"space-y-1"}><Label >申诉结果</Label>
<Badge variant={selectedViolation.value?.appealResult === 'approved' ? 'success' : 'destructive'}>{selectedViolation.value?.appealResult === 'approved' ? '申诉通过' : '申诉拒绝'}</Badge></div></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { appealDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
