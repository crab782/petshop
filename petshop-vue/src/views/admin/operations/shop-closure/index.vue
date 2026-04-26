<script setup lang="ts">
defineOptions({
  name: 'ShopClosure'
})

import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getShopClosures,
  getShopClosure,
  auditClosure,
  reopenShop,
  forceCloseShop,
  cancelClosure,
  getClosureHistory,
  type ShopClosure
} from '@/api/platform-operations'
import { Search, Refresh, Plus, View, Check, Close, Download, History } from '@element-plus/icons-vue'

const loading = ref(false)
const searchKeyword = ref('')
const statusFilter = ref('')
const closures = ref<ShopClosure[]>([])
const filteredClosures = ref<ShopClosure[]>([])
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const historyDialogVisible = false
const selectedClosure = ref<ShopClosure | null>(null)
const selectedIds = ref<number[]>([])
const closureHistory = ref<ShopClosure[]>([])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const form = ref({
  shopId: 0,
  shopName: '',
  merchantId: 0,
  merchantName: '',
  reason: '',
  description: '',
  closureType: 'voluntary'
})

const auditForm = ref({
  status: 'approved' as 'approved' | 'rejected',
  reason: ''
})

const statusMap: Record<string, { label: string; type: string }> = {
  pending: { label: '待审核', type: 'warning' },
  approved: { label: '已通过', type: 'success' },
  rejected: { label: '已拒绝', type: 'danger' },
  closing: { label: '关闭中', type: 'info' },
  closed: { label: '已关闭', type: 'info' },
  reopened: { label: '已重开', type: 'success' }
}

const closureTypeOptions = [
  { value: 'voluntary', label: '自愿关闭' },
  { value: 'violation', label: '违规关闭' },
  { value: 'expiry', label: '到期关闭' },
  { value: 'other', label: '其他' }
]

const rules = {
  shopId: [{ required: true, message: '请选择店铺', trigger: 'change' }],
  reason: [{ required: true, message: '请输入关闭原因', trigger: 'blur' }],
  closureType: [{ required: true, message: '请选择关闭类型', trigger: 'change' }]
}

const fetchClosures = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      size: pagination.value.pageSize
    }
    if (statusFilter.value) params.status = statusFilter.value

    const data = await getShopClosures(params)
    closures.value = data
    pagination.value.total = data.length
    handleSearch()
  } catch (error) {
    ElMessage.error('获取关店申请列表失败')
    console.error('Error fetching closures:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = closures.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(c =>
      c.shopName.toLowerCase().includes(keyword) ||
      c.merchantName.toLowerCase().includes(keyword) ||
      c.reason.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value) {
    result = result.filter(c => c.status === statusFilter.value)
  }
  filteredClosures.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: ShopClosure[]) => {
  selectedIds.value = selection.map(item => item.id)
}

const handleViewDetail = async (row: ShopClosure) => {
  try {
    const data = await getShopClosure(row.id)
    selectedClosure.value = data
    detailDialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取关店详情失败')
  }
}

const handleAdd = () => {
  form.value = {
    shopId: 0,
    shopName: '',
    merchantId: 0,
    merchantName: '',
    reason: '',
    description: '',
    closureType: 'voluntary'
  }
  dialogVisible.value = true
}

const handleAudit = (row: ShopClosure) => {
  selectedClosure.value = row
  auditForm.value = {
    status: 'approved',
    reason: ''
  }
  auditDialogVisible.value = true
}

const confirmAudit = async () => {
  if (auditForm.value.status === 'rejected' && !auditForm.value.reason.trim()) {
    ElMessage.warning('请填写拒绝原因')
    return
  }
  try {
    await auditClosure(selectedClosure.value!.id, auditForm.value)
    ElMessage.success('审核成功')
    auditDialogVisible.value = false
    fetchClosures()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleReopen = async (row: ShopClosure) => {
  try {
    await ElMessageBox.confirm(`确认重新开启店铺 "${row.shopName}" 吗？`, '重新开店确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success'
    })
    await reopenShop(row.id)
    ElMessage.success('店铺已重新开启')
    fetchClosures()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleForceClose = async (row: ShopClosure) => {
  try {
    const { value } = await ElMessageBox.prompt('请输入强制关闭原因', '强制关店', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      inputPattern: /.+/,
      inputErrorMessage: '请填写关闭原因'
    })
    await forceCloseShop(row.id, { reason: value })
    ElMessage.success('店铺已强制关闭')
    fetchClosures()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleCancel = async (row: ShopClosure) => {
  try {
    const { value } = await ElMessageBox.prompt('请输入取消原因', '取消关店申请', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      inputPattern: /.+/,
      inputErrorMessage: '请填写取消原因'
    })
    await cancelClosure(row.id, { reason: value })
    ElMessage.success('关店申请已取消')
    fetchClosures()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleViewHistory = async (row: ShopClosure) => {
  try {
    closureHistory.value = await getClosureHistory(row.shopId)
    selectedClosure.value = row
    historyDialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取关店历史失败')
  }
}

const handleSubmit = async () => {
  // 这里应该调用创建关店申请的 API
  ElMessage.info('申请提交功能开发中')
  dialogVisible.value = false
}

const handleExport = () => {
  ElMessage.info('导出功能开发中')
}

onMounted(() => {
  fetchClosures()
})
</script>

<template>
  <div class="shop-closure-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>店铺运营</el-breadcrumb-item>
      <el-breadcrumb-item>店铺关闭管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchKeyword"
            placeholder="请输入店铺名称/商家名称/关闭原因"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="状态筛选">
          <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="关闭中" value="closing" />
            <el-option label="已关闭" value="closed" />
            <el-option label="已重开" value="reopened" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <div class="batch-actions">
        <el-button
          type="primary"
          size="small"
          :icon="Plus"
          @click="handleAdd"
        >
          关店申请
        </el-button>
        <el-button
          size="small"
          :icon="Download"
          @click="handleExport"
        >
          导出记录
        </el-button>
      </div>

      <el-table
        :data="filteredClosures.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="申请 ID" width="80" />
        <el-table-column prop="shopName" label="店铺名称" min-width="150" />
        <el-table-column prop="merchantName" label="商家名称" min-width="120" />
        <el-table-column prop="reason" label="关闭原因" min-width="200" show-overflow-tooltip />
        <el-table-column prop="pendingOrders" label="待处理订单" width="100">
          <template #default="{ row }">
            {{ row.pendingOrders || 0 }}
          </template>
        </el-table-column>
        <el-table-column prop="pendingAppointments" label="待处理预约" width="120">
          <template #default="{ row }">
            {{ row.pendingAppointments || 0 }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type || 'info'" size="small">
              {{ statusMap[row.status]?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="申请时间" width="180" />
        <el-table-column label="操作" width="380" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              :icon="Check"
              @click="handleAudit(row)"
            >
              通过
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="danger"
              size="small"
              :icon="Close"
              @click="handleAudit(row)"
            >
              拒绝
            </el-button>
            <el-button
              v-if="row.status === 'closed'"
              type="success"
              size="small"
              @click="handleReopen(row)"
            >
              重新开店
            </el-button>
            <el-button
              v-if="row.status === 'approved' || row.status === 'rejected'"
              type="warning"
              size="small"
              @click="handleForceClose(row)"
            >
              强制关店
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="info"
              size="small"
              @click="handleCancel(row)"
            >
              取消申请
            </el-button>
            <el-button
              size="small"
              :icon="History"
              @click="handleViewHistory(row)"
            >
              历史
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <!-- 关店申请对话框 -->
    <el-dialog v-model="dialogVisible" title="关店申请" width="600px">
      <el-form :model="form" :rules="rules" label-width="120px">
        <el-form-item label="店铺名称" prop="shopName">
          <el-input v-model="form.shopName" placeholder="请输入店铺名称" />
        </el-form-item>
        <el-form-item label="商家名称" prop="merchantName">
          <el-input v-model="form.merchantName" placeholder="请输入商家名称" />
        </el-form-item>
        <el-form-item label="关闭类型" prop="closureType">
          <el-select v-model="form.closureType" placeholder="请选择关闭类型" style="width: 100%">
            <el-option
              v-for="opt in closureTypeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="关闭原因" prop="reason">
          <el-input v-model="form.reason" placeholder="请输入关闭原因" />
        </el-form-item>
        <el-form-item label="补充说明" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入补充说明（选填）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">提交申请</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="关店详情" width="600px">
      <div v-if="selectedClosure" class="closure-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="申请 ID">{{ selectedClosure.id }}</el-descriptions-item>
          <el-descriptions-item label="店铺名称">{{ selectedClosure.shopName }}</el-descriptions-item>
          <el-descriptions-item label="商家名称">{{ selectedClosure.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="商家 ID">{{ selectedClosure.merchantId }}</el-descriptions-item>
          <el-descriptions-item label="待处理订单">{{ selectedClosure.pendingOrders || 0 }}</el-descriptions-item>
          <el-descriptions-item label="待处理预约">{{ selectedClosure.pendingAppointments || 0 }}</el-descriptions-item>
          <el-descriptions-item label="关闭原因" :span="2">{{ selectedClosure.reason }}</el-descriptions-item>
          <el-descriptions-item label="补充说明" :span="2">
            {{ selectedClosure.description || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="状态" :span="2">
            <el-tag :type="statusMap[selectedClosure.status]?.type || 'info'" size="small">
              {{ statusMap[selectedClosure.status]?.label || selectedClosure.status }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="审核原因" :span="2" v-if="selectedClosure.auditReason">
            {{ selectedClosure.auditReason }}
          </el-descriptions-item>
          <el-descriptions-item label="申请时间" :span="2">
            {{ new Date(selectedClosure.createdAt).toLocaleString('zh-CN') }}
          </el-descriptions-item>
          <el-descriptions-item label="审核时间" :span="2" v-if="selectedClosure.auditedAt">
            {{ new Date(selectedClosure.auditedAt).toLocaleString('zh-CN') }}
          </el-descriptions-item>
          <el-descriptions-item label="关闭时间" :span="2" v-if="selectedClosure.closedAt">
            {{ new Date(selectedClosure.closedAt).toLocaleString('zh-CN') }}
          </el-descriptions-item>
          <el-descriptions-item label="重开时间" :span="2" v-if="selectedClosure.reopenedAt">
            {{ new Date(selectedClosure.reopenedAt).toLocaleString('zh-CN') }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button
            v-if="selectedClosure?.status === 'pending'"
            type="success"
            @click="handleAudit(selectedClosure!)"
          >
            审核通过
          </el-button>
          <el-button
            v-if="selectedClosure?.status === 'pending'"
            type="danger"
            @click="handleAudit(selectedClosure!)"
          >
            审核拒绝
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog v-model="auditDialogVisible" title="审核关店申请" width="500px">
      <el-form :model="auditForm" label-width="100px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="auditForm.status">
            <el-radio label="approved">通过</el-radio>
            <el-radio label="rejected">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          v-if="auditForm.status === 'rejected'"
          label="拒绝原因"
          required
        >
          <el-input
            v-model="auditForm.reason"
            type="textarea"
            :rows="4"
            placeholder="请输入拒绝原因"
          />
        </el-form-item>
        <el-form-item
          v-if="auditForm.status === 'approved'"
          label="审核备注"
        >
          <el-input
            v-model="auditForm.reason"
            type="textarea"
            :rows="4"
            placeholder="请输入审核备注（选填）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="auditDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmAudit">确认审核</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 历史对话框 -->
    <el-dialog v-model="historyDialogVisible" title="关店历史" width="800px">
      <div v-if="selectedClosure" class="closure-history">
        <el-table :data="closureHistory" stripe>
          <el-table-column prop="id" label="申请 ID" width="80" />
          <el-table-column prop="reason" label="关闭原因" min-width="200" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="statusMap[row.status]?.type || 'info'" size="small">
                {{ statusMap[row.status]?.label || row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="申请时间" width="180" />
          <el-table-column prop="auditReason" label="审核原因" min-width="150" show-overflow-tooltip />
        </el-table>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="historyDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.shop-closure-page {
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

.batch-actions {
  margin-bottom: 15px;
  display: flex;
  gap: 10px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.closure-detail {
  padding: 10px 0;
}

.closure-history {
  padding: 10px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
