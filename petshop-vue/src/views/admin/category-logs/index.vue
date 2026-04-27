<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getCategoryLogs,
  exportCategoryLogs
} from '@/api/categoryLog'
import { Download, Search, Refresh, View } from '@element-plus/icons-vue'
import type { CategoryLog } from '@/api/categoryLog'

const loading = ref(false)
const tableData = ref<CategoryLog[]>([])
const total = ref(0)
const selectedRows = ref<CategoryLog[]>([])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  operatorName: '',
  operationType: '',
  operationModule: '',
  startDate: '',
  endDate: ''
})

const operationTypeMap: Record<string, { label: string; type: string }> = {
  CREATE: { label: '创建', type: 'success' },
  UPDATE: { label: '修改', type: 'warning' },
  DELETE: { label: '删除', type: 'danger' },
  QUERY: { label: '查询', type: 'info' },
  EXPORT: { label: '导出', type: '' },
  IMPORT: { label: '导入', type: '' },
  AUDIT: { label: '审核', type: 'warning' },
  APPROVE: { label: '通过', type: 'success' },
  REJECT: { label: '拒绝', type: 'danger' }
}

const operationModuleMap: Record<string, string> = {
  CATEGORY: '分类管理',
  SERVICE: '服务管理',
  PRODUCT: '商品管理',
  USER: '用户管理',
  MERCHANT: '商家管理',
  ORDER: '订单管理',
  APPOINTMENT: '预约管理',
  REVIEW: '评价管理',
  SYSTEM: '系统管理'
}

const loadLogs = async () => {
  loading.value = true
  try {
    const res = await getCategoryLogs(queryParams)
    if (res.code === 200) {
      tableData.value = res.data.records || []
      total.value = res.data.total || 0
    } else {
      ElMessage.error(res.message || '加载日志失败')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '加载日志失败')
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNum = 1
  loadLogs()
}

const resetQuery = () => {
  queryParams.operatorName = ''
  queryParams.operationType = ''
  queryParams.operationModule = ''
  queryParams.startDate = ''
  queryParams.endDate = ''
  queryParams.pageNum = 1
  loadLogs()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  loadLogs()
}

const handlePageSizeChange = (size: number) => {
  queryParams.pageSize = size
  queryParams.pageNum = 1
  loadLogs()
}

const handleSelectionChange = (rows: CategoryLog[]) => {
  selectedRows.value = rows
}

const handleDetail = (row: CategoryLog) => {
  window.open(`#/admin/category-logs/detail?id=${row.id}`, '_blank')
}

const handleExport = async () => {
  try {
    const res = await exportCategoryLogs(queryParams)
    if (res) {
      const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `操作日志_${new Date().getTime()}.xlsx`
      link.click()
      window.URL.revokeObjectURL(url)
      ElMessage.success('导出成功')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '导出失败')
  }
}

const handleBatchExport = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要导出的日志')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要导出选中的 ${selectedRows.value.length} 条日志吗？`,
      '批量导出确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const ids = selectedRows.value.map(row => row.id).join(',')
    const res = await exportCategoryLogs({ ids })
    if (res) {
      const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `操作日志_批量_${new Date().getTime()}.xlsx`
      link.click()
      window.URL.revokeObjectURL(url)
      ElMessage.success(`成功导出 ${selectedRows.value.length} 条日志`)
      selectedRows.value = []
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量导出失败')
    }
  }
}

onMounted(() => {
  loadLogs()
})
</script>

<template>
  <div class="category-log-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>分类日志管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="操作人">
          <el-input
            v-model="queryParams.operatorName"
            placeholder="请输入操作人"
            clearable
            style="width: 200px"
            @keyup.enter="handleQuery"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="操作类型">
          <el-select
            v-model="queryParams.operationType"
            placeholder="请选择"
            clearable
            style="width: 150px"
          >
            <el-option label="全部" value="" />
            <el-option label="创建" value="CREATE" />
            <el-option label="修改" value="UPDATE" />
            <el-option label="删除" value="DELETE" />
            <el-option label="查询" value="QUERY" />
            <el-option label="导入" value="IMPORT" />
            <el-option label="导出" value="EXPORT" />
            <el-option label="审核" value="AUDIT" />
            <el-option label="通过" value="APPROVE" />
            <el-option label="拒绝" value="REJECT" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作模块">
          <el-select
            v-model="queryParams.operationModule"
            placeholder="请选择"
            clearable
            style="width: 150px"
          >
            <el-option label="全部" value="" />
            <el-option label="分类管理" value="CATEGORY" />
            <el-option label="服务管理" value="SERVICE" />
            <el-option label="商品管理" value="PRODUCT" />
            <el-option label="用户管理" value="USER" />
            <el-option label="商家管理" value="MERCHANT" />
            <el-option label="订单管理" value="ORDER" />
            <el-option label="预约管理" value="APPOINTMENT" />
            <el-option label="评价管理" value="REVIEW" />
            <el-option label="系统管理" value="SYSTEM" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="queryParams.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 160px"
          />
        </el-form-item>
        <el-form-item label="至">
          <el-date-picker
            v-model="queryParams.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 160px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="resetQuery">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-button
              type="success"
              @click="handleExport"
            >
              <el-icon><Download /></el-icon> 导出全部
            </el-button>
            <el-button
              type="warning"
              @click="handleBatchExport"
              :disabled="selectedRows.length === 0"
            >
              批量导出选中
            </el-button>
          </div>
          <div class="header-right" v-if="selectedRows.length > 0">
            <span class="selected-count">已选择 {{ selectedRows.length }} 项</span>
          </div>
        </div>
      </template>

      <el-table
        :data="tableData"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="日志 ID" width="100" />
        <el-table-column prop="operatorName" label="操作人" width="120" />
        <el-table-column prop="operationModule" label="操作模块" width="120">
          <template #default="{ row }">
            <el-tag size="small" type="info">
              {{ operationModuleMap[row.operationModule] || row.operationModule }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operationType" label="操作类型" width="100">
          <template #default="{ row }">
            <el-tag
              :type="operationTypeMap[row.operationType]?.type || 'info'"
              size="small"
            >
              {{ operationTypeMap[row.operationType]?.label || row.operationType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operationDescription" label="操作详情" min-width="200" show-overflow-tooltip />
        <el-table-column prop="ipAddress" label="IP 地址" width="140" />
        <el-table-column prop="createdAt" label="操作时间" width="180" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleDetail(row)">
              <el-icon><View /></el-icon> 详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.category-log-management {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  gap: 10px;
}

.header-right {
  display: flex;
  align-items: center;
}

.selected-count {
  color: #409eff;
  font-size: 14px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
