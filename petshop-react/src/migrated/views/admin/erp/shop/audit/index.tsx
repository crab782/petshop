// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/shop/audit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getShopAuditList, approveShopAudit, rejectShopAudit, type ShopAudit } from '@/api/erp/shop-audit'
import { Check, X, Eye, Search, RefreshCw } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import './index.migrated.css'
import { RouterLinkCompat } from '@/migration/compat/jsx'
import { defineOptions } from '@/migration/compat'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'ShopAudit'
})
















const loading = ref(false)
const shops = ref<ShopAudit[]>([])
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const selectedShop = ref<ShopAudit | null>(null)
const rejectReason = ref('')
const auditLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<ShopAudit[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const auditStatusFilter = ref('')
const dateRange = ref<string[]>([])

const fetchShopAuditList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (auditStatusFilter.value) {
      params.auditStatus = auditStatusFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getShopAuditList(params)
    shops.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取店铺审核列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchShopAuditList()
}

const handleReset = () => {
  searchKeyword.value = ''
  auditStatusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchShopAuditList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchShopAuditList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchShopAuditList()
}

const handleSelectionChange = (rows: ShopAudit[]) => {
  selectedRows.value = rows
}

const handleBatchApprove = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要操作的店铺')
    return
  }
  try {
    if (!confirm(`确认通过选中的 ${selectedRows.value.length} 家店铺审核？`)) {
      return
    }
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await approveShopAudit(row.id)
    }
    toast.success('批量审核已通过')
    fetchShopAuditList()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      toast.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleBatchReject = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要操作的店铺')
    return
  }
  try {
    if (!confirm(`确认拒绝选中的 ${selectedRows.value.length} 家店铺？`)) {
      return
    }
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await rejectShopAudit(row.id, '批量审核拒绝')
    }
    toast.success('批量已拒绝')
    fetchShopAuditList()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      toast.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleViewDetail = (row: ShopAudit) => {
  selectedShop.value = row
  detailDialogVisible.value = true
}

const handleAudit = (row: ShopAudit) => {
  selectedShop.value = row
  rejectReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!selectedShop.value) return
  try {
    if (!confirm('确认通过该店铺审核？')) {
      return
    }
    auditLoading.value = true
    await approveShopAudit(selectedShop.value.id)
    toast.success('店铺审核已通过')
    fetchShopAuditList()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch (err: unknown) {
    if (err !== 'cancel') {
      toast.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleReject = async () => {
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  if (!selectedShop.value) return
  try {
    auditLoading.value = true
    await rejectShopAudit(selectedShop.value.id, rejectReason.value)
    toast.success('已拒绝该店铺')
    fetchShopAuditList()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch {
    toast.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  switch (status) {
    case 'pending':
      return 'secondary'
    case 'approved':
      return 'default'
    case 'rejected':
      return 'destructive'
    default:
      return 'outline'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待审核'
    case 'approved':
      return '已通过'
    case 'rejected':
      return '已拒绝'
    default:
      return status
  }
}

onMounted(() => {
  fetchShopAuditList()
})

    return { __jsx: () => (
<div className={"vs-nl5b2p audit-page p-6 space-y-6"}><div className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:underline"} to={"/admin"}>首页</RouterLinkCompat>
<span >/</span>
<span >店铺管理</span>
<span >/</span>
<span className={"font-medium text-foreground"}>店铺审核</span></div>
<Card ><CardHeader className={"py-4"}><div className={"flex flex-wrap items-center gap-3"}><Input className={"max-w-[300px]"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索店铺名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Select value={auditStatusFilter.value} onValueChange={(v) => { auditStatusFilter.value = v }}><SelectTrigger className={"max-w-[150px]"}><SelectValue placeholder={"审核状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem></SelectContent></Select>
<Input className={"max-w-[120px]"} type={"date"} value={dateRange.value[0] ?? ''} onChange={(e) => { dateRange.value[0] = e.target?.value ?? e }} placeholder={"开始日期"} />
<span className={"text-muted-foreground"}>至</span>
<Input className={"max-w-[120px]"} type={"date"} value={dateRange.value[1] ?? ''} onChange={(e) => { dateRange.value[1] = e.target?.value ?? e }} placeholder={"结束日期"} />
<Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button>
<div className={"flex items-center gap-2 ml-auto"}><Button variant={"success"} disabled={selectedRows.value?.length === 0} loading={auditLoading.value} onClick={handleBatchApprove}> 批量通过 </Button>
<Button variant={"destructive"} disabled={selectedRows.value?.length === 0} loading={auditLoading.value} onClick={handleBatchReject}> 批量拒绝 </Button></div></div></CardHeader></Card>
<Card ><CardHeader className={"py-4"}><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>店铺审核列表</CardTitle>
<Button onClick={fetchShopAuditList} loading={loading.value}> 刷新列表 </Button></div></CardHeader>
<CardContent ><div className={"rounded-md border"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[50px]"}><Checkbox checked={selectedRows.value?.length === shops.value?.length && shops.value?.length > 0} onCheckedChange={(e) => { (checked) => {
                      if (checked) {
                        selectedRows.value = [...shops]
                      } else {
                        selectedRows.value = []
                      }
                    } }} /></TableHead>
<TableHead className={"w-[80px]"}>审核 ID</TableHead>
<TableHead >店铺名称</TableHead>
<TableHead className={"w-[120px]"}>申请人</TableHead>
<TableHead className={"w-[130px]"}>联系电话</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[180px]"}>申请时间</TableHead>
<TableHead className={"w-[280px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(shops.value)?.map((shop) => (<TableRow className={"group"} key={shop.id}><TableCell ><Checkbox checked={selectedRows.value?.some(row => row.id === shop.id)} onCheckedChange={(e) => { (checked) => {
                      if (checked) {
                        selectedRows.value?.push(shop)
                      } else {
                        selectedRows.value = selectedRows.value?.filter(row => row.id !== shop.id)
                      }
                    } }} /></TableCell>
<TableCell className={"font-medium"}>{shop.id}</TableCell>
<TableCell >{shop.shopName}</TableCell>
<TableCell >{shop.applicantName}</TableCell>
<TableCell >{shop.applicantPhone || '-'}</TableCell>
<TableCell ><Badge variant={getStatusBadgeVariant(shop.auditStatus)}>{getStatusText(shop.auditStatus)}</Badge></TableCell>
<TableCell >{shop.createTime}</TableCell>
<TableCell ><div className={"flex items-center gap-2"}>{shop.auditStatus === 'pending' ? (<Button variant={"success"} size={"sm"} onClick={(e) => { handleAudit(shop) }}><Check className={"h-4 w-4 mr-1"} />
 通过 </Button>) : null}
{shop.auditStatus === 'pending' ? (<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleAudit(shop) }}><X className={"h-4 w-4 mr-1"} />
 拒绝 </Button>) : null}
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(shop) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></div></TableCell></TableRow>))}</TableBody></Table></div>
{!loading.value && shops.value?.length === 0 ? (<div className={"flex items-center justify-center py-10"}><p className={"text-muted-foreground"}>暂无店铺审核记录</p></div>) : null}
{total.value > 0 ? (<div className={"flex items-center justify-end gap-2 mt-4"}><Pagination ><PaginationContent ><PaginationItem ><PaginationPrevious href={"#"} onClick={(e) => { e.preventDefault(); handlePageChange(currentPage.value - 1) }} className={cn("", { 'pointer-events-none opacity-50': currentPage.value === 1 })} /></PaginationItem>
<PaginationItem ><PaginationLink href={"#"}>{currentPage.value}
 / 
{Math.ceil(total.value / pageSize.value)}</PaginationLink></PaginationItem>
<PaginationItem ><PaginationNext href={"#"} onClick={(e) => { e.preventDefault(); handlePageChange(currentPage.value + 1) }} className={cn("", { 'pointer-events-none opacity-50': currentPage.value >= Math.ceil(total.value / pageSize.value) })} /></PaginationItem></PaginationContent></Pagination>
<Select value={pageSize.value} onValueChange={(v) => { pageSize.value = v }} onValueChange={(v) => { handleSizeChange }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10/页</SelectItem>
<SelectItem value={"20"}>20/页</SelectItem>
<SelectItem value={"50"}>50/页</SelectItem></SelectContent></Select></div>) : null}</CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >店铺详情</DialogTitle></DialogHeader>
{selectedShop.value ? (<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label >审核 ID</Label>
<p className={"text-sm"}>{selectedShop.value?.id}</p></div>
<div className={"space-y-1"}><Label >店铺名称</Label>
<p className={"text-sm"}>{selectedShop.value?.shopName}</p></div>
<div className={"space-y-1"}><Label >申请人</Label>
<p className={"text-sm"}>{selectedShop.value?.applicantName}</p></div>
<div className={"space-y-1"}><Label >联系电话</Label>
<p className={"text-sm"}>{selectedShop.value?.applicantPhone || '-'}</p></div>
<div className={"space-y-1 col-span-2"}><Label >店铺地址</Label>
<p className={"text-sm"}>{selectedShop.value?.shopAddress || '-'}</p></div>
<div className={"space-y-1"}><Label >营业执照号</Label>
<p className={"text-sm"}>{selectedShop.value?.businessLicense || '-'}</p></div>
<div className={"space-y-1"}><Label >状态</Label>
<Badge variant={getStatusBadgeVariant(selectedShop.value?.auditStatus)}>{getStatusText(selectedShop.value?.auditStatus)}</Badge></div>
<div className={"space-y-1 col-span-2"}><Label >申请时间</Label>
<p className={"text-sm"}>{selectedShop.value?.createTime}</p></div>
{selectedShop.value?.auditTime ? (<div className={"space-y-1 col-span-2"}><Label >审核时间</Label>
<p className={"text-sm"}>{selectedShop.value?.auditTime}</p></div>) : null}
{selectedShop.value?.auditorName ? (<div className={"space-y-1 col-span-2"}><Label >审核人</Label>
<p className={"text-sm"}>{selectedShop.value?.auditorName}</p></div>) : null}
{selectedShop.value?.auditReason ? (<div className={"space-y-1 col-span-2"}><Label >拒绝原因</Label>
<p className={"text-sm"}>{selectedShop.value?.auditReason}</p></div>) : null}</div>
{selectedShop.value?.licenseImage ? (<div className={"space-y-2"}><Label >营业执照</Label>
<img className={"max-w-full max-h-[300px] object-contain rounded-md border"} src={selectedShop.value?.licenseImage} alt={"营业执照"} /></div>) : null}
{selectedShop.value?.otherQualifications && selectedShop.value?.otherQualifications.length > 0 ? (<div className={"space-y-2"}><Label >其他资质</Label>
<div className={"flex flex-wrap gap-2"}>{(selectedShop.value?.otherQualifications)?.map((img, index) => (<img className={"w-[150px] h-[150px] object-contain rounded-md border"} key={index} src={img} alt={`资质${index + 1}`} />))}</div></div>) : null}</div>) : null}
<DialogFooter ><Button onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button>
{selectedShop.value?.auditStatus === 'pending' ? (<Button variant={"success"} loading={auditLoading.value} onClick={handleApprove}> 审核通过 </Button>) : null}
{selectedShop.value?.auditStatus === 'pending' ? (<Button variant={"destructive"} loading={auditLoading.value} onClick={(e) => { handleAudit(selectedShop.value!) }}> 审核拒绝 </Button>) : null}</DialogFooter></DialogContent></Dialog>
<Dialog open={auditDialogVisible.value} onOpenChange={(v) => { auditDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >店铺审核</DialogTitle></DialogHeader>
{selectedShop.value ? (<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label >审核 ID</Label>
<p className={"text-sm"}>{selectedShop.value?.id}</p></div>
<div className={"space-y-1"}><Label >店铺名称</Label>
<p className={"text-sm"}>{selectedShop.value?.shopName}</p></div>
<div className={"space-y-1"}><Label >申请人</Label>
<p className={"text-sm"}>{selectedShop.value?.applicantName}</p></div>
<div className={"space-y-1"}><Label >联系电话</Label>
<p className={"text-sm"}>{selectedShop.value?.applicantPhone || '-'}</p></div>
<div className={"space-y-1 col-span-2"}><Label >店铺地址</Label>
<p className={"text-sm"}>{selectedShop.value?.shopAddress || '-'}</p></div>
<div className={"space-y-1"}><Label >营业执照号</Label>
<p className={"text-sm"}>{selectedShop.value?.businessLicense || '-'}</p></div></div>
{selectedShop.value?.licenseImage ? (<div className={"space-y-2"}><Label >营业执照</Label>
<img className={"max-w-full max-h-[300px] object-contain rounded-md border"} src={selectedShop.value?.licenseImage} alt={"营业执照"} /></div>) : null}
<div className={"space-y-2"}><Label htmlFor={"reject-reason"}>拒绝原因</Label>
<Textarea id={"reject-reason"} value={rejectReason.value ?? ''} onChange={(e) => { rejectReason.value = e.target?.value ?? e }} placeholder={"请输入拒绝原因（审核拒绝时必填）"} rows={3} /></div></div>) : null}
<DialogFooter ><Button onClick={(e) => { auditDialogVisible.value = false }}>取消</Button>
<Button variant={"success"} loading={auditLoading.value} onClick={handleApprove}> 通过 </Button>
<Button variant={"destructive"} loading={auditLoading.value} onClick={handleReject}> 拒绝 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
