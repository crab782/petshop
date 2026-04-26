<template>
  <div class="deposit-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>保证金管理</span>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <el-statistic title="保证金总额" :value="statistics.totalAmount" :precision="2" prefix="¥">
            <template #prefix>
              <el-icon><Wallet /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="待退还金额" :value="statistics.refundAmount" :precision="2" prefix="¥">
            <template #prefix>
              <el-icon><Clock /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="已扣除金额" :value="statistics.deductAmount" :precision="2" prefix="¥">
            <template #prefix>
              <el-icon><Money /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="缴纳商家数" :value="statistics.merchantCount">
            <template #prefix>
              <el-icon><Shop /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>

      <!-- 搜索栏 -->
      <el-form :model="searchForm" :inline="true" class="mb-4">
        <el-form-item label="商家名称">
          <el-input v-model="searchForm.merchantName" placeholder="请输入商家名称" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 150px">
            <el-option label="正常" value="normal" />
            <el-option label="待退还" value="pending_refund" />
            <el-option label="已退还" value="refunded" />
            <el-option label="已扣除" value="deducted" />
          </el-select>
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
        <el-table-column prop="merchantName" label="商家名称" width="200" />
        <el-table-column prop="depositAmount" label="保证金金额" width="120" align="right">
          <template #default="{ row }">
            <span class="text-price">¥{{ row.depositAmount.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="payDate" label="缴纳日期" width="120" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'normal'" type="success">正常</el-tag>
            <el-tag v-else-if="row.status === 'pending_refund'" type="warning">待退还</el-tag>
            <el-tag v-else-if="row.status === 'refunded'" type="info">已退还</el-tag>
            <el-tag v-else type="danger">已扣除</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button
              v-if="row.status === 'normal'"
              link
              type="warning"
              size="small"
              @click="handleDeduct(row)"
            >
              扣除
            </el-button>
            <el-button
              v-if="row.status === 'pending_refund' || row.status === 'normal'"
              link
              type="success"
              size="small"
              @click="handleRefund(row)"
            >
              退还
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
    <el-dialog v-model="dialogVisible" title="保证金详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="商家名称">{{ currentDeposit.merchantName }}</el-descriptions-item>
        <el-descriptions-item label="保证金金额">
          <span class="text-price">¥{{ currentDeposit.depositAmount.toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="缴纳日期">{{ currentDeposit.payDate }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentDeposit.status === 'normal'" type="success">正常</el-tag>
          <el-tag v-else-if="currentDeposit.status === 'refunded'" type="info">已退还</el-tag>
          <el-tag v-else type="danger">已扣除</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentDeposit.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Wallet, Clock, Money, Shop, Search, Refresh } from '@element-plus/icons-vue'
import { getDepositManagementList } from '@/api/erp/deposit-management'

const statistics = ref({ totalAmount: 0, refundAmount: 0, deductAmount: 0, merchantCount: 0 })
const searchForm = reactive({ merchantName: '', status: '' })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentDeposit = ref({ merchantName: '', depositAmount: 0, payDate: '', status: '', remark: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getDepositManagementList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { pagination.page = 1; fetchData() }
const handleReset = () => { searchForm.merchantName = ''; searchForm.status = ''; handleSearch() }
const handleViewDetail = (row: any) => { currentDeposit.value = { ...row }; dialogVisible.value = true }
const handleDeduct = (row: any) => { ElMessage.info('扣除功能待实现') }
const handleRefund = (row: any) => { ElMessage.info('退还功能待实现') }

onMounted(() => { fetchData() })
</script>

<style scoped>
.deposit-container { padding: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.text-price { color: #f56c6c; }
.mb-4 { margin-bottom: 16px; }
.mt-4 { margin-top: 16px; }
</style>
