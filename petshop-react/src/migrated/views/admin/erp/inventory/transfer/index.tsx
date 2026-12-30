// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/inventory/transfer/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus } from '@/migration/compat/icons'
import { getInventoryTransferList, approveTransfer } from '@/api/erp/inventory-transfer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const searchForm = reactive({ transferNo: '', status: '', dateRange: [] })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentTransfer = ref({ transferNo: '', fromWarehouse: '', toWarehouse: '', productName: '', quantity: 0, applyDate: '', status: '', remark: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getInventoryTransferList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleApprove = async (row: any) => {
  try {
    const res = await approveTransfer({ id: row.id })
    if (res.code === 0) {
      toast.success('审核成功')
      fetchData()
    }
  } catch (error) {
    toast.error('审核失败')
  }
}

const handleCreate = () => { toast.info('创建调拨单功能待实现') }
const handleViewDetail = (row: any) => { currentTransfer.value = { ...row }; dialogVisible.value = true }

onMounted(() => { fetchData() })

    return { __jsx: () => (
<div className={"vs-m5p8t p-5"}><Card vSlotHeader={() => (<><div className={"flex justify-between items-center"}><span className={"text-lg font-semibold"}>库存调拨管理</span>
<Button onClick={handleCreate}><Plus className={"w-4 h-4 mr-2"} />
 创建调拨单 </Button></div></>)}><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-4 py-3 text-left text-sm font-medium border-b"}>调拨单号</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>调出仓库</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>调入仓库</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>商品名称</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>调拨数量</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>申请日期</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}><div className={"flex items-center justify-center"}><svg className={"animate-spin h-5 w-5 mr-2"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} fill={"none"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
 加载中... </div></td></tr>) : ((tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.transferNo}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.fromWarehouse}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.toWarehouse}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.quantity}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.applyDate}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.status === 'pending' ? (<Badge variant={"secondary"}>待审核</Badge>) : ((row.status === 'approved' ? (<Badge variant={"default"}>已完成</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)))}
{row.status === 'approved' ? (<Badge variant={"default"}>已完成</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleApprove(row) }}>审核</Button>) : null}</div></td></tr>)))))}
{tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.transferNo}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.fromWarehouse}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.toWarehouse}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.quantity}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.applyDate}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.status === 'pending' ? (<Badge variant={"secondary"}>待审核</Badge>) : ((row.status === 'approved' ? (<Badge variant={"default"}>已完成</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)))}
{row.status === 'approved' ? (<Badge variant={"default"}>已完成</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleApprove(row) }}>审核</Button>) : null}</div></td></tr>)))}
{(tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.transferNo}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.fromWarehouse}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.toWarehouse}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.quantity}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.applyDate}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.status === 'pending' ? (<Badge variant={"secondary"}>待审核</Badge>) : ((row.status === 'approved' ? (<Badge variant={"default"}>已完成</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)))}
{row.status === 'approved' ? (<Badge variant={"default"}>已完成</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleApprove(row) }}>审核</Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><select className={"h-9 rounded-md border border-input bg-background px-3 text-sm"} value={pagination.size ?? ''} onChange={(e) => { pagination.size = e.target.value }} onChange={fetchData}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; fetchData() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={(e) => { pagination.page++; fetchData() }}>下一页</Button></div></div></div></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >库存调拨详情</DialogTitle></DialogHeader>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>调拨单号</label>
<p className={"text-sm font-medium"}>{currentTransfer.value?.transferNo}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>申请日期</label>
<p className={"text-sm font-medium"}>{currentTransfer.value?.applyDate}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>调出仓库</label>
<p className={"text-sm font-medium"}>{currentTransfer.value?.fromWarehouse}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>调入仓库</label>
<p className={"text-sm font-medium"}>{currentTransfer.value?.toWarehouse}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商品名称</label>
<p className={"text-sm font-medium"}>{currentTransfer.value?.productName}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>调拨数量</label>
<p className={"text-sm font-medium"}>{currentTransfer.value?.quantity}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<p >{currentTransfer.value?.status === 'pending' ? (<Badge variant={"secondary"}>待审核</Badge>) : ((currentTransfer.value?.status === 'approved' ? (<Badge variant={"default"}>已完成</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)))}
{currentTransfer.value?.status === 'approved' ? (<Badge variant={"default"}>已完成</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)}
null</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>备注</label>
<p className={"text-sm font-medium"}>{currentTransfer.value?.remark || '-'}</p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
