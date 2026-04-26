<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ElCard, ElButton, ElTable, ElTableColumn, ElMessage, ElTag, ElEmpty,
  ElDialog, ElForm, ElFormItem, ElInput, ElSelect, ElOption, ElDatePicker,
  ElRadioGroup, ElRadio, ElDescriptions, ElDescriptionsItem, ElRow, ElCol,
  ElSlider
} from 'element-plus'
import {
  Search, Plus, Edit, Delete, PieChart, TrendCharts, Download, CircleClose
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'

interface CostItem {
  id: number
  type: 'purchase' | 'operation' | 'labor' | 'other'
  name: string
  amount: number
  date: string
  relatedBusiness?: string
  status: 'active' | 'inactive'
  notes?: string
}

interface CostTrend {
  month: string
  amount: number
}

const loading = ref(false)
const dialogVisible = ref(false)
const editMode = ref(false)
const currentCost = ref<CostItem | null>(null)

const searchForm = ref({
  type: '',
  startDate: '',
  endDate: '',
  keyword: ''
})

const costData = ref<CostItem[]>([])
const costTrendData = ref<CostTrend[]>([])

const typeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'purchase', label: '采购成本' },
  { value: 'operation', label: '运营成本' },
  { value: 'labor', label: '人力成本' },
  { value: 'other', label: '其他成本' }
]

const costTypeMap: Record<string, string> = {
  purchase: '采购成本',
  operation: '运营成本',
  labor: '人力成本',
  other: '其他成本'
}

const typeTagType = (type: string) => {
  const map: Record<string, any> = {
    purchase: '',
    operation: 'success',
    labor: 'warning',
    other: 'info'
  }
  return map[type] || 'info'
}

const form = ref({
  type: 'purchase' as string,
  name: '',
  amount: null as number | null,
  date: dayjs().format('YYYY-MM-DD'),
  relatedBusiness: '',
  notes: ''
})

const rules = {
  type: [{ required: true, message: '请选择成本类型', trigger: 'change' }],
  name: [{ required: true, message: '请输入成本名称', trigger: 'blur' }],
  amount: [
    { required: true, message: '请输入金额', trigger: 'blur' },
    { type: 'number', min: 0, message: '金额必须大于 0', trigger: 'blur' }
  ],
  date: [{ required: true, message: '请选择日期', trigger: 'change' }]
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    costData.value = [
      { id: 1, type: 'purchase', name: '宠物食品采购', amount: 15000, date: '2026-04-20', relatedBusiness: '商品采购', status: 'active' },
      { id: 2, type: 'purchase', name: '医疗用品采购', amount: 8500, date: '2026-04-18', relatedBusiness: '服务采购', status: 'active' },
      { id: 3, type: 'operation', name: '店铺租金', amount: 5000, date: '2026-04-01', relatedBusiness: '运营成本', status: 'active' },
      { id: 4, type: 'operation', name: '水电费', amount: 1200, date: '2026-04-05', relatedBusiness: '公用事业', status: 'active' },
      { id: 5, type: 'labor', name: '员工工资', amount: 12000, date: '2026-04-25', relatedBusiness: '人力支出', status: 'active' },
      { id: 6, type: 'labor', name: '社保公积金', amount: 3500, date: '2026-04-25', relatedBusiness: '人力支出', status: 'active' },
      { id: 7, type: 'other', name: '办公用品', amount: 800, date: '2026-04-15', relatedBusiness: '日常办公', status: 'active' },
      { id: 8, type: 'other', name: '推广费用', amount: 2000, date: '2026-04-10', relatedBusiness: '市场营销', status: 'active' }
    ]
    
    costTrendData.value = [
      { month: '1 月', amount: 42000 },
      { month: '2 月', amount: 38500 },
      { month: '3 月', amount: 41000 },
      { month: '4 月', amount: 39800 },
      { month: '5 月', amount: 43200 },
      { month: '6 月', amount: 44500 },
      { month: '7 月', amount: 46000 },
      { month: '8 月', amount: 45800 },
      { month: '9 月', amount: 47200 },
      { month: '10 月', amount: 48500 },
      { month: '11 月', amount: 46800 },
      { month: '12 月', amount: 49200 }
    ]
  } catch (error) {
    ElMessage.error('获取成本数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  ElMessage.success('搜索完成')
}

const handleReset = () => {
  searchForm.value = {
    type: '',
    startDate: '',
    endDate: '',
    keyword: ''
  }
  fetchData()
}

const handleAdd = () => {
  editMode.value = false
  currentCost.value = null
  form.value = {
    type: 'purchase',
    name: '',
    amount: null,
    date: dayjs().format('YYYY-MM-DD'),
    relatedBusiness: '',
    notes: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: CostItem) => {
  editMode.value = true
  currentCost.value = row
  form.value = {
    type: row.type,
    name: row.name,
    amount: row.amount,
    date: row.date,
    relatedBusiness: row.relatedBusiness || '',
    notes: row.notes || ''
  }
  dialogVisible.value = true
}

const handleDelete = async (row: CostItem) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 300))
    ElMessage.success('删除成功')
    fetchData()
  } catch (error) {
    ElMessage.error('删除失败')
  }
}

const handleSubmit = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success(editMode.value ? '更新成功' : '添加成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleExport = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    ElMessage.success('成本数据已导出')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const filteredData = computed(() => {
  let data = costData.value
  if (searchForm.value.type && searchForm.value.type !== 'all') {
    data = data.filter(item => item.type === searchForm.value.type)
  }
  if (searchForm.value.keyword) {
    data = data.filter(item => 
      item.name.toLowerCase().includes(searchForm.value.keyword.toLowerCase()) ||
      (item.relatedBusiness && item.relatedBusiness.toLowerCase().includes(searchForm.value.keyword.toLowerCase()))
    )
  }
  if (searchForm.value.startDate) {
    data = data.filter(item => item.date >= searchForm.value.startDate)
  }
  if (searchForm.value.endDate) {
    data = data.filter(item => item.date <= searchForm.value.endDate)
  }
  return data
})

const costStats = computed(() => {
  const data = filteredData.value
  const total = data.reduce((sum, item) => sum + item.amount, 0)
  const purchase = data.filter(item => item.type === 'purchase').reduce((sum, item) => sum + item.amount, 0)
  const operation = data.filter(item => item.type === 'operation').reduce((sum, item) => sum + item.amount, 0)
  const labor = data.filter(item => item.type === 'labor').reduce((sum, item) => sum + item.amount, 0)
  const other = data.filter(item => item.type === 'other').reduce((sum, item) => sum + item.amount, 0)
  
  return {
    total,
    purchase,
    operation,
    labor,
    other,
    purchasePercent: total > 0 ? Math.round((purchase / total) * 100) : 0,
    operationPercent: total > 0 ? Math.round((operation / total) * 100) : 0,
    laborPercent: total > 0 ? Math.round((labor / total) * 100) : 0,
    otherPercent: total > 0 ? Math.round((other / total) * 100) : 0
  }
})

const maxCost = computed(() => {
  if (costTrendData.value.length === 0) return 1
  return Math.max(...costTrendData.value.map(item => item.amount))
})

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="cost">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">成本核算</span>
          <div class="actions">
            <el-button type="success" :icon="Download" @click="handleExport">
              导出
            </el-button>
            <el-button type="primary" :icon="Plus" @click="handleAdd">
              录入成本
            </el-button>
          </div>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="filter-card">
      <el-form :model="searchForm" :inline="true">
        <el-form-item label="关键字">
          <el-input
            v-model="searchForm.keyword"
            placeholder="成本名称/关联业务"
            style="width: 200px"
            clearable
          />
        </el-form-item>
        <el-form-item label="成本类型">
          <el-select v-model="searchForm.type" placeholder="全部类型" style="width: 150px">
            <el-option
              v-for="opt in typeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="至">
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            搜索
          </el-button>
          <el-button :icon="CircleClose" @click="handleReset">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="16" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card total-card">
          <div class="stat-label">总成本</div>
          <div class="stat-value">¥{{ costStats.total.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card purchase-card">
          <div class="stat-label">采购成本</div>
          <div class="stat-value">¥{{ costStats.purchase.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
          <el-progress :percentage="costStats.purchasePercent" :stroke-width="6" color="#409eff" />
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card operation-card">
          <div class="stat-label">运营成本</div>
          <div class="stat-value">¥{{ costStats.operation.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
          <el-progress :percentage="costStats.operationPercent" :stroke-width="6" color="#67c23a" />
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card labor-card">
          <div class="stat-label">人力成本</div>
          <div class="stat-value">¥{{ costStats.labor.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
          <el-progress :percentage="costStats.laborPercent" :stroke-width="6" color="#e6a23c" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="16">
        <el-card shadow="hover" class="table-card">
          <template #header>
            <span class="card-title">成本列表</span>
          </template>
          <el-table
            :data="filteredData"
            v-loading="loading"
            style="width: 100%"
          >
            <el-table-column prop="date" label="发生日期" width="120" />
            <el-table-column label="成本类型" width="120">
              <template #default="{ row }">
                <el-tag :type="typeTagType(row.type)" size="small">
                  {{ costTypeMap[row.type] }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="成本名称" min-width="180" />
            <el-table-column prop="relatedBusiness" label="关联业务" min-width="150" />
            <el-table-column label="金额" width="140" align="right">
              <template #default="{ row }">
                <span class="amount">¥{{ row.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="row.status === 'active' ? 'success' : 'info'" size="small">
                  {{ row.status === 'active' ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link :icon="Edit" @click="handleEdit(row)">
                  编辑
                </el-button>
                <el-button type="danger" link :icon="Delete" @click="handleDelete(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="!filteredData.length" description="暂无成本记录" />
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><TrendCharts /></el-icon>
              成本趋势
            </span>
          </template>
          <div class="trend-chart">
            <div v-if="costTrendData.length > 0" class="chart-container">
              <div class="chart-bars">
                <div v-for="(item, index) in costTrendData" :key="index" class="bar-group">
                  <div class="bar-wrapper">
                    <div 
                      class="bar" 
                      :style="{ height: `${(item.amount / maxCost) * 150}px` }"
                      :title="`¥${item.amount.toLocaleString()}`"
                    ></div>
                  </div>
                  <div class="bar-label">{{ item.month }}</div>
                  <div class="bar-value">¥{{ (item.amount / 1000).toFixed(0) }}k</div>
                </div>
              </div>
            </div>
            <el-empty v-else description="暂无趋势数据" />
          </div>
        </el-card>

        <el-card shadow="hover" class="structure-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><PieChart /></el-icon>
              成本结构
            </span>
          </template>
          <div class="cost-structure">
            <div class="structure-item">
              <div class="structure-label">
                <span class="dot purchase-dot"></span>
                <span>采购成本</span>
              </div>
              <el-slider
                :model-value="costStats.purchasePercent"
                :format-tooltip="(val: number) => val + '%'"
                :disabled="true"
                :marks="{ 0: '0%', 100: '100%' }"
              />
              <div class="structure-value">¥{{ costStats.purchase.toLocaleString() }}</div>
            </div>
            <div class="structure-item">
              <div class="structure-label">
                <span class="dot operation-dot"></span>
                <span>运营成本</span>
              </div>
              <el-slider
                :model-value="costStats.operationPercent"
                :format-tooltip="(val: number) => val + '%'"
                :disabled="true"
              />
              <div class="structure-value">¥{{ costStats.operation.toLocaleString() }}</div>
            </div>
            <div class="structure-item">
              <div class="structure-label">
                <span class="dot labor-dot"></span>
                <span>人力成本</span>
              </div>
              <el-slider
                :model-value="costStats.laborPercent"
                :format-tooltip="(val: number) => val + '%'"
                :disabled="true"
              />
              <div class="structure-value">¥{{ costStats.labor.toLocaleString() }}</div>
            </div>
            <div class="structure-item">
              <div class="structure-label">
                <span class="dot other-dot"></span>
                <span>其他成本</span>
              </div>
              <el-slider
                :model-value="costStats.otherPercent"
                :format-tooltip="(val: number) => val + '%'"
                :disabled="true"
              />
              <div class="structure-value">¥{{ costStats.other.toLocaleString() }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog
      v-model="dialogVisible"
      :title="editMode ? '编辑成本' : '录入成本'"
      width="600px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="成本类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择成本类型" style="width: 100%">
            <el-option label="采购成本" value="purchase" />
            <el-option label="运营成本" value="operation" />
            <el-option label="人力成本" value="labor" />
            <el-option label="其他成本" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="成本名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入成本名称" />
        </el-form-item>
        <el-form-item label="金额" prop="amount">
          <el-input-number
            v-model="form.amount"
            :min="0"
            :precision="2"
            :step="100"
            placeholder="请输入金额"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="发生日期" prop="date">
          <el-date-picker
            v-model="form.date"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="关联业务">
          <el-input v-model="form.relatedBusiness" placeholder="请输入关联业务" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="form.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">
          {{ editMode ? '更新' : '确认' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.cost {
  padding: 0;
}

.title-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.actions {
  display: flex;
  gap: 10px;
}

.filter-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.stats-row {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 12px;
  text-align: center;
  padding: 20px 0;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 12px;
}

.stat-value {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}

.total-card .stat-value {
  color: #f56c6c;
}

.purchase-card .stat-value {
  color: #409eff;
}

.operation-card .stat-value {
  color: #67c23a;
}

.labor-card .stat-value {
  color: #e6a23c;
}

.content-row {
  margin-bottom: 16px;
}

.table-card,
.chart-card,
.structure-card {
  border-radius: 12px;
  height: 100%;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.title-icon {
  color: #409eff;
}

.amount {
  font-weight: 600;
  color: #303133;
}

.trend-chart {
  min-height: 200px;
}

.chart-container {
  padding: 10px 0;
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 190px;
  padding-top: 20px;
}

.bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  max-width: 50px;
}

.bar-wrapper {
  width: 100%;
  display: flex;
  justify-content: center;
}

.bar {
  width: 24px;
  height: 100px;
  border-radius: 4px 4px 0 0;
  background: linear-gradient(180deg, #f56c6c 0%, #f78989 100%);
  transition: height 0.3s ease;
  min-height: 4px;
}

.bar-label {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.bar-value {
  font-size: 11px;
  color: #606266;
  margin-top: 4px;
}

.cost-structure {
  padding: 10px 0;
}

.structure-item {
  margin-bottom: 20px;
}

.structure-item:last-child {
  margin-bottom: 0;
}

.structure-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 13px;
  color: #606266;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.purchase-dot {
  background: #409eff;
}

.operation-dot {
  background: #67c23a;
}

.labor-dot {
  background: #e6a23c;
}

.other-dot {
  background: #909399;
}

.structure-value {
  text-align: right;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  margin-top: 4px;
}

:deep(.el-slider) {
  margin: 0;
}

:deep(.el-slider__marks-text) {
  font-size: 10px;
}
</style>
