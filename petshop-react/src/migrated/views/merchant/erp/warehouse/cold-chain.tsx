// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/warehouse/cold-chain.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, watch } from '@/migration/compat'
import { Plus, Edit, Trash2, Eye, Thermometer, AlertTriangle } from '@/migration/compat/icons'
import { createPagination } from '@/migration/compat/hooks'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Alert } from '@/components/ui/alert'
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
import './cold-chain.migrated.css'

export const ColdChain = ColdChainPage
export default function ColdChainPage() {
  const __vm = useCompatSetup(() => {
interface ColdChainItem {
  id: number
  productName: string
  batchNo: string
  storageLocation: string
  requiredTemp: string
  currentTemp: number
  status: 'normal' | 'warning' | 'critical'
  lastCheckTime: string
  expiryDate: string
  quantity: number
  unit: string
  handler: string
  remark?: string
}

const coldChainItems = ref<ColdChainItem[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentItem = ref<ColdChainItem | null>(null)
const searchKeyword = ref('')
const searchStatus = ref<string>('')

const { page, pageSize, total, setPage, setTotal } = createPagination(1, 10)

const itemForm = ref({
  productName: '',
  batchNo: '',
  storageLocation: '',
  requiredTemp: '',
  currentTemp: 0,
  expiryDate: '',
  quantity: 0,
  unit: '',
  handler: '',
  remark: ''
})

const loadColdChainItems = async () => {
  coldChainItems.value = [
    {
      id: 1,
      productName: '宠物疫苗 - 狂犬疫苗',
      batchNo: 'V202401001',
      storageLocation: '冷库A-01-02',
      requiredTemp: '2-8°C',
      currentTemp: 5.2,
      status: 'normal',
      lastCheckTime: '2024-01-27 14:30',
      expiryDate: '2024-06-30',
      quantity: 200,
      unit: '支',
      handler: '张三'
    },
    {
      id: 2,
      productName: '宠物疫苗 - 犬瘟热疫苗',
      batchNo: 'V202401002',
      storageLocation: '冷库A-01-03',
      requiredTemp: '2-8°C',
      currentTemp: 9.5,
      status: 'warning',
      lastCheckTime: '2024-01-27 14:30',
      expiryDate: '2024-05-15',
      quantity: 150,
      unit: '支',
      handler: '张三',
      remark: '温度偏高，已调整制冷设备'
    },
    {
      id: 3,
      productName: '生物制剂 - 干扰素',
      batchNo: 'B202401001',
      storageLocation: '冷库B-02-01',
      requiredTemp: '-20°C',
      currentTemp: -19.8,
      status: 'normal',
      lastCheckTime: '2024-01-27 14:30',
      expiryDate: '2024-12-31',
      quantity: 50,
      unit: '盒',
      handler: '李四'
    },
    {
      id: 4,
      productName: '宠物血清 - 破伤风抗毒素',
      batchNo: 'S202401001',
      storageLocation: '冷库A-02-01',
      requiredTemp: '2-8°C',
      currentTemp: 12.5,
      status: 'critical',
      lastCheckTime: '2024-01-27 14:30',
      expiryDate: '2024-08-20',
      quantity: 80,
      unit: '支',
      handler: '王五',
      remark: '温度严重超标，紧急处理中'
    },
    {
      id: 5,
      productName: '宠物药品 - 益生菌',
      batchNo: 'M202401001',
      storageLocation: '冷库A-03-02',
      requiredTemp: '2-8°C',
      currentTemp: 4.5,
      status: 'normal',
      lastCheckTime: '2024-01-27 14:30',
      expiryDate: '2024-09-15',
      quantity: 300,
      unit: '袋',
      handler: '张三'
    }
  ]
  setTotal(coldChainItems.value.length)
}

const filteredItems = ref<ColdChainItem[]>([])

const handleSearch = () => {
  filteredItems.value = coldChainItems.value.filter(item => {
    const matchKeyword = !searchKeyword.value || 
      item.productName.includes(searchKeyword.value) ||
      item.batchNo.includes(searchKeyword.value) ||
      item.storageLocation.includes(searchKeyword.value)
    
    const matchStatus = !searchStatus.value || item.status === searchStatus.value
    
    return matchKeyword && matchStatus
  })
  setTotal(filteredItems.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchStatus.value = ''
  handleSearch()
}

const handleAdd = () => {
  currentItem.value = null
  itemForm.value = {
    productName: '',
    batchNo: '',
    storageLocation: '',
    requiredTemp: '',
    currentTemp: 0,
    expiryDate: '',
    quantity: 0,
    unit: '',
    handler: '',
    remark: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: ColdChainItem) => {
  currentItem.value = row
  itemForm.value = {
    productName: row.productName,
    batchNo: row.batchNo,
    storageLocation: row.storageLocation,
    requiredTemp: row.requiredTemp,
    currentTemp: row.currentTemp,
    expiryDate: row.expiryDate,
    quantity: row.quantity,
    unit: row.unit,
    handler: row.handler,
    remark: row.remark || ''
  }
  dialogVisible.value = true
}

const handleView = (row: ColdChainItem) => {
  currentItem.value = row
  detailVisible.value = true
}

const handleDelete = (row: ColdChainItem) => {
  const index = coldChainItems.value.findIndex(i => i.id === row.id)
  if (index > -1) {
    coldChainItems.value.splice(index, 1)
    handleSearch()
  }
}

const handleSubmit = () => {
  if (!itemForm.value.productName || !itemForm.value.batchNo) {
    return
  }

  const getTempStatus = (temp: number, required: string): 'normal' | 'warning' | 'critical' => {
    if (required.includes('-20')) {
      if (temp >= -22 && temp <= -18) return 'normal'
      if (temp >= -25 && temp <= -15) return 'warning'
      return 'critical'
    } else {
      if (temp >= 2 && temp <= 8) return 'normal'
      if (temp >= 0 && temp <= 10) return 'warning'
      return 'critical'
    }
  }

  if (currentItem.value) {
    const index = coldChainItems.value.findIndex(i => i.id === currentItem.value!.id)
    if (index > -1) {
      coldChainItems.value[index] = {
        ...coldChainItems.value[index],
        ...itemForm.value,
        status: getTempStatus(itemForm.value.currentTemp, itemForm.value.requiredTemp),
        lastCheckTime: new Date().toLocaleString('zh-CN')
      }
    }
  } else {
    const newItem: ColdChainItem = {
      id: coldChainItems.value.length + 1,
      productName: itemForm.value.productName,
      batchNo: itemForm.value.batchNo,
      storageLocation: itemForm.value.storageLocation,
      requiredTemp: itemForm.value.requiredTemp,
      currentTemp: itemForm.value.currentTemp,
      status: getTempStatus(itemForm.value.currentTemp, itemForm.value.requiredTemp),
      lastCheckTime: new Date().toLocaleString('zh-CN'),
      expiryDate: itemForm.value.expiryDate,
      quantity: itemForm.value.quantity,
      unit: itemForm.value.unit,
      handler: itemForm.value.handler,
      remark: itemForm.value.remark
    }
    coldChainItems.value.unshift(newItem)
  }
  
  dialogVisible.value = false
  handleSearch()
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    normal: '正常',
    warning: '预警',
    critical: '异常'
  }
  return labels[status] || status
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    normal: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    critical: 'bg-red-100 text-red-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const paginatedData = ref<ColdChainItem[]>([])
const totalPages = ref(1)

onMounted(() => {
  loadColdChainItems()
  handleSearch()
})

watch([page, pageSize, filteredItems], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredItems.value.slice(start, end)
  totalPages.value = Math.ceil(filteredItems.value.length / pageSize.value)
}, { immediate: true })

    return { __jsx: () => (
<div className={"vs-vs4n9j cold-chain-management"}><div className={"grid grid-cols-3 gap-4 mb-4"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center"}><Thermometer className={"w-6 h-6 text-green-600"} /></div>
<div ><div className={"text-sm text-gray-500"}>正常</div>
<div className={"text-2xl font-semibold text-green-600"}>{coldChainItems.value?.filter(i => i.status === 'normal').length}</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center"}><AlertTriangle className={"w-6 h-6 text-yellow-600"} /></div>
<div ><div className={"text-sm text-gray-500"}>预警</div>
<div className={"text-2xl font-semibold text-yellow-600"}>{coldChainItems.value?.filter(i => i.status === 'warning').length}</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center"}><AlertTriangle className={"w-6 h-6 text-red-600"} /></div>
<div ><div className={"text-sm text-gray-500"}>异常</div>
<div className={"text-2xl font-semibold text-red-600"}>{coldChainItems.value?.filter(i => i.status === 'critical').length}</div></div></div></CardContent></Card></div>
<Alert className={"mb-4 bg-red-50 border-red-200"}><div className={"flex items-center gap-2"}><AlertTriangle className={"w-5 h-5 text-red-600"} />
<span className={"font-medium text-red-800"}>警告：
{coldChainItems.value?.filter(i => i.status === 'critical').length}
 项冷链商品温度异常，请立即处理！</span></div></Alert>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >冷链商品管理</CardTitle>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 新增记录 </Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4 mb-4"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>关键字</label>
<Input className={"w-64"} placeholder={"商品名称/批次号/存储位置"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"normal"}>正常</SelectItem>
<SelectItem value={"warning"}>预警</SelectItem>
<SelectItem value={"critical"}>异常</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>
<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>商品名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-32"}>批次号</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-32"}>存储位置</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-24"}>要求温度</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-24"}>当前温度</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-24"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-40"}>最后检查</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-52"}>操作</th></tr></thead>
<tbody >{(paginatedData.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={row.id}><td className={"py-3 px-4 text-sm font-medium text-gray-900"}>{row.productName}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.batchNo}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.storageLocation}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.requiredTemp}</td>
<td className={"py-3 px-4"}><span className={cn("text-sm font-medium", row.status === 'normal' ? 'text-green-600' : row.status === 'warning' ? 'text-yellow-600' : 'text-red-600')}>{row.currentTemp}
°C </span></td>
<td className={"py-3 px-4"}><Badge className={cn("", getStatusClass(row.status))}>{getStatusLabel(row.status)}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.lastCheckTime}</td>
<td className={"py-3 px-4"}><div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleView(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-4 h-4 mr-1"} />
 编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div></td></tr>))}</tbody></table></div>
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
<Dialog ><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >{currentItem.value ? '编辑冷链记录' : '新增冷链记录'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>商品名称 
<span className={"text-red-500"}>*</span></label>
<Input placeholder={"请输入商品名称"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>批次号 
<span className={"text-red-500"}>*</span></label>
<Input placeholder={"请输入批次号"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>存储位置</label>
<Input placeholder={"请输入存储位置"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>要求温度</label>
<Input placeholder={"如：2-8°C"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>当前温度 (°C)</label>
<Input type={"number"} step={"0.1"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>有效期至</label>
<Input type={"date"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>数量</label>
<Input type={"number"} min={0} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>单位</label>
<Input placeholder={"如：支、盒、袋"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>负责人</label>
<Input placeholder={"请输入负责人"} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>备注</label>
<textarea className={"w-full min-h-[80px] px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"} placeholder={"请输入备注"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>保存</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >冷链详情</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"flex items-center gap-3 pb-4 border-b"}><div className={cn("w-12 h-12 rounded-full flex items-center justify-center", currentItem.value?.status === 'normal' ? 'bg-green-100' : currentItem.value?.status === 'warning' ? 'bg-yellow-100' : 'bg-red-100')}><Thermometer className={cn("w-6 h-6", currentItem.value?.status === 'normal' ? 'text-green-600' : currentItem.value?.status === 'warning' ? 'text-yellow-600' : 'text-red-600')} /></div>
<div ><h3 className={"text-lg font-semibold"}>{currentItem.value?.productName}</h3>
<Badge className={cn("", getStatusClass(currentItem.value?.status))}>{getStatusLabel(currentItem.value?.status)}</Badge></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><div className={"text-sm text-gray-500"}>批次号</div>
<div className={"font-medium"}>{currentItem.value?.batchNo}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>存储位置</div>
<div className={"font-medium"}>{currentItem.value?.storageLocation}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>要求温度</div>
<div className={"font-medium"}>{currentItem.value?.requiredTemp}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>当前温度</div>
<div className={cn("font-medium", currentItem.value?.status === 'normal' ? 'text-green-600' : currentItem.value?.status === 'warning' ? 'text-yellow-600' : 'text-red-600')}>{currentItem.value?.currentTemp}
°C </div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>数量</div>
<div className={"font-medium"}>{currentItem.value?.quantity}
 
{currentItem.value?.unit}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>有效期至</div>
<div className={"font-medium"}>{currentItem.value?.expiryDate}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>负责人</div>
<div className={"font-medium"}>{currentItem.value?.handler}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>最后检查时间</div>
<div className={"font-medium"}>{currentItem.value?.lastCheckTime}</div></div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>备注</div>
<div className={"text-sm text-gray-700 p-3 bg-gray-50 rounded-md"}>{currentItem.value?.remark}</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
