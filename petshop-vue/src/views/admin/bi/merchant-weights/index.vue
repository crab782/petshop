<template>
  <div class="merchant-weights">
    <el-card class="header-card">
      <div class="header-content">
        <div class="title-section">
          <h2>商家权重管理</h2>
        </div>
        <div class="action-section">
          <el-button type="primary" @click="openBatchAdjustDialog">
            批量调整
          </el-button>
        </div>
      </div>
    </el-card>

    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="商家名称">
          <el-input
            v-model="filterForm.merchantName"
            placeholder="请输入商家名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleFilter"
          />
        </el-form-item>
        
        <el-form-item label="状态">
          <el-select
            v-model="filterForm.status"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option label="正常" value="normal" />
            <el-option label="降级" value="demoted" />
            <el-option label="冻结" value="frozen" />
          </el-select>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleFilter">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="resetFilter">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table
        :data="weightList"
        v-loading="loading"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="merchantName" label="商家名称" min-width="180" />
        <el-table-column prop="weightScore" label="权重分数" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getScoreTag(row.weightScore)" size="small">
              {{ row.weightScore }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="searchWeight" label="搜索权重" width="120" align="center">
          <template #default="{ row }">
            <span :class="{ 'highlight': row.searchWeight > 1.5 }">
              {{ row.searchWeight.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="recommendWeight" label="推荐权重" width="120" align="center">
          <template #default="{ row }">
            <span :class="{ 'highlight': row.recommendWeight > 1.5 }">
              {{ row.recommendWeight.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastAdjustTime" label="最后调整时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.lastAdjustTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewHistory(row)">
              历史
            </el-button>
            <el-button link type="primary" @click="openAdjustDialog(row)">
              调整
            </el-button>
            <el-button link type="danger" @click="freezeMerchant(row)">
              {{ row.status === 'frozen' ? '解冻' : '冻结' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchWeights"
        @current-change="fetchWeights"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog
      v-model="adjustDialogVisible"
      :title="`调整商家权重 - ${selectedMerchant.merchantName}`"
      width="600px"
    >
      <el-form
        ref="adjustFormRef"
        :model="adjustForm"
        :rules="adjustFormRules"
        label-width="120px"
      >
        <el-form-item label="权重分数" prop="weightScore">
          <el-slider
            v-model="adjustForm.weightScore"
            :min="0"
            :max="100"
            :step="1"
            show-input
            :marks="{
              0: '最低',
              30: '低',
              60: '中',
              80: '高',
              100: '最高'
            }"
          />
        </el-form-item>
        
        <el-form-item label="搜索权重" prop="searchWeight">
          <el-input-number
            v-model="adjustForm.searchWeight"
            :min="0.1"
            :max="5"
            :step="0.1"
            :precision="2"
            style="width: 200px"
          />
          <span class="form-tip">范围：0.1 - 5.0，默认 1.0</span>
        </el-form-item>
        
        <el-form-item label="推荐权重" prop="recommendWeight">
          <el-input-number
            v-model="adjustForm.recommendWeight"
            :min="0.1"
            :max="5"
            :step="0.1"
            :precision="2"
            style="width: 200px"
          />
          <span class="form-tip">范围：0.1 - 5.0，默认 1.0</span>
        </el-form-item>
        
        <el-form-item label="调整原因" prop="reason">
          <el-input
            v-model="adjustForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入调整原因"
          />
        </el-form-item>
        
        <el-form-item label="生效时间">
          <el-radio-group v-model="adjustForm.effectiveTime">
            <el-radio label="immediate">立即生效</el-radio>
            <el-radio label="scheduled">定时生效</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item v-if="adjustForm.effectiveTime === 'scheduled'" label="生效时间">
          <el-date-picker
            v-model="adjustForm.scheduledTime"
            type="datetime"
            placeholder="选择生效时间"
            style="width: 200px"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="adjustDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAdjustment" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="historyDialogVisible" title="权重调整历史" width="800px">
      <el-table :data="historyList" stripe border>
        <el-table-column prop="adjustTime" label="调整时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.adjustTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="operatorName" label="操作人" width="120" />
        <el-table-column prop="beforeScore" label="调整前分数" width="100" align="center" />
        <el-table-column prop="afterScore" label="调整后分数" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getScoreTag(row.afterScore)" size="small">
              {{ row.afterScore }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="beforeSearchWeight" label="搜索权重变化" width="120" align="center">
          <template #default="{ row }">
            <span :class="{ 'up': row.afterSearchWeight > row.beforeSearchWeight }">
              {{ row.beforeSearchWeight.toFixed(2) }} → {{ row.afterSearchWeight.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="reason" label="调整原因" min-width="200" />
      </el-table>
    </el-dialog>

    <el-dialog v-model="batchAdjustDialogVisible" title="批量调整权重" width="600px">
      <el-form :model="batchAdjustForm" label-width="120px">
        <el-form-item label="调整类型">
          <el-radio-group v-model="batchAdjustForm.type">
            <el-radio label="increase">提升</el-radio>
            <el-radio label="decrease">降低</el-radio>
            <el-radio label="custom">自定义</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="调整幅度" v-if="batchAdjustForm.type !== 'custom'">
          <el-select v-model="batchAdjustForm.percentage" style="width: 200px">
            <el-option label="10%" :value="10" />
            <el-option label="20%" :value="20" />
            <el-option label="30%" :value="30" />
            <el-option label="50%" :value="50" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="目标分数" v-if="batchAdjustForm.type === 'custom'">
          <el-slider
            v-model="batchAdjustForm.targetScore"
            :min="0"
            :max="100"
            :step="1"
            show-input
          />
        </el-form-item>
        
        <el-form-item label="调整原因">
          <el-input
            v-model="batchAdjustForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入批量调整原因"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="batchAdjustDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitBatchAdjustment" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from 'element-plus/es/components'
import type { FormInstance, FormRules } from 'element-plus'

interface MerchantWeight {
  id: number
  merchantName: string
  weightScore: number
  searchWeight: number
  recommendWeight: number
  status: string
  lastAdjustTime: string
}

interface FilterForm {
  merchantName: string
  status: string
}

interface Pagination {
  page: number
  pageSize: number
  total: number
}

interface AdjustForm {
  weightScore: number
  searchWeight: number
  recommendWeight: number
  reason: string
  effectiveTime: string
  scheduledTime: Date | null
}

interface BatchAdjustForm {
  type: string
  percentage: number
  targetScore: number
  reason: string
}

interface HistoryItem {
  adjustTime: string
  operatorName: string
  beforeScore: number
  afterScore: number
  beforeSearchWeight: number
  afterSearchWeight: number
  reason: string
}

const loading = ref(false)
const submitting = ref(false)
const weightList = ref<MerchantWeight[]>([])
const adjustFormRef = ref<FormInstance>()
const historyDialogVisible = ref(false)
const adjustDialogVisible = ref(false)
const batchAdjustDialogVisible = ref(false)
const selectedMerchant = reactive<MerchantWeight>({
  id: 0,
  merchantName: '',
  weightScore: 0,
  searchWeight: 0,
  recommendWeight: 0,
  status: '',
  lastAdjustTime: ''
})
const historyList = ref<HistoryItem[]>([])

const filterForm = reactive<FilterForm>({
  merchantName: '',
  status: ''
})

const pagination = reactive<Pagination>({
  page: 1,
  pageSize: 20,
  total: 0
})

const adjustForm = reactive<AdjustForm>({
  weightScore: 50,
  searchWeight: 1.0,
  recommendWeight: 1.0,
  reason: '',
  effectiveTime: 'immediate',
  scheduledTime: null
})

const batchAdjustForm = reactive<BatchAdjustForm>({
  type: 'increase',
  percentage: 10,
  targetScore: 50,
  reason: ''
})

const adjustFormRules: FormRules = {
  weightScore: [
    { required: true, message: '请输入权重分数', trigger: 'blur' }
  ],
  searchWeight: [
    { required: true, message: '请输入搜索权重', trigger: 'blur' }
  ],
  recommendWeight: [
    { required: true, message: '请输入推荐权重', trigger: 'blur' }
  ],
  reason: [
    { required: true, message: '请输入调整原因', trigger: 'blur' }
  ]
}

const getScoreTag = (score: number) => {
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  if (score >= 30) return 'orange'
  return 'danger'
}

const getStatusTag = (status: string) => {
  const tagMap: Record<string, any> = {
    normal: 'success',
    demoted: 'warning',
    frozen: 'danger'
  }
  return tagMap[status] || 'info'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    normal: '正常',
    demoted: '降级',
    frozen: '冻结'
  }
  return textMap[status] || status
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const generateMockData = (): MerchantWeight[] => {
  const statuses = ['normal', 'normal', 'normal', 'demoted', 'frozen']
  const merchants = ['宠物医院 A', '宠物店 B', '美容中心 C', '寄养中心 D', '训练中心 E']
  
  return Array.from({ length: pagination.pageSize }, (_, i) => {
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    return {
      id: (pagination.page - 1) * pagination.pageSize + i + 1,
      merchantName: merchants[i % merchants.length] + Math.floor(Math.random() * 100),
      weightScore: Math.floor(Math.random() * 100),
      searchWeight: +(Math.random() * 3 + 0.5).toFixed(2),
      recommendWeight: +(Math.random() * 3 + 0.5).toFixed(2),
      status: status,
      lastAdjustTime: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)).toISOString()
    }
  })
}

const fetchWeights = async () => {
  loading.value = true
  try {
    const mockData = generateMockData()
    weightList.value = mockData
    pagination.total = 100
  } catch (error) {
    ElMessage.error('加载权重列表失败')
  } finally {
    loading.value = false
  }
}

const handleFilter = () => {
  pagination.page = 1
  fetchWeights()
}

const resetFilter = () => {
  filterForm.merchantName = ''
  filterForm.status = ''
  pagination.page = 1
  fetchWeights()
}

const openAdjustDialog = (row: MerchantWeight) => {
  selectedMerchant.id = row.id
  selectedMerchant.merchantName = row.merchantName
  selectedMerchant.weightScore = row.weightScore
  selectedMerchant.searchWeight = row.searchWeight
  selectedMerchant.recommendWeight = row.recommendWeight
  selectedMerchant.status = row.status
  selectedMerchant.lastAdjustTime = row.lastAdjustTime
  
  adjustForm.weightScore = row.weightScore
  adjustForm.searchWeight = row.searchWeight
  adjustForm.recommendWeight = row.recommendWeight
  adjustForm.reason = ''
  adjustForm.effectiveTime = 'immediate'
  adjustForm.scheduledTime = null
  
  adjustDialogVisible.value = true
}

const openBatchAdjustDialog = () => {
  batchAdjustDialogVisible.value = true
}

const submitAdjustment = async () => {
  if (!adjustFormRef.value) return
  
  await adjustFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitting.value = true
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      ElMessage.success('权重调整成功')
      adjustDialogVisible.value = false
      fetchWeights()
    } catch (error) {
      ElMessage.error('权重调整失败')
    } finally {
      submitting.value = false
    }
  })
}

const submitBatchAdjustment = async () => {
  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('批量调整成功')
    batchAdjustDialogVisible.value = false
    fetchWeights()
  } catch (error) {
    ElMessage.error('批量调整失败')
  } finally {
    submitting.value = false
  }
}

const viewHistory = async (row: MerchantWeight) => {
  selectedMerchant.id = row.id
  selectedMerchant.merchantName = row.merchantName
  
  historyList.value = Array.from({ length: 10 }, (_, i) => ({
    adjustTime: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000).toISOString(),
    operatorName: `管理员${Math.floor(Math.random() * 10) + 1}`,
    beforeScore: Math.floor(Math.random() * 100),
    afterScore: Math.floor(Math.random() * 100),
    beforeSearchWeight: +(Math.random() * 3).toFixed(2),
    afterSearchWeight: +(Math.random() * 3).toFixed(2),
    reason: '定期调整'
  }))
  
  historyDialogVisible.value = true
}

const freezeMerchant = async (row: MerchantWeight) => {
  const action = row.status === 'frozen' ? '解冻' : '冻结'
  
  try {
    await ElMessageBox.confirm(
      `确定要${action}该商家吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success(`${action}成功`)
    fetchWeights()
  } catch (error) {
  }
}

onMounted(() => {
  fetchWeights()
})
</script>

<style scoped lang="scss">
.merchant-weights {
  padding: 20px;
  
  .header-card {
    margin-bottom: 20px;
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .title-section {
        h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
        }
      }
    }
  }
  
  .filter-card {
    margin-bottom: 20px;
  }
  
  .table-card {
    .highlight {
      color: #f56c6c;
      font-weight: 500;
    }
    
    .up {
      color: #67c23a;
    }
    
    .form-tip {
      margin-left: 12px;
      color: #999;
      font-size: 13px;
    }
  }
}
</style>
