<template>
  <div class="statement-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>财务报表管理</span>
          <el-button type="primary" @click="handleGenerate">
            <el-icon><DocumentAdd /></el-icon>
            生成报表
          </el-button>
        </div>
      </template>

      <!-- 搜索栏 -->
      <el-form :model="searchForm" :inline="true" class="mb-4">
        <el-form-item label="报表类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable style="width: 150px">
            <el-option label="利润表" value="income_statement" />
            <el-option label="资产负债表" value="balance_sheet" />
            <el-option label="现金流量表" value="cash_flow" />
          </el-select>
        </el-form-item>
        <el-form-item label="报表期间">
          <el-select v-model="searchForm.period" placeholder="请选择期间" clearable style="width: 150px">
            <el-option label="月度" value="monthly" />
            <el-option label="季度" value="quarterly" />
            <el-option label="年度" value="yearly" />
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
      <el-table v-loading="loading" :data="tableData" border stripe style="width: 100%">
        <el-table-column prop="statementNo" label="报表编号" width="180" />
        <el-table-column prop="type" label="报表类型" width="150">
          <template #default="{ row }">
            <el-tag v-if="row.type === 'income_statement'" type="primary">利润表</el-tag>
            <el-tag v-else-if="row.type === 'balance_sheet'" type="success">资产负债表</el-tag>
            <el-tag v-else-if="row.type === 'cash_flow'" type="warning">现金流量表</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="period" label="报表期间" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.period === 'monthly'" size="small">月度</el-tag>
            <el-tag v-else-if="row.period === 'quarterly'" size="small">季度</el-tag>
            <el-tag v-else-if="row.period === 'yearly'" size="small">年度</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="periodDate" label="期间日期" width="180" />
        <el-table-column prop="totalRevenue" label="总收入" width="120" align="right">
          <template #default="{ row }">
            <span class="text-price">¥{{ row.totalRevenue.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalExpense" label="总支出" width="120" align="right">
          <template #default="{ row }">
            <span class="text-price">¥{{ row.totalExpense.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="netProfit" label="净利润" width="120" align="right">
          <template #default="{ row }">
            <span :class="row.netProfit >= 0 ? 'text-success' : 'text-danger'">
              ¥{{ row.netProfit.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'generated'" type="success">已生成</el-tag>
            <el-tag v-else type="info">草稿</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">详情</el-button>
            <el-button link type="primary" size="small" @click="handleDownload(row)">下载</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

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

    <el-dialog v-model="dialogVisible" title="财务报表详情" width="900px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="报表编号">{{ currentStatement.statementNo }}</el-descriptions-item>
        <el-descriptions-item label="报表类型">
          <el-tag v-if="currentStatement.type === 'income_statement'" type="primary">利润表</el-tag>
          <el-tag v-else-if="currentStatement.type === 'balance_sheet'" type="success">资产负债表</el-tag>
          <el-tag v-else-if="currentStatement.type === 'cash_flow'" type="warning">现金流量表</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="报表期间">{{ currentStatement.periodDate }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentStatement.status === 'generated'" type="success">已生成</el-tag>
          <el-tag v-else type="info">草稿</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="总收入">
          <span class="text-price">¥{{ currentStatement.totalRevenue.toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="总支出">
          <span class="text-price">¥{{ currentStatement.totalExpense.toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="净利润" :span="2">
          <span :class="currentStatement.netProfit >= 0 ? 'text-success' : 'text-danger'">
            ¥{{ currentStatement.netProfit.toFixed(2) }}
          </span>
        </el-descriptions-item>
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
import { DocumentAdd, Search, Refresh } from '@element-plus/icons-vue'
import { getFinancialStatementList } from '@/api/erp/financial-statement'

const searchForm = reactive({ type: '', period: '', dateRange: [] })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentStatement = ref({ statementNo: '', type: '', period: '', periodDate: '', totalRevenue: 0, totalExpense: 0, netProfit: 0, status: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getFinancialStatementList({ page: pagination.page, size: pagination.size, ...searchForm })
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
const handleReset = () => { searchForm.type = ''; searchForm.period = ''; searchForm.dateRange = []; handleSearch() }
const handleViewDetail = (row: any) => { currentStatement.value = { ...row }; dialogVisible.value = true }
const handleGenerate = () => { ElMessage.info('生成报表功能待实现') }
const handleDownload = (row: any) => { ElMessage.info('下载功能待实现') }
const handleDelete = (row: any) => { ElMessage.info('删除功能待实现') }

onMounted(() => { fetchData() })
</script>

<style scoped>
.statement-container { padding: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.text-price { color: #f56c6c; }
.text-success { color: #67c23a; }
.text-danger { color: #f56c6c; }
.mb-4 { margin-bottom: 16px; }
.mt-4 { margin-top: 16px; }
</style>
