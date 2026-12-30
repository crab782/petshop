// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/product/price/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, CheckCircle, Eye } from '@/migration/compat/icons'
import {
  getProductPriceList,
  approvePriceChange,
  rejectPriceChange,
  batchApprovePriceChanges,
  batchRejectPriceChanges,
  getPriceChangeHistory,
  type ProductPrice
} from '@/api/erp/product-price'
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
const products = ref<ProductPrice[]>([])
const approveDialogVisible = ref(false)
const historyDialogVisible = ref(false)
const batchApproveDialogVisible = ref(false)
const selectedProduct = ref<ProductPrice | null>(null)
const formLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<ProductPrice[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const priceTypeFilter = ref('')
const statusFilter = ref('')

const priceHistory = ref<any[]>([])

const approveForm = ref({
  id: 0,
  reviewComment: ''
})

const batchApproveForm = ref({
  reviewComment: ''
})

const fetchProductPriceList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (priceTypeFilter.value) params.priceType = priceTypeFilter.value
    if (statusFilter.value) params.status = statusFilter.value
    
    const res = await getProductPriceList(params)
    products.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取价格管理列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchProductPriceList()
}

const handleReset = () => {
  searchKeyword.value = ''
  priceTypeFilter.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  fetchProductPriceList()
}

const handleSelectAll = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.checked) {
    selectedRows.value = [...products.value]
  } else {
    selectedRows.value = []
  }
}

const handleApprove = (row: ProductPrice) => {
  selectedProduct.value = row
  approveForm.value = {
    id: row.id,
    reviewComment: ''
  }
  approveDialogVisible.value = true
}

const handleViewHistory = async (row: ProductPrice) => {
  selectedProduct.value = row
  try {
    const res = await getPriceChangeHistory(row.productId)
    priceHistory.value = res.data || []
  } catch {
    toast.error('获取价格历史失败')
  }
  historyDialogVisible.value = true
}

const handleApproveSubmit = async () => {
  try {
    formLoading.value = true
    await approvePriceChange(approveForm.value.id, {
      reviewComment: approveForm.value.reviewComment
    })
    toast.success('审核通过')
    approveDialogVisible.value = false
    fetchProductPriceList()
  } catch {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleReject = async () => {
  try {
    formLoading.value = true
    await rejectPriceChange(approveForm.value.id, {
      reviewComment: approveForm.value.reviewComment
    })
    toast.success('已驳回')
    approveDialogVisible.value = false
    fetchProductPriceList()
  } catch {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleBatchApprove = () => {
  batchApproveForm.value.reviewComment = ''
  batchApproveDialogVisible.value = true
}

const handleBatchApproveSubmit = async () => {
  try {
    formLoading.value = true
    const ids = selectedRows.value.map(row => row.id)
    await batchApprovePriceChanges({
      ids,
      reviewComment: batchApproveForm.value.reviewComment
    })
    toast.success('批量审核通过')
    batchApproveDialogVisible.value = false
    selectedRows.value = []
    fetchProductPriceList()
  } catch {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleBatchReject = async () => {
  try {
    formLoading.value = true
    const ids = selectedRows.value.map(row => row.id)
    await batchRejectPriceChanges({
      ids,
      reviewComment: batchApproveForm.value.reviewComment
    })
    toast.success('批量驳回成功')
    batchApproveDialogVisible.value = false
    selectedRows.value = []
    fetchProductPriceList()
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

const getPriceTypeText = (type: string) => {
  switch (type) {
    case 'cost': return '成本价'
    case 'wholesale': return '批发价'
    case 'retail': return '零售价'
    case 'promotion': return '促销价'
    default: return type
  }
}

onMounted(() => {
  fetchProductPriceList()
})

    return { __jsx: () => (
<div className={"vs-7qnkuo p-5"}><div className={"flex items-center gap-2 text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin"}>首页</RouterLinkCompat>
<span >/</span>
<span >商品管理</span>
<span >/</span>
<span className={"text-foreground"}>价格管理</span></div>
<Card className={"mb-4"}><div className={"flex flex-wrap gap-4 p-4"}><div className={"flex items-center gap-2"}><Input className={"w-64"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索商品名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<Select value={priceTypeFilter.value} onValueChange={(v) => { priceTypeFilter.value = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"价格类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"cost"}>成本价</SelectItem>
<SelectItem value={"wholesale"}>批发价</SelectItem>
<SelectItem value={"retail"}>零售价</SelectItem>
<SelectItem value={"promotion"}>促销价</SelectItem></SelectContent></Select>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已驳回</SelectItem></SelectContent></Select>
<Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></Card>
<Card vSlotHeader={() => (<><div className={"flex justify-between items-center"}><span className={"text-lg font-semibold"}>价格管理列表</span>
<div className={"flex gap-2"}><Button variant={"outline"} onClick={handleBatchApprove} disabled={selectedRows.value?.length === 0}><CheckCircle className={"w-4 h-4 mr-2"} />
 批量审核 </Button>
<Button onClick={fetchProductPriceList} disabled={loading.value}>刷新列表</Button></div></div></>)}><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-4 py-3 w-12 border-b"}><input className={"rounded border-gray-300"} type={"checkbox"} onChange={handleSelectAll} /></th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>商品名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>商家</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>价格类型</th>
<th className={"px-4 py-3 text-right text-sm font-medium border-b"}>原价格</th>
<th className={"px-4 py-3 text-right text-sm font-medium border-b"}>新价格</th>
<th className={"px-4 py-3 text-right text-sm font-medium border-b"}>价格变动</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>生效日期</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"11"}><div className={"flex items-center justify-center"}><svg className={"animate-spin h-5 w-5 mr-2"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} fill={"none"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
 加载中... </div></td></tr>) : ((products.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"11"}>暂无价格管理记录</td></tr>) : ((products.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 border-b"}><input className={"rounded border-gray-300"} type={"checkbox"} value={selectedRows.value ?? ''} onChange={(e) => { selectedRows.value = e.target.checked }} value={row} /></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.id}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={"outline"}>{getPriceTypeText(row.priceType)}</Badge></td>
<td className={"px-4 py-3 text-sm text-right border-b"}>¥
{row.oldPrice.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-right border-b font-medium"}>¥
{row.newPrice.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-right border-b"}><span className={cn("", row.priceChange >= 0 ? 'text-red-500' : 'text-green-500')}>{row.priceChange >= 0 ? '+' : ''}
{row.priceChange.toFixed(2)}
% </span></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.effectiveDate}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}>{row.status === 'pending' ? (<Button size={"sm"} onClick={(e) => { handleApprove(row) }}><CheckCircle className={"w-4 h-4 mr-1"} />
 审核 </Button>) : null}
<Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewHistory(row) }}><Eye className={"w-4 h-4 mr-1"} />
 历史 </Button></div></td></tr>)))))}
{products.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"11"}>暂无价格管理记录</td></tr>) : ((products.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 border-b"}><input className={"rounded border-gray-300"} type={"checkbox"} value={selectedRows.value ?? ''} onChange={(e) => { selectedRows.value = e.target.checked }} value={row} /></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.id}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={"outline"}>{getPriceTypeText(row.priceType)}</Badge></td>
<td className={"px-4 py-3 text-sm text-right border-b"}>¥
{row.oldPrice.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-right border-b font-medium"}>¥
{row.newPrice.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-right border-b"}><span className={cn("", row.priceChange >= 0 ? 'text-red-500' : 'text-green-500')}>{row.priceChange >= 0 ? '+' : ''}
{row.priceChange.toFixed(2)}
% </span></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.effectiveDate}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}>{row.status === 'pending' ? (<Button size={"sm"} onClick={(e) => { handleApprove(row) }}><CheckCircle className={"w-4 h-4 mr-1"} />
 审核 </Button>) : null}
<Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewHistory(row) }}><Eye className={"w-4 h-4 mr-1"} />
 历史 </Button></div></td></tr>)))}
{(products.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 border-b"}><input className={"rounded border-gray-300"} type={"checkbox"} value={selectedRows.value ?? ''} onChange={(e) => { selectedRows.value = e.target.checked }} value={row} /></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.id}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={"outline"}>{getPriceTypeText(row.priceType)}</Badge></td>
<td className={"px-4 py-3 text-sm text-right border-b"}>¥
{row.oldPrice.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-right border-b font-medium"}>¥
{row.newPrice.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-right border-b"}><span className={cn("", row.priceChange >= 0 ? 'text-red-500' : 'text-green-500')}>{row.priceChange >= 0 ? '+' : ''}
{row.priceChange.toFixed(2)}
% </span></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.effectiveDate}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}>{row.status === 'pending' ? (<Button size={"sm"} onClick={(e) => { handleApprove(row) }}><CheckCircle className={"w-4 h-4 mr-1"} />
 审核 </Button>) : null}
<Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewHistory(row) }}><Eye className={"w-4 h-4 mr-1"} />
 历史 </Button></div></td></tr>))}</tbody></table></div>
{total.value > 0 ? (<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"text-sm text-muted-foreground"}>共 
{total.value}
 条记录</div>
<div className={"flex items-center gap-2"}><select className={"h-9 rounded-md border border-input bg-background px-3 text-sm"} value={pageSize.value ?? ''} onChange={(e) => { pageSize.value = e.target.value }} onChange={fetchProductPriceList}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={currentPage.value <= 1} onClick={(e) => { currentPage.value--; fetchProductPriceList() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={currentPage.value * pageSize.value >= total.value} onClick={(e) => { currentPage.value++; fetchProductPriceList() }}>下一页</Button></div></div></div>) : null}</Card>
<Dialog open={approveDialogVisible.value} onOpenChange={(v) => { approveDialogVisible.value = v }}><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >价格审核</DialogTitle></DialogHeader>
{selectedProduct.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4 p-4 rounded-lg border bg-muted/30"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商品名称</label>
<p className={"text-sm font-medium"}>{selectedProduct.value?.productName}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商家</label>
<p className={"text-sm font-medium"}>{selectedProduct.value?.merchantName}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>原价格</label>
<p className={"text-sm font-medium"}>¥
{selectedProduct.value?.oldPrice.toFixed(2)}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>新价格</label>
<p className={"text-sm font-medium"}>¥
{selectedProduct.value?.newPrice.toFixed(2)}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>价格变动</label>
<p className={cn("text-sm font-medium", selectedProduct.value?.priceChange >= 0 ? 'text-red-500' : 'text-green-500')}>{selectedProduct.value?.priceChange >= 0 ? '+' : ''}
{selectedProduct.value?.priceChange.toFixed(2)}
% </p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>生效日期</label>
<p className={"text-sm font-medium"}>{selectedProduct.value?.effectiveDate}</p></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>审核意见</label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm"} value={approveForm.value?.reviewComment ?? ''} onChange={(e) => { approveForm.value.reviewComment = e.target.value }} rows={"3"} placeholder={"请输入审核意见（选填）"} maxLength={"200"} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { approveDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleReject} disabled={formLoading.value}>驳回</Button>
<Button onClick={handleApproveSubmit} disabled={formLoading.value}>通过</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={historyDialogVisible.value} onOpenChange={(v) => { historyDialogVisible.value = v }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >价格变更历史</DialogTitle></DialogHeader>
{selectedProduct.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4 p-4 rounded-lg border bg-muted/30"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商品名称</label>
<p className={"text-sm font-medium"}>{selectedProduct.value?.productName}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商家</label>
<p className={"text-sm font-medium"}>{selectedProduct.value?.merchantName}</p></div></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-4 py-3 text-left text-sm font-medium border-b"}>变更日期</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>价格类型</th>
<th className={"px-4 py-3 text-right text-sm font-medium border-b"}>原价格</th>
<th className={"px-4 py-3 text-right text-sm font-medium border-b"}>新价格</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>操作人</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>状态</th></tr></thead>
<tbody >{(priceHistory.value)?.map((history) => (<tr className={"hover:bg-muted/30"} key={history.id}><td className={"px-4 py-3 text-sm border-b"}>{history.changeDate}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={"outline"}>{getPriceTypeText(history.priceType)}</Badge></td>
<td className={"px-4 py-3 text-sm text-right border-b"}>¥
{history.oldPrice.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-right border-b"}>¥
{history.newPrice.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm border-b"}>{history.operator}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getStatusVariant(history.status)}>{getStatusText(history.status)}</Badge></td></tr>))}</tbody></table></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { historyDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={batchApproveDialogVisible.value} onOpenChange={(v) => { batchApproveDialogVisible.value = v }}><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >批量审核</DialogTitle></DialogHeader>
<div className={"space-y-4"}><p className={"text-sm text-muted-foreground"}>已选择 
{selectedRows.value?.length}
 条记录进行批量审核</p>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>审核意见</label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm"} value={batchApproveForm.value?.reviewComment ?? ''} onChange={(e) => { batchApproveForm.value.reviewComment = e.target.value }} rows={"3"} placeholder={"请输入审核意见（选填）"} maxLength={"200"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { batchApproveDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleBatchReject} disabled={formLoading.value}>批量驳回</Button>
<Button onClick={handleBatchApproveSubmit} disabled={formLoading.value}>批量通过</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
