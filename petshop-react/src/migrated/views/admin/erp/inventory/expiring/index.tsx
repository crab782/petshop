// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/inventory/expiring/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { AlertTriangle, Clock, Timer, Wallet, ShoppingCart } from '@/migration/compat/icons'
import { getExpiringProductList } from '@/api/erp/inventory-expiring'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const statistics = ref({ totalCount: 0, expired7Count: 0, expired30Count: 0, totalValue: 0 })
const searchForm = reactive({ productName: '', daysRange: '' })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentProduct = ref({ productCode: '', productName: '', batchNo: '', productionDate: '', expiryDate: '', daysToExpiry: 0, stockQuantity: 0 })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getExpiringProductList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.totalCount = res.data.total
      statistics.value.expired7Count = res.data.records.filter((item: any) => item.daysToExpiry <= 7).length
      statistics.value.expired30Count = res.data.records.filter((item: any) => item.daysToExpiry <= 30 && item.daysToExpiry > 7).length
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleClearanceItem = (row: any) => { toast.info('清仓功能待实现') }
const handleClearance = () => { toast.info('批量清仓功能待实现') }
const handleViewDetail = (row: any) => { currentProduct.value = { ...row }; dialogVisible.value = true }

onMounted(() => { fetchData() })

    return { __jsx: () => (
<div className={"vs-qcx5he p-5"}><Card vSlotHeader={() => (<><div className={"flex justify-between items-center"}><span className={"text-lg font-semibold"}>临期商品管理</span>
<Button onClick={handleClearance}><ShoppingCart className={"w-4 h-4 mr-2"} />
 批量清仓 </Button></div></>)}><div className={"grid grid-cols-4 gap-5 mb-4"}><div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><AlertTriangle className={"w-4 h-4"} />
<span className={"text-sm"}>临期商品数</span></div>
<div className={"text-2xl font-bold text-red-500"}>{statistics.value?.totalCount}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><Clock className={"w-4 h-4"} />
<span className={"text-sm"}>即将过期 (7 天)</span></div>
<div className={"text-2xl font-bold text-red-500"}>{statistics.value?.expired7Count}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><Timer className={"w-4 h-4"} />
<span className={"text-sm"}>即将过期 (30 天)</span></div>
<div className={"text-2xl font-bold text-yellow-500"}>{statistics.value?.expired30Count}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><Wallet className={"w-4 h-4"} />
<span className={"text-sm"}>临期商品价值</span></div>
<div className={"text-2xl font-bold"}>¥
{statistics.value?.totalValue.toFixed(2)}</div></div></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-4 py-3 text-left text-sm font-medium border-b"}>商品编码</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>商品名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>生产批号</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>生产日期</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>有效期至</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>剩余天数</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>库存数量</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}><div className={"flex items-center justify-center"}><svg className={"animate-spin h-5 w-5 mr-2"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} fill={"none"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
 加载中... </div></td></tr>) : ((tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.productCode}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.batchNo}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productionDate}</td>
<td className={"px-4 py-3 text-sm border-b"}><span className={cn("", row.daysToExpiry <= 7 ? 'text-red-500 font-bold' : row.daysToExpiry <= 30 ? 'text-yellow-500 font-bold' : '')}>{row.expiryDate}</span></td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.daysToExpiry <= 7 ? (<Badge variant={"destructive"}>{row.daysToExpiry}
天</Badge>) : ((row.daysToExpiry <= 30 ? (<Badge variant={"secondary"}>{row.daysToExpiry}
天</Badge>) : (<Badge variant={"outline"}>{row.daysToExpiry}
天</Badge>)))}
{row.daysToExpiry <= 30 ? (<Badge variant={"secondary"}>{row.daysToExpiry}
天</Badge>) : (<Badge variant={"outline"}>{row.daysToExpiry}
天</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.stockQuantity}</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleClearanceItem(row) }}>清仓</Button></div></td></tr>)))))}
{tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.productCode}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.batchNo}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productionDate}</td>
<td className={"px-4 py-3 text-sm border-b"}><span className={cn("", row.daysToExpiry <= 7 ? 'text-red-500 font-bold' : row.daysToExpiry <= 30 ? 'text-yellow-500 font-bold' : '')}>{row.expiryDate}</span></td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.daysToExpiry <= 7 ? (<Badge variant={"destructive"}>{row.daysToExpiry}
天</Badge>) : ((row.daysToExpiry <= 30 ? (<Badge variant={"secondary"}>{row.daysToExpiry}
天</Badge>) : (<Badge variant={"outline"}>{row.daysToExpiry}
天</Badge>)))}
{row.daysToExpiry <= 30 ? (<Badge variant={"secondary"}>{row.daysToExpiry}
天</Badge>) : (<Badge variant={"outline"}>{row.daysToExpiry}
天</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.stockQuantity}</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleClearanceItem(row) }}>清仓</Button></div></td></tr>)))}
{(tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.productCode}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.batchNo}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productionDate}</td>
<td className={"px-4 py-3 text-sm border-b"}><span className={cn("", row.daysToExpiry <= 7 ? 'text-red-500 font-bold' : row.daysToExpiry <= 30 ? 'text-yellow-500 font-bold' : '')}>{row.expiryDate}</span></td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.daysToExpiry <= 7 ? (<Badge variant={"destructive"}>{row.daysToExpiry}
天</Badge>) : ((row.daysToExpiry <= 30 ? (<Badge variant={"secondary"}>{row.daysToExpiry}
天</Badge>) : (<Badge variant={"outline"}>{row.daysToExpiry}
天</Badge>)))}
{row.daysToExpiry <= 30 ? (<Badge variant={"secondary"}>{row.daysToExpiry}
天</Badge>) : (<Badge variant={"outline"}>{row.daysToExpiry}
天</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.stockQuantity}</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleClearanceItem(row) }}>清仓</Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><select className={"h-9 rounded-md border border-input bg-background px-3 text-sm"} value={pagination.size ?? ''} onChange={(e) => { pagination.size = e.target.value }} onChange={fetchData}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; fetchData() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={(e) => { pagination.page++; fetchData() }}>下一页</Button></div></div></div></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >临期商品详情</DialogTitle></DialogHeader>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商品编码</label>
<p className={"text-sm font-medium"}>{currentProduct.value?.productCode}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商品名称</label>
<p className={"text-sm font-medium"}>{currentProduct.value?.productName}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>生产批号</label>
<p className={"text-sm font-medium"}>{currentProduct.value?.batchNo}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>生产日期</label>
<p className={"text-sm font-medium"}>{currentProduct.value?.productionDate}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>有效期至</label>
<p className={cn("text-sm font-medium", currentProduct.value?.daysToExpiry <= 7 ? 'text-red-500' : 'text-yellow-500')}>{currentProduct.value?.expiryDate}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>剩余天数</label>
<p >{currentProduct.value?.daysToExpiry <= 7 ? (<Badge variant={"destructive"}>{currentProduct.value?.daysToExpiry}
天</Badge>) : (<Badge variant={"secondary"}>{currentProduct.value?.daysToExpiry}
天</Badge>)}
null</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>库存数量</label>
<p className={"text-sm font-medium"}>{currentProduct.value?.stockQuantity}</p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
