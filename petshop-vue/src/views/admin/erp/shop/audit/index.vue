<script setup lang="ts">
defineOptions({
  name: 'ShopAudit'
})

import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getShopAuditList, approveShopAudit, rejectShopAudit, type ShopAudit } from '@/api/erp/shop-audit'
import { Check, Close, View, Search } from '@element-plus/icons-vue'

const loading = ref(false)
const shops = ref<ShopAudit[]>([])
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const selectedShop = ref<ShopAudit | null>(null)
const rejectReason = ref('')
const auditLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<ShopAudit[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 审核状态筛选
const auditStatusFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

const fetchShopAuditList = async () => {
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
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getShopAuditList(params)
    shops.value = res.data || []
    total.value = res.total || 0
  } catch {
    ElMessage.error('获取店铺审核列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchShopAuditList()
}

const handleReset = () => {
  searchKeyword.value = ''
  auditStatusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchShopAuditList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchShopAuditList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchShopAuditList()
}

const handleSelectionChange = (rows: ShopAudit[]) => {
  selectedRows.value = rows
}

const handleBatchApprove = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要操作的店铺')
    return
  }
  try {
    await ElMessageBox.confirm(`确认通过选中的 ${selectedRows.value.length} 家店铺审核？`, '批量审核确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success'
    })
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await approveShopAudit(row.id)
    }
    ElMessage.success('批量审核已通过')
    fetchShopAuditList()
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
    ElMessage.warning('请先选择要操作的店铺')
    return
  }
  try {
    await ElMessageBox.confirm(`确认拒绝选中的 ${selectedRows.value.length} 家店铺？`, '批量审核确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await rejectShopAudit(row.id, '批量审核拒绝')
    }
    ElMessage.success('批量已拒绝')
    fetchShopAuditList()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleViewDetail = (row: ShopAudit) => {
  selectedShop.value = row
  detailDialogVisible.value = true
}

const handleAudit = (row: ShopAudit) => {
  selectedShop.value = row
  rejectReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!selectedShop.value) return
  try {
    await ElMessageBox.confirm('确认通过该店铺审核？', '审核确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success'
    })
    auditLoading.value = true
    await approveShopAudit(selectedShop.value.id)
    ElMessage.success('店铺审核已通过')
    fetchShopAuditList()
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
  if (!selectedShop.value) return
  try {
    auditLoading.value = true
    await rejectShopAudit(selectedShop.value.id, rejectReason.value)
    ElMessage.success('已拒绝该店铺')
    fetchShopAuditList()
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

onMounted(() => {
  fetchShopAuditList()
})
</script>

<template>
  <div class="audit-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>店铺管理</el-breadcrumb-item>
      <el-breadcrumb-item>店铺审核</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 搜索栏 -->
    <el-card shadow="hover" class="search-card">
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索店铺名称"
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
          <span class="title">店铺审核列表</span>
          <el-button type="primary" @click="fetchShopAuditList" :loading="loading">
            刷新列表
          </el-button>
        </div>
      </template>

      <el-table
        :data="shops"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="审核 ID" width="80" />
        <el-table-column prop="shopName" label="店铺名称" min-width="150" />
        <el-table-column prop="applicantName" label="申请人" width="120" />
        <el-table-column prop="applicantPhone" label="联系电话" width="130" />
        <el-table-column prop="auditStatus" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.auditStatus)">
              {{ getStatusText(row.auditStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="申请时间" width="180" />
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

      <el-empty v-if="!loading && shops.length === 0" description="暂无店铺审核记录" />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="店铺详情" width="600px">
      <div v-if="selectedShop" class="shop-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="审核 ID">{{ selectedShop.id }}</el-descriptions-item>
          <el-descriptions-item label="店铺名称">{{ selectedShop.shopName }}</el-descriptions-item>
          <el-descriptions-item label="申请人">{{ selectedShop.applicantName }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ selectedShop.applicantPhone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="店铺地址" :span="2">{{ selectedShop.shopAddress || '-' }}</el-descriptions-item>
          <el-descriptions-item label="营业执照号">{{ selectedShop.businessLicense || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(selectedShop.auditStatus)">
              {{ getStatusText(selectedShop.auditStatus) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="申请时间" :span="2">{{ selectedShop.createTime }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedShop.auditTime" label="审核时间" :span="2">{{ selectedShop.auditTime }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedShop.auditorName" label="审核人" :span="2">{{ selectedShop.auditorName }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedShop.auditReason" label="拒绝原因" :span="2">{{ selectedShop.auditReason }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedShop.licenseImage" class="license-section">
          <h4>营业执照</h4>
          <el-image
            :src="selectedShop.licenseImage"
            :preview-src-list="[selectedShop.licenseImage]"
            fit="contain"
            style="max-width: 100%; max-height: 300px;"
          />
        </div>

        <div v-if="selectedShop.otherQualifications && selectedShop.otherQualifications.length > 0" class="qualification-section">
          <h4>其他资质</h4>
          <div class="qualification-images">
            <el-image
              v-for="(img, index) in selectedShop.otherQualifications"
              :key="index"
              :src="img"
              :preview-src-list="selectedShop.otherQualifications"
              fit="contain"
              style="width: 150px; height: 150px; margin-right: 10px;"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button
            v-if="selectedShop?.auditStatus === 'pending'"
            type="success"
            :loading="auditLoading"
            @click="handleApprove"
          >
            审核通过
          </el-button>
          <el-button
            v-if="selectedShop?.auditStatus === 'pending'"
            type="danger"
            :loading="auditLoading"
            @click="handleAudit(selectedShop!)"
          >
            审核拒绝
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog v-model="auditDialogVisible" title="店铺审核" width="600px">
      <div v-if="selectedShop" class="audit-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="审核 ID">{{ selectedShop.id }}</el-descriptions-item>
          <el-descriptions-item label="店铺名称">{{ selectedShop.shopName }}</el-descriptions-item>
          <el-descriptions-item label="申请人">{{ selectedShop.applicantName }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ selectedShop.applicantPhone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="店铺地址" :span="2">{{ selectedShop.shopAddress || '-' }}</el-descriptions-item>
          <el-descriptions-item label="营业执照号">{{ selectedShop.businessLicense || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedShop.licenseImage" class="license-section">
          <h4>营业执照</h4>
          <el-image
            :src="selectedShop.licenseImage"
            :preview-src-list="[selectedShop.licenseImage]"
            fit="contain"
            style="max-width: 100%; max-height: 300px;"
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

.shop-detail {
  padding: 10px 0;
}

.license-section,
.qualification-section {
  margin-top: 20px;
}

.license-section h4,
.qualification-section h4 {
  margin-bottom: 10px;
  font-size: 14px;
  color: #606266;
}

.qualification-images {
  display: flex;
  flex-wrap: wrap;
}

.audit-content {
  padding: 10px 0;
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
