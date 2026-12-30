// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/supply/supplier/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Store, CheckCircle, AlertTriangle, XCircle, Search, RefreshCw, Star } from '@/migration/compat/icons'
import { getSupplierList, updateSupplier, blacklistSupplier } from '@/api/erp/supplier'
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
  active: 0,
  inactive: 0,
  blacklisted: 0
})

const searchForm = reactive({
  name: '',
  type: '',
  status: ''
})

const tableData = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const dialogVisible = ref(false)
const currentSupplier = ref<any>({})

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getSupplierList({
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    })
    tableData.value = res.data.list
    pagination.total = res.data.total
    
    statistics.value = res.data.statistics || {
      total: 0,
      active: 0,
      inactive: 0,
      blacklisted: 0
    }
  } catch (error) {
    toast.error('加载失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const resetSearch = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handleView = (row: any) => {
  currentSupplier.value = { ...row }
  dialogVisible.value = true
}

const handleEdit = async (row: any) => {
  toast.info('编辑功能开发中')
}

const handleBlacklist = async (row: any) => {
  try {
    if (!confirm('确定要将该供应商加入黑名单吗？')) return
    await blacklistSupplier(row.id)
    toast.success('操作成功')
    fetchData()
  } catch (error: any) {
    toast.error('操作失败')
  }
}

const getLevelVariant = (level: string) => {
  const variants: any = {
    normal: 'outline',
    quality: 'default',
    gold: 'secondary',
    diamond: 'destructive'
  }
  return variants[level] || 'outline'
}

const getLevelText = (level: string) => {
  const texts: any = {
    normal: '普通',
    quality: '优质',
    gold: '金牌',
    diamond: '钻石'
  }
  return texts[level] || level
}

const getStatusVariant = (status: string) => {
  const variants: any = {
    pending: 'secondary',
    active: 'default',
    inactive: 'outline',
    blacklisted: 'destructive'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: any = {
    pending: '待审核',
    active: '活跃',
    inactive: '不活跃',
    blacklisted: '黑名单'
  }
  return texts[status] || status
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-xv478t p-5"}><Card vSlotHeader={() => (<><div className={"flex justify-between items-center"}><span className={"text-lg font-semibold"}>供应商管理</span></div></>)}><div className={"grid grid-cols-4 gap-5 mb-4"}><div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><Store className={"w-4 h-4"} />
<span className={"text-sm"}>总供应商数</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.total}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><CheckCircle className={"w-4 h-4 text-green-500"} />
<span className={"text-sm"}>活跃供应商</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.active}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><AlertTriangle className={"w-4 h-4 text-yellow-500"} />
<span className={"text-sm"}>不活跃供应商</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.inactive}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><XCircle className={"w-4 h-4 text-red-500"} />
<span className={"text-sm"}>黑名单供应商</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.blacklisted}</div></div></div>
<div className={"flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30"}><div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>供应商名称</label>
<Input className={"w-48"} value={searchForm.name ?? ''} onChange={(e) => { searchForm.name = e.target?.value ?? e }} placeholder={"请输入供应商名称"} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>供应商类型</label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"product"}>商品供应商</SelectItem>
<SelectItem value={"service"}>服务供应商</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>状态</label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"active"}>活跃</SelectItem>
<SelectItem value={"inactive"}>不活跃</SelectItem>
<SelectItem value={"blacklisted"}>黑名单</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={resetSearch}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-4 py-3 text-left text-sm font-medium border-b"}>供应商名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>等级</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>评分</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>联系人</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>联系电话</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}><div className={"flex items-center justify-center"}><svg className={"animate-spin h-5 w-5 mr-2"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} fill={"none"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
 加载中... </div></td></tr>) : ((tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.supplierName}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={row.supplierType === 'product' ? 'default' : 'secondary'}>{row.supplierType === 'product' ? '商品' : '服务'}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getLevelVariant(row.level)}>{getLevelText(row.level)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex items-center gap-1"}>{(5)?.map((i) => (<Star key={i} className={cn("w-4 h-4", i <= row.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300')} />))}</div></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.contactPerson}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.contactPhone}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleView(row) }}>查看</Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
{row.status !== 'blacklisted' ? (<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleBlacklist(row) }}>加入黑名单</Button>) : null}</div></td></tr>)))))}
{tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.supplierName}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={row.supplierType === 'product' ? 'default' : 'secondary'}>{row.supplierType === 'product' ? '商品' : '服务'}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getLevelVariant(row.level)}>{getLevelText(row.level)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex items-center gap-1"}>{(5)?.map((i) => (<Star key={i} className={cn("w-4 h-4", i <= row.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300')} />))}</div></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.contactPerson}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.contactPhone}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleView(row) }}>查看</Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
{row.status !== 'blacklisted' ? (<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleBlacklist(row) }}>加入黑名单</Button>) : null}</div></td></tr>)))}
{(tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.supplierName}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={row.supplierType === 'product' ? 'default' : 'secondary'}>{row.supplierType === 'product' ? '商品' : '服务'}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getLevelVariant(row.level)}>{getLevelText(row.level)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex items-center gap-1"}>{(5)?.map((i) => (<Star key={i} className={cn("w-4 h-4", i <= row.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300')} />))}</div></td>
<td className={"px-4 py-3 text-sm border-b"}>{row.contactPerson}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.contactPhone}</td>
<td className={"px-4 py-3 text-sm border-b"}><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleView(row) }}>查看</Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
{row.status !== 'blacklisted' ? (<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleBlacklist(row) }}>加入黑名单</Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><select className={"h-9 rounded-md border border-input bg-background px-3 text-sm"} value={pagination.size ?? ''} onChange={(e) => { pagination.size = e.target.value }} onChange={fetchData}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; fetchData() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={(e) => { pagination.page++; fetchData() }}>下一页</Button></div></div></div></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >供应商详情</DialogTitle></DialogHeader>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>供应商名称</label>
<p className={"text-sm font-medium"}>{currentSupplier.value?.supplierName}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>供应商类型</label>
<p className={"text-sm font-medium"}>{currentSupplier.value?.supplierType === 'product' ? '商品供应商' : '服务供应商'}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>联系人</label>
<p className={"text-sm font-medium"}>{currentSupplier.value?.contactPerson}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>联系电话</label>
<p className={"text-sm font-medium"}>{currentSupplier.value?.contactPhone}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>联系邮箱</label>
<p className={"text-sm font-medium"}>{currentSupplier.value?.contactEmail}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>地址</label>
<p className={"text-sm font-medium"}>{currentSupplier.value?.address}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>等级</label>
<p ><Badge variant={getLevelVariant(currentSupplier.value?.level)}>{getLevelText(currentSupplier.value?.level)}</Badge></p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>评分</label>
<div className={"flex items-center gap-1"}>{(5)?.map((i) => (<Star key={i} className={cn("w-4 h-4", i <= currentSupplier.value?.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300')} />))}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<p ><Badge variant={getStatusVariant(currentSupplier.value?.status)}>{getStatusText(currentSupplier.value?.status)}</Badge></p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>资质</label>
<p className={"text-sm font-medium"}>{currentSupplier.value?.qualification || '暂无'}</p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
