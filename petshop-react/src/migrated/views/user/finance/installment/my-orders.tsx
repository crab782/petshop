// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/finance/installment/my-orders.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Eye, Loader2, ChevronLeft, ChevronRight } from '@/migration/compat/icons'
import {
  getMyOrders,
  type InstallmentOrder
} from '@/api/finance/installment'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export const MyOrders = MyOrdersPage
export default function MyOrdersPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const orders = ref<InstallmentOrder[]>([])
const loading = ref(false)
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const statusMap: Record<string, string> = {
  pending: '待审核',
  approved: '已批准',
  active: '还款中',
  completed: '已完成',
  rejected: '已拒绝',
  overdue: '已逾期',
  cancelled: '已取消'
}

const statusTagType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    active: 'bg-green-100 text-green-800',
    completed: 'bg-gray-100 text-gray-800',
    rejected: 'bg-red-100 text-red-800',
    overdue: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

const loadOrders = async () => {
  loading.value = true
  try {
    const res = await getMyOrders(statusFilter.value || undefined)
    orders.value = res || []
    total.value = res.length || 0
  } catch (error) {
    toast.error('加载订单列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadOrders()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  loadOrders()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  loadOrders()
}

const viewDetail = (orderId: number) => {
  router.push(`/user/finance/installment/order/${orderId}`)
}

onMounted(() => {
  loadOrders()
})

    return { __jsx: () => (
<div className={"vs-6adqvd installment-orders p-5"}><Card className={"mb-5"}><CardHeader ><span className={"font-medium"}>我的分期订单</span></CardHeader>
<CardContent className={"p-4"}><div className={"flex items-center gap-4 mb-4"}><div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600"}>状态筛选：</span>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部状态</SelectItem>
<SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"approved"}>已批准</SelectItem>
<SelectItem value={"active"}>还款中</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem>
<SelectItem value={"overdue"}>已逾期</SelectItem>
<SelectItem value={"cancelled"}>已取消</SelectItem></SelectContent></Select></div></div>
<div className={"flex justify-center py-8"}><Loader2 className={"w-8 h-8 animate-spin text-green-500"} /></div>
null
<div className={"pagination-container flex justify-end mt-5"}><div className={"flex items-center gap-4"}><span className={"text-sm text-gray-600"}>共 
{total.value}
 条</span>
<Select modelValue={String(pageSize.value)} onValueChange={(v) => { handleSizeChange(Number(v)) }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10 条/页</SelectItem>
<SelectItem value={"20"}>20 条/页</SelectItem>
<SelectItem value={"50"}>50 条/页</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(currentPage.value - 1) }}><ChevronLeft className={"w-4 h-4"} /></Button>
{(totalPages.value)?.map((page) => (<><Button variant={page === currentPage.value ? 'default' : 'outline'} size={"icon"} onClick={(e) => { handlePageChange(page) }}>{page}</Button>
null</>))}
<Button variant={"outline"} size={"icon"} disabled={currentPage.value === totalPages.value} onClick={(e) => { handlePageChange(currentPage.value + 1) }}><ChevronRight className={"w-4 h-4"} /></Button></div></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
