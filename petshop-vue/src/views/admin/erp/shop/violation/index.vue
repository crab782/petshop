<script setup lang="ts">
defineOptions({
  name: 'ShopViolation'
})

import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getShopViolationList, handleShopViolation, type ShopViolation } from '@/api/erp/shop-violation'
import { Warning, View, Edit, Search } from '@element-plus/icons-vue'

const loading = ref(false)
const violations = ref<ShopViolation[]>([])
const detailDialogVisible = ref(false)
const handleDialogVisible = ref(false)
const appealDialogVisible = ref(false)
const selectedViolation = ref<ShopViolation | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ShopViolation[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 违规类型筛选
const violationTypeFilter = ref('')

// 违规等级筛选
const violationLevelFilter = ref('')

// 状态筛选
const statusFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

// 处理表单
const handleForm = ref({
  penaltyType: '',
  penaltyAmount: undefined as number | undefined,
  penaltyPoints: 0,
  remark: ''
})

// 统计数据
const statsCards = ref([
  { title: '总违规数', value: 0, count: 0, icon: 'fa fa-exclamation-triangle', iconColor: 'danger' },
  { title: '轻微违规', value: 0, count: 0, icon: 'fa fa-info-circle', iconColor: 'info' },
  { title: '一般违规', value: 0, count: 0, icon: 'fa fa-exclamation-circle', iconColor: 'warning' },
  { title: '严重违规', value: 0, count: 0, icon: 'fa fa-times-circle', iconColor: 'danger' }
])

const fetchViolationList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (violationTypeFilter.value) {
      params.violationType = violationTypeFilter.value
    }
    
    if (violationLevelFilter.value) {
      params.violationLevel = violationLevelFilter.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getShopViolationList(params)
    violations.value = res.data || []
    total.value = res.total || 0
    
    updateStatsCards()
  } catch {
    ElMessage.error('获取店铺违规列表失败')
  } finally {
    loading.value = false
  }
}

const updateStatsCards = () => {
  const total = violations.value.length
  const minor = violations.value.filter(v => v.violationLevel === 'minor').length
  const moderate = violations.value.filter(v => v.violationLevel === 'moderate').length
  const serious = violations.value.filter(v => v.violationLevel === 'serious' || v.violationLevel === 'critical').length
  
  statsCards.value[0].value = total
  statsCards.value[1].value = minor
  statsCards.value[2].value = moderate
  statsCards.value[3].value = serious
}

const handleSearch = () => {
  currentPage.value = 1
  fetchViolationList()
}

const handleReset = () => {
  searchKeyword.value = ''
  violationTypeFilter.value = ''
  violationLevelFilter.value = ''
  statusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchViolationList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchViolationList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchViolationList()
}

const handleSelectionChange = (rows: ShopViolation[]) => {
  selectedRows.value = rows
}

const handleViewDetail = (row: ShopViolation) => {
  selectedViolation.value = row
  detailDialogVisible.value = true
}

const handleViolation = (row: ShopViolation) => {
  selectedViolation.value = row
  handleForm.value = {
    penaltyType: '',
    penaltyAmount: undefined,
    penaltyPoints: 0,
    remark: ''
  }
  handleDialogVisible.value = true
}

const handleViewAppeal = (row: ShopViolation) => {
  selectedViolation.value = row
  appealDialogVisible.value = true
}

const handleSaveHandle = async () => {
  if (!selectedViolation.value) return
  
  if (!handleForm.value.penaltyType) {
    ElMessage.warning('请选择处罚类型')
    return
  }
  
  try {
    await ElMessageBox.confirm('确认保存处理结果？', '确认提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await handleShopViolation(selectedViolation.value.id, handleForm.value)
    ElMessage.success('处理成功')
    handleDialogVisible.value = false
    fetchViolationList()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

// 等级标签颜色
const getLevelTagType = (level: string) => {
  switch (level) {
    case 'minor':
      return 'info'
    case 'moderate':
      return 'warning'
    case 'serious':
      return 'danger'
    case 'critical':
      return 'danger'
    default:
      return 'info'
  }
}

// 等级文本转换
const getLevelText = (level: string) => {
  switch (level) {
    case 'minor':
      return '轻微'
    case 'moderate':
      return '一般'
    case 'serious':
      return '严重'
    case 'critical':
      return '危急'
    default:
      return level
  }
}

// 状态标签颜色
const getStatusTagType = (status: string) => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'processing':
      return 'primary'
    case 'completed':
      return 'success'
    case 'appealed':
      return 'info'
    default:
      return 'info'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待处理'
    case 'processing':
      return '处理中'
    case 'completed':
      return '已完成'
    case 'appealed':
      return '已申诉'
    default:
      return status
  }
}

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchViolationList()
})
</script>

<template>
  <div class="violation-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>店铺管理</el-breadcrumb-item>
      <el-breadcrumb-item>店铺违规</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 统计卡片 -->
    <div class="stats-section">
      <el-row :gutter="16">
        <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="(stat, index) in statsCards" :key="index">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" :class="`bg-${stat.iconColor}/20`">
                <i :class="`${stat.icon} text-${stat.iconColor} text-2xl`"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stat.value }}</div>
                <div class="stat-title">{{ stat.title }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 搜索栏 -->
    <el-card shadow="hover" class="search-card">
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索店铺名称或违规描述"
          :prefix-icon="Search"
          clearable
          style="max-width: 300px"
          @keyup.enter="handleSearch"
        />
        
        <el-select
          v-model="violationTypeFilter"
          placeholder="违规类型"
          clearable
          style="max-width: 150px"
        >
          <el-option label="虚假宣传" value="false_advertising" />
          <el-option label="售假" value="counterfeit" />
          <el-option label="服务违规" value="service_violation" />
          <el-option label="价格违规" value="price_violation" />
          <el-option label="其他" value="other" />
        </el-select>

        <el-select
          v-model="violationLevelFilter"
          placeholder="违规等级"
          clearable
          style="max-width: 120px"
        >
          <el-option label="轻微" value="minor" />
          <el-option label="一般" value="moderate" />
          <el-option label="严重" value="serious" />
          <el-option label="危急" value="critical" />
        </el-select>

        <el-select
          v-model="statusFilter"
          placeholder="状态"
          clearable
          style="max-width: 120px"
        >
          <el-option label="待处理" value="pending" />
          <el-option label="处理中" value="processing" />
          <el-option label="已完成" value="completed" />
          <el-option label="已申诉" value="appealed" />
        </el-select>

        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="max-width: 240px"
        />

        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Search" @click="handleReset">重置</el-button>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">店铺违规列表</span>
          <el-button type="primary" @click="fetchViolationList" :loading="loading">
            刷新列表
          </el-button>
        </div>
      </template>

      <el-table
        :data="violations"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="违规 ID" width="80" />
        <el-table-column prop="shopName" label="店铺名称" min-width="150" />
        <el-table-column prop="violationType" label="违规类型" width="120" />
        <el-table-column prop="violationLevel" label="等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelTagType(row.violationLevel)" size="small">
              {{ getLevelText(row.violationLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="violationDescription" label="违规描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              查看
            </el-button>
            <el-button
              v-if="row.status === 'pending' || row.status === 'processing'"
              type="warning"
              size="small"
              :icon="Edit"
              @click="handleViolation(row)"
            >
              处理
            </el-button>
            <el-button
              v-if="row.status === 'appealed'"
              type="success"
              size="small"
              @click="handleViewAppeal(row)"
            >
              查看申诉
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-if="total > 0"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
        style="margin-top: 20px; justify-content: flex-end;"
      />

      <el-empty v-if="!loading && violations.length === 0" description="暂无店铺违规记录" />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="违规详情" width="700px">
      <div v-if="selectedViolation" class="violation-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="违规 ID">{{ selectedViolation.id }}</el-descriptions-item>
          <el-descriptions-item label="店铺名称">{{ selectedViolation.shopName }}</el-descriptions-item>
          <el-descriptions-item label="违规类型">{{ selectedViolation.violationType }}</el-descriptions-item>
          <el-descriptions-item label="违规等级">
            <el-tag :type="getLevelTagType(selectedViolation.violationLevel)">
              {{ getLevelText(selectedViolation.violationLevel) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="处罚类型">{{ selectedViolation.penaltyType || '-' }}</el-descriptions-item>
          <el-descriptions-item label="处罚金额">
            {{ selectedViolation.penaltyAmount ? `¥${selectedViolation.penaltyAmount}` : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="扣分">{{ selectedViolation.penaltyPoints }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(selectedViolation.status)">
              {{ getStatusText(selectedViolation.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="违规描述" :span="2">{{ selectedViolation.violationDescription }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedViolation.handleTime" label="处理时间" :span="2">{{ selectedViolation.handleTime }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedViolation.handlerName" label="处理人" :span="2">{{ selectedViolation.handlerName }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedViolation.handleRemark" label="处理备注" :span="2">{{ selectedViolation.handleRemark }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedViolation.appealReason" label="申诉原因" :span="2">{{ selectedViolation.appealReason }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedViolation.appealTime" label="申诉时间" :span="2">{{ selectedViolation.appealTime }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedViolation.appealResult" label="申诉结果" :span="2">{{ selectedViolation.appealResult }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedViolation.evidence && selectedViolation.evidence.length > 0" class="evidence-section">
          <h4>证据材料</h4>
          <div class="evidence-images">
            <el-image
              v-for="(img, index) in selectedViolation.evidence"
              :key="index"
              :src="img"
              :preview-src-list="selectedViolation.evidence"
              fit="contain"
              style="width: 150px; height: 150px; margin-right: 10px; margin-bottom: 10px;"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 处理违规对话框 -->
    <el-dialog v-model="handleDialogVisible" title="处理违规" width="600px">
      <div v-if="selectedViolation" class="handle-content">
        <el-alert
          title="违规信息"
          type="warning"
          show-icon
          style="margin-bottom: 20px"
        >
          <p><strong>店铺：</strong>{{ selectedViolation.shopName }}</p>
          <p><strong>违规类型：</strong>{{ selectedViolation.violationType }}</p>
          <p><strong>违规等级：</strong>
            <el-tag :type="getLevelTagType(selectedViolation.violationLevel)" size="small">
              {{ getLevelText(selectedViolation.violationLevel) }}
            </el-tag>
          </p>
          <p><strong>违规描述：</strong>{{ selectedViolation.violationDescription }}</p>
        </el-alert>

        <el-form :model="handleForm" label-width="120px">
          <el-form-item label="处罚类型" required>
            <el-select v-model="handleForm.penaltyType" placeholder="请选择处罚类型" style="width: 100%">
              <el-option label="警告" value="warning" />
              <el-option label="罚款" value="fine" />
              <el-option label="扣分" value="point_deduction" />
              <el-option label="停业整顿" value="suspension" />
              <el-option label="关闭店铺" value="closure" />
            </el-select>
          </el-form-item>
          <el-form-item label="处罚金额">
            <el-input-number
              v-model="handleForm.penaltyAmount"
              :min="0"
              :precision="2"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="扣分" required>
            <el-input-number
              v-model="handleForm.penaltyPoints"
              :min="0"
              :max="100"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="处理备注">
            <el-input
              v-model="handleForm.remark"
              type="textarea"
              :rows="3"
              placeholder="请输入处理备注"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="loading" @click="handleSaveHandle">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看申诉对话框 -->
    <el-dialog v-model="appealDialogVisible" title="查看申诉" width="600px">
      <div v-if="selectedViolation" class="appeal-content">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="店铺名称">{{ selectedViolation.shopName }}</el-descriptions-item>
          <el-descriptions-item label="违规类型">{{ selectedViolation.violationType }}</el-descriptions-item>
          <el-descriptions-item label="申诉原因">{{ selectedViolation.appealReason || '-' }}</el-descriptions-item>
          <el-descriptions-item label="申诉时间">{{ selectedViolation.appealTime || '-' }}</el-descriptions-item>
          <el-descriptions-item label="申诉结果">
            <el-tag :type="selectedViolation.appealResult === 'approved' ? 'success' : 'danger'">
              {{ selectedViolation.appealResult === 'approved' ? '申诉通过' : '申诉拒绝' }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="appealDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.violation-page {
  padding: 0;
}

.stats-section {
  margin-top: 20px;
  margin-bottom: 20px;
}

.stat-card {
  margin-bottom: 16px;
  border-radius: 8px;
  overflow: hidden;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  line-height: 1;
}

.stat-title {
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}

.search-card {
  margin-bottom: 20px;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.violation-detail {
  padding: 10px 0;
}

.evidence-section {
  margin-top: 20px;
}

.evidence-section h4 {
  margin-bottom: 10px;
  font-size: 14px;
  color: #606266;
}

.evidence-images {
  display: flex;
  flex-wrap: wrap;
}

.handle-content {
  padding: 10px 0;
}

.appeal-content {
  padding: 10px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
