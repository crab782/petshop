// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/components/VirtualScrollDemo.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { TrendingUp, TrendingDown, BarChart3, RefreshCw, Eye, Trash2, Loader2 } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export const VirtualScrollDemo = VirtualScrollDemoPage
export default function VirtualScrollDemoPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const tableData = ref<any[]>([])

const tableHeight = ref(500)

const pagination = ref({
  currentPage: 1,
  pageSize: 50,
  total: 0
})

const loadData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const mockData = Array.from({ length: 1000 }, (_, index) => ({
      id: index + 1,
      rank: index + 1,
      name: `商品/服务 ${index + 1}`,
      value: Math.floor(Math.random() * 10000),
      revenue: Math.floor(Math.random() * 100000),
      unit: '单',
      trend: Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable'
    }))
    
    tableData.value = mockData
    pagination.value.total = mockData.length
  } catch (error) {
    console.error('加载数据失败:', error)
  } finally {
    loading.value = false
  }
}

const handleView = (row: any) => {
  console.log('查看:', row)
}

const handleDelete = (row: any) => {
  console.log('删除:', row)
}

const handlePageChange = (page: number) => {
  pagination.value.currentPage = page
}

const getTrendIcon = (trend: string) => {
  if (trend === 'up') return TrendingUp
  if (trend === 'down') return TrendingDown
  return TrendingUp
}

const getTrendColor = (trend: string) => {
  if (trend === 'up') return 'text-green-600'
  if (trend === 'down') return 'text-red-600'
  return 'text-gray-400'
}

const getRankBadgeVariant = (rank: number) => {
  if (rank === 1) return 'default'
  if (rank === 2) return 'secondary'
  if (rank === 3) return 'outline'
  return 'secondary'
}

const totalPages = Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadData()
})

    return { __jsx: () => (
<div className={"vs-ekgit6 virtual-scroll-demo p-6"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"flex items-center gap-2"}><BarChart3 className={"w-5 h-5"} />
 虚拟滚动演示 (
{tableData.value?.length}
条数据) </CardTitle>
<Button size={"sm"} onClick={loadData} disabled={loading.value}><RefreshCw className={cn("w-4 h-4 mr-2", { 'animate-spin': loading.value })} />
 刷新数据 </Button></div></CardHeader>
<CardContent ><div className={"flex justify-center items-center py-12"}><Loader2 className={"w-6 h-6 animate-spin text-gray-400"} /></div>
null
<div className={"flex justify-end items-center gap-4 mt-4"}><span className={"text-sm text-gray-500"}>共 
{pagination.value?.total}
 条</span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.currentPage === 1} onClick={(e) => { handlePageChange(pagination.value?.currentPage - 1) }}> 上一页 </Button>
<span className={"flex items-center text-sm"}>{pagination.value?.currentPage}
 / 
{totalPages || 1}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.currentPage >= totalPages} onClick={(e) => { handlePageChange(pagination.value?.currentPage + 1) }}> 下一页 </Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
