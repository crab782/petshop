// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/settings/promotions.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Edit, Trash2, Eye } from '@/migration/compat/icons'
import {
  getPromotionList,
  createPromotion,
  updatePromotion,
  deletePromotion,
  type Promotion
} from '@/api/merchant'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { Tabs } from '@/components/ui/tabs'
import { TabsContent } from '@/components/ui/tabs'
import { TabsList } from '@/components/ui/tabs'
import { TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

export const Promotions = PromotionsPage
export default function PromotionsPage() {
  const __vm = useCompatSetup(() => {
const activeTab = ref('all')
const loading = ref(false)
const promotionList = ref<Promotion[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const searchForm = reactive({
  name: '',
  type: '',
  status: ''
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增促销活动')
const promotionForm = reactive({
  id: null as number | null,
  name: '',
  type: 'discount' as string,
  description: '',
  startDate: '',
  endDate: '',
  discountType: 'percentage' as string,
  discountValue: 0,
  minPurchase: 0,
  maxDiscount: 0,
  applicableScope: 'all' as string,
  isActive: true
})

const typeOptions = [
  { value: '', label: '全部类型' },
  { value: 'discount', label: '折扣' },
  { value: 'coupon', label: '优惠券' },
  { value: 'flash_sale', label: '限时抢购' },
  { value: 'bundle', label: '套餐优惠' }
]

const statusOptions = [
  { value: '', label: '全部状态' },
  { value: 'active', label: '进行中' },
  { value: 'pending', label: '未开始' },
  { value: 'ended', label: '已结束' },
  { value: 'disabled', label: '已禁用' }
]

const discountTypeOptions = [
  { value: 'percentage', label: '百分比折扣' },
  { value: 'fixed', label: '固定金额' }
]

const applicableScopeOptions = [
  { value: 'all', label: '全部服务' },
  { value: 'category', label: '指定分类' },
  { value: 'service', label: '指定服务' }
]

const fetchPromotions = async () => {
  loading.value = true
  try {
    const res = await getPromotionList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      name: searchForm.name,
      type: searchForm.type,
      status: searchForm.status
    })
    promotionList.value = res.data.records || []
    pagination.total = res.data.total || 0
  } catch (error) {
    toast.error('获取促销活动列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchPromotions()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.status = ''
  pagination.page = 1
  fetchPromotions()
}

const handleCreate = () => {
  dialogTitle.value = '新增促销活动'
  Object.assign(promotionForm, {
    id: null,
    name: '',
    type: 'discount',
    description: '',
    startDate: '',
    endDate: '',
    discountType: 'percentage',
    discountValue: 0,
    minPurchase: 0,
    maxDiscount: 0,
    applicableScope: 'all',
    isActive: true
  })
  dialogVisible.value = true
}

const handleEdit = (row: Promotion) => {
  dialogTitle.value = '编辑促销活动'
  Object.assign(promotionForm, {
    id: row.id,
    name: row.name,
    type: row.type,
    description: row.description,
    startDate: row.startDate,
    endDate: row.endDate,
    discountType: row.discountType || 'percentage',
    discountValue: row.discountValue || 0,
    minPurchase: row.minPurchase || 0,
    maxDiscount: row.maxDiscount || 0,
    applicableScope: row.applicableScope || 'all',
    isActive: row.isActive
  })
  dialogVisible.value = true
}

const handleDelete = async (row: Promotion) => {
  if (!confirm('确定要删除该促销活动吗？')) return
  
  try {
    await deletePromotion(row.id)
    toast.success('删除成功')
    fetchPromotions()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleStatus = async (row: Promotion) => {
  try {
    await updatePromotion(row.id, {
      isActive: !row.isActive
    })
    toast.success(row.isActive ? '已禁用' : '已启用')
    fetchPromotions()
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleSubmit = async () => {
  if (!promotionForm.name || !promotionForm.startDate || !promotionForm.endDate) {
    toast.warning('请填写完整信息')
    return
  }

  try {
    if (promotionForm.id) {
      await updatePromotion(promotionForm.id, promotionForm)
      toast.success('更新成功')
    } else {
      await createPromotion(promotionForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    fetchPromotions()
  } catch (error) {
    toast.error(promotionForm.id ? '更新失败' : '创建失败')
  }
}

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    discount: '折扣',
    coupon: '优惠券',
    flash_sale: '限时抢购',
    bundle: '套餐优惠'
  }
  return map[type] || type
}

const getTypeVariant = (type: string) => {
  const map: Record<string, any> = {
    discount: 'default',
    coupon: 'secondary',
    flash_sale: 'destructive',
    bundle: 'success'
  }
  return map[type] || 'default'
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    active: '进行中',
    pending: '未开始',
    ended: '已结束',
    disabled: '已禁用'
  }
  return map[status] || status
}

const getStatusVariant = (status: string) => {
  const map: Record<string, any> = {
    active: 'success',
    pending: 'warning',
    ended: 'secondary',
    disabled: 'destructive'
  }
  return map[status] || 'default'
}

const filteredPromotions = computed(() => {
  let list = promotionList.value
  
  if (activeTab.value !== 'all') {
    list = list.filter(p => p.status === activeTab.value)
  }
  
  return list
})

onMounted(() => {
  fetchPromotions()
})

    return { __jsx: () => (
<div className={"vs-m7i2d promotion-settings p-6 space-y-6"}><div className={"page-header flex justify-between items-center"}><h2 className={"text-2xl font-semibold"}>促销活动管理</h2>
<Button onClick={handleCreate}><Plus className={"mr-1 h-4 w-4"} />
 新增活动 </Button></div>
<Card ><CardHeader ><CardTitle >搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>活动名称</label>
<Input className={"w-[200px]"} value={searchForm.name ?? ''} onChange={(e) => { searchForm.name = e.target?.value ?? e }} placeholder={"请输入活动名称"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>活动类型</label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>活动状态</label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"mr-1 h-4 w-4"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"mr-1 h-4 w-4"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"p-0"}><Tabs className={"w-full"} value={activeTab.value} onValueChange={(v) => { activeTab.value = v }}><div className={"p-4 border-b"}><TabsList ><TabsTrigger value={"all"}>全部</TabsTrigger>
<TabsTrigger value={"active"}>进行中</TabsTrigger>
<TabsTrigger value={"pending"}>未开始</TabsTrigger>
<TabsTrigger value={"ended"}>已结束</TabsTrigger></TabsList></div>
<TabsContent className={"m-0"} value={"all"}>{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead >活动名称</TableHead>
<TableHead className={"w-[100px]"}>类型</TableHead>
<TableHead className={"w-[120px]"}>开始时间</TableHead>
<TableHead className={"w-[120px]"}>结束时间</TableHead>
<TableHead className={"w-[80px]"}>折扣</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[80px]"}>启用</TableHead>
<TableHead className={"w-[150px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(filteredPromotions.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.name}</TableCell>
<TableCell ><Badge variant={getTypeVariant(row.type)}>{getTypeLabel(row.type)}</Badge></TableCell>
<TableCell >{row.startDate}</TableCell>
<TableCell >{row.endDate}</TableCell>
<TableCell >{row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}`}</TableCell>
<TableCell ><Badge variant={getStatusVariant(row.status)}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell ><Switch checked={row.isActive} onCheckedChange={(e) => { handleToggleStatus(row) }} /></TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"ghost"} size={"icon"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-4 w-4"} /></Button>
<Button className={"text-red-600"} variant={"ghost"} size={"icon"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4"} /></Button></div></TableCell></TableRow>))}
{filteredPromotions.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table>)}
null</TabsContent>
<TabsContent className={"m-0"} value={"active"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead >活动名称</TableHead>
<TableHead className={"w-[100px]"}>类型</TableHead>
<TableHead className={"w-[120px]"}>开始时间</TableHead>
<TableHead className={"w-[120px]"}>结束时间</TableHead>
<TableHead className={"w-[80px]"}>折扣</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[80px]"}>启用</TableHead>
<TableHead className={"w-[150px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(filteredPromotions.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.name}</TableCell>
<TableCell ><Badge variant={getTypeVariant(row.type)}>{getTypeLabel(row.type)}</Badge></TableCell>
<TableCell >{row.startDate}</TableCell>
<TableCell >{row.endDate}</TableCell>
<TableCell >{row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}`}</TableCell>
<TableCell ><Badge variant={getStatusVariant(row.status)}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell ><Switch checked={row.isActive} onCheckedChange={(e) => { handleToggleStatus(row) }} /></TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"ghost"} size={"icon"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-4 w-4"} /></Button>
<Button className={"text-red-600"} variant={"ghost"} size={"icon"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4"} /></Button></div></TableCell></TableRow>))}
{filteredPromotions.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table></TabsContent>
<TabsContent className={"m-0"} value={"pending"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead >活动名称</TableHead>
<TableHead className={"w-[100px]"}>类型</TableHead>
<TableHead className={"w-[120px]"}>开始时间</TableHead>
<TableHead className={"w-[120px]"}>结束时间</TableHead>
<TableHead className={"w-[80px]"}>折扣</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[80px]"}>启用</TableHead>
<TableHead className={"w-[150px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(filteredPromotions.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.name}</TableCell>
<TableCell ><Badge variant={getTypeVariant(row.type)}>{getTypeLabel(row.type)}</Badge></TableCell>
<TableCell >{row.startDate}</TableCell>
<TableCell >{row.endDate}</TableCell>
<TableCell >{row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}`}</TableCell>
<TableCell ><Badge variant={getStatusVariant(row.status)}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell ><Switch checked={row.isActive} onCheckedChange={(e) => { handleToggleStatus(row) }} /></TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"ghost"} size={"icon"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-4 w-4"} /></Button>
<Button className={"text-red-600"} variant={"ghost"} size={"icon"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4"} /></Button></div></TableCell></TableRow>))}
{filteredPromotions.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table></TabsContent>
<TabsContent className={"m-0"} value={"ended"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead >活动名称</TableHead>
<TableHead className={"w-[100px]"}>类型</TableHead>
<TableHead className={"w-[120px]"}>开始时间</TableHead>
<TableHead className={"w-[120px]"}>结束时间</TableHead>
<TableHead className={"w-[80px]"}>折扣</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[80px]"}>启用</TableHead>
<TableHead className={"w-[150px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(filteredPromotions.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.name}</TableCell>
<TableCell ><Badge variant={getTypeVariant(row.type)}>{getTypeLabel(row.type)}</Badge></TableCell>
<TableCell >{row.startDate}</TableCell>
<TableCell >{row.endDate}</TableCell>
<TableCell >{row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}`}</TableCell>
<TableCell ><Badge variant={getStatusVariant(row.status)}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell ><Switch checked={row.isActive} onCheckedChange={(e) => { handleToggleStatus(row) }} /></TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"ghost"} size={"icon"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-4 w-4"} /></Button>
<Button className={"text-red-600"} variant={"ghost"} size={"icon"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4"} /></Button></div></TableCell></TableRow>))}
{filteredPromotions.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table></TabsContent></Tabs>
{pagination.total > 0 ? (<div className={"flex items-center justify-between p-4 border-t"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.total}
 条</span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchPromotions() }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>{pagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={(e) => { pagination.page++; fetchPromotions() }}> 下一页 </Button></div></div>) : null}</CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>活动名称</Label>
<Input className={"col-span-3"} value={promotionForm.name ?? ''} onChange={(e) => { promotionForm.name = e.target?.value ?? e }} placeholder={"请输入活动名称"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>活动类型</Label>
<Select value={promotionForm.type} onValueChange={(v) => { promotionForm.type = v }}><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(typeOptions.filter(o => o.value))?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>活动描述</Label>
<textarea className={"col-span-3 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={promotionForm.description ?? ''} onChange={(e) => { promotionForm.description = e.target.value }} placeholder={"请输入活动描述"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>开始时间</Label>
<Input className={"col-span-3"} value={promotionForm.startDate ?? ''} onChange={(e) => { promotionForm.startDate = e.target?.value ?? e }} type={"datetime-local"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>结束时间</Label>
<Input className={"col-span-3"} value={promotionForm.endDate ?? ''} onChange={(e) => { promotionForm.endDate = e.target?.value ?? e }} type={"datetime-local"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>折扣类型</Label>
<Select value={promotionForm.discountType} onValueChange={(v) => { promotionForm.discountType = v }}><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择折扣类型"} /></SelectTrigger>
<SelectContent >{(discountTypeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>折扣值</Label>
<Input className={"col-span-3"} value={promotionForm.discountValue ?? ''} onChange={(e) => { promotionForm.discountValue = e.target?.value ?? e }} type={"number"} placeholder={"百分比或固定金额"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>最低消费</Label>
<Input className={"col-span-3"} value={promotionForm.minPurchase ?? ''} onChange={(e) => { promotionForm.minPurchase = e.target?.value ?? e }} type={"number"} placeholder={"0 表示无限制"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>最大优惠</Label>
<Input className={"col-span-3"} value={promotionForm.maxDiscount ?? ''} onChange={(e) => { promotionForm.maxDiscount = e.target?.value ?? e }} type={"number"} placeholder={"0 表示无限制"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>适用范围</Label>
<Select value={promotionForm.applicableScope} onValueChange={(v) => { promotionForm.applicableScope = v }}><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择适用范围"} /></SelectTrigger>
<SelectContent >{(applicableScopeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>启用状态</Label>
<div className={"col-span-3 flex items-center gap-2"}><Switch modelValue={promotionForm.isActive} onUpdate={(v) => { promotionForm.isActive = v }} />
<span className={"text-sm text-muted-foreground"}>{promotionForm.isActive ? '已启用' : '已禁用'}</span></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
