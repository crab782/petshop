// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/warehouse/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, onUnmounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { RefreshCw, Building2, Grid3X3, MapPin, Thermometer, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle, ArrowUp, ArrowDown } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { reactive, computed } from '@/migration/compat'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const stats = ref({
  warehouseCount: 0,
  shelfCount: 0,
  productCount: 0,
  todayTransactions: 0
})

const loading = ref(false)
const inventoryRecords = ref<any[]>([])

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

const loadStats = async () => {
  try {
    stats.value = {
      warehouseCount: 5,
      shelfCount: 120,
      productCount: 3500,
      todayTransactions: 45
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const loadInventoryRecords = async () => {
  loading.value = true
  try {
    inventoryRecords.value = [
      { type: 'in', product_name: '狗粮 10kg', quantity: 100, warehouse_name: '主仓库', location: 'A-01-02', operator: '张三', created_at: '2024-01-15 10:30:00' },
      { type: 'out', product_name: '猫砂 5kg', quantity: 50, warehouse_name: '主仓库', location: 'B-02-01', operator: '李四', created_at: '2024-01-15 10:25:00' },
      { type: 'in', product_name: '宠物零食', quantity: 200, warehouse_name: '冷链仓库', location: 'C-01-03', operator: '王五', created_at: '2024-01-15 10:20:00' },
      { type: 'out', product_name: '宠物玩具', quantity: 30, warehouse_name: '主仓库', location: 'A-03-01', operator: '张三', created_at: '2024-01-15 10:15:00' },
      { type: 'in', product_name: '宠物药品', quantity: 80, warehouse_name: '冷链仓库', location: 'C-02-01', operator: '李四', created_at: '2024-01-15 10:10:00' },
      { type: 'out', product_name: '狗粮 5kg', quantity: 60, warehouse_name: '主仓库', location: 'A-01-01', operator: '王五', created_at: '2024-01-15 10:05:00' },
      { type: 'in', product_name: '猫粮 10kg', quantity: 120, warehouse_name: '主仓库', location: 'B-01-02', operator: '张三', created_at: '2024-01-15 10:00:00' },
      { type: 'out', product_name: '宠物用品', quantity: 40, warehouse_name: '主仓库', location: 'A-02-03', operator: '李四', created_at: '2024-01-15 09:55:00' }
    ]
    pagination.total = inventoryRecords.value.length
  } catch (error) {
    console.error('加载库存记录失败:', error)
  } finally {
    loading.value = false
  }
}

const refreshData = () => {
  loadStats()
  loadInventoryRecords()
}

const handlePageChange = (page: number) => {
  pagination.page = page
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
}

const getTypeClass = (type: string) => {
  return type === 'in' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
}

const getTypeLabel = (type: string) => {
  return type === 'in' ? '入库' : '出库'
}

onMounted(() => {
  loadStats()
  loadInventoryRecords()
})

    return { __jsx: () => (
<div className={"vs-djf1wz warehouse-dashboard"}><div className={"grid grid-cols-4 gap-4 mb-5"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-blue-500 flex items-center justify-center"}><Building2 className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{stats.value?.warehouseCount}</div>
<div className={"text-sm text-gray-500"}>仓库数量</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-green-500 flex items-center justify-center"}><Grid3X3 className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{stats.value?.shelfCount}</div>
<div className={"text-sm text-gray-500"}>货架总数</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-yellow-500 flex items-center justify-center"}><MapPin className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{stats.value?.productCount}</div>
<div className={"text-sm text-gray-500"}>库存商品数</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-cyan-500 flex items-center justify-center"}><Thermometer className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{stats.value?.todayTransactions}</div>
<div className={"text-sm text-gray-500"}>今日出入库数</div></div></div></CardContent></Card></div>
<div className={"grid grid-cols-4 gap-4 mb-5"}><Card className={"cursor-pointer hover:shadow-lg transition"} onClick={(e) => { router.push('/merchant/erp/warehouse/warehouse-list') }}><CardContent className={"pt-6"}><Button className={"w-full h-12 bg-blue-500 hover:bg-blue-600"}><Building2 className={"h-5 w-5 mr-2"} />
 仓库管理 </Button></CardContent></Card>
<Card className={"cursor-pointer hover:shadow-lg transition"} onClick={(e) => { router.push('/merchant/erp/warehouse/shelf-list') }}><CardContent className={"pt-6"}><Button className={"w-full h-12 bg-green-500 hover:bg-green-600"}><Grid3X3 className={"h-5 w-5 mr-2"} />
 货架管理 </Button></CardContent></Card>
<Card className={"cursor-pointer hover:shadow-lg transition"} onClick={(e) => { router.push('/merchant/erp/warehouse/location') }}><CardContent className={"pt-6"}><Button className={"w-full h-12 bg-yellow-500 hover:bg-yellow-600"}><MapPin className={"h-5 w-5 mr-2"} />
 库存定位 </Button></CardContent></Card>
<Card className={"cursor-pointer hover:shadow-lg transition"} onClick={(e) => { router.push('/merchant/erp/warehouse/cold-chain') }}><CardContent className={"pt-6"}><Button className={"w-full h-12 bg-cyan-500 hover:bg-cyan-600"}><Thermometer className={"h-5 w-5 mr-2"} />
 冷链监控 </Button></CardContent></Card></div>
<Card ><CardHeader className={"pb-4"}><div className={"flex justify-between items-center"}><CardTitle className={"text-lg font-semibold"}>实时库存变动</CardTitle>
<Button variant={"outline"} size={"sm"} onClick={refreshData}><RefreshCw className={"h-4 w-4 mr-1"} />
 刷新 </Button></div></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{pagination.total}
 条</span>
<span >每页</span>
<Select modelValue={pagination.pageSize.toString()} onValueChange={(v) => handleSizeChange(Number(v))}><SelectTrigger className={"w-[70px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{pagination.page}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === totalPages.value} onClick={(e) => { handlePageChange(pagination.page + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
