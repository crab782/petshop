<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { Plus, Edit, Trash2, Eye, Calendar, TrendingUp, AlertTriangle } from 'lucide-vue-next'
import { usePagination } from '@/composables/usePagination'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Alert from '@/components/ui/alert/Alert.vue'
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
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'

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

const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10)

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
</script>

<template>
  <div class="purchase-plan">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>采购计划管理</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            新增计划
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">关键字</label>
            <Input
              v-model="searchKeyword"
              placeholder="计划编号/计划名称"
              class="w-56"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">计划类型</label>
            <Select v-model="searchType" @update:model-value="handleSearch">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">月度计划</SelectItem>
                <SelectItem value="quarterly">季度计划</SelectItem>
                <SelectItem value="temporary">临时计划</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">状态</label>
            <Select v-model="searchStatus" @update:model-value="handleSearch">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">草稿</SelectItem>
                <SelectItem value="pending">待审批</SelectItem>
                <SelectItem value="approved">已审批</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">搜索</Button>
            <Button variant="outline" @click="handleReset">重置</Button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-36">计划编号</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">计划名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">计划类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-32">计划金额</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-44">执行进度</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-40">创建时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-64">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedData" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.planNo }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.planName }}</td>
                <td class="py-3 px-4">
                  <Badge variant="outline">{{ getPlanTypeLabel(row.planType) }}</Badge>
                </td>
                <td class="py-3 px-4 text-sm font-medium text-red-600">¥{{ row.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        class="h-full rounded-full transition-all" 
                        :class="getCompletionRate(row) === 100 ? 'bg-green-500' : 'bg-blue-500'"
                        :style="{ width: `${getCompletionRate(row)}%` }"
                      ></div>
                    </div>
                    <span class="text-xs text-gray-500 w-10">{{ getCompletionRate(row) }}%</span>
                  </div>
                </td>
                <td class="py-3 px-4">
                  <Badge :class="getStatusClass(row.status)">
                    {{ getStatusLabel(row.status) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.createdAt }}</td>
                <td class="py-3 px-4">
                  <div class="flex gap-2">
                    <Button variant="outline" size="sm" @click="handleView(row)">
                      <Eye class="w-4 h-4 mr-1" />
                      详情
                    </Button>
                    <Button v-if="row.status === 'draft'" variant="outline" size="sm" @click="handleEdit(row)">
                      <Edit class="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                    <Button v-if="row.status === 'draft'" variant="outline" size="sm" @click="handleApprove(row)">
                      提交审批
                    </Button>
                    <Button v-if="row.status === 'pending'" variant="outline" size="sm" @click="handleApprove(row)">
                      审批
                    </Button>
                    <Button v-if="row.status === 'draft'" variant="destructive" size="sm" @click="handleDelete(row)">
                      <Trash2 class="w-4 h-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="total > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>共 {{ total }} 条</span>
            <span>每页</span>
            <Select :model-value="pageSize.toString()" @update:model-value="(v) => { pageSize = Number(v); setPage(1) }">
              <SelectTrigger class="w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === 1" @click="setPage(1)">
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === 1" @click="setPage(page - 1)">
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">{{ page }} / {{ totalPages }}</span>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === totalPages" @click="setPage(page + 1)">
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === totalPages" @click="setPage(totalPages)">
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ currentPlan ? '编辑采购计划' : '新增采购计划' }}</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">计划名称 <span class="text-red-500">*</span></label>
              <Input v-model="planForm.planName" placeholder="请输入计划名称" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">计划类型</label>
              <Select v-model="planForm.planType">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">月度计划</SelectItem>
                  <SelectItem value="quarterly">季度计划</SelectItem>
                  <SelectItem value="temporary">临时计划</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="border-t pt-4">
            <div class="flex justify-between items-center mb-3">
              <h4 class="font-medium">计划商品明细</h4>
              <Button size="sm" variant="outline" @click="addPlanItem">
                <Plus class="w-4 h-4 mr-1" />
                添加商品
              </Button>
            </div>
            <div class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="border-b border-gray-200">
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600">商品名称</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-28">计划数量</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-20">单位</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-28">预估单价</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-24">紧急程度</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-20">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in planForm.items" :key="index" class="border-b border-gray-100">
                    <td class="py-2 px-3">
                      <Input v-model="item.productName" placeholder="商品名称" />
                    </td>
                    <td class="py-2 px-3">
                      <Input type="number" v-model.number="item.plannedQuantity" :min="0" />
                    </td>
                    <td class="py-2 px-3">
                      <Input v-model="item.unit" placeholder="单位" />
                    </td>
                    <td class="py-2 px-3">
                      <Input type="number" v-model.number="item.estimatedPrice" :min="0" />
                    </td>
                    <td class="py-2 px-3">
                      <Select v-model="item.urgency">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">高</SelectItem>
                          <SelectItem value="medium">中</SelectItem>
                          <SelectItem value="low">低</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td class="py-2 px-3">
                      <Button variant="ghost" size="icon" class="h-8 w-8 text-red-500 hover:text-red-700" @click="removePlanItem(index)">
                        <Trash2 class="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-if="planForm.items.length === 0" class="text-center py-8 text-gray-500">
              暂无商品，请点击"添加商品"按钮
            </div>
          </div>

          <div class="border-t pt-4">
            <label class="text-sm font-medium text-gray-700">备注</label>
            <textarea 
              v-model="planForm.remark"
              class="w-full min-h-[80px] px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mt-2"
              placeholder="请输入备注"
            ></textarea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="detailVisible">
      <DialogContent class="max-w-4xl">
        <DialogHeader>
          <DialogTitle>计划详情</DialogTitle>
        </DialogHeader>
        
        <div v-if="currentPlan" class="space-y-4">
          <div class="grid grid-cols-3 gap-4">
            <div class="space-y-2">
              <div class="text-sm text-gray-500">计划编号</div>
              <div class="font-medium">{{ currentPlan.planNo }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">计划名称</div>
              <div class="font-medium">{{ currentPlan.planName }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">计划类型</div>
              <Badge variant="outline">{{ getPlanTypeLabel(currentPlan.planType) }}</Badge>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">计划金额</div>
              <div class="font-medium text-red-600">¥{{ currentPlan.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">状态</div>
              <Badge :class="getStatusClass(currentPlan.status)">{{ getStatusLabel(currentPlan.status) }}</Badge>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">执行进度</div>
              <div class="flex items-center gap-2">
                <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    class="h-full rounded-full transition-all" 
                    :class="getCompletionRate(currentPlan) === 100 ? 'bg-green-500' : 'bg-blue-500'"
                    :style="{ width: `${getCompletionRate(currentPlan)}%` }"
                  ></div>
                </div>
                <span class="text-sm text-gray-600">{{ getCompletionRate(currentPlan) }}%</span>
              </div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">创建人</div>
              <div class="font-medium">{{ currentPlan.createdBy }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">创建时间</div>
              <div class="font-medium">{{ currentPlan.createdAt }}</div>
            </div>
            <div class="space-y-2">
              <div class="text-sm text-gray-500">审批人</div>
              <div class="font-medium">{{ currentPlan.approvedBy || '-' }}</div>
            </div>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-medium mb-3">计划商品明细</h4>
            <div class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="border-b border-gray-200">
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600">商品名称</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-24">计划数量</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-24">已采购数量</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-20">单位</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-24">预估单价</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-24">实际单价</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600">供应商</th>
                    <th class="py-2 px-3 text-left text-sm font-medium text-gray-600 w-20">紧急程度</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in currentPlan.items" :key="item.id" class="border-b border-gray-100">
                    <td class="py-2 px-3 text-sm text-gray-700">{{ item.productName }}</td>
                    <td class="py-2 px-3 text-sm text-gray-700">{{ item.plannedQuantity }}</td>
                    <td class="py-2 px-3 text-sm font-medium" :class="item.purchasedQuantity >= item.plannedQuantity ? 'text-green-600' : 'text-blue-600'">{{ item.purchasedQuantity }}</td>
                    <td class="py-2 px-3 text-sm text-gray-700">{{ item.unit }}</td>
                    <td class="py-2 px-3 text-sm text-gray-700">¥{{ item.estimatedPrice }}</td>
                    <td class="py-2 px-3 text-sm" :class="item.actualPrice && item.actualPrice > item.estimatedPrice ? 'text-red-600 font-medium' : 'text-gray-700'">{{ item.actualPrice ? `¥${item.actualPrice}` : '-' }}</td>
                    <td class="py-2 px-3 text-sm text-gray-700">{{ item.supplierName || '-' }}</td>
                    <td class="py-2 px-3">
                      <Badge :class="getUrgencyClass(item.urgency)">{{ getUrgencyLabel(item.urgency) }}</Badge>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-if="currentPlan.remark" class="border-t pt-4">
            <div class="text-sm text-gray-500 mb-1">备注</div>
            <div class="text-sm text-gray-700">{{ currentPlan.remark }}</div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="detailVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.purchase-plan {
  padding: 0;
}
</style>
