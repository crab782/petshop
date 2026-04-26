<template>
  <div class="commission-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>佣金结算管理</span>
          <el-button type="primary" @click="handleGenerateSettlement">
            <el-icon><DocumentAdd /></el-icon>
            生成结算单
          </el-button>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <el-statistic title="待结算金额" :value="statistics.pendingAmount" :precision="2" prefix="¥">
            <template #prefix>
              <el-icon><Wallet /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="本月已结算" :value="statistics.settledAmount" :precision="2" prefix="¥">
            <template #prefix>
              <el-icon><CircleCheck /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="待结算订单数" :value="statistics.pendingOrders">
            <template #prefix>
              <el-icon><Document /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="平均佣金比例" :value="statistics.avgCommissionRate" suffix="%">
            <template #prefix>
              <el-icon><Percent /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>

      <!-- 搜索栏 -->
      <el-form :model="searchForm" :inline="true" class="mb-4">
        <el-form-item label="商家名称">
          <el-input v-model="searchForm.merchantName" placeholder="请输入商家名称" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="结算状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 150px">
            <el-option label="待结算" value="pending" />
            <el-option label="已结算" value="settled" />
            <el-option label="已取消" value="cancelled" />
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
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="settlementNo" label="结算单号" width="180" />
        <el-table-column prop="merchantName" label="商家名称" width="200" />
        <el-table-column prop="orderCount" label="订单数" width="100" align="center" />
        <el-table-column prop="totalAmount" label="订单总额" width="120" align="right">
          <template #default="{ row }">
            <span class="text-price">¥{{ row.totalAmount.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="commissionRate" label="佣金比例" width="100" align="center">
          <template #default="{ row }">
            {{ row.commissionRate }}%
          </template>
        </el-table-column>
        <el-table-column prop="commissionAmount" label="佣金金额" width="120" align="right">
          <template #default="{ row }">
            <span class="text-price">¥{{ row.commissionAmount.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="settlementAmount" label="结算金额" width="120" align="right">
          <template #default="{ row }">
            <span class="text-price font-bold">¥{{ row.settlementAmount.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'pending'" type="warning">待结算</el-tag>
            <el-tag v-else-if="row.status === 'settled'" type="success">已结算</el-tag>
            <el-tag v-else type="info">已取消</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="settlementDate" label="结算日期" width="120" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              link
              type="success"
              size="small"
              @click="handleSettle(row)"
            >
              结算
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
    <el-dialog v-model="dialogVisible" title="佣金结算详情" width="900px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="结算单号">{{ currentSettlement.settlementNo }}</el-descriptions-item>
        <el-descriptions-item label="商家名称">{{ currentSettlement.merchantName }}</el-descriptions-item>
        <el-descriptions-item label="结算周期">{{ currentSettlement.settlementPeriod }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentSettlement.status === 'pending'" type="warning">待结算</el-tag>
          <el-tag v-else-if="currentSettlement.status === 'settled'" type="success">已结算</el-tag>
          <el-tag v-else type="info">已取消</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="订单总额">
          <span class="text-price">¥{{ currentSettlement.totalAmount.toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="佣金比例">{{ currentSettlement.commissionRate }}%</el-descriptions-item>
        <el-descriptions-item label="佣金金额">
          <span class="text-price">¥{{ currentSettlement.commissionAmount.toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="结算金额" :span="2">
          <span class="text-price font-bold">¥{{ currentSettlement.settlementAmount.toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentSettlement.remark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>订单明细</el-divider>
      <el-table :data="currentSettlement.orders" border style="margin-top: 10px">
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column prop="orderDate" label="订单日期" width="120" />
        <el-table-column prop="orderAmount" label="订单金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.orderAmount.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="commission" label="佣金" width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.commission.toFixed(2) }}
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Wallet,
  CircleCheck,
  Document,
  Percent,
  DocumentAdd,
  Search,
  Refresh
} from '@element-plus/icons-vue'
import { getCommissionSettlementList, settleCommission } from '@/api/erp/commission-settlement'

// 统计
const statistics = ref({
  pendingAmount: 0,
  settledAmount: 0,
  pendingOrders: 0,
  avgCommissionRate: 5.0
})

// 搜索表单
const searchForm = reactive({
  merchantName: '',
  status: '',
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
const currentSettlement = ref({
  settlementNo: '',
  merchantName: '',
  settlementPeriod: '',
  status: '',
  totalAmount: 0,
  commissionRate: 0,
  commissionAmount: 0,
  settlementAmount: 0,
  remark: '',
  orders: []
})

// 批量操作
const selectedRows = ref([])
const handleSelectionChange = (selection: any[]) => {
  selectedRows.value = selection
}

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getCommissionSettlementList(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      // 更新统计数据
      if (res.data.statistics) {
        statistics.value = res.data.statistics
      }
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
  searchForm.merchantName = ''
  searchForm.status = ''
  searchForm.dateRange = []
  handleSearch()
}

// 查看详情
const handleViewDetail = (row: any) => {
  currentSettlement.value = { ...row }
  dialogVisible.value = true
}

// 结算
const handleSettle = async (row: any) => {
  try {
    await ElMessageBox.confirm('确认对该结算单进行结算吗？', '提示', {
      type: 'warning'
    })
    const res = await settleCommission({ id: row.id })
    if (res.code === 0) {
      ElMessage.success('结算成功')
      fetchData()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('结算失败')
    }
  }
}

// 生成结算单
const handleGenerateSettlement = () => {
  ElMessage.info('生成结算单功能待实现')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.commission-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.text-price {
  color: #f56c6c;
}

.font-bold {
  font-weight: bold;
}

.mb-4 {
  margin-bottom: 16px;
}

.mt-4 {
  margin-top: 16px;
}
</style>
