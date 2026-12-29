// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/marketing/promotions/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Edit, Trash2, Eye, Copy, TrendingUp, Users, DollarSign, Target } from '@/migration/compat/icons'
import {
  getMarketingPromotionList,
  createMarketingPromotion,
  updateMarketingPromotion,
  deleteMarketingPromotion,
  getPromotionStats,
  type MarketingPromotion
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
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const activeTab = ref('all')
const loading = ref(false)
const promotionList = ref<MarketingPromotion[]>([])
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
const dialogTitle = ref('新增营销活动')
const promotionForm = reactive({
  id: null as number | null,
  name: '',
  type: 'coupon' as string,
  description: '',
  startDate: '',
  endDate: '',
  discountType: 'percentage' as string,
  discountValue: 0,
  minPurchase: 0,
  maxDiscount: 0,
  totalQuantity: 0,
  perUserLimit: 1,
  applicableScope: 'all' as string,
  isActive: true
})

const stats = reactive({
  totalPromotions: 0,
  activePromotions: 0,
  totalUsed: 0,
  totalRevenue: 0
})

const typeOptions = [
  { value: '', label: '全部类型' },
  { value: 'coupon', label: '优惠券' },
  { value: 'discount', label: '折扣活动' },
  { value: 'flash_sale', label: '限时抢购' },
  { value: 'bundle', label: '套餐优惠' },
  { value: 'referral', label: '推荐奖励' }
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
    const res = await getMarketingPromotionList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      name: searchForm.name,
      type: searchForm.type,
      status: searchForm.status
    })
    promotionList.value = res.data.records || []
    pagination.total = res.data.total || 0
  } catch (error) {
    toast.error('获取营销活动列表失败')
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  try {
    const res = await getPromotionStats()
    if (res) {
      stats.totalPromotions = res.totalPromotions || 0
      stats.activePromotions = res.activePromotions || 0
      stats.totalUsed = res.totalUsed || 0
      stats.totalRevenue = res.totalRevenue || 0
    }
  } catch (error) {
    console.error('获取统计数据失败')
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
  dialogTitle.value = '新增营销活动'
  Object.assign(promotionForm, {
    id: null,
    name: '',
    type: 'coupon',
    description: '',
    startDate: '',
    endDate: '',
    discountType: 'percentage',
    discountValue: 0,
    minPurchase: 0,
    maxDiscount: 0,
    totalQuantity: 0,
    perUserLimit: 1,
    applicableScope: 'all',
    isActive: true
  })
  dialogVisible.value = true
}

const handleEdit = (row: MarketingPromotion) => {
  dialogTitle.value = '编辑营销活动'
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
    totalQuantity: row.totalQuantity || 0,
    perUserLimit: row.perUserLimit || 1,
    applicableScope: row.applicableScope || 'all',
    isActive: row.isActive
  })
  dialogVisible.value = true
}

const handleView = (row: MarketingPromotion) => {
  alert(`
活动名称：${row.name}
活动类型：${getTypeLabel(row.type)}
活动描述：${row.description}
开始时间：${row.startDate}
结束时间：${row.endDate}
折扣类型：${row.discountType === 'percentage' ? '百分比' : '固定金额'}
折扣值：${row.discountType === 'percentage' ? row.discountValue + '%' : '¥' + row.discountValue}
最低消费：¥${row.minPurchase || 0}
最大优惠：¥${row.maxDiscount || 0}
发放总量：${row.totalQuantity}
已使用：${row.usedCount || 0}
使用率：${row.totalQuantity ? ((row.usedCount || 0) / row.totalQuantity * 100).toFixed(1) : 0}%
  `.trim())
}

const handleCopy = (row: MarketingPromotion) => {
  toast.success('活动链接已复制到剪贴板')
}

const handleDelete = async (row: MarketingPromotion) => {
  if (!confirm('确定要删除该营销活动吗？')) return
  
  try {
    await deleteMarketingPromotion(row.id)
    toast.success('删除成功')
    fetchPromotions()
    fetchStats()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleStatus = async (row: MarketingPromotion) => {
  try {
    await updateMarketingPromotion(row.id, {
      isActive: !row.isActive
    })
    toast.success(row.isActive ? '已禁用' : '已启用')
    fetchPromotions()
    fetchStats()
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
      await updateMarketingPromotion(promotionForm.id, promotionForm)
      toast.success('更新成功')
    } else {
      await createMarketingPromotion(promotionForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    fetchPromotions()
    fetchStats()
  } catch (error) {
    toast.error(promotionForm.id ? '更新失败' : '创建失败')
  }
}

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    coupon: '优惠券',
    discount: '折扣活动',
    flash_sale: '限时抢购',
    bundle: '套餐优惠',
    referral: '推荐奖励'
  }
  return map[type] || type
}

const getTypeVariant = (type: string) => {
  const map: Record<string, any> = {
    coupon: 'default',
    discount: 'secondary',
    flash_sale: 'destructive',
    bundle: 'success',
    referral: 'warning'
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

const getUsageRate = (row: MarketingPromotion) => {
  if (!row.totalQuantity) return 0
  return ((row.usedCount || 0) / row.totalQuantity) * 100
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
  fetchStats()
})

    return { __jsx: () => (
<div className={"vs-brphl0 marketing-promotions p-6 space-y-6"}><div className={"page-header"}><h2 className={"text-2xl font-semibold"}>营销活动管理</h2></div>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><Card ><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center"}><Target className={"h-6 w-6 text-blue-600"} /></div>
<div ><div className={"text-2xl font-bold"}>{stats.totalPromotions}</div>
<div className={"text-sm text-muted-foreground"}>活动总数</div></div></CardContent></Card>
<Card ><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center"}><TrendingUp className={"h-6 w-6 text-green-600"} /></div>
<div ><div className={"text-2xl font-bold"}>{stats.activePromotions}</div>
<div className={"text-sm text-muted-foreground"}>进行中</div></div></CardContent></Card>
<Card ><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center"}><Users className={"h-6 w-6 text-orange-600"} /></div>
<div ><div className={"text-2xl font-bold"}>{stats.totalUsed}</div>
<div className={"text-sm text-muted-foreground"}>已使用次数</div></div></CardContent></Card>
<Card ><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center"}><DollarSign className={"h-6 w-6 text-purple-600"} /></div>
<div ><div className={"text-2xl font-bold"}>¥
{stats.totalRevenue}</div>
<div className={"text-sm text-muted-foreground"}>带来收入</div></div></CardContent></Card></div>
<Card ><CardHeader ><CardTitle >搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>活动名称</label>
<Input className={"w-[200px]"} placeholder={"请输入活动名称"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>活动类型</label>
<Select ><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>活动状态</label>
<Select ><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"mr-1 h-4 w-4"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"mr-1 h-4 w-4"} />
 重置 </Button>
<Button onClick={handleCreate}><Plus className={"mr-1 h-4 w-4"} />
 新增活动 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"p-0"}><Tabs className={"w-full"}><div className={"p-4 border-b"}><TabsList ><TabsTrigger value={"all"}>全部</TabsTrigger>
<TabsTrigger value={"active"}>进行中</TabsTrigger>
<TabsTrigger value={"pending"}>未开始</TabsTrigger>
<TabsTrigger value={"ended"}>已结束</TabsTrigger></TabsList></div>
<TabsContent className={"m-0"} value={"all"}><div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>
null</TabsContent>
<TabsContent className={"m-0"} value={"active"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead >活动名称</TableHead>
<TableHead className={"w-[100px]"}>类型</TableHead>
<TableHead className={"w-[120px]"}>开始时间</TableHead>
<TableHead className={"w-[120px]"}>结束时间</TableHead>
<TableHead className={"w-[80px]"}>折扣</TableHead>
<TableHead className={"w-[100px]"}>使用情况</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[80px]"}>启用</TableHead>
<TableHead className={"w-[180px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(filteredPromotions.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.name}</TableCell>
<TableCell ><Badge variant={getTypeVariant(row.type)}>{getTypeLabel(row.type)}</Badge></TableCell>
<TableCell >{row.startDate}</TableCell>
<TableCell >{row.endDate}</TableCell>
<TableCell >{row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}`}</TableCell>
<TableCell ><div className={"space-y-1"}><div className={"text-xs"}>{row.usedCount || 0}
 / 
{row.totalQuantity}</div>
<Progress className={"h-2"} modelValue={getUsageRate(row)} /></div></TableCell>
<TableCell ><Badge variant={getStatusVariant(row.status)}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell ><Switch checked={row.isActive} onCheckedChange={(e) => { handleToggleStatus(row) }} /></TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"ghost"} size={"icon"} onClick={(e) => { handleView(row) }}><Eye className={"h-4 w-4"} /></Button>
<Button variant={"ghost"} size={"icon"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-4 w-4"} /></Button>
<Button variant={"ghost"} size={"icon"} onClick={(e) => { handleCopy(row) }}><Copy className={"h-4 w-4"} /></Button>
<Button className={"text-red-600"} variant={"ghost"} size={"icon"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4"} /></Button></div></TableCell></TableRow>))}
<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"10"}> 暂无数据 </TableCell></TableRow></TableBody></Table></TabsContent>
<TabsContent className={"m-0"} value={"pending"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead >活动名称</TableHead>
<TableHead className={"w-[100px]"}>类型</TableHead>
<TableHead className={"w-[120px]"}>开始时间</TableHead>
<TableHead className={"w-[120px]"}>结束时间</TableHead>
<TableHead className={"w-[80px]"}>折扣</TableHead>
<TableHead className={"w-[100px]"}>使用情况</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[80px]"}>启用</TableHead>
<TableHead className={"w-[180px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(filteredPromotions.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.name}</TableCell>
<TableCell ><Badge variant={getTypeVariant(row.type)}>{getTypeLabel(row.type)}</Badge></TableCell>
<TableCell >{row.startDate}</TableCell>
<TableCell >{row.endDate}</TableCell>
<TableCell >{row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}`}</TableCell>
<TableCell ><div className={"space-y-1"}><div className={"text-xs"}>{row.usedCount || 0}
 / 
{row.totalQuantity}</div>
<Progress className={"h-2"} modelValue={getUsageRate(row)} /></div></TableCell>
<TableCell ><Badge variant={getStatusVariant(row.status)}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell ><Switch checked={row.isActive} onCheckedChange={(e) => { handleToggleStatus(row) }} /></TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"ghost"} size={"icon"} onClick={(e) => { handleView(row) }}><Eye className={"h-4 w-4"} /></Button>
<Button variant={"ghost"} size={"icon"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-4 w-4"} /></Button>
<Button variant={"ghost"} size={"icon"} onClick={(e) => { handleCopy(row) }}><Copy className={"h-4 w-4"} /></Button>
<Button className={"text-red-600"} variant={"ghost"} size={"icon"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4"} /></Button></div></TableCell></TableRow>))}
<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"10"}> 暂无数据 </TableCell></TableRow></TableBody></Table></TabsContent>
<TabsContent className={"m-0"} value={"ended"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead >活动名称</TableHead>
<TableHead className={"w-[100px]"}>类型</TableHead>
<TableHead className={"w-[120px]"}>开始时间</TableHead>
<TableHead className={"w-[120px]"}>结束时间</TableHead>
<TableHead className={"w-[80px]"}>折扣</TableHead>
<TableHead className={"w-[100px]"}>使用情况</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[80px]"}>启用</TableHead>
<TableHead className={"w-[180px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(filteredPromotions.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.name}</TableCell>
<TableCell ><Badge variant={getTypeVariant(row.type)}>{getTypeLabel(row.type)}</Badge></TableCell>
<TableCell >{row.startDate}</TableCell>
<TableCell >{row.endDate}</TableCell>
<TableCell >{row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}`}</TableCell>
<TableCell ><div className={"space-y-1"}><div className={"text-xs"}>{row.usedCount || 0}
 / 
{row.totalQuantity}</div>
<Progress className={"h-2"} modelValue={getUsageRate(row)} /></div></TableCell>
<TableCell ><Badge variant={getStatusVariant(row.status)}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell ><Switch checked={row.isActive} onCheckedChange={(e) => { handleToggleStatus(row) }} /></TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"ghost"} size={"icon"} onClick={(e) => { handleView(row) }}><Eye className={"h-4 w-4"} /></Button>
<Button variant={"ghost"} size={"icon"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-4 w-4"} /></Button>
<Button variant={"ghost"} size={"icon"} onClick={(e) => { handleCopy(row) }}><Copy className={"h-4 w-4"} /></Button>
<Button className={"text-red-600"} variant={"ghost"} size={"icon"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4"} /></Button></div></TableCell></TableRow>))}
<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"10"}> 暂无数据 </TableCell></TableRow></TableBody></Table></TabsContent></Tabs>
<div className={"flex items-center justify-between p-4 border-t"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.total}
 条</span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchPromotions() }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>{pagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={(e) => { pagination.page++; fetchPromotions() }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog ><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"grid gap-4 py-4 max-h-[60vh] overflow-y-auto"}><div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>活动名称</Label>
<Input className={"col-span-3"} placeholder={"请输入活动名称"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>活动类型</Label>
<Select ><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(typeOptions.filter(o => o.value))?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>活动描述</Label>
<textarea className={"col-span-3 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} placeholder={"请输入活动描述"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>开始时间</Label>
<Input className={"col-span-3"} type={"datetime-local"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>结束时间</Label>
<Input className={"col-span-3"} type={"datetime-local"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>折扣类型</Label>
<Select ><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择折扣类型"} /></SelectTrigger>
<SelectContent >{(discountTypeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>折扣值</Label>
<Input className={"col-span-3"} type={"number"} placeholder={"百分比或固定金额"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>最低消费</Label>
<Input className={"col-span-3"} type={"number"} placeholder={"0 表示无限制"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>最大优惠</Label>
<Input className={"col-span-3"} type={"number"} placeholder={"0 表示无限制"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>发放总量</Label>
<Input className={"col-span-3"} type={"number"} placeholder={"优惠券发放总量"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>每人限领</Label>
<Input className={"col-span-3"} type={"number"} min={"1"} placeholder={"每个用户可领取次数"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>适用范围</Label>
<Select ><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择适用范围"} /></SelectTrigger>
<SelectContent >{(applicableScopeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>启用状态</Label>
<div className={"col-span-3 flex items-center gap-2"}><Switch  />
<span className={"text-sm text-muted-foreground"}>{promotionForm.isActive ? '已启用' : '已禁用'}</span></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
