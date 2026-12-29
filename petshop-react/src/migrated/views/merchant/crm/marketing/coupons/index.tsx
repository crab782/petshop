// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/marketing/coupons/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Search, RefreshCw, Megaphone } from '@/migration/compat/icons'
import {
  getCoupons,
  updateCoupon,
  deleteCoupon,
  type Coupon
} from '@/api/crm'
import { createPagination } from '@/migration/compat/hooks'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const couponList = ref<Coupon[]>([])
const loading = ref(false)
const deleteDialogOpen = ref(false)
const couponToDelete = ref<Coupon | null>(null)

const searchForm = ref({
  keyword: '',
  type: '',
  status: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = createPagination(1, 10)

const fetchCoupons = async () => {
  loading.value = true
  try {
    const res = await getCoupons({
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchForm.value.keyword || undefined,
      type: searchForm.value.type || undefined,
      status: searchForm.value.status || undefined
    })
    couponList.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取优惠券列表失败:', error)
    toast.error('获取优惠券列表失败，请稍后重试')
    couponList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  setPage(1)
  fetchCoupons()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    type: '',
    status: ''
  }
  resetPagination()
  fetchCoupons()
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
  fetchCoupons()
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const handleAdd = () => {
  router.push('/merchant/crm/marketing/coupons/edit')
}

const handleEdit = (row: Coupon) => {
  router.push(`/merchant/crm/marketing/coupons/edit?id=${row.id}`)
}

const confirmDelete = (row: Coupon) => {
  couponToDelete.value = row
  deleteDialogOpen.value = true
}

const handleDelete = async () => {
  if (!couponToDelete.value) return
  try {
    await deleteCoupon(couponToDelete.value.id)
    toast.success('删除成功')
    deleteDialogOpen.value = false
    fetchCoupons()
  } catch (error: any) {
    console.error('删除失败:', error)
    toast.error('删除失败，请稍后重试')
  }
}

const handleIssue = (row: Coupon) => {
  toast.info('发放功能开发中')
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700',
    active: 'bg-green-100 text-green-700',
    ended: 'bg-orange-100 text-orange-700',
    disabled: 'bg-red-100 text-red-700'
  }
  return statusMap[status] || 'bg-gray-100 text-gray-700'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    draft: '草稿',
    active: '发放中',
    ended: '已结束',
    disabled: '已停用'
  }
  return textMap[status] || status
}

const getTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    discount: '折扣券',
    reduction: '满减券',
    shipping: '运费券'
  }
  return typeMap[type] || type
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return date.split('T')[0]
}

const formatCurrency = (value: number | undefined) => {
  if (value === undefined) return '-'
  return `¥${value.toFixed(2)}`
}

const getUsageRate = (row: Coupon) => {
  if (!row.totalQuantity || row.totalQuantity === 0) return 0
  return ((row.usedQuantity || 0) / row.totalQuantity) * 100
}

onMounted(() => {
  fetchCoupons()
})

    return { __jsx: () => (
<div className={"vs-2yd27l coupons-page p-6"}><Card className={"rounded-xl mb-4"}><CardHeader className={"flex flex-row items-center justify-between pb-2"}><CardTitle className={"text-xl"}>优惠券管理</CardTitle>
<Button variant={"default"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-1"} />
 创建优惠券 </Button></CardHeader></Card>
<Card className={"rounded-xl mb-4"}><CardContent className={"p-4"}><div className={"flex flex-wrap gap-3"}><Input className={"max-w-[180px]"} placeholder={"请输入优惠券名称"} />
<select className={"px-3 py-2 border rounded-md text-sm max-w-[140px]"}><option value={true}>全部类型</option>
<option value={"discount"}>折扣券</option>
<option value={"reduction"}>满减券</option>
<option value={"shipping"}>运费券</option></select>
<select className={"px-3 py-2 border rounded-md text-sm max-w-[120px]"}><option value={true}>全部状态</option>
<option value={"draft"}>草稿</option>
<option value={"active"}>发放中</option>
<option value={"ended"}>已结束</option>
<option value={"disabled"}>已停用</option></select>
<Button variant={"default"} onClick={handleSearch}><Search className={"h-4 w-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-0"}><div className={"flex justify-center py-12"}><RefreshCw className={"h-8 w-8 animate-spin text-blue-500"} /></div>
null
<div className={"flex justify-end items-center gap-2 p-4"}><span className={"text-sm text-gray-500"}>共 
{total.value}
 条</span>
<select className={"px-2 py-1 border rounded text-sm"} onChange={(e) => { handleSizeChange(Number(pageSize.value)) }}><option value={10}>10 条/页</option>
<option value={20}>20 条/页</option>
<option value={50}>50 条/页</option></select>
<Button variant={"outline"} size={"sm"} disabled={page.value <= 1} onClick={(e) => { handlePageChange(page.value - 1) }}> 上一页 </Button>
<span className={"text-sm"}>第 
{page.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={page.value * pageSize.value >= total.value} onClick={(e) => { handlePageChange(page.value + 1) }}> 下一页 </Button></div></CardContent></Card>
<Dialog ><DialogContent ><DialogHeader ><DialogTitle >删除确认</DialogTitle>
<DialogDescription > 确定要删除优惠券“
{couponToDelete.value?.name}
”吗？此操作不可撤销。 </DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { deleteDialogOpen.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleDelete}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
