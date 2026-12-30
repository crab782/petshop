// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/inventory/slow-moving/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { ShoppingBag, Box, Wallet, Timer, BadgePercent, Info } from '@/migration/compat/icons'
import { getSlowMovingProductList } from '@/api/erp/inventory-slow-moving'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface Product {
  productCode: string
  productName: string
  category: string
  stockQuantity: number
  noSalesDays: number
  unitPrice: number
  totalValue: number
}

const statistics = ref({ totalCount: 0, totalStock: 0, totalValue: 0, avgDays: 0 })
const searchForm = reactive({ productName: '', category: '' })
const tableData = ref<Product[]>([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentProduct = ref<Product>({ productCode: '', productName: '', category: '', stockQuantity: 0, noSalesDays: 0, unitPrice: 0, totalValue: 0 })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getSlowMovingProductList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.totalCount = res.data.total
      statistics.value.totalStock = res.data.records.reduce((sum: number, item: Product) => sum + item.stockQuantity, 0)
      statistics.value.totalValue = res.data.records.reduce((sum: number, item: Product) => sum + item.totalValue, 0)
      statistics.value.avgDays = res.data.records.length > 0 
        ? Math.round(res.data.records.reduce((sum: number, item: Product) => sum + item.noSalesDays, 0) / res.data.records.length)
        : 0
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handlePromote = (row: Product) => { 
  toast.info('促销功能待实现')
}

const handlePromotion = () => { 
  toast.info('批量促销功能待实现')
}

const handleViewDetail = (row: Product) => { 
  currentProduct.value = { ...row }
  dialogVisible.value = true 
}

onMounted(() => { fetchData() })

    return { __jsx: () => (
<div className={"vs-c9v8c2 slow-moving-container p-6"}><Card ><CardHeader ><div className={"card-header flex justify-between items-center"}><CardTitle >滞销品管理</CardTitle>
<Button onClick={handlePromotion}><BadgePercent className={"w-4 h-4 mr-2"} />
 批量促销 </Button></div></CardHeader>
<CardContent ><div className={"stats-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"}><div className={"stat-card p-4 border rounded-lg"}><div className={"stat-title text-sm text-muted-foreground mb-1"}>滞销商品数</div>
<div className={"stat-value text-2xl font-bold flex items-center"}><ShoppingBag className={"w-5 h-5 mr-2"} />
 
{statistics.value?.totalCount}</div></div>
<div className={"stat-card p-4 border rounded-lg"}><div className={"stat-title text-sm text-muted-foreground mb-1"}>滞销库存总量</div>
<div className={"stat-value text-2xl font-bold flex items-center"}><Box className={"w-5 h-5 mr-2"} />
 
{statistics.value?.totalStock}</div></div>
<div className={"stat-card p-4 border rounded-lg"}><div className={"stat-title text-sm text-muted-foreground mb-1"}>滞销库存价值</div>
<div className={"stat-value text-2xl font-bold flex items-center"}><Wallet className={"w-5 h-5 mr-2"} />
 ¥
{statistics.value?.totalValue.toFixed(2)}</div></div>
<div className={"stat-card p-4 border rounded-lg"}><div className={"stat-title text-sm text-muted-foreground mb-1"}>平均滞销天数</div>
<div className={"stat-value text-2xl font-bold flex items-center"}><Timer className={"w-5 h-5 mr-2"} />
 
{statistics.value?.avgDays}
天 </div></div></div>
<div className={"table-container"}><table className={"w-full border-collapse border border-border"}><thead ><tr className={"bg-muted"}><th className={"border border-border p-3 text-left"}>商品编码</th>
<th className={"border border-border p-3 text-left"}>商品名称</th>
<th className={"border border-border p-3 text-left"}>分类</th>
<th className={"border border-border p-3 text-center"}>库存数量</th>
<th className={"border border-border p-3 text-center"}>无销售天数</th>
<th className={"border border-border p-3 text-right"}>成本价</th>
<th className={"border border-border p-3 text-right"}>库存价值</th>
<th className={"border border-border p-3 text-center"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"hover:bg-muted/50"} key={row.productCode}><td className={"border border-border p-3"}>{row.productCode}</td>
<td className={"border border-border p-3"}>{row.productName}</td>
<td className={"border border-border p-3"}>{row.category}</td>
<td className={"border border-border p-3 text-center"}>{row.stockQuantity}</td>
<td className={"border border-border p-3 text-center"}><span className={cn("", row.noSalesDays > 90 ? 'text-red-600 font-bold' : '')}>{row.noSalesDays}
天 </span></td>
<td className={"border border-border p-3 text-right"}>¥
{row.unitPrice.toFixed(2)}</td>
<td className={"border border-border p-3 text-right"}><span className={"text-red-600"}>¥
{row.totalValue.toFixed(2)}</span></td>
<td className={"border border-border p-3 text-center"}><div className={"flex justify-center gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"text-yellow-600"} variant={"link"} size={"sm"} onClick={(e) => { handlePromote(row) }}>促销</Button></div></td></tr>))}
{tableData.value?.length === 0 && !loading.value ? (<tr ><td className={"border border-border p-8 text-center text-muted-foreground"} colSpan={"8"}><Info className={"w-12 h-12 mx-auto mb-2 opacity-50"} />
 暂无滞销商品数据 </td></tr>) : null}</tbody></table></div>
{loading.value ? (<div className={"flex justify-center items-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : null}
<div className={"pagination flex justify-end items-center gap-2 mt-4"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchData() }}> 上一页 </Button>
<span className={"text-sm text-muted-foreground"}> 第 
{pagination.page}
 页 / 共 
{Math.ceil(pagination.total / pagination.size)}
 页 </span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= Math.ceil(pagination.total / pagination.size)} onClick={(e) => { pagination.page++; fetchData() }}> 下一页 </Button>
<select className={"border border-input rounded-md px-2 py-1 text-sm"} value={pagination.size ?? ''} onChange={(e) => { pagination.size = e.target.value }} onChange={fetchData}><option value={10}>10 条/页</option>
<option value={20}>20 条/页</option>
<option value={50}>50 条/页</option>
<option value={100}>100 条/页</option></select></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >滞销品详情</DialogTitle>
<DialogDescription > 查看滞销品的详细信息 </DialogDescription></DialogHeader>
<div className={"grid grid-cols-2 gap-4 py-4"}><div className={"flex justify-between p-2 border rounded"}><Label className={"font-medium"}>商品编码</Label>
<span >{currentProduct.value?.productCode}</span></div>
<div className={"flex justify-between p-2 border rounded"}><Label className={"font-medium"}>商品名称</Label>
<span >{currentProduct.value?.productName}</span></div>
<div className={"flex justify-between p-2 border rounded"}><Label className={"font-medium"}>分类</Label>
<span >{currentProduct.value?.category}</span></div>
<div className={"flex justify-between p-2 border rounded"}><Label className={"font-medium"}>库存数量</Label>
<span >{currentProduct.value?.stockQuantity}</span></div>
<div className={"flex justify-between p-2 border rounded"}><Label className={"font-medium"}>无销售天数</Label>
<span className={cn("", currentProduct.value?.noSalesDays > 90 ? 'text-red-600 font-bold' : '')}>{currentProduct.value?.noSalesDays}
天 </span></div>
<div className={"flex justify-between p-2 border rounded"}><Label className={"font-medium"}>成本价</Label>
<span >¥
{currentProduct.value?.unitPrice.toFixed(2)}</span></div>
<div className={"flex justify-between p-2 border rounded col-span-2"}><Label className={"font-medium"}>库存价值</Label>
<span className={"text-red-600"}>¥
{currentProduct.value?.totalValue.toFixed(2)}</span></div></div>
<DialogFooter ><Button onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
