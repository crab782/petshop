// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/warehouse/location.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, watch } from '@/migration/compat'
import { Plus, Edit, Trash2, Eye, MapPin, Package } from '@/migration/compat/icons'
import { createPagination } from '@/migration/compat/hooks'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import './location.migrated.css'

export const Location = LocationPage
export default function LocationPage() {
  const __vm = useCompatSetup(() => {
interface Location {
  id: number
  code: string
  warehouseId: number
  warehouseName: string
  shelfId: number
  shelfName: string
  row: number
  column: number
  layer: number
  status: 'empty' | 'occupied' | 'locked'
  productId?: number
  productName?: string
  quantity: number
  maxCapacity: number
  createdAt: string
  lastInboundAt?: string
  lastOutboundAt?: string
}

const locations = ref<Location[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentLocation = ref<Location | null>(null)
const searchKeyword = ref('')
const searchWarehouse = ref<string>('')
const searchStatus = ref<string>('')

const { page, pageSize, total, setPage, setTotal } = createPagination(1, 10)

const warehouseOptions = [
  { id: 1, name: '主仓库' },
  { id: 2, name: '冷库A' },
  { id: 3, name: '冷库B' },
  { id: 4, name: '临时仓库' }
]

const shelfOptions = [
  { id: 1, name: 'A区货架-01', warehouseId: 1 },
  { id: 2, name: 'A区货架-02', warehouseId: 1 },
  { id: 3, name: 'B区货架-01', warehouseId: 1 },
  { id: 4, name: '冷库货架-01', warehouseId: 2 },
  { id: 5, name: '临时货架-01', warehouseId: 4 }
]

const loadLocations = async () => {
  locations.value = [
    {
      id: 1,
      code: 'A01-01-01-01',
      warehouseId: 1,
      warehouseName: '主仓库',
      shelfId: 1,
      shelfName: 'A区货架-01',
      row: 1,
      column: 1,
      layer: 1,
      status: 'occupied',
      productId: 1,
      productName: '猫粮 - 皇家成猫粮 2kg',
      quantity: 50,
      maxCapacity: 100,
      createdAt: '2024-01-15',
      lastInboundAt: '2024-01-20',
      lastOutboundAt: '2024-01-25'
    },
    {
      id: 2,
      code: 'A01-01-01-02',
      warehouseId: 1,
      warehouseName: '主仓库',
      shelfId: 1,
      shelfName: 'A区货架-01',
      row: 1,
      column: 2,
      layer: 1,
      status: 'occupied',
      productId: 2,
      productName: '狗粮 - 渴望鸡肉味 1kg',
      quantity: 80,
      maxCapacity: 100,
      createdAt: '2024-01-15',
      lastInboundAt: '2024-01-22'
    },
    {
      id: 3,
      code: 'A01-01-02-01',
      warehouseId: 1,
      warehouseName: '主仓库',
      shelfId: 1,
      shelfName: 'A区货架-01',
      row: 1,
      column: 1,
      layer: 2,
      status: 'empty',
      quantity: 0,
      maxCapacity: 100,
      createdAt: '2024-01-15'
    },
    {
      id: 4,
      code: 'A01-02-01-01',
      warehouseId: 1,
      warehouseName: '主仓库',
      shelfId: 1,
      shelfName: 'A区货架-01',
      row: 2,
      column: 1,
      layer: 1,
      status: 'locked',
      quantity: 0,
      maxCapacity: 100,
      createdAt: '2024-01-15',
      remark: '设备维护中'
    },
    {
      id: 5,
      code: 'C01-01-01-01',
      warehouseId: 2,
      warehouseName: '冷库A',
      shelfId: 4,
      shelfName: '冷库货架-01',
      row: 1,
      column: 1,
      layer: 1,
      status: 'occupied',
      productId: 8,
      productName: '宠物疫苗 - 狂犬疫苗',
      quantity: 200,
      maxCapacity: 500,
      createdAt: '2024-01-10',
      lastInboundAt: '2024-01-15'
    }
  ]
  setTotal(locations.value.length)
}

const filteredLocations = ref<Location[]>([])

const handleSearch = () => {
  filteredLocations.value = locations.value.filter(location => {
    const matchKeyword = !searchKeyword.value || 
      location.code.includes(searchKeyword.value) ||
      (location.productName && location.productName.includes(searchKeyword.value))
    
    const matchWarehouse = !searchWarehouse.value || location.warehouseId.toString() === searchWarehouse.value
    const matchStatus = !searchStatus.value || location.status === searchStatus.value
    
    return matchKeyword && matchWarehouse && matchStatus
  })
  setTotal(filteredLocations.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchWarehouse.value = ''
  searchStatus.value = ''
  handleSearch()
}

const handleView = (row: Location) => {
  currentLocation.value = row
  detailVisible.value = true
}

const handleLock = (row: Location) => {
  row.status = 'locked'
}

const handleUnlock = (row: Location) => {
  row.status = 'empty'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    empty: '空闲',
    occupied: '已占用',
    locked: '已锁定'
  }
  return labels[status] || status
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    empty: 'bg-green-100 text-green-800',
    occupied: 'bg-blue-100 text-blue-800',
    locked: 'bg-red-100 text-red-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const getCapacityRate = (location: Location) => {
  if (location.maxCapacity === 0) return 0
  return Math.round((location.quantity / location.maxCapacity) * 100)
}

const paginatedData = ref<Location[]>([])
const totalPages = ref(1)

onMounted(() => {
  loadLocations()
  handleSearch()
})

watch([page, pageSize, filteredLocations], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredLocations.value.slice(start, end)
  totalPages.value = Math.ceil(filteredLocations.value.length / pageSize.value)
}, { immediate: true })

    return { __jsx: () => (
<div className={"vs-wy1t0k location-management"}><div className={"grid grid-cols-3 gap-4 mb-4"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center"}><Package className={"w-6 h-6 text-green-600"} /></div>
<div ><div className={"text-sm text-gray-500"}>空闲库位</div>
<div className={"text-2xl font-semibold text-green-600"}>{locations.value?.filter(l => l.status === 'empty').length}</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center"}><Package className={"w-6 h-6 text-blue-600"} /></div>
<div ><div className={"text-sm text-gray-500"}>已占用</div>
<div className={"text-2xl font-semibold text-blue-600"}>{locations.value?.filter(l => l.status === 'occupied').length}</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center"}><Package className={"w-6 h-6 text-red-600"} /></div>
<div ><div className={"text-sm text-gray-500"}>已锁定</div>
<div className={"text-2xl font-semibold text-red-600"}>{locations.value?.filter(l => l.status === 'locked').length}</div></div></div></CardContent></Card></div>
<Card ><CardHeader ><CardTitle >库位管理</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4 mb-4"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>关键字</label>
<Input className={"w-56"} placeholder={"库位编码/商品名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>所属仓库</label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部仓库"} /></SelectTrigger>
<SelectContent >{(warehouseOptions)?.map((warehouse) => (<SelectItem key={warehouse.id} value={warehouse.id.toString()}>{warehouse.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"empty"}>空闲</SelectItem>
<SelectItem value={"occupied"}>已占用</SelectItem>
<SelectItem value={"locked"}>已锁定</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>
<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-32"}>库位编码</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-24"}>所属仓库</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-28"}>所属货架</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-28"}>位置(行-列-层)</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>存放商品</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-44"}>容量使用</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-24"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-40"}>操作</th></tr></thead>
<tbody >{(paginatedData.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={row.id}><td className={"py-3 px-4 text-sm font-medium text-gray-900"}>{row.code}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.warehouseName}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.shelfName}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.row}
-
{row.column}
-
{row.layer}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.productName || '-'}</td>
<td className={"py-3 px-4"}><div className={"flex items-center gap-2"}><div className={"flex-1 h-2 bg-gray-200 rounded-full overflow-hidden"}><div className={cn("h-full rounded-full transition-all", getCapacityRate(row) > 80 ? 'bg-red-500' : getCapacityRate(row) > 60 ? 'bg-yellow-500' : 'bg-green-500')} style={[{ width: `${getCapacityRate(row)}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-xs text-gray-500 w-16"}>{row.quantity}
/
{row.maxCapacity}</span></div>
null</td>
<td className={"py-3 px-4"}><Badge className={cn("", getStatusClass(row.status))}>{getStatusLabel(row.status)}</Badge></td>
<td className={"py-3 px-4"}><div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleView(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleLock(row) }}> 锁定 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleUnlock(row) }}> 解锁 </Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{total.value}
 条</span>
<span >每页</span>
<Select modelValue={pageSize.value?.toString()} onValueChange={(v) => { pageSize.value = Number(v); setPage.value(1) }}><SelectTrigger className={"w-[70px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { setPage.value(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { setPage.value(page.value - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{page.value}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { setPage.value(page.value + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { setPage.value(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog ><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >库位详情</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"flex items-center gap-4 pb-4 border-b"}><div className={"w-16 h-16 rounded-xl bg-indigo-100 flex items-center justify-center"}><MapPin className={"w-8 h-8 text-indigo-600"} /></div>
<div ><h3 className={"text-lg font-semibold"}>{currentLocation.value?.code}</h3>
<div className={"flex items-center gap-2 mt-1"}><Badge className={cn("", getStatusClass(currentLocation.value?.status))}>{getStatusLabel(currentLocation.value?.status)}</Badge></div></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><div className={"text-sm text-gray-500"}>所属仓库</div>
<div className={"font-medium"}>{currentLocation.value?.warehouseName}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>所属货架</div>
<div className={"font-medium"}>{currentLocation.value?.shelfName}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>位置</div>
<div className={"font-medium"}>第
{currentLocation.value?.row}
行 - 第
{currentLocation.value?.column}
列 - 第
{currentLocation.value?.layer}
层</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>最大容量</div>
<div className={"font-medium"}>{currentLocation.value?.maxCapacity}
 件</div></div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>存放商品</div>
<div className={"p-3 bg-blue-50 rounded-md"}><div className={"font-medium text-blue-800"}>{currentLocation.value?.productName}</div>
<div className={"flex items-center gap-2 mt-2"}><div className={"flex-1 h-2 bg-blue-200 rounded-full overflow-hidden"}><div className={"h-full rounded-full bg-blue-500"} style={[{ width: `${getCapacityRate(currentLocation)}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-sm text-blue-700"}>{currentLocation.value?.quantity}
/
{currentLocation.value?.maxCapacity}</span></div></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><div className={"text-sm text-gray-500"}>创建时间</div>
<div className={"font-medium"}>{currentLocation.value?.createdAt}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>最后入库时间</div>
<div className={"font-medium"}>{currentLocation.value?.lastInboundAt}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>最后出库时间</div>
<div className={"font-medium"}>{currentLocation.value?.lastOutboundAt}</div></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailVisible.value = false }}>关闭</Button>
<Button onClick={(e) => { handleLock(currentLocation.value!); detailVisible.value = false }}>锁定库位</Button>
<Button onClick={(e) => { handleUnlock(currentLocation.value!); detailVisible.value = false }}>解锁库位</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
