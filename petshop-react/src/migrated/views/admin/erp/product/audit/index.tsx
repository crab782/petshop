// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/product/audit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, CheckCircle, XCircle, Eye, ArrowRight } from '@/migration/compat/icons'
import {
  getProductAuditList,
  approveProduct,
  rejectProduct,
  batchApproveProducts,
  batchRejectProducts,
  type ProductAudit
} from '@/api/erp/product-audit'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const products = ref<ProductAudit[]>([])
const detailDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const batchRejectDialogVisible = ref(false)
const selectedProduct = ref<ProductAudit | null>(null)
const formLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<ProductAudit[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const auditTypeFilter = ref('')
const statusFilter = ref('')

const rejectForm = ref({
  id: 0,
  auditComment: ''
})

const batchRejectForm = ref({
  auditComment: ''
})

const fetchProductAuditList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (auditTypeFilter.value) params.auditType = auditTypeFilter.value
    if (statusFilter.value) params.status = statusFilter.value
    
    const res = await getProductAuditList(params)
    products.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取审核列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchProductAuditList()
}

const handleReset = () => {
  searchKeyword.value = ''
  auditTypeFilter.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  fetchProductAuditList()
}

const handleSelectAll = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.checked) {
    selectedRows.value = [...products.value]
  } else {
    selectedRows.value = []
  }
}

const handleViewDetail = (row: ProductAudit) => {
  selectedProduct.value = row
  detailDialogVisible.value = true
}

const handleApprove = async (row: ProductAudit) => {
  try {
    await approveProduct(row.id, { auditComment: '' })
    toast.success('审核通过')
    fetchProductAuditList()
  } catch {
    toast.error('操作失败')
  }
}

const handleReject = (row: ProductAudit) => {
  selectedProduct.value = row
  rejectForm.value = {
    id: row.id,
    auditComment: ''
  }
  rejectDialogVisible.value = true
}

const handleRejectSubmit = async () => {
  if (!rejectForm.value.auditComment.trim()) {
    toast.warning('请输入驳回原因')
    return
  }
  
  try {
    formLoading.value = true
    await rejectProduct(rejectForm.value.id, {
      auditComment: rejectForm.value.auditComment
    })
    toast.success('已驳回')
    rejectDialogVisible.value = false
    detailDialogVisible.value = false
    fetchProductAuditList()
  } catch {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleApproveFromDetail = async () => {
  if (!selectedProduct.value) return
  
  try {
    await approveProduct(selectedProduct.value.id, { auditComment: '' })
    toast.success('审核通过')
    detailDialogVisible.value = false
    fetchProductAuditList()
  } catch {
    toast.error('操作失败')
  }
}

const handleRejectFromDetail = () => {
  if (!selectedProduct.value) return
  
  rejectForm.value = {
    id: selectedProduct.value.id,
    auditComment: ''
  }
  rejectDialogVisible.value = true
}

const handleBatchApprove = async () => {
  if (!confirm(`确定要批量通过 ${selectedRows.value.length} 条记录吗？`)) return
  
  try {
    const ids = selectedRows.value.map(row => row.id)
    await batchApproveProducts({ ids, auditComment: '' })
    toast.success('批量审核通过')
    selectedRows.value = []
    fetchProductAuditList()
  } catch {
    toast.error('操作失败')
  }
}

const handleBatchReject = () => {
  batchRejectForm.value.auditComment = ''
  batchRejectDialogVisible.value = true
}

const handleBatchRejectSubmit = async () => {
  if (!batchRejectForm.value.auditComment.trim()) {
    toast.warning('请输入驳回原因')
    return
  }
  
  try {
    formLoading.value = true
    const ids = selectedRows.value.map(row => row.id)
    await batchRejectProducts({
      ids,
      auditComment: batchRejectForm.value.auditComment
    })
    toast.success('批量驳回成功')
    batchRejectDialogVisible.value = false
    selectedRows.value = []
    fetchProductAuditList()
  } catch {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const getStatusVariant = (status: string) => {
  switch (status) {
    case 'pending': return 'secondary'
    case 'approved': return 'default'
    case 'rejected': return 'destructive'
    default: return 'outline'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending': return '待审核'
    case 'approved': return '已通过'
    case 'rejected': return '已驳回'
    default: return status
  }
}

const getAuditTypeText = (type: string) => {
  switch (type) {
    case 'listing': return '上架审核'
    case 'delisting': return '下架审核'
    case 'modification': return '修改审核'
    case 'price': return '价格审核'
    default: return type
  }
}

onMounted(() => {
  fetchProductAuditList()
})

    return { __jsx: () => (
<div className={"vs-iosn8e p-5"}><div className={"flex items-center gap-2 text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin"}>首页</RouterLinkCompat>
<span >/</span>
<span >商品管理</span>
<span >/</span>
<span className={"text-foreground"}>商品审核</span></div>
<Card className={"mb-4"}><div className={"flex flex-wrap gap-4 p-4"}><div className={"flex items-center gap-2"}><Input className={"w-64"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索商品名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<Select value={auditTypeFilter.value} onValueChange={(v) => { auditTypeFilter.value = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"审核类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"listing"}>上架审核</SelectItem>
<SelectItem value={"delisting"}>下架审核</SelectItem>
<SelectItem value={"modification"}>修改审核</SelectItem>
<SelectItem value={"price"}>价格审核</SelectItem></SelectContent></Select>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已驳回</SelectItem></SelectContent></Select>
<Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></Card>
<Card vSlotHeader={() => (<><div className={"flex justify-between items-center"}><span className={"text-lg font-semibold"}>商品审核列表</span>
<div className={"flex gap-2"}><Button variant={"outline"} onClick={handleBatchApprove} disabled={selectedRows.value?.length === 0}><CheckCircle className={"w-4 h-4 mr-2"} />
 批量通过 </Button>
<Button variant={"outline"} onClick={handleBatchReject} disabled={selectedRows.value?.length === 0}><XCircle className={"w-4 h-4 mr-2"} />
 批量驳回 </Button>
<Button onClick={fetchProductAuditList} disabled={loading.value}>刷新列表</Button></div></div></>)}><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-4 py-3 w-12 border-b"}><input className={"rounded border-gray-300"} type={"checkbox"} onChange={handleSelectAll} /></th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>商品名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>商家</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>审核类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>提交时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>审核人</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}><div className={"flex items-center justify-center"}><svg className={"animate-spin h-5 w-5 mr-2"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} fill={"none"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
 加载中... </div></td></tr>) : ((products.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无审核记录</td></tr>) : ((products.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 border-b"}><input className={"rounded border-gray-300"} type={"checkbox"} value={selectedRows.value ?? ''} onChange={(e) => { selectedRows.value = e.target.checked }} value={row} /></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.id}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={"outline"}>{getAuditTypeText(row.auditType)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.submitTime}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.auditor || '-'}</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
{row.status === 'pending' ? (<Button size={"sm"} onClick={(e) => { handleApprove(row) }}><CheckCircle className={"w-4 h-4 mr-1"} />
 通过 </Button>) : null}
{row.status === 'pending' ? (<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleReject(row) }}><XCircle className={"w-4 h-4 mr-1"} />
 驳回 </Button>) : null}</div></td></tr>)))))}
{products.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无审核记录</td></tr>) : ((products.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 border-b"}><input className={"rounded border-gray-300"} type={"checkbox"} value={selectedRows.value ?? ''} onChange={(e) => { selectedRows.value = e.target.checked }} value={row} /></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.id}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={"outline"}>{getAuditTypeText(row.auditType)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.submitTime}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.auditor || '-'}</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
{row.status === 'pending' ? (<Button size={"sm"} onClick={(e) => { handleApprove(row) }}><CheckCircle className={"w-4 h-4 mr-1"} />
 通过 </Button>) : null}
{row.status === 'pending' ? (<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleReject(row) }}><XCircle className={"w-4 h-4 mr-1"} />
 驳回 </Button>) : null}</div></td></tr>)))}
{(products.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 border-b"}><input className={"rounded border-gray-300"} type={"checkbox"} value={selectedRows.value ?? ''} onChange={(e) => { selectedRows.value = e.target.checked }} value={row} /></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.id}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={"outline"}>{getAuditTypeText(row.auditType)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.submitTime}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.auditor || '-'}</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
{row.status === 'pending' ? (<Button size={"sm"} onClick={(e) => { handleApprove(row) }}><CheckCircle className={"w-4 h-4 mr-1"} />
 通过 </Button>) : null}
{row.status === 'pending' ? (<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleReject(row) }}><XCircle className={"w-4 h-4 mr-1"} />
 驳回 </Button>) : null}</div></td></tr>))}</tbody></table></div>
{total.value > 0 ? (<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"text-sm text-muted-foreground"}>共 
{total.value}
 条记录</div>
<div className={"flex items-center gap-2"}><select className={"h-9 rounded-md border border-input bg-background px-3 text-sm"} value={pageSize.value ?? ''} onChange={(e) => { pageSize.value = e.target.value }} onChange={fetchProductAuditList}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={currentPage.value <= 1} onClick={(e) => { currentPage.value--; fetchProductAuditList() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={currentPage.value * pageSize.value >= total.value} onClick={(e) => { currentPage.value++; fetchProductAuditList() }}>下一页</Button></div></div></div>) : null}</Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >审核详情</DialogTitle></DialogHeader>
{selectedProduct.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4 p-4 rounded-lg border bg-muted/30"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商品 ID</label>
<p className={"text-sm font-medium"}>{selectedProduct.value?.productId}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商品名称</label>
<p className={"text-sm font-medium"}>{selectedProduct.value?.productName}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商家</label>
<p className={"text-sm font-medium"}>{selectedProduct.value?.merchantName}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>审核类型</label>
<p ><Badge variant={"outline"}>{getAuditTypeText(selectedProduct.value?.auditType)}</Badge></p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>提交时间</label>
<p className={"text-sm font-medium"}>{selectedProduct.value?.submitTime}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<p ><Badge variant={getStatusVariant(selectedProduct.value?.status)}>{getStatusText(selectedProduct.value?.status)}</Badge></p></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>变更内容</label>
<div className={"p-4 rounded-lg border bg-muted/30"}>{selectedProduct.value?.auditType === 'modification' ? (<div className={"space-y-3"}>{(selectedProduct.value?.changes)?.map((change) => (<div className={"grid grid-cols-3 gap-2"} key={change.field}><div ><span className={"text-xs text-muted-foreground"}>{change.fieldName}</span>
<p className={"text-sm line-through text-red-500"}>{change.oldValue || '无'}</p></div>
<div className={"flex items-center justify-center"}><ArrowRight className={"w-4 h-4 text-muted-foreground"} /></div>
<div ><span className={"text-xs text-muted-foreground"}>新值</span>
<p className={"text-sm text-green-500"}>{change.newValue || '无'}</p></div></div>))}</div>) : ((selectedProduct.value?.auditType === 'price' ? (<div className={"space-y-3"}><div className={"grid grid-cols-3 gap-2"}><div ><span className={"text-xs text-muted-foreground"}>原价格</span>
<p className={"text-sm line-through text-red-500"}>¥
{selectedProduct.value?.oldPrice?.toFixed(2)}</p></div>
<div className={"flex items-center justify-center"}><ArrowRight className={"w-4 h-4 text-muted-foreground"} /></div>
<div ><span className={"text-xs text-muted-foreground"}>新价格</span>
<p className={"text-sm text-green-500"}>¥
{selectedProduct.value?.newPrice?.toFixed(2)}</p></div></div></div>) : (<div className={"text-sm text-muted-foreground"}>{selectedProduct.value?.auditType === 'listing' ? '商品上架申请' : '商品下架申请'}</div>)))}
{selectedProduct.value?.auditType === 'price' ? (<div className={"space-y-3"}><div className={"grid grid-cols-3 gap-2"}><div ><span className={"text-xs text-muted-foreground"}>原价格</span>
<p className={"text-sm line-through text-red-500"}>¥
{selectedProduct.value?.oldPrice?.toFixed(2)}</p></div>
<div className={"flex items-center justify-center"}><ArrowRight className={"w-4 h-4 text-muted-foreground"} /></div>
<div ><span className={"text-xs text-muted-foreground"}>新价格</span>
<p className={"text-sm text-green-500"}>¥
{selectedProduct.value?.newPrice?.toFixed(2)}</p></div></div></div>) : (<div className={"text-sm text-muted-foreground"}>{selectedProduct.value?.auditType === 'listing' ? '商品上架申请' : '商品下架申请'}</div>)}
null</div></div>
{selectedProduct.value?.status !== 'pending' ? (<div className={"space-y-2"}><label className={"text-sm font-medium"}>审核信息</label>
<div className={"p-4 rounded-lg border bg-muted/30"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-xs text-muted-foreground"}>审核人</label>
<p className={"text-sm font-medium"}>{selectedProduct.value?.auditor}</p></div>
<div className={"space-y-1"}><label className={"text-xs text-muted-foreground"}>审核时间</label>
<p className={"text-sm font-medium"}>{selectedProduct.value?.auditTime}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-xs text-muted-foreground"}>审核意见</label>
<p className={"text-sm font-medium"}>{selectedProduct.value?.auditComment || '无'}</p></div></div></div></div>) : null}
{selectedProduct.value?.description ? (<div className={"space-y-2"}><label className={"text-sm font-medium"}>申请说明</label>
<p className={"text-sm p-4 rounded-lg border bg-muted/30"}>{selectedProduct.value?.description}</p></div>) : null}</div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button>
<><Button variant={"destructive"} onClick={handleRejectFromDetail}>驳回</Button>
<Button onClick={handleApproveFromDetail}>通过</Button></></DialogFooter></DialogContent></Dialog>
<Dialog open={rejectDialogVisible.value} onOpenChange={(v) => { rejectDialogVisible.value = v }}><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >驳回原因</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>驳回原因 
<span className={"text-red-500"}>*</span></label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm"} value={rejectForm.value?.auditComment ?? ''} onChange={(e) => { rejectForm.value.auditComment = e.target.value }} rows={"4"} placeholder={"请输入驳回原因"} maxLength={"200"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { rejectDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleRejectSubmit} disabled={formLoading.value}>确认驳回</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={batchRejectDialogVisible.value} onOpenChange={(v) => { batchRejectDialogVisible.value = v }}><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >批量驳回</DialogTitle></DialogHeader>
<div className={"space-y-4"}><p className={"text-sm text-muted-foreground"}>已选择 
{selectedRows.value?.length}
 条记录进行批量驳回</p>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>驳回原因 
<span className={"text-red-500"}>*</span></label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm"} value={batchRejectForm.value?.auditComment ?? ''} onChange={(e) => { batchRejectForm.value.auditComment = e.target.value }} rows={"4"} placeholder={"请输入驳回原因"} maxLength={"200"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { batchRejectDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleBatchRejectSubmit} disabled={formLoading.value}>确认驳回</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
