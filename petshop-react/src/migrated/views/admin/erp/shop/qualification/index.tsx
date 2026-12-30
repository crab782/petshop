// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/shop/qualification/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getShopQualificationList, type ShopQualification } from '@/api/erp/shop-qualification'
import { Eye, Edit, Check, Search, RotateCcw, RefreshCw } from '@/migration/compat/icons'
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
import './index.migrated.css'
import { RouterLinkCompat } from '@/migration/compat/jsx'
import { defineOptions } from '@/migration/compat'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'ShopQualification'
})
















const loading = ref(false)
const qualifications = ref<ShopQualification[]>([])
const detailDialogVisible = ref(false)
const editDialogVisible = ref(false)
const selectedQualification = ref<ShopQualification | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ShopQualification[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 资质类型筛选
const qualificationTypeFilter = ref('')

// 状态筛选
const statusFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

const fetchQualificationList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (qualificationTypeFilter.value) {
      params.qualificationType = qualificationTypeFilter.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getShopQualificationList(params)
    qualifications.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取店铺资质列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchQualificationList()
}

const handleReset = () => {
  searchKeyword.value = ''
  qualificationTypeFilter.value = ''
  statusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchQualificationList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchQualificationList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchQualificationList()
}

const handleSelectionChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const rowId = target.value
  const row = qualifications.value.find(q => q.id.toString() === rowId)
  if (row && target.checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else if (row) {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleViewDetail = (row: ShopQualification) => {
  selectedQualification.value = row
  detailDialogVisible.value = true
}

const handleEdit = (row: ShopQualification) => {
  selectedQualification.value = row
  editDialogVisible.value = true
}

const handleAudit = (row: ShopQualification) => {
  toast.info('资质审核功能开发中')
  console.log('审核资质:', row)
}

// 状态标签颜色
const getStatusVariant = (status: string): Badge['variant'] => {
  switch (status) {
    case 'valid':
      return 'success'
    case 'expiring':
      return 'warning'
    case 'expired':
      return 'destructive'
    case 'invalid':
      return 'secondary'
    default:
      return 'secondary'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'valid':
      return '有效'
    case 'expiring':
      return '即将过期'
    case 'expired':
      return '已过期'
    case 'invalid':
      return '无效'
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
  fetchQualificationList()
})

    return { __jsx: () => (
<div className={"vs-gbm3j9 qualification-page p-6 space-y-6"}><div className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin"}>首页</RouterLinkCompat>
<span >/</span>
<span >店铺管理</span>
<span >/</span>
<span className={"text-foreground font-medium"}>店铺资质</span></div>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap items-center gap-3"}><Input className={"max-w-[300px]"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索店铺名称或资质名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Select value={qualificationTypeFilter.value} onValueChange={(v) => { qualificationTypeFilter.value = v }}><SelectTrigger className={"max-w-[150px]"}><SelectValue placeholder={"资质类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"business_license"}>营业执照</SelectItem>
<SelectItem value={"food_license"}>食品经营许可证</SelectItem>
<SelectItem value={"animal_health"}>动物防疫合格证</SelectItem>
<SelectItem value={"other"}>其他资质</SelectItem></SelectContent></Select>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"max-w-[120px]"}><SelectValue placeholder={"状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"valid"}>有效</SelectItem>
<SelectItem value={"expiring"}>即将过期</SelectItem>
<SelectItem value={"expired"}>已过期</SelectItem>
<SelectItem value={"invalid"}>无效</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RotateCcw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >店铺资质列表</CardTitle>
<Button onClick={fetchQualificationList} loading={loading.value}><RefreshCw className={"h-4 w-4 mr-2"} />
 刷新列表 </Button></div></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"w-[50px]"}>选择</TableHead>
<TableHead className={"w-[80px]"}>资质 ID</TableHead>
<TableHead >店铺名称</TableHead>
<TableHead className={"w-[140px]"}>资质类型</TableHead>
<TableHead >资质名称</TableHead>
<TableHead className={"w-[150px]"}>资质编号</TableHead>
<TableHead className={"w-[120px]"}>有效期至</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[220px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(qualifications.value)?.map((qual) => (<TableRow key={qual.id}><TableCell ><input className={"h-4 w-4 rounded border-gray-300"} type={"checkbox"} value={qual.id} onChange={handleSelectionChange} /></TableCell>
<TableCell className={"font-mono text-sm"}>{qual.id}</TableCell>
<TableCell >{qual.shopName}</TableCell>
<TableCell ><Badge variant={"outline"} size={"sm"}>{qual.qualificationType}</Badge></TableCell>
<TableCell >{qual.qualificationName}</TableCell>
<TableCell className={"font-mono text-sm"}>{qual.qualificationNumber}</TableCell>
<TableCell >{formatDate(qual.expiryDate)}</TableCell>
<TableCell ><Badge variant={getStatusVariant(qual.status)}>{getStatusText(qual.status)}</Badge></TableCell>
<TableCell ><div className={"flex items-center gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(qual) }}><Eye className={"h-4 w-4 mr-1"} />
 查看 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(qual) }}><Edit className={"h-4 w-4 mr-1"} />
 编辑 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleAudit(qual) }}><Check className={"h-4 w-4 mr-1"} />
 审核 </Button></div></TableCell></TableRow>))}</TableBody></Table>
{!loading.value && qualifications.value?.length === 0 ? (<div className={"flex items-center justify-center py-10"}><p className={"text-muted-foreground"}>暂无店铺资质记录</p></div>) : null}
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
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >资质详情</DialogTitle>
<DialogDescription >查看店铺资质的详细信息</DialogDescription></DialogHeader>
{selectedQualification.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label >资质 ID</Label>
<div className={"text-sm font-mono"}>{selectedQualification.value?.id}</div></div>
<div className={"space-y-1"}><Label >店铺名称</Label>
<div className={"text-sm"}>{selectedQualification.value?.shopName}</div></div>
<div className={"space-y-1"}><Label >资质类型</Label>
<div className={"text-sm"}>{selectedQualification.value?.qualificationType}</div></div>
<div className={"space-y-1"}><Label >资质名称</Label>
<div className={"text-sm"}>{selectedQualification.value?.qualificationName}</div></div>
<div className={"space-y-1"}><Label >资质编号</Label>
<div className={"text-sm font-mono"}>{selectedQualification.value?.qualificationNumber}</div></div>
<div className={"space-y-1"}><Label >发证机关</Label>
<div className={"text-sm"}>{selectedQualification.value?.issueAuthority || '-'}</div></div>
<div className={"space-y-1"}><Label >发证日期</Label>
<div className={"text-sm"}>{formatDate(selectedQualification.value?.issueDate)}</div></div>
<div className={"space-y-1"}><Label >有效期至</Label>
<div className={"text-sm"}>{formatDate(selectedQualification.value?.expiryDate)}</div></div>
<div className={"space-y-1"}><Label >状态</Label>
<Badge variant={getStatusVariant(selectedQualification.value?.status)}>{getStatusText(selectedQualification.value?.status)}</Badge></div>
<div className={"col-span-2 space-y-1"}><Label >备注</Label>
<div className={"text-sm"}>{selectedQualification.value?.remark || '-'}</div></div></div>
{selectedQualification.value?.qualificationImage ? (<div className={"space-y-2"}><Label >资质图片</Label>
<img className={"max-w-full max-h-[400px] object-contain rounded-md"} src={selectedQualification.value?.qualificationImage} /></div>) : null}</div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={editDialogVisible.value} onOpenChange={(v) => { editDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >编辑资质</DialogTitle>
<DialogDescription >修改店铺资质信息</DialogDescription></DialogHeader>
{selectedQualification.value ? (<div className={"space-y-4"}><div className={"space-y-2"}><Label htmlFor={"qualificationType"}>资质类型</Label>
<Input id={"qualificationType"} value={selectedQualification.value?.qualificationType ?? ''} onChange={(e) => { selectedQualification.value.qualificationType = e.target?.value ?? e }} /></div>
<div className={"space-y-2"}><Label htmlFor={"qualificationName"}>资质名称</Label>
<Input id={"qualificationName"} value={selectedQualification.value?.qualificationName ?? ''} onChange={(e) => { selectedQualification.value.qualificationName = e.target?.value ?? e }} /></div>
<div className={"space-y-2"}><Label htmlFor={"qualificationNumber"}>资质编号</Label>
<Input id={"qualificationNumber"} value={selectedQualification.value?.qualificationNumber ?? ''} onChange={(e) => { selectedQualification.value.qualificationNumber = e.target?.value ?? e }} /></div>
<div className={"space-y-2"}><Label htmlFor={"issueAuthority"}>发证机关</Label>
<Input id={"issueAuthority"} value={selectedQualification.value?.issueAuthority ?? ''} onChange={(e) => { selectedQualification.value.issueAuthority = e.target?.value ?? e }} /></div>
<div className={"space-y-2"}><Label htmlFor={"issueDate"}>发证日期</Label>
<Input id={"issueDate"} value={selectedQualification.value?.issueDate ?? ''} onChange={(e) => { selectedQualification.value.issueDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"space-y-2"}><Label htmlFor={"expiryDate"}>有效期至</Label>
<Input id={"expiryDate"} value={selectedQualification.value?.expiryDate ?? ''} onChange={(e) => { selectedQualification.value.expiryDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"space-y-2"}><Label htmlFor={"remark"}>备注</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"} id={"remark"} value={selectedQualification.value?.remark ?? ''} onChange={(e) => { selectedQualification.value.remark = e.target.value }} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { editDialogVisible.value = false }}>取消</Button>
<Button onClick={(e) => { handleEdit(selectedQualification.value!) }}> 保存 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
