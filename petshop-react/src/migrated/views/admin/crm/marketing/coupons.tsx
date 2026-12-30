// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/marketing/coupons.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon
} from '@/api/admin/crm'
import type { Coupon, CouponListParams, CouponParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Coupons = CouponsPage
export default function CouponsPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const couponList = ref<Coupon[]>([])

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const isEdit = ref(false)
const currentCoupon = ref<Coupon | null>(null)
const couponForm = reactive<CouponParams>({
  name: '',
  type: 'fixed',
  value: 0,
  minAmount: 0,
  totalCount: 0,
  perUserLimit: 1,
  startTime: '',
  endTime: '',
  status: 'active'
})

const typeOptions = [
  { label: '固定金额', value: 'fixed' },
  { label: '百分比折扣', value: 'percent' }
]

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadCoupons()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadCoupons()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadCoupons()
}

const loadCoupons = async () => {
  loading.value = true
  try {
    const params: CouponListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getCoupons(params)
    couponList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载优惠券列表失败')
    console.error('Error loading coupons:', error)
  } finally {
    loading.value = false
  }
}

const handleOpenCreate = () => {
  isEdit.value = false
  currentCoupon.value = null
  couponForm.name = ''
  couponForm.type = 'fixed'
  couponForm.value = 0
  couponForm.minAmount = 0
  couponForm.totalCount = 0
  couponForm.perUserLimit = 1
  couponForm.startTime = ''
  couponForm.endTime = ''
  couponForm.status = 'active'
  dialogVisible.value = true
}

const handleOpenEdit = (coupon: Coupon) => {
  isEdit.value = true
  currentCoupon.value = coupon
  couponForm.name = coupon.name
  couponForm.type = coupon.type
  couponForm.value = coupon.value
  couponForm.minAmount = coupon.minAmount
  couponForm.totalCount = coupon.totalCount
  couponForm.perUserLimit = coupon.perUserLimit
  couponForm.startTime = coupon.startTime
  couponForm.endTime = coupon.endTime
  couponForm.status = coupon.status
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!couponForm.name.trim()) {
    toast.warning('请输入优惠券名称')
    return
  }
  
  try {
    if (isEdit.value && currentCoupon.value) {
      await updateCoupon(currentCoupon.value.id, couponForm)
      toast.success('更新成功')
    } else {
      await createCoupon(couponForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    await loadCoupons()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
    console.error('Error saving coupon:', error)
  }
}

const handleDelete = async (coupon: Coupon) => {
  if (!confirm(`确定要删除优惠券「${coupon.name}」吗？`)) return
  
  try {
    await deleteCoupon(coupon.id)
    toast.success('删除成功')
    await loadCoupons()
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting coupon:', error)
  }
}

const getTypeBadge = (type: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    fixed: { variant: 'default', label: '固定金额' },
    percent: { variant: 'secondary', label: '百分比' }
  }
  return map[type] || { variant: 'secondary', label: type }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '启用' },
    inactive: { variant: 'secondary', label: '禁用' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadCoupons()
})

    return { __jsx: () => (
<div className={"vs-ncn83h coupon-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>优惠券管理</span></nav>
<Card ><CardHeader ><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><div className={"space-y-2"}><Label >关键词</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"优惠券名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >类型</Label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-end gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>优惠券列表</CardTitle>
<Button onClick={handleOpenCreate}><Plus className={"h-4 w-4 mr-2"} />
 新建优惠券 </Button></div></CardHeader>
<CardContent ><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>优惠值</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>最低消费</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>发放/已用</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>有效期</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 加载中... </td></tr>) : ((couponList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : null))}
{couponList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : null}
{(couponList.value)?.map((coupon) => (<tr className={"hover:bg-muted/50"} key={coupon.id}><td className={"px-4 py-3 text-sm"}>{coupon.id}</td>
<td className={"px-4 py-3 text-sm"}>{coupon.name}</td>
<td className={"px-4 py-3"}><Badge variant={getTypeBadge(coupon.type).variant}>{getTypeBadge(coupon.type).label}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{coupon.type === 'fixed' ? `¥${coupon.value}` : `${coupon.value}%`}</td>
<td className={"px-4 py-3 text-sm"}>¥
{coupon.minAmount}</td>
<td className={"px-4 py-3 text-sm"}>{coupon.usedCount}
/
{coupon.totalCount}</td>
<td className={"px-4 py-3 text-sm"}><div >{coupon.startTime}</div>
<div className={"text-muted-foreground"}>至 
{coupon.endTime}</div></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadge(coupon.status).variant}>{getStatusBadge(coupon.status).label}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleOpenEdit(coupon) }}><Edit className={"h-4 w-4 mr-1"} />
 编辑 </Button>
<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleDelete(coupon) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-4 text-sm"}>{pagination.value?.current}
 / 
{totalPages()}</span>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(totalPages()) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >{isEdit.value ? '编辑优惠券' : '新建优惠券'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >优惠券名称</Label>
<Input value={couponForm.name ?? ''} onChange={(e) => { couponForm.name = e.target?.value ?? e }} placeholder={"请输入优惠券名称"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >优惠类型</Label>
<Select value={couponForm.type} onValueChange={(v) => { couponForm.type = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >{couponForm.type === 'fixed' ? '优惠金额 (元)' : '折扣比例 (%)'}</Label>
<Input value={couponForm.value ?? ''} onChange={(e) => { couponForm.value = e.target?.value ?? e }} type={"number"} placeholder={"优惠值"} /></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >最低消费金额 (元)</Label>
<Input value={couponForm.minAmount ?? ''} onChange={(e) => { couponForm.minAmount = e.target?.value ?? e }} type={"number"} placeholder={"最低消费金额"} /></div>
<div className={"space-y-2"}><Label >发放总量</Label>
<Input value={couponForm.totalCount ?? ''} onChange={(e) => { couponForm.totalCount = e.target?.value ?? e }} type={"number"} placeholder={"发放总量"} /></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >开始时间</Label>
<Input value={couponForm.startTime ?? ''} onChange={(e) => { couponForm.startTime = e.target?.value ?? e }} type={"datetime-local"} /></div>
<div className={"space-y-2"}><Label >结束时间</Label>
<Input value={couponForm.endTime ?? ''} onChange={(e) => { couponForm.endTime = e.target?.value ?? e }} type={"datetime-local"} /></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >每人限领</Label>
<Input value={couponForm.perUserLimit ?? ''} onChange={(e) => { couponForm.perUserLimit = e.target?.value ?? e }} type={"number"} placeholder={"每人限领数量"} /></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={couponForm.status} onValueChange={(v) => { couponForm.status = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
