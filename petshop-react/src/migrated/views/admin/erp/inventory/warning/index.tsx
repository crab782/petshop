// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/inventory/warning/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { AlertTriangle, XCircle, CheckCircle } from '@/migration/compat/icons'
import { getInventoryWarningList, processWarning } from '@/api/erp/inventory-warning'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const statistics = ref({ totalCount: 0, severeCount: 0, moderateCount: 0, processedCount: 0 })
const searchForm = reactive({ productName: '', warehouse: '', warningLevel: '', status: '' })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentWarning = ref({ productCode: '', productName: '', warehouse: '', currentStock: 0, warningStock: 0, warningLevel: '', warningDate: '', status: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getInventoryWarningList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.totalCount = res.data.total
      statistics.value.severeCount = res.data.records.filter((item: any) => item.warningLevel === 'severe').length
      statistics.value.processedCount = res.data.records.filter((item: any) => item.status === 'processed').length
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleProcess = async (row: any) => {
  try {
    const res = await processWarning({ id: row.id })
    if (res.code === 0) {
      toast.success('处理成功')
      fetchData()
    }
  } catch (error) {
    toast.error('处理失败')
  }
}

const handleViewDetail = (row: any) => { currentWarning.value = { ...row }; dialogVisible.value = true }

onMounted(() => { fetchData() })

    return { __jsx: () => (
<div className={"vs-47t78w p-5"}><Card vSlotHeader={() => (<><div className={"flex justify-between items-center"}><span className={"text-lg font-semibold"}>库存预警管理</span></div></>)}><div className={"grid grid-cols-4 gap-5 mb-4"}><div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><AlertTriangle className={"w-4 h-4"} />
<span className={"text-sm"}>预警商品总数</span></div>
<div className={"text-2xl font-bold text-red-500"}>{statistics.value?.totalCount}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><XCircle className={"w-4 h-4"} />
<span className={"text-sm"}>严重预警</span></div>
<div className={"text-2xl font-bold text-red-500"}>{statistics.value?.severeCount}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><AlertTriangle className={"w-4 h-4"} />
<span className={"text-sm"}>一般预警</span></div>
<div className={"text-2xl font-bold text-yellow-500"}>{statistics.value?.moderateCount}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><CheckCircle className={"w-4 h-4"} />
<span className={"text-sm"}>已处理</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.processedCount}</div></div></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-4 py-3 text-left text-sm font-medium border-b"}>商品编码</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>商品名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>仓库</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>当前库存</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>预警库存</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>预警等级</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>预警时间</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>处理状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}><div className={"flex items-center justify-center"}><svg className={"animate-spin h-5 w-5 mr-2"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} fill={"none"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
 加载中... </div></td></tr>) : ((tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.productCode}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.warehouse}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.currentStock}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.warningStock}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.warningLevel === 'severe' ? (<Badge variant={"destructive"}>严重</Badge>) : (<Badge variant={"secondary"}>一般</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.warningDate}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.status === 'pending' ? (<Badge variant={"secondary"}>待处理</Badge>) : (<Badge className={"bg-green-500"} variant={"default"}>已处理</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleProcess(row) }}>处理</Button>) : null}</div></td></tr>)))))}
{tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.productCode}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.warehouse}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.currentStock}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.warningStock}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.warningLevel === 'severe' ? (<Badge variant={"destructive"}>严重</Badge>) : (<Badge variant={"secondary"}>一般</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.warningDate}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.status === 'pending' ? (<Badge variant={"secondary"}>待处理</Badge>) : (<Badge className={"bg-green-500"} variant={"default"}>已处理</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleProcess(row) }}>处理</Button>) : null}</div></td></tr>)))}
{(tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.productCode}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.warehouse}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.currentStock}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.warningStock}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.warningLevel === 'severe' ? (<Badge variant={"destructive"}>严重</Badge>) : (<Badge variant={"secondary"}>一般</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.warningDate}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.status === 'pending' ? (<Badge variant={"secondary"}>待处理</Badge>) : (<Badge className={"bg-green-500"} variant={"default"}>已处理</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleProcess(row) }}>处理</Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><select className={"h-9 rounded-md border border-input bg-background px-3 text-sm"} value={pagination.size ?? ''} onChange={(e) => { pagination.size = e.target.value }} onChange={fetchData}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; fetchData() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={(e) => { pagination.page++; fetchData() }}>下一页</Button></div></div></div></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >库存预警详情</DialogTitle></DialogHeader>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商品编码</label>
<p className={"text-sm font-medium"}>{currentWarning.value?.productCode}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商品名称</label>
<p className={"text-sm font-medium"}>{currentWarning.value?.productName}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>仓库</label>
<p className={"text-sm font-medium"}>{currentWarning.value?.warehouse}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>预警等级</label>
<p >{currentWarning.value?.warningLevel === 'severe' ? (<Badge variant={"destructive"}>严重</Badge>) : (<Badge variant={"secondary"}>一般</Badge>)}
null</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>当前库存</label>
<p className={"text-sm font-medium"}>{currentWarning.value?.currentStock}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>预警库存</label>
<p className={"text-sm font-medium"}>{currentWarning.value?.warningStock}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>预警时间</label>
<p className={"text-sm font-medium"}>{currentWarning.value?.warningDate}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>处理状态</label>
<p >{currentWarning.value?.status === 'pending' ? (<Badge variant={"secondary"}>待处理</Badge>) : (<Badge className={"bg-green-500"} variant={"default"}>已处理</Badge>)}
null</p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
