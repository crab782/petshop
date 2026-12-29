// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/sales/discount.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, watch } from '@/migration/compat'
import { Plus, Edit, Trash2, Eye, Percent, Calendar, Tag } from '@/migration/compat/icons'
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
import './discount.migrated.css'

export const Discount = DiscountPage
export default function DiscountPage() {
  const __vm = useCompatSetup(() => {
interface Discount {
  id: number
  name: string
  type: 'percentage' | 'fixed' | 'buy_x_get_y'
  value: number
  minPurchase: number
  maxDiscount: number
  startDate: string
  endDate: string
  status: 'active' | 'inactive' | 'expired'
  applicableProducts: string[]
  usageCount: number
  createdAt: string
}

const discounts = ref<Discount[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentDiscount = ref<Discount | null>(null)
const searchKeyword = ref('')
const searchType = ref<string>('')
const searchStatus = ref<string>('')

const { page, pageSize, total, setPage, setTotal } = createPagination(1, 10)

const discountForm = ref({
  name: '',
  type: 'percentage' as 'percentage' | 'fixed' | 'buy_x_get_y',
  value: 0,
  minPurchase: 0,
  maxDiscount: 0,
  startDate: '',
  endDate: '',
  status: 'active' as 'active' | 'inactive',
  applicableProducts: [] as string[]
})

const productOptions = [
  '猫粮 - 皇家成猫粮 2kg',
  '狗粮 - 渴望鸡肉味 1kg',
  '猫砂 - 豆腐猫砂 6L',
  '宠物沐浴露 - 除臭杀菌',
  '猫抓板 - 瓦楞纸',
  '宠物牵引绳 - 中型犬',
  '宠物项圈 - 可调节',
  '体温计 - 电子'
]

const loadDiscounts = async () => {
  discounts.value = [
    {
      id: 1,
      name: '新年特惠 - 全场8折',
      type: 'percentage',
      value: 20,
      minPurchase: 100,
      maxDiscount: 500,
      startDate: '2024-01-01',
      endDate: '2024-01-31',
      status: 'active',
      applicableProducts: ['猫粮 - 皇家成猫粮 2kg', '狗粮 - 渴望鸡肉味 1kg'],
      usageCount: 256,
      createdAt: '2023-12-25 10:00'
    },
    {
      id: 2,
      name: '满200减30',
      type: 'fixed',
      value: 30,
      minPurchase: 200,
      maxDiscount: 30,
      startDate: '2024-01-15',
      endDate: '2024-02-15',
      status: 'active',
      applicableProducts: ['猫砂 - 豆腐猫砂 6L', '宠物沐浴露 - 除臭杀菌'],
      usageCount: 128,
      createdAt: '2024-01-10 14:30'
    },
    {
      id: 3,
      name: '买二送一 - 宠物玩具',
      type: 'buy_x_get_y',
      value: 1,
      minPurchase: 2,
      maxDiscount: 0,
      startDate: '2024-01-20',
      endDate: '2024-02-20',
      status: 'active',
      applicableProducts: ['猫抓板 - 瓦楞纸'],
      usageCount: 45,
      createdAt: '2024-01-18 09:15'
    },
    {
      id: 4,
      name: '双十二特惠',
      type: 'percentage',
      value: 15,
      minPurchase: 50,
      maxDiscount: 200,
      startDate: '2023-12-12',
      endDate: '2023-12-12',
      status: 'expired',
      applicableProducts: productOptions,
      usageCount: 512,
      createdAt: '2023-12-01 08:00'
    },
    {
      id: 5,
      name: '会员专享 - 满100减20',
      type: 'fixed',
      value: 20,
      minPurchase: 100,
      maxDiscount: 20,
      startDate: '2024-02-01',
      endDate: '2024-02-28',
      status: 'inactive',
      applicableProducts: [],
      usageCount: 0,
      createdAt: '2024-01-25 16:45'
    }
  ]
  setTotal(discounts.value.length)
}

const filteredDiscounts = ref<Discount[]>([])

const handleSearch = () => {
  filteredDiscounts.value = discounts.value.filter(discount => {
    const matchKeyword = !searchKeyword.value || 
      discount.name.includes(searchKeyword.value)
    
    const matchType = !searchType.value || discount.type === searchType.value
    const matchStatus = !searchStatus.value || discount.status === searchStatus.value
    
    return matchKeyword && matchType && matchStatus
  })
  setTotal(filteredDiscounts.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchType.value = ''
  searchStatus.value = ''
  handleSearch()
}

const handleAdd = () => {
  currentDiscount.value = null
  discountForm.value = {
    name: '',
    type: 'percentage',
    value: 0,
    minPurchase: 0,
    maxDiscount: 0,
    startDate: '',
    endDate: '',
    status: 'active',
    applicableProducts: []
  }
  dialogVisible.value = true
}

const handleEdit = (row: Discount) => {
  currentDiscount.value = row
  discountForm.value = {
    name: row.name,
    type: row.type,
    value: row.value,
    minPurchase: row.minPurchase,
    maxDiscount: row.maxDiscount,
    startDate: row.startDate,
    endDate: row.endDate,
    status: row.status,
    applicableProducts: [...row.applicableProducts]
  }
  dialogVisible.value = true
}

const handleView = (row: Discount) => {
  currentDiscount.value = row
  detailVisible.value = true
}

const handleDelete = (row: Discount) => {
  const index = discounts.value.findIndex(d => d.id === row.id)
  if (index > -1) {
    discounts.value.splice(index, 1)
    handleSearch()
  }
}

const handleSubmit = () => {
  if (!discountForm.value.name) {
    return
  }

  if (currentDiscount.value) {
    const index = discounts.value.findIndex(d => d.id === currentDiscount.value!.id)
    if (index > -1) {
      discounts.value[index] = {
        ...discounts.value[index],
        ...discountForm.value
      }
    }
  } else {
    const newDiscount: Discount = {
      id: discounts.value.length + 1,
      name: discountForm.value.name,
      type: discountForm.value.type,
      value: discountForm.value.value,
      minPurchase: discountForm.value.minPurchase,
      maxDiscount: discountForm.value.maxDiscount,
      startDate: discountForm.value.startDate,
      endDate: discountForm.value.endDate,
      status: discountForm.value.status,
      applicableProducts: discountForm.value.applicableProducts,
      usageCount: 0,
      createdAt: new Date().toLocaleString('zh-CN')
    }
    discounts.value.unshift(newDiscount)
  }
  
  dialogVisible.value = false
  handleSearch()
}

const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    percentage: '百分比折扣',
    fixed: '固定金额',
    buy_x_get_y: '买X送Y'
  }
  return labels[type] || type
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    active: '进行中',
    inactive: '未开始',
    expired: '已过期'
  }
  return labels[status] || status
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-yellow-100 text-yellow-800',
    expired: 'bg-gray-100 text-gray-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const formatDiscount = (discount: Discount) => {
  if (discount.type === 'percentage') {
    return `${discount.value}% off`
  } else if (discount.type === 'fixed') {
    return `¥${discount.value} off`
  } else {
    return `买${discount.minPurchase}送${discount.value}`
  }
}

const paginatedData = ref<Discount[]>([])
const totalPages = ref(1)

onMounted(() => {
  loadDiscounts()
  handleSearch()
})

watch([page, pageSize, filteredDiscounts], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredDiscounts.value.slice(start, end)
  totalPages.value = Math.ceil(filteredDiscounts.value.length / pageSize.value)
}, { immediate: true })

    return { __jsx: () => (
<div className={"vs-a5af09 discount-management"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >折扣管理</CardTitle>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 新增折扣 </Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4 mb-4"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>关键字</label>
<Input className={"w-56"} placeholder={"折扣名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>折扣类型</label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"全部类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"percentage"}>百分比折扣</SelectItem>
<SelectItem value={"fixed"}>固定金额</SelectItem>
<SelectItem value={"buy_x_get_y"}>买X送Y</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>进行中</SelectItem>
<SelectItem value={"inactive"}>未开始</SelectItem>
<SelectItem value={"expired"}>已过期</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>
<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>折扣名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-28"}>折扣类型</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-32"}>折扣力度</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-32"}>使用门槛</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-48"}>有效期</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-24"}>使用次数</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-24"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-52"}>操作</th></tr></thead>
<tbody >{(paginatedData.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={row.id}><td className={"py-3 px-4"}><div className={"flex items-center gap-2"}><Tag className={"w-4 h-4 text-blue-500"} />
<span className={"text-sm font-medium text-gray-900"}>{row.name}</span></div></td>
<td className={"py-3 px-4"}><Badge variant={"outline"}>{getTypeLabel(row.type)}</Badge></td>
<td className={"py-3 px-4 text-sm font-medium text-red-600"}>{formatDiscount(row)}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>满 ¥
{row.minPurchase}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.startDate}
 ~ 
{row.endDate}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.usageCount}</td>
<td className={"py-3 px-4"}><Badge className={cn("", getStatusClass(row.status))}>{getStatusLabel(row.status)}</Badge></td>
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
<Dialog ><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >{currentDiscount.value ? '编辑折扣' : '新增折扣'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>折扣名称 
<span className={"text-red-500"}>*</span></label>
<Input placeholder={"请输入折扣名称"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>折扣类型</label>
<Select ><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"percentage"}>百分比折扣</SelectItem>
<SelectItem value={"fixed"}>固定金额</SelectItem>
<SelectItem value={"buy_x_get_y"}>买X送Y</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>{discountForm.value?.type === 'percentage' ? '折扣比例(%)' : discountForm.value?.type === 'fixed' ? '优惠金额' : '赠送数量'}</label>
<Input type={"number"} min={0} /></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>{discountForm.value?.type === 'buy_x_get_y' ? '购买数量' : '最低消费门槛'}</label>
<Input type={"number"} min={0} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>最大优惠金额</label>
<Input type={"number"} min={0} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select ><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>进行中</SelectItem>
<SelectItem value={"inactive"}>未开始</SelectItem></SelectContent></Select></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>开始日期</label>
<Input type={"date"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>结束日期</label>
<Input type={"date"} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>适用商品（空为全部商品）</label>
<div className={"grid grid-cols-2 gap-2 p-3 border rounded-md max-h-40 overflow-y-auto"}>{(productOptions)?.map((product) => (<label className={"flex items-center gap-2 cursor-pointer"} key={product}><input className={"rounded border-gray-300"} type={"checkbox"} checked={discountForm.value?.applicableProducts.includes(product)} onChange={(e) => { (e) => {
                    if ((e.target as HTMLInputElement).checked) {
                      discountForm.value?.applicableProducts.push(product)
                    } else {
                      discountForm.value.applicableProducts = discountForm.value?.applicableProducts.filter(p => p !== product)
                    }
                  } }} />
<span className={"text-sm"}>{product}</span></label>))}</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>保存</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >折扣详情</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"flex items-center gap-3 pb-4 border-b"}><div className={"w-12 h-12 rounded-full bg-red-100 flex items-center justify-center"}><Percent className={"w-6 h-6 text-red-600"} /></div>
<div ><h3 className={"text-lg font-semibold"}>{currentDiscount.value?.name}</h3>
<Badge className={cn("", getStatusClass(currentDiscount.value?.status))}>{getStatusLabel(currentDiscount.value?.status)}</Badge></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><div className={"text-sm text-gray-500"}>折扣类型</div>
<div className={"font-medium"}>{getTypeLabel(currentDiscount.value?.type)}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>折扣力度</div>
<div className={"font-medium text-red-600"}>{formatDiscount(currentDiscount.value)}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>使用门槛</div>
<div className={"font-medium"}>满 ¥
{currentDiscount.value?.minPurchase}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>最大优惠金额</div>
<div className={"font-medium"}>¥
{currentDiscount.value?.maxDiscount}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>使用次数</div>
<div className={"font-medium"}>{currentDiscount.value?.usageCount}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>创建时间</div>
<div className={"font-medium"}>{currentDiscount.value?.createdAt}</div></div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>有效期</div>
<div className={"flex items-center gap-2"}><Calendar className={"w-4 h-4 text-gray-400"} />
<span >{currentDiscount.value?.startDate}
 ~ 
{currentDiscount.value?.endDate}</span></div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>适用商品</div>
<div className={"flex flex-wrap gap-2"}>{(currentDiscount.value?.applicableProducts)?.map((product) => (<Badge key={product} variant={"outline"}>{product}</Badge>))}</div>
null</div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
