<script setup lang="ts">
defineOptions({
  name: 'ProductAudit'
})

import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getProductAuditList,
  approveProductAudit,
  rejectProductAudit,
  type ProductAudit
} from '@/api/erp/product-audit'
import { Check, Close, View, Search } from '@element-plus/icons-vue'

const loading = ref(false)
const products = ref<ProductAudit[]>([])
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const selectedProduct = ref<ProductAudit | null>(null)
const rejectReason = ref('')
const auditLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<ProductAudit[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 审核状态筛选
const auditStatusFilter = ref('')

// 审核类型筛选
const auditTypeFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

const fetchProductAuditList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (auditStatusFilter.value) {
      params.auditStatus = auditStatusFilter.value
    }
    
    if (auditTypeFilter.value) {
      params.auditType = auditTypeFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getProductAuditList(params)
    products.value = res.data || []
    total.value = res.total || 0
  } catch {
    ElMessage.error('获取商品审核列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchProductAuditList()
}

const handleReset = () => {
  searchKeyword.value = ''
  auditStatusFilter.value = ''
  auditTypeFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchProductAuditList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchProductAuditList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchProductAuditList()
}

const handleSelectionChange = (rows: ProductAudit[]) => {
  selectedRows.value = rows
}

const handleBatchApprove = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要操作的商品')
    return
  }
  try {
    await ElMessageBox.confirm(`确认通过选中的 ${selectedRows.value.length} 个商品审核？`, '批量审核确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success'
    })
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await approveProductAudit(row.id)
    }
    ElMessage.success('批量审核已通过')
    fetchProductAuditList()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleBatchReject = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要操作的商品')
    return
  }
  try {
    await ElMessageBox.confirm(`确认拒绝选中的 ${selectedRows.value.length} 个商品？`, '批量审核确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await rejectProductAudit(row.id, '批量审核拒绝')
    }
    ElMessage.success('批量已拒绝')
    fetchProductAuditList()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleViewDetail = (row: ProductAudit) => {
  selectedProduct.value = row
  detailDialogVisible.value = true
}

const handleAudit = (row: ProductAudit) => {
  selectedProduct.value = row
  rejectReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!selectedProduct.value) return
  try {
    await ElMessageBox.confirm('确认通过该商品审核？', '审核确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success'
    })
    auditLoading.value = true
    await approveProductAudit(selectedProduct.value.id)
    ElMessage.success('商品审核已通过')
    fetchProductAuditList()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleReject = async () => {
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请填写拒绝原因')
    return
  }
  if (!selectedProduct.value) return
  try {
    auditLoading.value = true
    await rejectProductAudit(selectedProduct.value.id, rejectReason.value)
    ElMessage.success('已拒绝该商品')
    fetchProductAuditList()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch {
    ElMessage.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

// 状态标签颜色
const getStatusTagType = (status: string) => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'approved':
      return 'success'
    case 'rejected':
      return 'danger'
    default:
      return 'info'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待审核'
    case 'approved':
      return '已通过'
    case 'rejected':
      return '已拒绝'
    default:
      return status
  }
}

// 审核类型文本转换
const getAuditTypeText = (type: string) => {
  switch (type) {
    case 'create':
      return '新增商品'
    case 'modify':
      return '修改信息'
    case 'price_change':
      return '价格变更'
    case 'category_change':
      return '分类变更'
    default:
      return type
  }
}

onMounted(() => {
  fetchProductAuditList()
})
</script>

<template>
  <div class="audit-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>商品管理</el-breadcrumb-item>
      <el-breadcrumb-item>商品审核</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 搜索栏 -->
    <el-card shadow="hover" class="search-card">
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索商品名称"
          :prefix-icon="Search"
          clearable
          style="max-width: 300px"
          @keyup.enter="handleSearch"
        />
        
        <el-select
          v-model="auditStatusFilter"
          placeholder="审核状态"
          clearable
          style="max-width: 150px"
        >
          <el-option label="待审核" value="pending" />
          <el-option label="已通过" value="approved" />
          <el-option label="已拒绝" value="rejected" />
        </el-select>

        <el-select
          v-model="auditTypeFilter"
          placeholder="审核类型"
          clearable
          style="max-width: 150px"
        >
          <el-option label="新增商品" value="create" />
          <el-option label="修改信息" value="modify" />
          <el-option label="价格变更" value="price_change" />
          <el-option label="分类变更" value="category_change" />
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
        
        <div class="batch-actions">
          <el-button
            type="success"
            :disabled="selectedRows.length === 0"
            :loading="auditLoading"
            @click="handleBatchApprove"
          >
            批量通过
          </el-button>
          <el-button
            type="danger"
            :disabled="selectedRows.length === 0"
            :loading="auditLoading"
            @click="handleBatchReject"
          >
            批量拒绝
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">商品审核列表</span>
          <el-button type="primary" @click="fetchProductAuditList" :loading="loading">
            刷新列表
          </el-button>
        </div>
      </template>

      <el-table
        :data="products"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="审核 ID" width="80" />
        <el-table-column prop="productName" label="商品名称" min-width="150" />
        <el-table-column prop="merchantName" label="商家" min-width="150" />
        <el-table-column prop="auditType" label="审核类型" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ getAuditTypeText(row.auditType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="auditStatus" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.auditStatus)">
              {{ getStatusText(row.auditStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="提交时间" width="180" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.auditStatus === 'pending'"
              type="success"
              size="small"
              :icon="Check"
              @click="handleAudit(row)"
            >
              审核通过
            </el-button>
            <el-button
              v-if="row.auditStatus === 'pending'"
              type="danger"
              size="small"
              :icon="Close"
              @click="handleAudit(row)"
            >
              审核拒绝
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              查看详情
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

      <el-empty v-if="!loading && products.length === 0" description="暂无商品审核记录" />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="商品审核详情" width="700px">
      <div v-if="selectedProduct" class="product-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="审核 ID">{{ selectedProduct.id }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ selectedProduct.productName }}</el-descriptions-item>
          <el-descriptions-item label="商家">{{ selectedProduct.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="审核类型">{{ getAuditTypeText(selectedProduct.auditType) }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(selectedProduct.auditStatus)">
              {{ getStatusText(selectedProduct.auditStatus) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="提交时间">{{ selectedProduct.createTime }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedProduct.auditTime" label="审核时间" :span="2">{{ selectedProduct.auditTime }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedProduct.auditorName" label="审核人" :span="2">{{ selectedProduct.auditorName }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedProduct.auditReason" label="拒绝原因" :span="2">{{ selectedProduct.auditReason }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedProduct.originalData" class="data-comparison">
          <h4>原始数据</h4>
          <el-input
            :model-value="selectedProduct.originalData"
            type="textarea"
            :rows="4"
            readonly
          />
        </div>

        <div v-if="selectedProduct.newData" class="data-comparison">
          <h4>新数据</h4>
          <el-input
            :model-value="selectedProduct.newData"
            type="textarea"
            :rows="4"
            readonly
          />
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button
            v-if="selectedProduct?.auditStatus === 'pending'"
            type="success"
            :loading="auditLoading"
            @click="handleApprove"
          >
            审核通过
          </el-button>
          <el-button
            v-if="selectedProduct?.auditStatus === 'pending'"
            type="danger"
            :loading="auditLoading"
            @click="handleAudit(selectedProduct!)"
          >
            审核拒绝
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog v-model="auditDialogVisible" title="商品审核" width="700px">
      <div v-if="selectedProduct" class="audit-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="审核 ID">{{ selectedProduct.id }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ selectedProduct.productName }}</el-descriptions-item>
          <el-descriptions-item label="商家">{{ selectedProduct.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="审核类型">{{ getAuditTypeText(selectedProduct.auditType) }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedProduct.newData" class="data-section">
          <h4>提交数据</h4>
          <el-input
            :model-value="selectedProduct.newData"
            type="textarea"
            :rows="4"
            readonly
          />
        </div>

        <el-form label-position="top" class="reject-form">
          <el-form-item label="拒绝原因">
            <el-input
              v-model="rejectReason"
              type="textarea"
              :rows="3"
              placeholder="请输入拒绝原因（审核拒绝时必填）"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="auditDialogVisible = false">取消</el-button>
          <el-button
            type="success"
            :loading="auditLoading"
            @click="handleApprove"
          >
            通过
          </el-button>
          <el-button
            type="danger"
            :loading="auditLoading"
            @click="handleReject"
          >
            拒绝
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.audit-page {
  padding: 0;
}

.search-card {
  margin-top: 20px;
  margin-bottom: 20px;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.batch-actions {
  margin-left: auto;
  display: flex;
  gap: 10px;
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

.product-detail {
  padding: 10px 0;
}

.data-comparison,
.data-section {
  margin-top: 20px;
}

.data-comparison h4,
.data-section h4 {
  margin-bottom: 10px;
  font-size: 14px;
  color: #606266;
}

.reject-form {
  margin-top: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
