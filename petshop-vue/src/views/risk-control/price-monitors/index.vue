<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface PriceMonitor {
  id: number
  productId: number
  productName: string
  productImage?: string
  currentPrice: number
  basePrice: number
  deviationRate: number
  abnormalLevel: string
  isFlashSale: boolean
  status: string
  merchantName: string
  createdAt: string
}

const loading = ref(false)
const dialogVisible = ref(false)
const currentMonitor = ref<PriceMonitor | null>(null)
const handleReason = ref('')

const searchForm = reactive({
  productName: '',
  merchantName: '',
  abnormalLevel: '',
  isFlashSale: null as boolean | null
})

const pagination = reactive({
  page: 0,
  pageSize: 10,
  total: 0
})

const tableData = ref<PriceMonitor[]>([])
const stats = ref({
  total: 0,
  flashSale: 0,
  abnormal: 0,
  processed: 0
})

const abnormalLevelOptions = [
  { value: 'normal', label: '正常' },
  { value: 'slight', label: '轻微' },
  { value: 'moderate', label: '中度' },
  { value: 'severe', label: '严重' },
  { value: 'critical', label: '危急' }
]

const statusOptions = [
  { value: 'pending', label: '待处理' },
  { value: 'approved', label: '已批准' },
  { value: 'adjusted', label: '已调整' },
  { value: 'removed', label: '已移除' }
]

const fetchPriceMonitors = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: pagination.page.toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.productName && { productName: searchForm.productName }),
      ...(searchForm.merchantName && { merchantName: searchForm.merchantName }),
      ...(searchForm.abnormalLevel && { abnormalLevel: searchForm.abnormalLevel }),
      ...(searchForm.isFlashSale !== null && { isFlashSale: searchForm.isFlashSale.toString() })
    })
    
    const response = await fetch(`/api/risk-control/price-monitors?${params}`)
    if (!response.ok) throw new Error('获取价格监控列表失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    ElMessage.error('获取价格监控列表失败')
    console.error('Error fetching price monitors:', error)
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  try {
    const response = await fetch('/api/risk-control/price-monitors/stats')
    if (!response.ok) throw new Error('获取统计数据失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      stats.value = data.data
    }
  } catch (error) {
    console.error('Error fetching stats:', error)
  }
}

const handleSearch = () => {
  pagination.page = 0
  fetchPriceMonitors()
}

const handleReset = () => {
  searchForm.productName = ''
  searchForm.merchantName = ''
  searchForm.abnormalLevel = ''
  searchForm.isFlashSale = null
  pagination.page = 0
  fetchPriceMonitors()
}

const handleViewDetail = (row: PriceMonitor) => {
  currentMonitor.value = row
  handleReason.value = ''
  dialogVisible.value = true
}

const handleApprove = async () => {
  if (!currentMonitor.value) return
  
  try {
    const response = await fetch(`/api/risk-control/price-monitors/${currentMonitor.value.id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: handleReason.value })
    })
    
    if (!response.ok) throw new Error('批准失败')
    
    ElMessage.success('已批准')
    dialogVisible.value = false
    fetchPriceMonitors()
    fetchStats()
  } catch (error) {
    ElMessage.error('批准失败')
    console.error('Error approving:', error)
  }
}

const handleAdjust = async () => {
  if (!currentMonitor.value) return
  
  if (!handleReason.value.trim()) {
    ElMessage.warning('请输入调整说明')
    return
  }
  
  try {
    const response = await fetch(`/api/risk-control/price-monitors/${currentMonitor.value.id}/adjust`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: handleReason.value })
    })
    
    if (!response.ok) throw new Error('调整失败')
    
    ElMessage.success('已调整')
    dialogVisible.value = false
    fetchPriceMonitors()
    fetchStats()
  } catch (error) {
    ElMessage.error('调整失败')
    console.error('Error adjusting:', error)
  }
}

const handleRemove = async () => {
  if (!currentMonitor.value) return
  
  if (!handleReason.value.trim()) {
    ElMessage.warning('请输入移除原因')
    return
  }
  
  ElMessageBox.confirm('确定要移除该价格监控记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await fetch(`/api/risk-control/price-monitors/${currentMonitor.value!.id}/remove`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: handleReason.value })
      })
      
      if (!response.ok) throw new Error('移除失败')
      
      ElMessage.success('已移除')
      dialogVisible.value = false
      fetchPriceMonitors()
      fetchStats()
    } catch (error) {
      ElMessage.error('移除失败')
      console.error('Error removing:', error)
    }
  })
}

const handlePageChange = (page: number) => {
  pagination.page = page - 1
  fetchPriceMonitors()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 0
  fetchPriceMonitors()
}

const getAbnormalLevelType = (level: string) => {
  const typeMap: Record<string, string> = {
    'normal': 'info',
    'slight': 'success',
    'moderate': 'warning',
    'severe': 'danger',
    'critical': 'danger'
  }
  return typeMap[level] || 'info'
}

const getAbnormalLevelLabel = (level: string) => {
  const option = abnormalLevelOptions.find(opt => opt.value === level)
  return option?.label || level
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'pending': 'warning',
    'approved': 'success',
    'adjusted': 'primary',
    'removed': 'info'
  }
  return typeMap[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getDeviationColor = (rate: number) => {
  if (Math.abs(rate) >= 50) return '#F56C6C'
  if (Math.abs(rate) >= 30) return '#E6A23C'
  if (Math.abs(rate) >= 10) return '#909399'
  return '#67C23A'
}

onMounted(() => {
  fetchPriceMonitors()
  fetchStats()
})
</script>

<template>
  <div class="price-monitors-page">
    <div class="stats-section">
      <el-row :gutter="16">
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-blue-500/20">
                <i class="fa fa-chart-line text-blue-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.total }}</div>
                <div class="stat-label">总监控数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-red-500/20">
                <i class="fa fa-bolt text-red-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.flashSale }}</div>
                <div class="stat-label">1 元秒杀</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-orange-500/20">
                <i class="fa fa-exclamation-triangle text-orange-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.abnormal }}</div>
                <div class="stat-label">价格异常</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-green-500/20">
                <i class="fa fa-check-circle text-green-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.processed }}</div>
                <div class="stat-label">已处理</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <h2 class="page-title">价格监控</h2>
        </div>
      </template>

      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="商品名称">
            <el-input 
              v-model="searchForm.productName" 
              placeholder="请输入商品名称" 
              clearable
              style="width: 180px"
            />
          </el-form-item>
          <el-form-item label="商家名称">
            <el-input 
              v-model="searchForm.merchantName" 
              placeholder="请输入商家名称" 
              clearable
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="异常级别">
            <el-select v-model="searchForm.abnormalLevel" placeholder="请选择级别" clearable style="width: 120px">
              <el-option
                v-for="option in abnormalLevelOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="1 元秒杀">
            <el-select v-model="searchForm.isFlashSale" placeholder="全部" clearable style="width: 120px">
              <el-option label="是" :value="true" />
              <el-option label="否" :value="false" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <i class="fa fa-search"></i> 搜索
            </el-button>
            <el-button @click="handleReset">
              <i class="fa fa-redo"></i> 重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="table-container" v-loading="loading">
        <el-table :data="tableData" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column label="商品" width="120">
            <template #default="{ row }">
              <div class="product-info">
                <el-image
                  v-if="row.productImage"
                  :src="row.productImage"
                  fit="cover"
                  style="width: 50px; height: 50px; margin-right: 8px"
                />
                <div class="product-name">{{ row.productName }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="merchantName" label="商家" width="120" />
          <el-table-column label="价格" width="150">
            <template #default="{ row }">
              <div class="price-info">
                <div class="current-price" :style="{ color: getDeviationColor(row.deviationRate) }">
                  ¥{{ row.currentPrice.toFixed(2) }}
                </div>
                <div class="base-price">基准：¥{{ row.basePrice.toFixed(2) }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="deviationRate" label="偏差率" width="100">
            <template #default="{ row }">
              <span :style="{ color: getDeviationColor(row.deviationRate), fontWeight: 'bold' }">
                {{ row.deviationRate > 0 ? '+' : '' }}{{ row.deviationRate }}%
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="abnormalLevel" label="异常级别" width="100">
            <template #default="{ row }">
              <el-tag :type="getAbnormalLevelType(row.abnormalLevel)" size="small">
                {{ getAbnormalLevelLabel(row.abnormalLevel) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="1 元秒杀" width="80">
            <template #default="{ row }">
              <el-tag v-if="row.isFlashSale" type="danger" size="small" effect="dark">
                秒杀
              </el-tag>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="发现时间" width="160" />
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="handleViewDetail(row)">
                <i class="fa fa-eye"></i> 详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </el-card>

    <el-dialog 
      v-model="dialogVisible" 
      title="价格异常详情" 
      width="600px"
    >
      <div v-if="currentMonitor" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="商品名称">
            {{ currentMonitor.productName }}
          </el-descriptions-item>
          <el-descriptions-item label="商家名称">
            {{ currentMonitor.merchantName }}
          </el-descriptions-item>
          <el-descriptions-item label="当前价格">
            <span :style="{ color: getDeviationColor(currentMonitor.deviationRate), fontWeight: 'bold' }">
              ¥{{ currentMonitor.currentPrice.toFixed(2) }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="基准价格">
            ¥{{ currentMonitor.basePrice.toFixed(2) }}
          </el-descriptions-item>
          <el-descriptions-item label="偏差率">
            <span :style="{ color: getDeviationColor(currentMonitor.deviationRate) }">
              {{ currentMonitor.deviationRate > 0 ? '+' : '' }}{{ currentMonitor.deviationRate }}%
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="异常级别">
            <el-tag :type="getAbnormalLevelType(currentMonitor.abnormalLevel)" size="small">
              {{ getAbnormalLevelLabel(currentMonitor.abnormalLevel) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="是否秒杀">
            <el-tag v-if="currentMonitor.isFlashSale" type="danger" size="small">是</el-tag>
            <span v-else>否</span>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentMonitor.status)" size="small">
              {{ getStatusLabel(currentMonitor.status) }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-form label-width="100px" style="margin-top: 20px">
          <el-form-item label="处理说明">
            <el-input
              v-model="handleReason"
              type="textarea"
              :rows="4"
              placeholder="请输入处理说明"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button 
          v-if="currentMonitor?.status === 'pending'"
          type="success" 
          @click="handleApprove"
        >
          <i class="fa fa-check"></i> 批准
        </el-button>
        <el-button 
          v-if="currentMonitor?.status === 'pending'"
          type="primary" 
          @click="handleAdjust"
        >
          <i class="fa fa-edit"></i> 调整
        </el-button>
        <el-button 
          v-if="currentMonitor?.status === 'pending'"
          type="danger" 
          @click="handleRemove"
        >
          <i class="fa fa-trash"></i> 移除
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.price-monitors-page {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.stats-section {
  margin-bottom: 8px;
}

.stat-card {
  border-radius: 8px;
  overflow: hidden;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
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
  font-size: 28px;
  font-weight: bold;
  color: #333333;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #999999;
  margin-top: 4px;
}

.table-card {
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.search-form {
  margin-bottom: 20px;
}

.table-container {
  margin-top: 20px;
}

.product-info {
  display: flex;
  align-items: center;
}

.product-name {
  font-size: 14px;
  color: #333333;
}

.price-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.current-price {
  font-size: 15px;
  font-weight: bold;
}

.base-price {
  font-size: 12px;
  color: #999999;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.detail-content {
  max-height: 500px;
  overflow-y: auto;
}
</style>
