// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/supply/logistics/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Truck, ShoppingBag, CheckCircle, Timer, Search, RefreshCw, Plus, Star } from '@/migration/compat/icons'
import { getLogisticsProviderList, updateLogisticsProvider } from '@/api/erp/logistics'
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
  shipments: 0,
  onTimeRate: 96.8,
  avgDays: 2.5
})

const searchForm = reactive({
  name: '',
  status: '',
  serviceType: ''
})

const tableData = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const dialogVisible = ref(false)
const editDialogVisible = ref(false)
const isEdit = ref(false)
const currentLogistics = ref({
  name: '',
  code: '',
  serviceType: '',
  status: '',
  contactPerson: '',
  contactPhone: '',
  deliveryScore: 0,
  address: '',
  remark: '',
  tracks: []
})

const editForm = reactive({
  id: null,
  name: '',
  code: '',
  serviceType: '',
  contactPerson: '',
  contactPhone: '',
  address: '',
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
    const res = await getLogisticsProviderList(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.total = res.data.total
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
  searchForm.name = ''
  searchForm.status = ''
  searchForm.serviceType = ''
  handleSearch()
}

const handleViewDetail = (row: any) => {
  currentLogistics.value = { ...row }
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  isEdit.value = true
  editForm.id = row.id
  editForm.name = row.name
  editForm.code = row.code
  editForm.serviceType = row.serviceType
  editForm.contactPerson = row.contactPerson
  editForm.contactPhone = row.contactPhone
  editForm.address = row.address
  editForm.remark = row.remark
  editDialogVisible.value = true
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(editForm, {
    id: null,
    name: '',
    code: '',
    serviceType: '',
    contactPerson: '',
    contactPhone: '',
    address: '',
    remark: ''
  })
  editDialogVisible.value = true
}

const submitEdit = async () => {
  try {
    const res = await updateLogisticsProvider(editForm)
    if (res.code === 0) {
      toast.success(isEdit.value ? '更新成功' : '添加成功')
      editDialogVisible.value = false
      fetchData()
    }
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const handleToggleStatus = async (row: any) => {
  try {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    const res = await updateLogisticsProvider({
      ...row,
      status: newStatus
    })
    if (res.code === 0) {
      toast.success(newStatus === 'active' ? '启用成功' : '停用成功')
      fetchData()
    }
  } catch (error) {
    toast.error('操作失败')
  }
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-xik9z6 p-5"}><Card vSlotHeader={() => (<><div className={"flex justify-between items-center"}><span className={"text-lg font-semibold"}>物流管理</span>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 添加物流商 </Button></div></>)}><div className={"grid grid-cols-4 gap-5 mb-4"}><div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><Truck className={"w-4 h-4"} />
<span className={"text-sm"}>合作物流商数</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.total}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><ShoppingBag className={"w-4 h-4"} />
<span className={"text-sm"}>本月发货数</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.shipments}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><CheckCircle className={"w-4 h-4"} />
<span className={"text-sm"}>准时送达率</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.onTimeRate}
%</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><Timer className={"w-4 h-4"} />
<span className={"text-sm"}>平均配送时长</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.avgDays}
天</div></div></div>
<div className={"flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30"}><div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>物流商名称</label>
<Input className={"w-48"} value={searchForm.name ?? ''} onChange={(e) => { searchForm.name = e.target?.value ?? e }} placeholder={"请输入物流商名称"} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>状态</label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>启用</SelectItem>
<SelectItem value={"inactive"}>停用</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>服务类型</label>
<Select value={searchForm.serviceType} onValueChange={(v) => { searchForm.serviceType = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择服务类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"express"}>普通快递</SelectItem>
<SelectItem value={"cold_chain"}>冷链物流</SelectItem>
<SelectItem value={"local"}>同城配送</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-4 py-3 text-left text-sm font-medium border-b"}>物流商名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>物流编码</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>服务类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>联系人</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>联系电话</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>服务评分</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}><div className={"flex items-center justify-center"}><svg className={"animate-spin h-5 w-5 mr-2"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} fill={"none"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
 加载中... </div></td></tr>) : ((tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.name}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.code}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.serviceType === 'express' ? (<Badge variant={"default"}>普通快递</Badge>) : ((row.serviceType === 'cold_chain' ? (<Badge className={"bg-green-500"} variant={"default"}>冷链物流</Badge>) : ((row.serviceType === 'local' ? (<Badge variant={"secondary"}>同城配送</Badge>) : null))))}
{row.serviceType === 'cold_chain' ? (<Badge className={"bg-green-500"} variant={"default"}>冷链物流</Badge>) : ((row.serviceType === 'local' ? (<Badge variant={"secondary"}>同城配送</Badge>) : null))}
{row.serviceType === 'local' ? (<Badge variant={"secondary"}>同城配送</Badge>) : null}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.contactPerson}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.contactPhone}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}><div className={"flex items-center justify-center gap-1"}>{(5)?.map((i) => (<Star key={i} className={cn("w-4 h-4", i <= row.deliveryScore ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300')} />))}</div></td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.status === 'active' ? (<Badge className={"bg-green-500"} variant={"default"}>启用</Badge>) : (<Badge variant={"outline"}>停用</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
{row.status === 'active' ? (<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleToggleStatus(row) }}>停用</Button>) : (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleToggleStatus(row) }}>启用</Button>)}
null</div></td></tr>)))))}
{tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.name}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.code}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.serviceType === 'express' ? (<Badge variant={"default"}>普通快递</Badge>) : ((row.serviceType === 'cold_chain' ? (<Badge className={"bg-green-500"} variant={"default"}>冷链物流</Badge>) : ((row.serviceType === 'local' ? (<Badge variant={"secondary"}>同城配送</Badge>) : null))))}
{row.serviceType === 'cold_chain' ? (<Badge className={"bg-green-500"} variant={"default"}>冷链物流</Badge>) : ((row.serviceType === 'local' ? (<Badge variant={"secondary"}>同城配送</Badge>) : null))}
{row.serviceType === 'local' ? (<Badge variant={"secondary"}>同城配送</Badge>) : null}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.contactPerson}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.contactPhone}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}><div className={"flex items-center justify-center gap-1"}>{(5)?.map((i) => (<Star key={i} className={cn("w-4 h-4", i <= row.deliveryScore ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300')} />))}</div></td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.status === 'active' ? (<Badge className={"bg-green-500"} variant={"default"}>启用</Badge>) : (<Badge variant={"outline"}>停用</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
{row.status === 'active' ? (<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleToggleStatus(row) }}>停用</Button>) : (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleToggleStatus(row) }}>启用</Button>)}
null</div></td></tr>)))}
{(tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.name}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.code}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.serviceType === 'express' ? (<Badge variant={"default"}>普通快递</Badge>) : ((row.serviceType === 'cold_chain' ? (<Badge className={"bg-green-500"} variant={"default"}>冷链物流</Badge>) : ((row.serviceType === 'local' ? (<Badge variant={"secondary"}>同城配送</Badge>) : null))))}
{row.serviceType === 'cold_chain' ? (<Badge className={"bg-green-500"} variant={"default"}>冷链物流</Badge>) : ((row.serviceType === 'local' ? (<Badge variant={"secondary"}>同城配送</Badge>) : null))}
{row.serviceType === 'local' ? (<Badge variant={"secondary"}>同城配送</Badge>) : null}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.contactPerson}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.contactPhone}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}><div className={"flex items-center justify-center gap-1"}>{(5)?.map((i) => (<Star key={i} className={cn("w-4 h-4", i <= row.deliveryScore ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300')} />))}</div></td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.status === 'active' ? (<Badge className={"bg-green-500"} variant={"default"}>启用</Badge>) : (<Badge variant={"outline"}>停用</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
{row.status === 'active' ? (<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleToggleStatus(row) }}>停用</Button>) : (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleToggleStatus(row) }}>启用</Button>)}
null</div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><select className={"h-9 rounded-md border border-input bg-background px-3 text-sm"} value={pagination.size ?? ''} onChange={(e) => { pagination.size = e.target.value }} onChange={fetchData}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; fetchData() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={(e) => { pagination.page++; fetchData() }}>下一页</Button></div></div></div></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >物流商详情</DialogTitle></DialogHeader>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>物流商名称</label>
<p className={"text-sm font-medium"}>{currentLogistics.value?.name}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>物流编码</label>
<p className={"text-sm font-medium"}>{currentLogistics.value?.code}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>服务类型</label>
<p >{currentLogistics.value?.serviceType === 'express' ? (<Badge variant={"default"}>普通快递</Badge>) : ((currentLogistics.value?.serviceType === 'cold_chain' ? (<Badge className={"bg-green-500"} variant={"default"}>冷链物流</Badge>) : ((currentLogistics.value?.serviceType === 'local' ? (<Badge variant={"secondary"}>同城配送</Badge>) : null))))}
{currentLogistics.value?.serviceType === 'cold_chain' ? (<Badge className={"bg-green-500"} variant={"default"}>冷链物流</Badge>) : ((currentLogistics.value?.serviceType === 'local' ? (<Badge variant={"secondary"}>同城配送</Badge>) : null))}
{currentLogistics.value?.serviceType === 'local' ? (<Badge variant={"secondary"}>同城配送</Badge>) : null}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<p >{currentLogistics.value?.status === 'active' ? (<Badge className={"bg-green-500"} variant={"default"}>启用</Badge>) : (<Badge variant={"outline"}>停用</Badge>)}
null</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>联系人</label>
<p className={"text-sm font-medium"}>{currentLogistics.value?.contactPerson}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>联系电话</label>
<p className={"text-sm font-medium"}>{currentLogistics.value?.contactPhone}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>服务评分</label>
<div className={"flex items-center gap-1"}>{(5)?.map((i) => (<Star key={i} className={cn("w-4 h-4", i <= currentLogistics.value?.deliveryScore ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300')} />))}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>公司地址</label>
<p className={"text-sm font-medium"}>{currentLogistics.value?.address || '-'}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>备注</label>
<p className={"text-sm font-medium"}>{currentLogistics.value?.remark || '-'}</p></div></div>
{currentLogistics.value?.tracks && currentLogistics.value?.tracks.length > 0 ? (<div className={"mt-4 pt-4 border-t"}><h4 className={"text-sm font-medium mb-3"}>物流跟踪记录</h4>
<div className={"space-y-3"}>{(currentLogistics.value?.tracks)?.map((track, index) => (<div className={"flex gap-3"} key={index}><div className={"flex flex-col items-center"}><div className={"w-2 h-2 rounded-full bg-primary"} />
{index < currentLogistics.value?.tracks.length - 1 ? (<div className={"w-0.5 h-full bg-border"} />) : null}</div>
<div className={"pb-4"}><p className={"text-xs text-muted-foreground"}>{track.time}</p>
<p className={"text-sm"}>{track.content}</p></div></div>))}</div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={editDialogVisible.value} onOpenChange={(v) => { editDialogVisible.value = v }}><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >{isEdit.value ? '编辑物流商' : '添加物流商'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>物流商名称 
<span className={"text-red-500"}>*</span></label>
<Input value={editForm.name ?? ''} onChange={(e) => { editForm.name = e.target?.value ?? e }} placeholder={"请输入物流商名称"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>物流编码 
<span className={"text-red-500"}>*</span></label>
<Input value={editForm.code ?? ''} onChange={(e) => { editForm.code = e.target?.value ?? e }} placeholder={"请输入物流编码"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>服务类型 
<span className={"text-red-500"}>*</span></label>
<Select value={editForm.serviceType} onValueChange={(v) => { editForm.serviceType = v }}><SelectTrigger ><SelectValue placeholder={"请选择服务类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"express"}>普通快递</SelectItem>
<SelectItem value={"cold_chain"}>冷链物流</SelectItem>
<SelectItem value={"local"}>同城配送</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>联系人</label>
<Input value={editForm.contactPerson ?? ''} onChange={(e) => { editForm.contactPerson = e.target?.value ?? e }} placeholder={"请输入联系人"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>联系电话</label>
<Input value={editForm.contactPhone ?? ''} onChange={(e) => { editForm.contactPhone = e.target?.value ?? e }} placeholder={"请输入联系电话"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>公司地址</label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm"} value={editForm.address ?? ''} onChange={(e) => { editForm.address = e.target.value }} rows={"2"} placeholder={"请输入公司地址"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>备注</label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm"} value={editForm.remark ?? ''} onChange={(e) => { editForm.remark = e.target.value }} rows={"3"} placeholder={"请输入备注"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { editDialogVisible.value = false }}>取消</Button>
<Button onClick={submitEdit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
