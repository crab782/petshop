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
import { DynamicComponent } from '@/migration/compat/jsx'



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
<CardContent >{loading.value ? (<div className={"flex justify-center items-center py-12"}><Loader2 className={"w-6 h-6 animate-spin text-gray-400"} /></div>) : (<div className={"border rounded-lg overflow-hidden"}><div className={"max-h-[500px] overflow-y-auto"}><table className={"w-full"}><thead className={"bg-gray-50 sticky top-0"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-20"}>排名</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>名称</th>
<th className={"px-4 py-3 text-right text-sm font-medium text-gray-500 w-32"}>数值</th>
<th className={"px-4 py-3 text-right text-sm font-medium text-gray-500 w-32"}>营收</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-500 w-24"}>趋势</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-500 w-28"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{(tableData.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3"}><Badge variant={getRankBadgeVariant(row.rank)} size={"sm"}>{row.rank}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{row.name}</td>
<td className={"px-4 py-3 text-sm text-right"}>{row.value?.toLocaleString()}
 
{row.unit}</td>
<td className={"px-4 py-3 text-sm text-right"}>¥
{row.revenue?.toLocaleString() || '-'}</td>
<td className={"px-4 py-3 text-center"}><DynamicComponent is={getTrendIcon(row.trend)} className={cn("w-4 h-4 mx-auto", getTrendColor(row.trend))} /></td>
<td className={"px-4 py-3"}><div className={"flex justify-center gap-2"}><Button size={"sm"} variant={"ghost"} onClick={(e) => { handleView(row) }}><Eye className={"w-4 h-4"} /></Button>
<Button size={"sm"} variant={"ghost"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4 text-red-500"} /></Button></div></td></tr>))}</tbody></table></div></div>)}
null
{!loading.value && tableData.value?.length > 0 ? (<div className={"flex justify-end items-center gap-4 mt-4"}><span className={"text-sm text-gray-500"}>共 
{pagination.value?.total}
 条</span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.currentPage === 1} onClick={(e) => { handlePageChange(pagination.value?.currentPage - 1) }}> 上一页 </Button>
<span className={"flex items-center text-sm"}>{pagination.value?.currentPage}
 / 
{totalPages || 1}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.currentPage >= totalPages} onClick={(e) => { handlePageChange(pagination.value?.currentPage + 1) }}> 下一页 </Button></div></div>) : null}</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
