// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/inventory/summary/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { ShoppingBag, Wallet, AlertTriangle, XCircle, Search, RefreshCw, Download } from '@/migration/compat/icons'
import { getInventorySummaryList } from '@/api/erp/inventory-summary'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const statistics = ref({ totalProducts: 0, totalValue: 0, warningCount: 0, outOfStockCount: 0 })
const searchForm = reactive({ productName: '', category: '', warehouse: '', stockStatus: '' })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentInventory = ref({ productCode: '', productName: '', category: '', warehouse: '', stockQuantity: 0, warningStock: 0, unitPrice: 0, totalValue: 0, stockStatus: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getInventorySummaryList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.totalProducts = res.data.total
      statistics.value.warningCount = res.data.records.filter((item: any) => item.stockStatus === 'warning').length
      statistics.value.outOfStockCount = res.data.records.filter((item: any) => item.stockStatus === 'out_of_stock').length
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { pagination.page = 1; fetchData() }
const handleReset = () => { searchForm.productName = ''; searchForm.category = ''; searchForm.warehouse = ''; searchForm.stockStatus = ''; handleSearch() }
const handleViewDetail = (row: any) => { currentInventory.value = { ...row }; dialogVisible.value = true }
const handleTransfer = (row: any) => { toast.info('调拨功能待实现') }
const handleExport = () => { toast.info('导出功能待实现') }

onMounted(() => { fetchData() })

    return { __jsx: () => (
<div className={"vs-e3w8di p-5"}><Card vSlotHeader={() => (<><div className={"flex justify-between items-center"}><span className={"text-lg font-semibold"}>库存汇总</span>
<Button onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出报表 </Button></div></>)}><div className={"grid grid-cols-4 gap-5 mb-4"}><div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><ShoppingBag className={"w-4 h-4"} />
<span className={"text-sm"}>库存商品总数</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.totalProducts}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><Wallet className={"w-4 h-4"} />
<span className={"text-sm"}>库存总价值</span></div>
<div className={"text-2xl font-bold"}>¥
{statistics.value?.totalValue.toFixed(2)}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><AlertTriangle className={"w-4 h-4"} />
<span className={"text-sm"}>预警商品数</span></div>
<div className={"text-2xl font-bold text-red-500"}>{statistics.value?.warningCount}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><XCircle className={"w-4 h-4"} />
<span className={"text-sm"}>缺货商品数</span></div>
<div className={"text-2xl font-bold text-red-500"}>{statistics.value?.outOfStockCount}</div></div></div>
<div className={"flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30"}><div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>商品名称</label>
<Input className={"w-48"} value={searchForm.productName ?? ''} onChange={(e) => { searchForm.productName = e.target?.value ?? e }} placeholder={"请输入商品名称"} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>商品分类</label>
<Select value={searchForm.category} onValueChange={(v) => { searchForm.category = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择分类"} /></SelectTrigger>
<SelectContent ><SelectItem value={"product"}>商品</SelectItem>
<SelectItem value={"medicine"}>药品</SelectItem>
<SelectItem value={"consumable"}>耗材</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>仓库</label>
<Input className={"w-36"} value={searchForm.warehouse ?? ''} onChange={(e) => { searchForm.warehouse = e.target?.value ?? e }} placeholder={"请输入仓库名称"} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>库存状态</label>
<Select value={searchForm.stockStatus} onValueChange={(v) => { searchForm.stockStatus = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"normal"}>正常</SelectItem>
<SelectItem value={"warning"}>预警</SelectItem>
<SelectItem value={"out_of_stock"}>缺货</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-4 py-3 text-left text-sm font-medium border-b"}>商品编码</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>商品名称</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>分类</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>仓库</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>库存数量</th>
<th className={"px-4 py-3 text-right text-sm font-medium border-b"}>成本单价</th>
<th className={"px-4 py-3 text-right text-sm font-medium border-b"}>库存价值</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}><div className={"flex items-center justify-center"}><svg className={"animate-spin h-5 w-5 mr-2"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} fill={"none"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
 加载中... </div></td></tr>) : ((tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.productCode}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.category === 'product' ? (<Badge variant={"default"}>商品</Badge>) : ((row.category === 'medicine' ? (<Badge className={"bg-green-500"} variant={"default"}>药品</Badge>) : ((row.category === 'consumable' ? (<Badge variant={"secondary"}>耗材</Badge>) : null))))}
{row.category === 'medicine' ? (<Badge className={"bg-green-500"} variant={"default"}>药品</Badge>) : ((row.category === 'consumable' ? (<Badge variant={"secondary"}>耗材</Badge>) : null))}
{row.category === 'consumable' ? (<Badge variant={"secondary"}>耗材</Badge>) : null}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.warehouse}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}><span className={cn("", row.stockQuantity <= row.warningStock ? 'text-red-500 font-bold' : '')}>{row.stockQuantity}</span></td>
<td className={"px-4 py-3 text-sm text-right border-b"}>¥
{row.unitPrice.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-right border-b text-red-500 font-medium"}>¥
{row.totalValue.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.stockStatus === 'normal' ? (<Badge className={"bg-green-500"} variant={"default"}>正常</Badge>) : ((row.stockStatus === 'warning' ? (<Badge variant={"secondary"}>预警</Badge>) : (<Badge variant={"destructive"}>缺货</Badge>)))}
{row.stockStatus === 'warning' ? (<Badge variant={"secondary"}>预警</Badge>) : (<Badge variant={"destructive"}>缺货</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleTransfer(row) }}>调拨</Button></div></td></tr>)))))}
{tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.productCode}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.category === 'product' ? (<Badge variant={"default"}>商品</Badge>) : ((row.category === 'medicine' ? (<Badge className={"bg-green-500"} variant={"default"}>药品</Badge>) : ((row.category === 'consumable' ? (<Badge variant={"secondary"}>耗材</Badge>) : null))))}
{row.category === 'medicine' ? (<Badge className={"bg-green-500"} variant={"default"}>药品</Badge>) : ((row.category === 'consumable' ? (<Badge variant={"secondary"}>耗材</Badge>) : null))}
{row.category === 'consumable' ? (<Badge variant={"secondary"}>耗材</Badge>) : null}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.warehouse}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}><span className={cn("", row.stockQuantity <= row.warningStock ? 'text-red-500 font-bold' : '')}>{row.stockQuantity}</span></td>
<td className={"px-4 py-3 text-sm text-right border-b"}>¥
{row.unitPrice.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-right border-b text-red-500 font-medium"}>¥
{row.totalValue.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.stockStatus === 'normal' ? (<Badge className={"bg-green-500"} variant={"default"}>正常</Badge>) : ((row.stockStatus === 'warning' ? (<Badge variant={"secondary"}>预警</Badge>) : (<Badge variant={"destructive"}>缺货</Badge>)))}
{row.stockStatus === 'warning' ? (<Badge variant={"secondary"}>预警</Badge>) : (<Badge variant={"destructive"}>缺货</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleTransfer(row) }}>调拨</Button></div></td></tr>)))}
{(tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.productCode}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.category === 'product' ? (<Badge variant={"default"}>商品</Badge>) : ((row.category === 'medicine' ? (<Badge className={"bg-green-500"} variant={"default"}>药品</Badge>) : ((row.category === 'consumable' ? (<Badge variant={"secondary"}>耗材</Badge>) : null))))}
{row.category === 'medicine' ? (<Badge className={"bg-green-500"} variant={"default"}>药品</Badge>) : ((row.category === 'consumable' ? (<Badge variant={"secondary"}>耗材</Badge>) : null))}
{row.category === 'consumable' ? (<Badge variant={"secondary"}>耗材</Badge>) : null}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.warehouse}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}><span className={cn("", row.stockQuantity <= row.warningStock ? 'text-red-500 font-bold' : '')}>{row.stockQuantity}</span></td>
<td className={"px-4 py-3 text-sm text-right border-b"}>¥
{row.unitPrice.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-right border-b text-red-500 font-medium"}>¥
{row.totalValue.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.stockStatus === 'normal' ? (<Badge className={"bg-green-500"} variant={"default"}>正常</Badge>) : ((row.stockStatus === 'warning' ? (<Badge variant={"secondary"}>预警</Badge>) : (<Badge variant={"destructive"}>缺货</Badge>)))}
{row.stockStatus === 'warning' ? (<Badge variant={"secondary"}>预警</Badge>) : (<Badge variant={"destructive"}>缺货</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleTransfer(row) }}>调拨</Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><select className={"h-9 rounded-md border border-input bg-background px-3 text-sm"} value={pagination.size ?? ''} onChange={(e) => { pagination.size = e.target.value }} onChange={fetchData}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; fetchData() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={(e) => { pagination.page++; fetchData() }}>下一页</Button></div></div></div></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >库存详情</DialogTitle></DialogHeader>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商品编码</label>
<p className={"text-sm font-medium"}>{currentInventory.value?.productCode}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商品名称</label>
<p className={"text-sm font-medium"}>{currentInventory.value?.productName}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>分类</label>
<p >{currentInventory.value?.category === 'product' ? (<Badge variant={"default"}>商品</Badge>) : ((currentInventory.value?.category === 'medicine' ? (<Badge className={"bg-green-500"} variant={"default"}>药品</Badge>) : ((currentInventory.value?.category === 'consumable' ? (<Badge variant={"secondary"}>耗材</Badge>) : null))))}
{currentInventory.value?.category === 'medicine' ? (<Badge className={"bg-green-500"} variant={"default"}>药品</Badge>) : ((currentInventory.value?.category === 'consumable' ? (<Badge variant={"secondary"}>耗材</Badge>) : null))}
{currentInventory.value?.category === 'consumable' ? (<Badge variant={"secondary"}>耗材</Badge>) : null}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>仓库</label>
<p className={"text-sm font-medium"}>{currentInventory.value?.warehouse}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>库存数量</label>
<p className={"text-sm font-medium"}>{currentInventory.value?.stockQuantity}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>预警库存</label>
<p className={"text-sm font-medium"}>{currentInventory.value?.warningStock}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>成本单价</label>
<p className={"text-sm font-medium"}>¥
{currentInventory.value?.unitPrice.toFixed(2)}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>库存价值</label>
<p className={"text-sm font-medium text-red-500"}>¥
{currentInventory.value?.totalValue.toFixed(2)}</p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
