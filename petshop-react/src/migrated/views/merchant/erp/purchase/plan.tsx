// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/purchase/plan.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, watch, computed } from '@/migration/compat'
import { Plus, Edit, Trash2, Eye, Calendar, TrendingUp, AlertTriangle } from '@/migration/compat/icons'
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
import './plan.migrated.css'

export const Plan = PlanPage
export default function PlanPage() {
  const __vm = useCompatSetup(() => {
interface PurchasePlan {
  id: number
  planNo: string
  planName: string
  planType: 'monthly' | 'quarterly' | 'temporary'
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'completed'
  totalAmount: number
  items: PlanItem[]
  createdAt: string
  createdBy: string
  approvedAt?: string
  approvedBy?: string
  remark?: string
}

interface PlanItem {
  id: number
  productId: number
  productName: string
  plannedQuantity: number
  purchasedQuantity: number
  unit: string
  estimatedPrice: number
  actualPrice?: number
  supplierId?: number
  supplierName?: string
  urgency: 'high' | 'medium' | 'low'
}

const plans = ref<PurchasePlan[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentPlan = ref<PurchasePlan | null>(null)
const searchKeyword = ref('')
const searchType = ref<string>('')
const searchStatus = ref<string>('')

const { page, pageSize, total, setPage, setTotal } = createPagination(1, 10)

const planForm = ref({
  planName: '',
  planType: 'monthly' as 'monthly' | 'quarterly' | 'temporary',
  items: [] as { productName: string; plannedQuantity: number; unit: string; estimatedPrice: number; urgency: 'high' | 'medium' | 'low' }[],
  remark: ''
})

const loadPlans = async () => {
  plans.value = [
    {
      id: 1,
      planNo: 'PP202401001',
      planName: '2024年1月采购计划',
      planType: 'monthly',
      status: 'approved',
      totalAmount: 125600,
      createdAt: '2024-01-20 10:00',
      createdBy: '张三',
      approvedAt: '2024-01-21 14:30',
      approvedBy: '李四',
      remark: '本月重点补充猫粮和狗粮库存',
      items: [
        { id: 1, productId: 1, productName: '猫粮 - 皇家成猫粮 2kg', plannedQuantity: 500, purchasedQuantity: 450, unit: '袋', estimatedPrice: 145, actualPrice: 150, supplierId: 1, supplierName: '宠物食品有限公司', urgency: 'high' },
        { id: 2, productId: 2, productName: '狗粮 - 渴望鸡肉味 1kg', plannedQuantity: 400, purchasedQuantity: 380, unit: '袋', estimatedPrice: 98, actualPrice: 100, supplierId: 1, supplierName: '宠物食品有限公司', urgency: 'high' },
        { id: 3, productId: 3, productName: '猫砂 - 豆腐猫砂 6L', plannedQuantity: 600, purchasedQuantity: 520, unit: '袋', estimatedPrice: 35, actualPrice: 35, supplierId: 2, supplierName: '宠物用品批发商', urgency: 'medium' },
        { id: 4, productId: 4, productName: '宠物沐浴露 - 除臭杀菌', plannedQuantity: 300, purchasedQuantity: 280, unit: '瓶', estimatedPrice: 85, actualPrice: 85, supplierId: 2, supplierName: '宠物用品批发商', urgency: 'low' }
      ]
    },
    {
      id: 2,
      planNo: 'PP202401002',
      planName: '春节备货临时采购计划',
      planType: 'temporary',
      status: 'pending',
      totalAmount: 89000,
      createdAt: '2024-01-25 15:30',
      createdBy: '张三',
      remark: '春节期间备货需求',
      items: [
        { id: 5, productId: 5, productName: '猫抓板 - 瓦楞纸', plannedQuantity: 400, purchasedQuantity: 0, unit: '个', estimatedPrice: 25, urgency: 'medium' },
        { id: 6, productId: 6, productName: '宠物牵引绳 - 中型犬', plannedQuantity: 250, purchasedQuantity: 0, unit: '条', estimatedPrice: 45, urgency: 'low' },
        { id: 7, productId: 7, productName: '宠物项圈 - 可调节', plannedQuantity: 350, purchasedQuantity: 0, unit: '个', estimatedPrice: 20, urgency: 'low' }
      ]
    },
    {
      id: 3,
      planNo: 'PP202401003',
      planName: '2024年Q1采购计划',
      planType: 'quarterly',
      status: 'draft',
      totalAmount: 350000,
      createdAt: '2024-01-26 09:00',
      createdBy: '王五',
      items: [
        { id: 8, productId: 8, productName: '体温计 - 电子', plannedQuantity: 200, purchasedQuantity: 0, unit: '个', estimatedPrice: 80, urgency: 'high' },
        { id: 9, productId: 9, productName: '听诊器 - 宠物专用', plannedQuantity: 50, purchasedQuantity: 0, unit: '个', estimatedPrice: 350, urgency: 'medium' },
        { id: 10, productId: 10, productName: '注射器 - 一次性', plannedQuantity: 2000, purchasedQuantity: 0, unit: '支', estimatedPrice: 2, urgency: 'high' }
      ]
    }
  ]
  setTotal(plans.value.length)
}

const filteredPlans = ref<PurchasePlan[]>([])

const handleSearch = () => {
  filteredPlans.value = plans.value.filter(plan => {
    const matchKeyword = !searchKeyword.value || 
      plan.planNo.includes(searchKeyword.value) ||
      plan.planName.includes(searchKeyword.value)
    
    const matchType = !searchType.value || plan.planType === searchType.value
    const matchStatus = !searchStatus.value || plan.status === searchStatus.value
    
    return matchKeyword && matchType && matchStatus
  })
  setTotal(filteredPlans.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchType.value = ''
  searchStatus.value = ''
  handleSearch()
}

const handleAdd = () => {
  planForm.value = {
    planName: '',
    planType: 'monthly',
    items: [],
    remark: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: PurchasePlan) => {
  currentPlan.value = row
  planForm.value = {
    planName: row.planName,
    planType: row.planType,
    items: row.items.map(item => ({
      productName: item.productName,
      plannedQuantity: item.plannedQuantity,
      unit: item.unit,
      estimatedPrice: item.estimatedPrice,
      urgency: item.urgency
    })),
    remark: row.remark || ''
  }
  dialogVisible.value = true
}

const handleView = (row: PurchasePlan) => {
  currentPlan.value = row
  detailVisible.value = true
}

const handleDelete = (row: PurchasePlan) => {
  const index = plans.value.findIndex(p => p.id === row.id)
  if (index > -1) {
    plans.value.splice(index, 1)
    handleSearch()
  }
}

const handleSubmit = () => {
  if (!planForm.value.planName) {
    return
  }

  if (currentPlan.value) {
    const index = plans.value.findIndex(p => p.id === currentPlan.value!.id)
    if (index > -1) {
      plans.value[index] = {
        ...plans.value[index],
        planName: planForm.value.planName,
        planType: planForm.value.planType,
        remark: planForm.value.remark,
        items: planForm.value.items.map((item, idx) => ({
          id: idx + 1,
          productId: idx + 1,
          ...item,
          purchasedQuantity: 0
        }))
      }
    }
  } else {
    const newPlan: PurchasePlan = {
      id: plans.value.length + 1,
      planNo: `PP${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(plans.value.length + 1).padStart(3, '0')}`,
      planName: planForm.value.planName,
      planType: planForm.value.planType,
      status: 'draft',
      totalAmount: planForm.value.items.reduce((sum, item) => sum + item.plannedQuantity * item.estimatedPrice, 0),
      createdAt: new Date().toLocaleString('zh-CN'),
      createdBy: '当前用户',
      remark: planForm.value.remark,
      items: planForm.value.items.map((item, idx) => ({
        id: idx + 1,
        productId: idx + 1,
        ...item,
        purchasedQuantity: 0
      }))
    }
    plans.value.unshift(newPlan)
  }
  
  dialogVisible.value = false
  handleSearch()
}

const handleApprove = (row: PurchasePlan) => {
  row.status = 'approved'
  row.approvedAt = new Date().toLocaleString('zh-CN')
  row.approvedBy = '审批人'
}

const handleReject = (row: PurchasePlan) => {
  row.status = 'rejected'
}

const getPlanTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    monthly: '月度计划',
    quarterly: '季度计划',
    temporary: '临时计划'
  }
  return labels[type] || type
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    draft: '草稿',
    pending: '待审批',
    approved: '已审批',
    rejected: '已拒绝',
    completed: '已完成'
  }
  return labels[status] || status
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    completed: 'bg-blue-100 text-blue-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const getUrgencyLabel = (urgency: string) => {
  const labels: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return labels[urgency] || urgency
}

const getUrgencyClass = (urgency: string) => {
  const classes: Record<string, string> = {
    high: 'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-green-100 text-green-800'
  }
  return classes[urgency] || 'bg-gray-100 text-gray-800'
}

const getCompletionRate = (plan: PurchasePlan) => {
  const totalPlanned = plan.items.reduce((sum, item) => sum + item.plannedQuantity, 0)
  const totalPurchased = plan.items.reduce((sum, item) => sum + item.purchasedQuantity, 0)
  if (totalPlanned === 0) return 0
  return Math.round((totalPurchased / totalPlanned) * 100)
}

const addPlanItem = () => {
  planForm.value.items.push({
    productName: '',
    plannedQuantity: 0,
    unit: '个',
    estimatedPrice: 0,
    urgency: 'medium'
  })
}

const removePlanItem = (index: number) => {
  planForm.value.items.splice(index, 1)
}

const paginatedData = ref<PurchasePlan[]>([])
const totalPages = ref(1)

onMounted(() => {
  loadPlans()
  handleSearch()
})

watch([page, pageSize, filteredPlans], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredPlans.value.slice(start, end)
  totalPages.value = Math.ceil(filteredPlans.value.length / pageSize.value)
}, { immediate: true })

    return { __jsx: () => (
<div className={"vs-1ncs2s purchase-plan"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >采购计划管理</CardTitle>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 新增计划 </Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4 mb-4"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>关键字</label>
<Input className={"w-56"} placeholder={"计划编号/计划名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>计划类型</label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"monthly"}>月度计划</SelectItem>
<SelectItem value={"quarterly"}>季度计划</SelectItem>
<SelectItem value={"temporary"}>临时计划</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"draft"}>草稿</SelectItem>
<SelectItem value={"pending"}>待审批</SelectItem>
<SelectItem value={"approved"}>已审批</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>
<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-36"}>计划编号</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>计划名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-24"}>计划类型</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-32"}>计划金额</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-44"}>执行进度</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-24"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-40"}>创建时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-64"}>操作</th></tr></thead>
<tbody >{(paginatedData.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={row.id}><td className={"py-3 px-4 text-sm text-gray-700"}>{row.planNo}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.planName}</td>
<td className={"py-3 px-4"}><Badge variant={"outline"}>{getPlanTypeLabel(row.planType)}</Badge></td>
<td className={"py-3 px-4 text-sm font-medium text-red-600"}>¥
{row.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</td>
<td className={"py-3 px-4"}><div className={"flex items-center gap-2"}><div className={"flex-1 h-2 bg-gray-200 rounded-full overflow-hidden"}><div className={cn("h-full rounded-full transition-all", getCompletionRate(row) === 100 ? 'bg-green-500' : 'bg-blue-500')} style={[{ width: `${getCompletionRate(row)}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-xs text-gray-500 w-10"}>{getCompletionRate(row)}
%</span></div></td>
<td className={"py-3 px-4"}><Badge className={cn("", getStatusClass(row.status))}>{getStatusLabel(row.status)}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.createdAt}</td>
<td className={"py-3 px-4"}><div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleView(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-4 h-4 mr-1"} />
 编辑 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleApprove(row) }}> 提交审批 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleApprove(row) }}> 审批 </Button>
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
<Dialog ><DialogContent className={"max-w-3xl max-h-[90vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{currentPlan.value ? '编辑采购计划' : '新增采购计划'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>计划名称 
<span className={"text-red-500"}>*</span></label>
<Input placeholder={"请输入计划名称"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>计划类型</label>
<Select ><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"monthly"}>月度计划</SelectItem>
<SelectItem value={"quarterly"}>季度计划</SelectItem>
<SelectItem value={"temporary"}>临时计划</SelectItem></SelectContent></Select></div></div>
<div className={"border-t pt-4"}><div className={"flex justify-between items-center mb-3"}><h4 className={"font-medium"}>计划商品明细</h4>
<Button size={"sm"} variant={"outline"} onClick={addPlanItem}><Plus className={"w-4 h-4 mr-1"} />
 添加商品 </Button></div>
<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-2 px-3 text-left text-sm font-medium text-gray-600"}>商品名称</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-28"}>计划数量</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-20"}>单位</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-28"}>预估单价</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-24"}>紧急程度</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-20"}>操作</th></tr></thead>
<tbody >{(planForm.value?.items)?.map((item, index) => (<tr className={"border-b border-gray-100"} key={index}><td className={"py-2 px-3"}><Input placeholder={"商品名称"} /></td>
<td className={"py-2 px-3"}><Input type={"number"} min={0} /></td>
<td className={"py-2 px-3"}><Input placeholder={"单位"} /></td>
<td className={"py-2 px-3"}><Input type={"number"} min={0} /></td>
<td className={"py-2 px-3"}><Select ><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"high"}>高</SelectItem>
<SelectItem value={"medium"}>中</SelectItem>
<SelectItem value={"low"}>低</SelectItem></SelectContent></Select></td>
<td className={"py-2 px-3"}><Button className={"h-8 w-8 text-red-500 hover:text-red-700"} variant={"ghost"} size={"icon"} onClick={(e) => { removePlanItem(index) }}><Trash2 className={"w-4 h-4"} /></Button></td></tr>))}</tbody></table></div>
<div className={"text-center py-8 text-gray-500"}> 暂无商品，请点击"添加商品"按钮 </div></div>
<div className={"border-t pt-4"}><label className={"text-sm font-medium text-gray-700"}>备注</label>
<textarea className={"w-full min-h-[80px] px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mt-2"} placeholder={"请输入备注"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>保存</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-4xl"}><DialogHeader ><DialogTitle >计划详情</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"grid grid-cols-3 gap-4"}><div className={"space-y-2"}><div className={"text-sm text-gray-500"}>计划编号</div>
<div className={"font-medium"}>{currentPlan.value?.planNo}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>计划名称</div>
<div className={"font-medium"}>{currentPlan.value?.planName}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>计划类型</div>
<Badge variant={"outline"}>{getPlanTypeLabel(currentPlan.value?.planType)}</Badge></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>计划金额</div>
<div className={"font-medium text-red-600"}>¥
{currentPlan.value?.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>状态</div>
<Badge className={cn("", getStatusClass(currentPlan.value?.status))}>{getStatusLabel(currentPlan.value?.status)}</Badge></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>执行进度</div>
<div className={"flex items-center gap-2"}><div className={"flex-1 h-2 bg-gray-200 rounded-full overflow-hidden"}><div className={cn("h-full rounded-full transition-all", getCompletionRate(currentPlan.value) === 100 ? 'bg-green-500' : 'bg-blue-500')} style={[{ width: `${getCompletionRate(currentPlan)}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-sm text-gray-600"}>{getCompletionRate(currentPlan.value)}
%</span></div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>创建人</div>
<div className={"font-medium"}>{currentPlan.value?.createdBy}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>创建时间</div>
<div className={"font-medium"}>{currentPlan.value?.createdAt}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>审批人</div>
<div className={"font-medium"}>{currentPlan.value?.approvedBy || '-'}</div></div></div>
<div className={"border-t pt-4"}><h4 className={"font-medium mb-3"}>计划商品明细</h4>
<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-2 px-3 text-left text-sm font-medium text-gray-600"}>商品名称</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-24"}>计划数量</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-24"}>已采购数量</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-20"}>单位</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-24"}>预估单价</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-24"}>实际单价</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600"}>供应商</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-20"}>紧急程度</th></tr></thead>
<tbody >{(currentPlan.value?.items)?.map((item) => (<tr className={"border-b border-gray-100"} key={item.id}><td className={"py-2 px-3 text-sm text-gray-700"}>{item.productName}</td>
<td className={"py-2 px-3 text-sm text-gray-700"}>{item.plannedQuantity}</td>
<td className={cn("py-2 px-3 text-sm font-medium", item.purchasedQuantity >= item.plannedQuantity ? 'text-green-600' : 'text-blue-600')}>{item.purchasedQuantity}</td>
<td className={"py-2 px-3 text-sm text-gray-700"}>{item.unit}</td>
<td className={"py-2 px-3 text-sm text-gray-700"}>¥
{item.estimatedPrice}</td>
<td className={cn("py-2 px-3 text-sm", item.actualPrice && item.actualPrice > item.estimatedPrice ? 'text-red-600 font-medium' : 'text-gray-700')}>{item.actualPrice ? `¥${item.actualPrice}` : '-'}</td>
<td className={"py-2 px-3 text-sm text-gray-700"}>{item.supplierName || '-'}</td>
<td className={"py-2 px-3"}><Badge className={cn("", getUrgencyClass(item.urgency))}>{getUrgencyLabel(item.urgency)}</Badge></td></tr>))}</tbody></table></div></div>
<div className={"border-t pt-4"}><div className={"text-sm text-gray-500 mb-1"}>备注</div>
<div className={"text-sm text-gray-700"}>{currentPlan.value?.remark}</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
