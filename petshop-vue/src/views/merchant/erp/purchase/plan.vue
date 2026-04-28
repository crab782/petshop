<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import {
  ElCard, ElTable, ElTableColumn, ElTag, ElButton, ElInput, ElSelect, ElOption,
  ElDialog, ElForm, ElFormItem, ElMessage, ElMessageBox, ElPagination, ElDatePicker,
  ElDescriptions, ElDescriptionsItem, ElProgress, ElRow, ElCol, ElStatistic
} from 'element-plus'
import { Search, Plus, View, Edit, Delete, TrendCharts, Money, Goods } from '@element-plus/icons-vue'
import { usePagination } from '@/composables/usePagination'
import { useForm } from '@/composables/useForm'

interface PurchasePlan {
  id: number
  planNo: string
  planAmount: number
  budget: number
  status: 'draft' | 'approved' | 'executing' | 'completed' | 'cancelled'
  items: PlanItem[]
  startDate: string
  endDate: string
  remark?: string
  createdAt: string
  approvedAt?: string
  executedAmount?: number
}

interface PlanItem {
  id: number
  productId: number
  productName: string
  plannedQuantity: number
  purchasedQuantity: number
  unitPrice: number
  subtotal: number
}

interface PlanForm {
  planAmount: number
  budget: number
  startDate: string
  endDate: string
  items: PlanItem[]
  remark: string
}

const plans = ref<PurchasePlan[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentPlan = ref<PurchasePlan | null>(null)
const searchKeyword = ref('')
const searchStatus = ref<string>('')
const searchDateRange = ref<[Date, Date] | null>(null)

const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10)

const initialFormData: PlanForm = {
  planAmount: 0,
  budget: 0,
  startDate: '',
  endDate: '',
  items: [{ id: 0, productId: 0, productName: '', plannedQuantity: 0, purchasedQuantity: 0, unitPrice: 0, subtotal: 0 }],
  remark: ''
}

const { formData, errors, setFieldValue, validate, handleSubmit, reset } = useForm<PlanForm>(initialFormData)

const isEdit = ref(false)

const loadPlans = async () => {
  plans.value = [
    {
      id: 1,
      planNo: 'PP202401001',
      planAmount: 50000,
      budget: 55000,
      status: 'executing',
      startDate: '2024-01-01',
      endDate: '2024-01-31',
      remark: '1 月份采购计划',
      createdAt: '2023-12-25 10:00',
      approvedAt: '2023-12-28 14:30',
      executedAmount: 38500,
      items: [
        { id: 1, productId: 1, productName: '猫粮系列', plannedQuantity: 200, purchasedQuantity: 150, unitPrice: 120, subtotal: 24000 },
        { id: 2, productId: 2, productName: '狗粮系列', plannedQuantity: 150, purchasedQuantity: 100, unitPrice: 100, subtotal: 15000 },
        { id: 3, productId: 3, productName: '宠物零食', plannedQuantity: 100, purchasedQuantity: 80, unitPrice: 50, subtotal: 5000 },
        { id: 4, productId: 4, productName: '宠物用品', plannedQuantity: 80, purchasedQuantity: 50, unitPrice: 75, subtotal: 6000 }
      ]
    },
    {
      id: 2,
      planNo: 'PP202402001',
      planAmount: 60000,
      budget: 65000,
      status: 'approved',
      startDate: '2024-02-01',
      endDate: '2024-02-29',
      remark: '2 月份采购计划（春节备货）',
      createdAt: '2024-01-20 09:30',
      approvedAt: '2024-01-25 16:00',
      executedAmount: 0,
      items: [
        { id: 5, productId: 1, productName: '猫粮系列', plannedQuantity: 250, purchasedQuantity: 0, unitPrice: 120, subtotal: 30000 },
        { id: 6, productId: 2, productName: '狗粮系列', plannedQuantity: 180, purchasedQuantity: 0, unitPrice: 100, subtotal: 18000 },
        { id: 7, productId: 5, productName: '宠物玩具', plannedQuantity: 120, purchasedQuantity: 0, unitPrice: 40, subtotal: 4800 },
        { id: 8, productId: 6, productName: '宠物清洁用品', plannedQuantity: 100, purchasedQuantity: 0, unitPrice: 72, subtotal: 7200 }
      ]
    },
    {
      id: 3,
      planNo: 'PP202312001',
      planAmount: 45000,
      budget: 48000,
      status: 'completed',
      startDate: '2023-12-01',
      endDate: '2023-12-31',
      remark: '12 月份采购计划',
      createdAt: '2023-11-25 11:00',
      approvedAt: '2023-11-28 10:00',
      executedAmount: 46200,
      items: [
        { id: 9, productId: 1, productName: '猫粮系列', plannedQuantity: 180, purchasedQuantity: 180, unitPrice: 120, subtotal: 21600 },
        { id: 10, productId: 2, productName: '狗粮系列', plannedQuantity: 140, purchasedQuantity: 150, unitPrice: 100, subtotal: 14000 },
        { id: 11, productId: 7, productName: '宠物服装', plannedQuantity: 100, purchasedQuantity: 100, unitPrice: 56, subtotal: 5600 },
        { id: 12, productId: 8, productName: '宠物窝垫', plannedQuantity: 80, purchasedQuantity: 90, unitPrice: 55.56, subtotal: 5000 }
      ]
    },
    {
      id: 4,
      planNo: 'PP202403001',
      planAmount: 55000,
      budget: 58000,
      status: 'draft',
      startDate: '2024-03-01',
      endDate: '2024-03-31',
      remark: '3 月份采购计划（春季新品）',
      createdAt: '2024-01-28 15:30',
      items: [
        { id: 13, productId: 1, productName: '猫粮系列', plannedQuantity: 220, purchasedQuantity: 0, unitPrice: 120, subtotal: 26400 },
        { id: 14, productId: 2, productName: '狗粮系列', plannedQuantity: 160, purchasedQuantity: 0, unitPrice: 100, subtotal: 16000 },
        { id: 15, productId: 9, productName: '宠物春季服装', plannedQuantity: 100, purchasedQuantity: 0, unitPrice: 65, subtotal: 6500 },
        { id: 16, productId: 10, productName: '宠物外出用品', plannedQuantity: 80, purchasedQuantity: 0, unitPrice: 76.25, subtotal: 6100 }
      ]
    },
    {
      id: 5,
      planNo: 'PP202311001',
      planAmount: 40000,
      budget: 42000,
      status: 'completed',
      startDate: '2023-11-01',
      endDate: '2023-11-30',
      remark: '11 月份采购计划',
      createdAt: '2023-10-25 10:00',
      approvedAt: '2023-10-28 14:00',
      executedAmount: 39800,
      items: [
        { id: 17, productId: 1, productName: '猫粮系列', plannedQuantity: 160, purchasedQuantity: 160, unitPrice: 120, subtotal: 19200 },
        { id: 18, productId: 2, productName: '狗粮系列', plannedQuantity: 130, purchasedQuantity: 130, unitPrice: 100, subtotal: 13000 },
        { id: 19, productId: 11, productName: '宠物保暖用品', plannedQuantity: 90, purchasedQuantity: 95, unitPrice: 80, subtotal: 7600 }
      ]
    },
    {
      id: 6,
      planNo: 'PP202401002',
      planAmount: 35000,
      budget: 38000,
      status: 'cancelled',
      startDate: '2024-01-15',
      endDate: '2024-01-31',
      remark: '临时采购计划（已取消）',
      createdAt: '2024-01-10 09:00',
      items: [
        { id: 20, productId: 1, productName: '猫粮系列', plannedQuantity: 150, purchasedQuantity: 0, unitPrice: 120, subtotal: 18000 },
        { id: 21, productId: 2, productName: '狗粮系列', plannedQuantity: 100, purchasedQuantity: 0, unitPrice: 100, subtotal: 10000 },
        { id: 22, productId: 3, productName: '宠物零食', plannedQuantity: 80, purchasedQuantity: 0, unitPrice: 87.5, subtotal: 7000 }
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
      plan.remark?.includes(searchKeyword.value)
    
    const matchStatus = !searchStatus.value || plan.status === searchStatus.value
    
    let matchDate = true
    if (searchDateRange.value) {
      const planDate = new Date(plan.startDate)
      matchDate = planDate >= searchDateRange.value[0] && planDate <= searchDateRange.value[1]
    }
    
    return matchKeyword && matchStatus && matchDate
  })
  setTotal(filteredPlans.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchStatus.value = ''
  searchDateRange.value = null
  handleSearch()
}

const handleAdd = () => {
  isEdit.value = false
  const now = new Date()
  const endDate = new Date()
  endDate.setMonth(endDate.getMonth() + 1)
  reset({
    ...initialFormData,
    startDate: now.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0]
  })
  dialogVisible.value = true
}

const handleEdit = (row: PurchasePlan) => {
  if (row.status !== 'draft') {
    ElMessage.warning('只有草稿状态的计划才能编辑')
    return
  }
  isEdit.value = true
  currentPlan.value = row
  reset({
    planAmount: row.planAmount,
    budget: row.budget,
    startDate: row.startDate,
    endDate: row.endDate,
    items: JSON.parse(JSON.stringify(row.items)),
    remark: row.remark || ''
  })
  dialogVisible.value = true
}

const handleView = (row: PurchasePlan) => {
  currentPlan.value = row
  detailVisible.value = true
}

const handleDelete = (row: PurchasePlan) => {
  if (row.status !== 'draft') {
    ElMessage.warning('只有草稿状态的计划才能删除')
    return
  }
  ElMessageBox.confirm(
    `确定要删除计划"${row.planNo}"吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    const index = plans.value.findIndex(p => p.id === row.id)
    if (index !== -1) {
      plans.value.splice(index, 1)
      handleSearch()
      ElMessage.success('删除成功')
    }
  }).catch(() => {})
}

const handleSubmitPlan = async () => {
  const rules: Record<keyof PlanForm, (value: any) => string | null> = {
    planAmount: (v) => !v || v <= 0 ? '请输入计划金额' : null,
    budget: (v) => !v || v <= 0 ? '请输入预算金额' : null,
    startDate: (v) => !v ? '请选择开始日期' : null,
    endDate: (v) => !v ? '请选择结束日期' : v <= formData.startDate ? '结束日期必须晚于开始日期' : null,
    items: (v) => !v || v.length === 0 ? '请至少添加一个商品' : null,
    remark: () => null
  }

  if (!validate(rules)) {
    return
  }

  await handleSubmit(async (data) => {
    if (isEdit.value && currentPlan.value) {
      Object.assign(currentPlan.value, {
        ...data,
        planAmount: data.items.reduce((sum, item) => sum + item.subtotal, 0)
      })
      ElMessage.success('更新成功')
    } else {
      const newPlan: PurchasePlan = {
        id: Date.now(),
        planNo: `PP${new Date().toISOString().replace(/[-]/g, '').slice(0, 10)}`,
        ...data,
        status: 'draft',
        createdAt: new Date().toLocaleString('zh-CN'),
        executedAmount: 0
      }
      plans.value.unshift(newPlan)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    handleSearch()
  })
}

const handleApprove = (row: PurchasePlan) => {
  ElMessageBox.confirm(
    `确定要批准计划"${row.planNo}"吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info',
    }
  ).then(() => {
    row.status = 'approved'
    row.approvedAt = new Date().toLocaleString('zh-CN')
    ElMessage.success('批准成功')
    handleSearch()
  }).catch(() => {})
}

const handleExecute = (row: PurchasePlan) => {
  if (row.status !== 'approved') {
    ElMessage.warning('只有已批准的计划才能执行')
    return
  }
  ElMessageBox.confirm(
    `确定要开始执行计划"${row.planNo}"吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info',
    }
  ).then(() => {
    row.status = 'executing'
    ElMessage.success('计划已开始执行')
    handleSearch()
  }).catch(() => {})
}

const handleComplete = (row: PurchasePlan) => {
  if (row.status !== 'executing') {
    ElMessage.warning('只有执行中的计划才能完成')
    return
  }
  ElMessageBox.confirm(
    `确定要完成计划"${row.planNo}"吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info',
    }
  ).then(() => {
    row.status = 'completed'
    ElMessage.success('计划已完成')
    handleSearch()
  }).catch(() => {})
}

const handleCancel = (row: PurchasePlan) => {
  if (['completed', 'cancelled'].includes(row.status)) {
    ElMessage.warning('已完成或已取消的计划不能取消')
    return
  }
  ElMessageBox.confirm(
    `确定要取消计划"${row.planNo}"吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    row.status = 'cancelled'
    ElMessage.success('取消成功')
    handleSearch()
  }).catch(() => {})
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    draft: '草稿',
    approved: '已批准',
    executing: '执行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return labels[status] || status
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    draft: 'info',
    approved: 'primary',
    executing: 'warning',
    completed: 'success',
    cancelled: 'danger'
  }
  return types[status] || 'info'
}

const getExecutionRate = (plan: PurchasePlan) => {
  if (!plan.planAmount || plan.planAmount === 0) return 0
  return Math.round(((plan.executedAmount || 0) / plan.planAmount) * 100)
}

const addProduct = () => {
  formData.items.push({ id: 0, productId: 0, productName: '', plannedQuantity: 0, purchasedQuantity: 0, unitPrice: 0, subtotal: 0 })
}

const removeProduct = (index: number) => {
  formData.items.splice(index, 1)
}

const updateItemSubtotal = (index: number) => {
  const item = formData.items[index]
  item.subtotal = item.plannedQuantity * item.unitPrice
}

const paginatedData = ref<PurchasePlan[]>([])

const totalPlanAmount = computed(() => {
  return filteredPlans.value
    .filter(p => p.status === 'executing' || p.status === 'approved')
    .reduce((sum, p) => sum + p.planAmount, 0)
})

const totalExecutedAmount = computed(() => {
  return filteredPlans.value
    .filter(p => p.status === 'executing' || p.status === 'approved')
    .reduce((sum, p) => sum + (p.executedAmount || 0), 0)
})

onMounted(() => {
  loadPlans()
  handleSearch()
})

watch([page, pageSize], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredPlans.value.slice(start, end)
}, { immediate: true })
</script>

<template>
  <div class="purchase-plan">
    <el-row :gutter="16" class="stats-row">
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon plan-icon">
            <el-icon><Document /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">执行中/已批准计划金额</div>
            <el-statistic 
              :value="totalPlanAmount" 
              :precision="2"
              prefix="¥"
            />
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon executed-icon">
            <el-icon><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">已执行金额</div>
            <el-statistic 
              :value="totalExecutedAmount" 
              :precision="2"
              prefix="¥"
            />
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon rate-icon">
            <el-icon><TrendCharts /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">计划执行率</div>
            <el-statistic 
              :value="totalPlanAmount > 0 ? (totalExecutedAmount / totalPlanAmount * 100) : 0" 
              :precision="2"
              suffix="%"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="mt-4">
      <template #header>
        <div class="card-header">
          <span class="card-title">采购计划管理</span>
          <el-button type="primary" :icon="Plus" @click="handleAdd">
            制定采购计划
          </el-button>
        </div>
      </template>

      <el-form :inline="true" class="search-form">
        <el-form-item label="关键字">
          <el-input
            v-model="searchKeyword"
            placeholder="计划号/备注"
            clearable
            style="width: 220px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchStatus" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="草稿" value="draft" />
            <el-option label="已批准" value="approved" />
            <el-option label="执行中" value="executing" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="paginatedData" v-loading="!plans.length" style="width: 100%">
        <el-table-column prop="planNo" label="计划号" width="140" />
        <el-table-column label="计划金额" width="120">
          <template #default="{ row }">
            <span class="amount-text">¥{{ row.planAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="预算" width="120">
          <template #default="{ row }">
            ¥{{ row.budget.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
          </template>
        </el-table-column>
        <el-table-column label="执行进度" width="180">
          <template #default="{ row }">
            <div class="progress-cell">
              <el-progress 
                :percentage="getExecutionRate(row)" 
                :status="row.status === 'completed' ? 'success' : undefined"
                :stroke-width="18"
              >
                <template #default="{ percentage }">
                  <span class="progress-text">{{ percentage }}%</span>
                  <span class="progress-amount">¥{{ (row.executedAmount || 0).toLocaleString() }}</span>
                </template>
              </el-progress>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startDate" label="开始日期" width="120" />
        <el-table-column prop="endDate" label="结束日期" width="120" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="View" @click="handleView(row)">
              详情
            </el-button>
            <el-button
              v-if="row.status === 'draft'"
              type="success"
              link
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'draft'"
              type="success"
              link
              @click="handleApprove(row)"
            >
              批准
            </el-button>
            <el-button
              v-if="row.status === 'approved'"
              type="warning"
              link
              @click="handleExecute(row)"
            >
              执行
            </el-button>
            <el-button
              v-if="row.status === 'executing'"
              type="success"
              link
              @click="handleComplete(row)"
            >
              完成
            </el-button>
            <el-button
              v-if="['draft', 'approved', 'executing'].includes(row.status)"
              type="danger"
              link
              @click="handleCancel(row)"
            >
              取消
            </el-button>
            <el-button
              v-if="row.status === 'draft'"
              type="danger"
              link
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑采购计划' : '制定采购计划'" width="900px">
      <el-form :model="formData" label-width="120px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="计划金额" required>
              <el-input-number
                v-model="formData.planAmount"
                :min="0"
                :precision="2"
                :step="1000"
                placeholder="请输入计划金额"
                style="width: 100%"
                disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预算金额" required>
              <el-input-number
                v-model="formData.budget"
                :min="0"
                :precision="2"
                :step="1000"
                placeholder="请输入预算金额"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="开始日期" required>
              <el-date-picker
                v-model="formData.startDate"
                type="date"
                placeholder="选择开始日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期" required>
              <el-date-picker
                v-model="formData.endDate"
                type="date"
                placeholder="选择结束日期"
                style="width: 100%"
                :disabled-date="(date) => date.getTime() < new Date(formData.startDate).getTime()"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="商品列表" required>
          <el-table :data="formData.items" style="width: 100%">
            <el-table-column label="商品名称" min-width="200">
              <template #default="{ $index }">
                <el-input v-model="formData.items[$index].productName" placeholder="商品名称" />
              </template>
            </el-table-column>
            <el-table-column label="计划数量" width="120">
              <template #default="{ $index }">
                <el-input-number
                  v-model="formData.items[$index].plannedQuantity"
                  :min="0"
                  @change="updateItemSubtotal($index)"
                />
              </template>
            </el-table-column>
            <el-table-column label="单价" width="120">
              <template #default="{ $index }">
                <el-input-number
                  v-model="formData.items[$index].unitPrice"
                  :min="0"
                  :precision="2"
                  @change="updateItemSubtotal($index)"
                />
              </template>
            </el-table-column>
            <el-table-column label="小计" width="120">
              <template #default="{ $index }">
                <span class="subtotal-text">
                  ¥{{ formData.items[$index].subtotal.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="{ $index }">
                <el-button
                  v-if="$index === 0"
                  type="primary"
                  :icon="Plus"
                  circle
                  @click="addProduct"
                />
                <el-button
                  v-else
                  type="danger"
                  :icon="Delete"
                  circle
                  @click="removeProduct($index)"
                />
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitPlan">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="采购计划详情" width="900px">
      <el-descriptions v-if="currentPlan" :column="2" border>
        <el-descriptions-item label="计划号">{{ currentPlan.planNo }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentPlan.status)" size="small">
            {{ getStatusLabel(currentPlan.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="计划金额">
          <span class="amount-text">¥{{ currentPlan.planAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="预算金额">¥{{ currentPlan.budget.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</el-descriptions-item>
        <el-descriptions-item label="已执行金额">¥{{ (currentPlan.executedAmount || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</el-descriptions-item>
        <el-descriptions-item label="执行率">
          <el-progress :percentage="getExecutionRate(currentPlan)" :stroke-width="18" />
        </el-descriptions-item>
        <el-descriptions-item label="开始日期">{{ currentPlan.startDate }}</el-descriptions-item>
        <el-descriptions-item label="结束日期">{{ currentPlan.endDate }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentPlan.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="批准时间">{{ currentPlan.approvedAt || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentPlan.remark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>商品明细</el-divider>
      <el-table v-if="currentPlan" :data="currentPlan.items" style="width: 100%">
        <el-table-column prop="productName" label="商品名称" min-width="200" />
        <el-table-column label="单价" width="100">
          <template #default="{ row }">
            ¥{{ row.unitPrice.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
          </template>
        </el-table-column>
        <el-table-column label="计划数量" width="100">
          <template #default="{ row }">
            {{ row.plannedQuantity }}
          </template>
        </el-table-column>
        <el-table-column label="已采购数量" width="100">
          <template #default="{ row }">
            {{ row.purchasedQuantity }}
          </template>
        </el-table-column>
        <el-table-column label="小计" width="120">
          <template #default="{ row }">
            ¥{{ row.subtotal.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.purchase-plan {
  padding: 0;
}

.stats-row {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px;
  height: 100%;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon .el-icon {
  font-size: 32px;
  color: #fff;
}

.plan-icon {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.executed-icon {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.rate-icon {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-content :deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.mt-4 {
  margin-top: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.search-form {
  margin-bottom: 16px;
}

.pagination {
  margin-top: 16px;
  justify-content: flex-end;
}

.amount-text {
  color: #f56c6c;
  font-weight: 600;
  font-size: 15px;
}

.subtotal-text {
  color: #67c23a;
  font-weight: 600;
}

.progress-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-text {
  font-weight: 600;
  margin-right: 8px;
}

.progress-amount {
  font-size: 12px;
  color: #909399;
}
</style>
