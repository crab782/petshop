// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/supply/purchase/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { ShoppingCart, Clock, Banknote, CheckCircle, Search, RefreshCw, Plus } from '@/migration/compat/icons'
import { getPurchaseOrderList, approveOrder, stockInOrder, deleteOrder } from '@/api/erp/purchase'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const statistics = ref({
  total: 0,
  pending: 0,
  monthAmount: 0,
  onTimeRate: 95.5
})

const searchForm = reactive({
  orderNo: '',
  supplierName: '',
  status: '',
  dateRange: []
})

const tableData = ref([])
const loading = ref(false)
const selectedRows = ref([])

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const dialogVisible = ref(false)
const auditDialogVisible = ref(false)
const currentOrder = ref({
  orderNo: '',
  supplierName: '',
  totalAmount: 0,
  status: '',
  orderDate: '',
  expectedDeliveryDate: '',
  actualDeliveryDate: '',
  remark: '',
  items: []
})

const auditForm = reactive({
  orderId: null,
  approved: true,
  remark: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getPurchaseOrderList(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.total = res.data.total
      statistics.value.pending = res.data.records.filter((item: any) => item.status === 'pending').length
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.supplierName = ''
  searchForm.status = ''
  searchForm.dateRange = []
  handleSearch()
}

const handleSelectAll = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.checked) {
    selectedRows.value = [...tableData.value]
  } else {
    selectedRows.value = []
  }
}

const handleViewDetail = async (row: any) => {
  currentOrder.value = { ...row }
  dialogVisible.value = true
}

const handleApprove = (row: any) => {
  auditForm.orderId = row.id
  auditForm.approved = true
  auditForm.remark = ''
  auditDialogVisible.value = true
}

const submitAudit = async () => {
  try {
    const res = await approveOrder({
      id: auditForm.orderId,
      approved: auditForm.approved,
      remark: auditForm.remark
    })
    if (res.code === 0) {
      toast.success('审核成功')
      auditDialogVisible.value = false
      fetchData()
    }
  } catch (error) {
    toast.error('审核失败')
  }
}

const handleStockIn = async (row: any) => {
  try {
    if (!confirm('确认对该订单进行入库操作吗？')) return
    const res = await stockInOrder({ id: row.id })
    if (res.code === 0) {
      toast.success('入库成功')
      fetchData()
    }
  } catch (error: any) {
    toast.error('入库失败')
  }
}

const handleDelete = async (row: any) => {
  try {
    if (!confirm('确认删除该订单吗？')) return
    const res = await deleteOrder({ id: row.id })
    if (res.code === 0) {
      toast.success('删除成功')
      fetchData()
    }
  } catch (error: any) {
    toast.error('删除失败')
  }
}

const handleCreate = () => {
  toast.info('创建订单功能待实现')
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-l0y0qw p-5"}><Card vSlotHeader={() => (<><div className={"flex justify-between items-center"}><span className={"text-lg font-semibold"}>采购订单管理</span>
<Button onClick={handleCreate}><Plus className={"w-4 h-4 mr-2"} />
 创建订单 </Button></div></>)}><div className={"grid grid-cols-4 gap-5 mb-4"}><div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><ShoppingCart className={"w-4 h-4"} />
<span className={"text-sm"}>总采购订单数</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.total}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><Clock className={"w-4 h-4"} />
<span className={"text-sm"}>待审核订单数</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.pending}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><Banknote className={"w-4 h-4"} />
<span className={"text-sm"}>本月采购金额</span></div>
<div className={"text-2xl font-bold"}>¥
{statistics.value?.monthAmount.toFixed(2)}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><CheckCircle className={"w-4 h-4"} />
<span className={"text-sm"}>准时交付率</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.onTimeRate}
%</div></div></div>
<div className={"flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30"}><div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>订单编号</label>
<Input className={"w-48"} value={searchForm.orderNo ?? ''} onChange={(e) => { searchForm.orderNo = e.target?.value ?? e }} placeholder={"请输入订单编号"} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>供应商</label>
<Input className={"w-48"} value={searchForm.supplierName ?? ''} onChange={(e) => { searchForm.supplierName = e.target?.value ?? e }} placeholder={"请输入供应商名称"} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>状态</label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"approved"}>审核通过</SelectItem>
<SelectItem value={"rejected"}>已驳回</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-4 py-3 w-12 border-b"}><input className={"rounded border-gray-300"} type={"checkbox"} onChange={handleSelectAll} /></th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>订单编号</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>供应商名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>采购商品</th>
<th className={"px-4 py-3 text-right text-sm font-medium border-b"}>订单金额</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>下单时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>预计交付日期</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}><div className={"flex items-center justify-center"}><svg className={"animate-spin h-5 w-5 mr-2"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} fill={"none"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
 加载中... </div></td></tr>) : ((tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 border-b"}><input className={"rounded border-gray-300"} type={"checkbox"} value={selectedRows.value ?? ''} onChange={(e) => { selectedRows.value = e.target.checked }} value={row} /></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.orderNo}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.supplierName}</td>
<td className={"px-4 py-3 text-sm border-b truncate max-w-xs"}>{row.productInfo}</td>
<td className={"px-4 py-3 text-sm text-right border-b text-red-500 font-medium"}>¥
{row.totalAmount.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.orderDate}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.expectedDeliveryDate}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.status === 'pending' ? (<Badge variant={"secondary"}>待审核</Badge>) : ((row.status === 'approved' ? (<Badge className={"bg-green-500"} variant={"default"}>审核通过</Badge>) : ((row.status === 'rejected' ? (<Badge variant={"destructive"}>已驳回</Badge>) : ((row.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null))))))}
{row.status === 'approved' ? (<Badge className={"bg-green-500"} variant={"default"}>审核通过</Badge>) : ((row.status === 'rejected' ? (<Badge variant={"destructive"}>已驳回</Badge>) : ((row.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null))))}
{row.status === 'rejected' ? (<Badge variant={"destructive"}>已驳回</Badge>) : ((row.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null))}
{row.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null}</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2 flex-wrap"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleApprove(row) }}>审核</Button>) : null}
{row.status === 'approved' ? (<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleStockIn(row) }}>入库</Button>) : null}
<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}>删除</Button></div></td></tr>)))))}
{tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 border-b"}><input className={"rounded border-gray-300"} type={"checkbox"} value={selectedRows.value ?? ''} onChange={(e) => { selectedRows.value = e.target.checked }} value={row} /></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.orderNo}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.supplierName}</td>
<td className={"px-4 py-3 text-sm border-b truncate max-w-xs"}>{row.productInfo}</td>
<td className={"px-4 py-3 text-sm text-right border-b text-red-500 font-medium"}>¥
{row.totalAmount.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.orderDate}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.expectedDeliveryDate}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.status === 'pending' ? (<Badge variant={"secondary"}>待审核</Badge>) : ((row.status === 'approved' ? (<Badge className={"bg-green-500"} variant={"default"}>审核通过</Badge>) : ((row.status === 'rejected' ? (<Badge variant={"destructive"}>已驳回</Badge>) : ((row.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null))))))}
{row.status === 'approved' ? (<Badge className={"bg-green-500"} variant={"default"}>审核通过</Badge>) : ((row.status === 'rejected' ? (<Badge variant={"destructive"}>已驳回</Badge>) : ((row.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null))))}
{row.status === 'rejected' ? (<Badge variant={"destructive"}>已驳回</Badge>) : ((row.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null))}
{row.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null}</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2 flex-wrap"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleApprove(row) }}>审核</Button>) : null}
{row.status === 'approved' ? (<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleStockIn(row) }}>入库</Button>) : null}
<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}>删除</Button></div></td></tr>)))}
{(tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 border-b"}><input className={"rounded border-gray-300"} type={"checkbox"} value={selectedRows.value ?? ''} onChange={(e) => { selectedRows.value = e.target.checked }} value={row} /></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.orderNo}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.supplierName}</td>
<td className={"px-4 py-3 text-sm border-b truncate max-w-xs"}>{row.productInfo}</td>
<td className={"px-4 py-3 text-sm text-right border-b text-red-500 font-medium"}>¥
{row.totalAmount.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.orderDate}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.expectedDeliveryDate}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.status === 'pending' ? (<Badge variant={"secondary"}>待审核</Badge>) : ((row.status === 'approved' ? (<Badge className={"bg-green-500"} variant={"default"}>审核通过</Badge>) : ((row.status === 'rejected' ? (<Badge variant={"destructive"}>已驳回</Badge>) : ((row.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null))))))}
{row.status === 'approved' ? (<Badge className={"bg-green-500"} variant={"default"}>审核通过</Badge>) : ((row.status === 'rejected' ? (<Badge variant={"destructive"}>已驳回</Badge>) : ((row.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null))))}
{row.status === 'rejected' ? (<Badge variant={"destructive"}>已驳回</Badge>) : ((row.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null))}
{row.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null}</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2 flex-wrap"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleApprove(row) }}>审核</Button>) : null}
{row.status === 'approved' ? (<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleStockIn(row) }}>入库</Button>) : null}
<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}>删除</Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><select className={"h-9 rounded-md border border-input bg-background px-3 text-sm"} value={pagination.size ?? ''} onChange={(e) => { pagination.size = e.target.value }} onChange={fetchData}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; fetchData() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={(e) => { pagination.page++; fetchData() }}>下一页</Button></div></div></div></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >采购订单详情</DialogTitle></DialogHeader>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>订单编号</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.orderNo}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>供应商</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.supplierName}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>订单金额</label>
<p className={"text-sm font-medium text-red-500"}>¥
{currentOrder.value?.totalAmount.toFixed(2)}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<p >{currentOrder.value?.status === 'pending' ? (<Badge variant={"secondary"}>待审核</Badge>) : ((currentOrder.value?.status === 'approved' ? (<Badge className={"bg-green-500"} variant={"default"}>审核通过</Badge>) : ((currentOrder.value?.status === 'rejected' ? (<Badge variant={"destructive"}>已驳回</Badge>) : ((currentOrder.value?.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null))))))}
{currentOrder.value?.status === 'approved' ? (<Badge className={"bg-green-500"} variant={"default"}>审核通过</Badge>) : ((currentOrder.value?.status === 'rejected' ? (<Badge variant={"destructive"}>已驳回</Badge>) : ((currentOrder.value?.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null))))}
{currentOrder.value?.status === 'rejected' ? (<Badge variant={"destructive"}>已驳回</Badge>) : ((currentOrder.value?.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null))}
{currentOrder.value?.status === 'completed' ? (<Badge variant={"outline"}>已完成</Badge>) : null}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>下单时间</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.orderDate}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>预计交付日期</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.expectedDeliveryDate}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>实际交付日期</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.actualDeliveryDate || '-'}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>备注</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.remark || '-'}</p></div></div>
<div className={"mt-4 pt-4 border-t"}><h4 className={"text-sm font-medium mb-3"}>采购商品列表</h4>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-3 py-2 text-left text-sm font-medium border-b"}>商品名称</th>
<th className={"px-3 py-2 text-left text-sm font-medium border-b"}>规格</th>
<th className={"px-3 py-2 text-center text-sm font-medium border-b"}>数量</th>
<th className={"px-3 py-2 text-right text-sm font-medium border-b"}>单价</th>
<th className={"px-3 py-2 text-right text-sm font-medium border-b"}>小计</th></tr></thead>
<tbody >{(currentOrder.value?.items)?.map((item) => (<tr className={"hover:bg-muted/30"} key={item.id}><td className={"px-3 py-2 text-sm border-b"}>{item.productName}</td>
<td className={"px-3 py-2 text-sm border-b"}>{item.specification}</td>
<td className={"px-3 py-2 text-sm text-center border-b"}>{item.quantity}</td>
<td className={"px-3 py-2 text-sm text-right border-b"}>¥
{item.unitPrice.toFixed(2)}</td>
<td className={"px-3 py-2 text-sm text-right border-b"}>¥
{item.subtotal.toFixed(2)}</td></tr>))}</tbody></table></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={auditDialogVisible.value} onOpenChange={(v) => { auditDialogVisible.value = v }}><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >采购订单审核</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>审核结果</label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2"}><input className={"rounded border-gray-300"} type={"radio"} value={auditForm.approved ?? ''} onChange={(e) => { auditForm.approved = e.target.value }} value={true} />
<span className={"text-sm"}>通过</span></label>
<label className={"flex items-center gap-2"}><input className={"rounded border-gray-300"} type={"radio"} value={auditForm.approved ?? ''} onChange={(e) => { auditForm.approved = e.target.value }} value={false} />
<span className={"text-sm"}>驳回</span></label></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>审核备注</label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm"} value={auditForm.remark ?? ''} onChange={(e) => { auditForm.remark = e.target.value }} rows={"3"} placeholder={"请输入审核意见"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { auditDialogVisible.value = false }}>取消</Button>
<Button onClick={submitAudit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
