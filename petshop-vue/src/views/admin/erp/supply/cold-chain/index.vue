<template>
  <div class="cold-chain-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>冷链监控</span>
          <el-button type="primary" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出报表
          </el-button>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <el-statistic title="在途冷链订单" :value="statistics.inTransit">
            <template #prefix>
              <el-icon><Van /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="温度正常订单" :value="statistics.normal">
            <template #prefix>
              <el-icon><CircleCheck /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="温度异常订单" :value="statistics.abnormal" value-style="color: #f56c6c">
            <template #prefix>
              <el-icon><Warning /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="平均温度" :value="statistics.avgTemp" precision="1" suffix="°C">
            <template #prefix>
              <el-icon><Odometer /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>

      <!-- 搜索栏 -->
      <el-form :model="searchForm" :inline="true" class="mb-4">
        <el-form-item label="订单编号">
          <el-input v-model="searchForm.orderNo" placeholder="请输入订单编号" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="物流商">
          <el-select v-model="searchForm.logisticsProvider" placeholder="请选择物流商" clearable style="width: 200px">
            <el-option label="顺丰冷运" value="sf_cold" />
            <el-option label="京东冷链" value="jd_cold" />
            <el-option label="中通冷链" value="zt_cold" />
          </el-select>
        </el-form-item>
        <el-form-item label="温度状态">
          <el-select v-model="searchForm.tempStatus" placeholder="请选择状态" clearable style="width: 150px">
            <el-option label="正常" value="normal" />
            <el-option label="异常" value="abnormal" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column prop="logisticsProvider" label="物流商" width="150" />
        <el-table-column prop="trackingNo" label="运单号" width="180" />
        <el-table-column prop="currentTemp" label="当前温度" width="100" align="center">
          <template #default="{ row }">
            <span :class="row.currentTemp >= 2 && row.currentTemp <= 8 ? 'text-success' : 'text-danger'">
              {{ row.currentTemp }}°C
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="targetTempRange" label="目标温度范围" width="150" align="center">
          <template #default="{ row }">
            {{ row.targetTempRange }}
          </template>
        </el-table-column>
        <el-table-column prop="tempStatus" label="温度状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.tempStatus === 'normal'" type="success">正常</el-tag>
            <el-tag v-else type="danger">异常</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="启运时间" width="160" />
        <el-table-column prop="estimatedArrival" label="预计到达" width="160" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button link type="danger" size="small" @click="handleViewTempChart(row)">
              温度曲线
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchData"
        @current-change="fetchData"
        class="mt-4"
      />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="dialogVisible" title="冷链订单详情" width="900px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单编号">{{ currentOrder.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="运单号">{{ currentOrder.trackingNo }}</el-descriptions-item>
        <el-descriptions-item label="物流商">{{ currentOrder.logisticsProvider }}</el-descriptions-item>
        <el-descriptions-item label="温度状态">
          <el-tag v-if="currentOrder.tempStatus === 'normal'" type="success">正常</el-tag>
          <el-tag v-else type="danger">异常</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="当前温度">{{ currentOrder.currentTemp }}°C</el-descriptions-item>
        <el-descriptions-item label="目标温度范围">{{ currentOrder.targetTempRange }}</el-descriptions-item>
        <el-descriptions-item label="启运时间">{{ currentOrder.startTime }}</el-descriptions-item>
        <el-descriptions-item label="预计到达">{{ currentOrder.estimatedArrival }}</el-descriptions-item>
        <el-descriptions-item label="发货地址" :span="2">{{ currentOrder.fromAddress }}</el-descriptions-item>
        <el-descriptions-item label="收货地址" :span="2">{{ currentOrder.toAddress }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>温度记录</el-divider>
      <el-table :data="currentOrder.tempRecords" border style="margin-top: 10px">
        <el-table-column prop="recordTime" label="记录时间" width="180" />
        <el-table-column prop="temperature" label="温度" width="100" align="center">
          <template #default="{ row }">
            <span :class="row.temperature >= 2 && row.temperature <= 8 ? 'text-success' : 'text-danger'">
              {{ row.temperature }}°C
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="位置" min-width="200" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'normal'" type="success" size="small">正常</el-tag>
            <el-tag v-else type="danger" size="small">异常</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 温度曲线对话框 -->
    <el-dialog v-model="chartDialogVisible" title="温度变化曲线" width="1000px">
      <div ref="chartRef" style="height: 400px; width: 100%"></div>
      <template #footer>
        <el-button @click="chartDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Van,
  CircleCheck,
  Warning,
  Odometer,
  Search,
  Refresh,
  Download
} from '@element-plus/icons-vue'
import { getColdChainMonitorList } from '@/api/erp/cold-chain'

// 统计
const statistics = ref({
  inTransit: 0,
  normal: 0,
  abnormal: 0,
  avgTemp: 4.5
})

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  logisticsProvider: '',
  tempStatus: '',
  dateRange: []
})

// 表格数据
const tableData = ref([])
const loading = ref(false)

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 对话框
const dialogVisible = ref(false)
const chartDialogVisible = ref(false)
const currentOrder = ref({
  orderNo: '',
  trackingNo: '',
  logisticsProvider: '',
  tempStatus: '',
  currentTemp: 0,
  targetTempRange: '',
  startTime: '',
  estimatedArrival: '',
  fromAddress: '',
  toAddress: '',
  tempRecords: []
})

const chartRef = ref(null)

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getColdChainMonitorList(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      // 更新统计数据
      statistics.value.inTransit = res.data.total
      statistics.value.normal = res.data.records.filter((item: any) => item.tempStatus === 'normal').length
      statistics.value.abnormal = res.data.records.filter((item: any) => item.tempStatus === 'abnormal').length
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

// 重置
const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.logisticsProvider = ''
  searchForm.tempStatus = ''
  searchForm.dateRange = []
  handleSearch()
}

// 查看详情
const handleViewDetail = (row: any) => {
  currentOrder.value = { ...row }
  dialogVisible.value = true
}

// 查看温度曲线
const handleViewTempChart = (row: any) => {
  currentOrder.value = { ...row }
  chartDialogVisible.value = true
  // TODO: 初始化 ECharts 温度曲线图
}

// 导出报表
const handleExport = () => {
  ElMessage.info('导出报表功能待实现')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.cold-chain-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.text-success {
  color: #67c23a;
  font-weight: bold;
}

.text-danger {
  color: #f56c6c;
  font-weight: bold;
}

.mb-4 {
  margin-bottom: 16px;
}

.mt-4 {
  margin-top: 16px;
}
</style>
