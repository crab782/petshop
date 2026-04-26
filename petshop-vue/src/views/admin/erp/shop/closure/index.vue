<script setup lang="ts">
defineOptions({
  name: 'ShopClosure'
})

import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getShopClosureList, approveShopClosure, rejectShopClosure, type ShopClosure } from '@/api/erp/shop-closure'
import { CircleCheck, CircleClose, View, Search } from '@element-plus/icons-vue'

const loading = ref(false)
const closures = ref<ShopClosure[]>([])
const detailDialogVisible = ref(false)
const approveDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const selectedClosure = ref<ShopClosure | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ShopClosure[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 关闭类型筛选
const closureTypeFilter = ref('')

// 状态筛选
const statusFilter = ref('')

// 申请人类型筛选
const applicantTypeFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

// 审批备注
const approveRemark = ref('')
const rejectReason = ref('')

const fetchClosureList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (closureTypeFilter.value) {
      params.closureType = closureTypeFilter.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    if (applicantTypeFilter.value) {
      params.applicantType = applicantTypeFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getShopClosureList(params)
    closures.value = res.data || []
    total.value = res.total || 0
  } catch {
    ElMessage.error('获取店铺关闭列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchClosureList()
}

const handleReset = () => {
  searchKeyword.value = ''
  closureTypeFilter.value = ''
  statusFilter.value = ''
  applicantTypeFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchClosureList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchClosureList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchClosureList()
}

const handleSelectionChange = (rows: ShopClosure[]) => {
  selectedRows.value = rows
}

const handleViewDetail = (row: ShopClosure) => {
  selectedClosure.value = row
  detailDialogVisible.value = true
}

const handleApprove = (row: ShopClosure) => {
  selectedClosure.value = row
  approveRemark.value = ''
  approveDialogVisible.value = true
}

const handleReject = (row: ShopClosure) => {
  selectedClosure.value = row
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const handleSaveApprove = async () => {
  if (!selectedClosure.value) return
  
  try {
    await ElMessageBox.confirm('确认批准该店铺关闭申请？', '审批确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await approveShopClosure(selectedClosure.value.id, approveRemark.value)
    ElMessage.success('审批通过')
    approveDialogVisible.value = false
    fetchClosureList()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleSaveReject = async () => {
  if (!selectedClosure.value) return
  
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请填写拒绝原因')
    return
  }
  
  try {
    await ElMessageBox.confirm('确认拒绝该店铺关闭申请？', '审批确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await rejectShopClosure(selectedClosure.value.id, rejectReason.value)
    ElMessage.success('已拒绝申请')
    rejectDialogVisible.value = false
    fetchClosureList()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

// 关闭类型标签颜色
const getClosureTypeTagType = (type: string) => {
  switch (type) {
    case 'temporary':
      return 'info'
    case 'permanent':
      return 'warning'
    case 'forced':
      return 'danger'
    default:
      return 'info'
  }
}

// 关闭类型文本转换
const getClosureTypeText = (type: string) => {
  switch (type) {
    case 'temporary':
      return '临时关闭'
    case 'permanent':
      return '永久关闭'
    case 'forced':
      return '强制关闭'
    default:
      return type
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
    case 'closed':
      return 'info'
    case 'reopened':
      return 'success'
    default:
      return 'info'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待审批'
    case 'approved':
      return '已通过'
    case 'rejected':
      return '已拒绝'
    case 'closed':
      return '已关闭'
    case 'reopened':
      return '已重开'
    default:
      return status
  }
}

// 申请人类型文本
const getApplicantTypeText = (type: string) => {
  switch (type) {
    case 'merchant':
      return '商家申请'
    case 'platform':
      return '平台强制'
    default:
      return type
  }
}

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchClosureList()
})
</script>

<template>
  <div class="closure-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>店铺管理</el-breadcrumb-item>
      <el-breadcrumb-item>店铺关闭</el-breadcrumb-item>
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
          v-model="closureTypeFilter"
          placeholder="关闭类型"
          clearable
          style="max-width: 150px"
        >
          <el-option label="临时关闭" value="temporary" />
          <el-option label="永久关闭" value="permanent" />
          <el-option label="强制关闭" value="forced" />
        </el-select>

        <el-select
          v-model="statusFilter"
          placeholder="状态"
          clearable
          style="max-width: 120px"
        >
          <el-option label="待审批" value="pending" />
          <el-option label="已通过" value="approved" />
          <el-option label="已拒绝" value="rejected" />
          <el-option label="已关闭" value="closed" />
          <el-option label="已重开" value="reopened" />
        </el-select>

        <el-select
          v-model="applicantTypeFilter"
          placeholder="申请人类型"
          clearable
          style="max-width: 120px"
        >
          <el-option label="商家申请" value="merchant" />
          <el-option label="平台强制" value="platform" />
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
          <span class="title">店铺关闭列表</span>
          <el-button type="primary" @click="fetchClosureList" :loading="loading">
            刷新列表
          </el-button>
        </div>
      </template>

      <el-table
        :data="closures"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="关闭 ID" width="80" />
        <el-table-column prop="shopName" label="店铺名称" min-width="150" />
        <el-table-column prop="closureType" label="关闭类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getClosureTypeTagType(row.closureType)" size="small">
              {{ getClosureTypeText(row.closureType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applicantType" label="申请类型" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="row.applicantType === 'platform' ? 'danger' : 'info'">
              {{ getApplicantTypeText(row.applicantType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="closureReason" label="关闭原因" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createTime" label="申请时间" width="180" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              查看详情
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              :icon="CircleCheck"
              @click="handleApprove(row)"
            >
              审批
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="danger"
              size="small"
              :icon="CircleClose"
              @click="handleReject(row)"
            >
              拒绝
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

      <el-empty v-if="!loading && closures.length === 0" description="暂无店铺关闭记录" />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="店铺关闭详情" width="700px">
      <div v-if="selectedClosure" class="closure-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="关闭 ID">{{ selectedClosure.id }}</el-descriptions-item>
          <el-descriptions-item label="店铺名称">{{ selectedClosure.shopName }}</el-descriptions-item>
          <el-descriptions-item label="关闭类型">
            <el-tag :type="getClosureTypeTagType(selectedClosure.closureType)">
              {{ getClosureTypeText(selectedClosure.closureType) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="申请类型">
            <el-tag :type="selectedClosure.applicantType === 'platform' ? 'danger' : 'info'">
              {{ getApplicantTypeText(selectedClosure.applicantType) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="申请人">{{ selectedClosure.applicantName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(selectedClosure.status)">
              {{ getStatusText(selectedClosure.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="关闭原因" :span="2">{{ selectedClosure.closureReason }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedClosure.expectedReopenTime" label="预计重开时间" :span="2">{{ formatDate(selectedClosure.expectedReopenTime) }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedClosure.actualReopenTime" label="实际重开时间" :span="2">{{ formatDate(selectedClosure.actualReopenTime) }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedClosure.approveTime" label="审批时间" :span="2">{{ formatDate(selectedClosure.approveTime) }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedClosure.approverName" label="审批人" :span="2">{{ selectedClosure.approverName }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedClosure.approveRemark" label="审批备注" :span="2">{{ selectedClosure.approveRemark }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedClosure.evidence && selectedClosure.evidence.length > 0" class="evidence-section">
          <h4>证据材料</h4>
          <div class="evidence-images">
            <el-image
              v-for="(img, index) in selectedClosure.evidence"
              :key="index"
              :src="img"
              :preview-src-list="selectedClosure.evidence"
              fit="contain"
              style="width: 150px; height: 150px; margin-right: 10px; margin-bottom: 10px;"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button
            v-if="selectedClosure?.status === 'pending'"
            type="success"
            @click="handleApprove(selectedClosure!)"
          >
            审批通过
          </el-button>
          <el-button
            v-if="selectedClosure?.status === 'pending'"
            type="danger"
            @click="handleReject(selectedClosure!)"
          >
            拒绝申请
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 审批通过对话框 -->
    <el-dialog v-model="approveDialogVisible" title="审批通过" width="600px">
      <div v-if="selectedClosure" class="approve-content">
        <el-alert
          title="店铺关闭信息"
          type="warning"
          show-icon
          style="margin-bottom: 20px"
        >
          <p><strong>店铺：</strong>{{ selectedClosure.shopName }}</p>
          <p><strong>关闭类型：</strong>
            <el-tag :type="getClosureTypeTagType(selectedClosure.closureType)" size="small">
              {{ getClosureTypeText(selectedClosure.closureType) }}
            </el-tag>
          </p>
          <p><strong>关闭原因：</strong>{{ selectedClosure.closureReason }}</p>
        </el-alert>

        <el-form label-width="120px">
          <el-form-item label="审批备注">
            <el-input
              v-model="approveRemark"
              type="textarea"
              :rows="3"
              placeholder="请输入审批备注（选填）"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="approveDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="loading" @click="handleSaveApprove">
            确认通过
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 拒绝申请对话框 -->
    <el-dialog v-model="rejectDialogVisible" title="拒绝申请" width="600px">
      <div v-if="selectedClosure" class="reject-content">
        <el-alert
          title="店铺关闭信息"
          type="warning"
          show-icon
          style="margin-bottom: 20px"
        >
          <p><strong>店铺：</strong>{{ selectedClosure.shopName }}</p>
          <p><strong>关闭类型：</strong>
            <el-tag :type="getClosureTypeTagType(selectedClosure.closureType)" size="small">
              {{ getClosureTypeText(selectedClosure.closureType) }}
            </el-tag>
          </p>
          <p><strong>关闭原因：</strong>{{ selectedClosure.closureReason }}</p>
        </el-alert>

        <el-form label-width="120px">
          <el-form-item label="拒绝原因" required>
            <el-input
              v-model="rejectReason"
              type="textarea"
              :rows="3"
              placeholder="请输入拒绝原因（必填）"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="rejectDialogVisible = false">取消</el-button>
          <el-button type="danger" :loading="loading" @click="handleSaveReject">
            确认拒绝
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.closure-page {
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

.closure-detail {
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

.approve-content,
.reject-content {
  padding: 10px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
