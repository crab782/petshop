<script setup lang="ts">
defineOptions({
  name: 'ServiceDispute'
})

import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getServiceDisputes,
  getServiceDispute,
  assignHandler,
  auditDispute,
  mediateDispute,
  arbitrateDispute,
  merchantResponse as merchantResponseApi,
  confirmResult,
  closeDispute,
  getDisputeStatistics,
  type ServiceDispute,
  type DisputeHandlingRecord
} from '@/api/platform-operations'
import {
  Search,
  Refresh,
  View,
  User,
  ChatLineRound,
  CircleCheck,
  CircleClose,
  Switch,
  Document
} from '@element-plus/icons-vue'

const loading = ref(false)
const disputes = ref<ServiceDispute[]>([])
const detailDialogVisible = ref(false)
const selectedDispute = ref<ServiceDispute | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ServiceDispute[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const statusFilter = ref('')
const typeFilter = ref('')
const priorityFilter = ref('')
const statsLoading = ref(false)
const disputeStats = ref<any>({})

const handlerDialogVisible = ref(false)
const selectedHandlerId = ref<number | null>(null)
const handlerLoading = ref(false)

const auditDialogVisible = ref(false)
const auditResult = ref('')
const auditLoading = ref(false)

const mediateDialogVisible = ref(false)
const mediationResult = ref('')
const mediateLoading = ref(false)

const arbitrateDialogVisible = ref(false)
const arbitrationResult = ref('')
const arbitrateLoading = ref(false)

const merchantResponseDialogVisible = ref(false)
const merchantResponseText = ref('')
const merchantResponseLoading = ref(false)

const closeDialogVisible = ref(false)
const closeComment = ref('')
const closeLoading = ref(false)

const handlingRecords = ref<DisputeHandlingRecord[]>([])

const statusMap: Record<string, string> = {
  pending: '待处理',
  accepted: '已受理',
  handling: '处理中',
  mediating: '协调中',
  arbitrating: '仲裁中',
  resolved: '已解决',
  closed: '已关闭'
}

const statusTagMap: Record<string, string> = {
  pending: 'warning',
  accepted: 'primary',
  handling: 'info',
  mediating: 'warning',
  arbitrating: 'danger',
  resolved: 'success',
  closed: 'info'
}

const typeMap: Record<string, string> = {
  service_quality: '服务质量',
  refund: '退款纠纷',
  no_show: '未履约',
  other: '其他'
}

const priorityMap: Record<string, string> = {
  low: '低',
  medium: '中',
  high: '高'
}

const priorityTagMap: Record<string, string> = {
  low: 'info',
  medium: 'warning',
  high: 'danger'
}

const filteredDisputes = computed(() => {
  let result = disputes.value

  if (searchKeyword.value) {
    const query = searchKeyword.value.toLowerCase()
    result = result.filter(d =>
      d.disputeNo.toLowerCase().includes(query) ||
      d.username.toLowerCase().includes(query) ||
      d.merchantName.toLowerCase().includes(query)
    )
  }

  if (statusFilter.value) {
    result = result.filter(d => d.status === statusFilter.value)
  }

  if (typeFilter.value) {
    result = result.filter(d => d.type === typeFilter.value)
  }

  if (priorityFilter.value) {
    result = result.filter(d => d.priority === priorityFilter.value)
  }

  return result
})

const fetchDisputes = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      size: pageSize.value
    }
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    if (typeFilter.value) {
      params.type = typeFilter.value
    }
    if (priorityFilter.value) {
      params.priority = priorityFilter.value
    }

    const res = await getServiceDisputes(params)
    disputes.value = res.data || []
    total.value = res.data?.length || 0
  } catch {
    ElMessage.error('获取纠纷列表失败')
  } finally {
    loading.value = false
  }
}

const fetchStatistics = async () => {
  statsLoading.value = true
  try {
    const res = await getDisputeStatistics()
    disputeStats.value = res.data || {}
  } catch {
    console.error('获取统计数据失败')
  } finally {
    statsLoading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchDisputes()
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  typeFilter.value = ''
  priorityFilter.value = ''
  currentPage.value = 1
  fetchDisputes()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchDisputes()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchDisputes()
}

const handleSelectionChange = (rows: ServiceDispute[]) => {
  selectedRows.value = rows
}

const handleViewDetail = async (row: ServiceDispute) => {
  try {
    const res = await getServiceDispute(row.id)
    selectedDispute.value = res.data
    detailDialogVisible.value = true
  } catch {
    ElMessage.error('获取纠纷详情失败')
  }
}

const handleAssignHandler = (row: ServiceDispute) => {
  selectedDispute.value = row
  selectedHandlerId.value = row.assignedHandlerId || null
  handlerDialogVisible.value = true
}

const handleConfirmAssign = async () => {
  if (!selectedDispute.value || !selectedHandlerId.value) {
    ElMessage.warning('请选择处理人')
    return
  }
  try {
    handlerLoading.value = true
    await assignHandler(selectedDispute.value.id, {
      handlerId: selectedHandlerId.value
    })
    ElMessage.success('分配处理人成功')
    fetchDisputes()
    handlerDialogVisible.value = false
  } catch {
    ElMessage.error('分配失败')
  } finally {
    handlerLoading.value = false
  }
}

const handleAudit = (row: ServiceDispute) => {
  selectedDispute.value = row
  auditResult.value = ''
  auditDialogVisible.value = true
}

const handleConfirmAudit = async () => {
  if (!selectedDispute.value || !auditResult.value.trim()) {
    ElMessage.warning('请输入审核结果')
    return
  }
  try {
    auditLoading.value = true
    await auditDispute(selectedDispute.value.id, {
      result: auditResult.value
    })
    ElMessage.success('审核成功')
    fetchDisputes()
    auditDialogVisible.value = false
  } catch {
    ElMessage.error('审核失败')
  } finally {
    auditLoading.value = false
  }
}

const handleMediate = (row: ServiceDispute) => {
  selectedDispute.value = row
  mediationResult.value = ''
  mediateDialogVisible.value = true
}

const handleConfirmMediate = async () => {
  if (!selectedDispute.value || !mediationResult.value.trim()) {
    ElMessage.warning('请输入协调结果')
    return
  }
  try {
    mediateLoading.value = true
    await mediateDispute(selectedDispute.value.id, {
      mediationResult: mediationResult.value
    })
    ElMessage.success('协调成功')
    fetchDisputes()
    mediateDialogVisible.value = false
  } catch {
    ElMessage.error('协调失败')
  } finally {
    mediateLoading.value = false
  }
}

const handleArbitrate = (row: ServiceDispute) => {
  selectedDispute.value = row
  arbitrationResult.value = ''
  arbitrateDialogVisible.value = true
}

const handleConfirmArbitrate = async () => {
  if (!selectedDispute.value || !arbitrationResult.value.trim()) {
    ElMessage.warning('请输入仲裁结果')
    return
  }
  try {
    arbitrateLoading.value = true
    await arbitrateDispute(selectedDispute.value.id, {
      arbitrationResult: arbitrationResult.value
    })
    ElMessage.success('仲裁成功')
    fetchDisputes()
    arbitrateDialogVisible.value = false
  } catch {
    ElMessage.error('仲裁失败')
  } finally {
    arbitrateLoading.value = false
  }
}

const handleMerchantResponse = (row: ServiceDispute) => {
  selectedDispute.value = row
  merchantResponseText.value = ''
  merchantResponseDialogVisible.value = true
}

const handleConfirmMerchantResponse = async () => {
  if (!selectedDispute.value || !merchantResponseText.value.trim()) {
    ElMessage.warning('请输入回应内容')
    return
  }
  try {
    merchantResponseLoading.value = true
    await merchantResponseApi(selectedDispute.value.id, {
      response: merchantResponseText.value
    })
    ElMessage.success('回应成功')
    fetchDisputes()
    merchantResponseDialogVisible.value = false
  } catch {
    ElMessage.error('回应失败')
  } finally {
    merchantResponseLoading.value = false
  }
}

const handleConfirmResult = async (row: ServiceDispute) => {
  try {
    await ElMessageBox.confirm('确认该处理结果吗？', '确认提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await confirmResult(row.id)
    ElMessage.success('确认成功')
    fetchDisputes()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('确认失败')
    }
  }
}

const handleClose = (row: ServiceDispute) => {
  selectedDispute.value = row
  closeComment.value = ''
  closeDialogVisible.value = true
}

const handleConfirmClose = async () => {
  if (!selectedDispute.value) return
  try {
    closeLoading.value = true
    await closeDispute(selectedDispute.value.id, {
      comment: closeComment.value
    })
    ElMessage.success('关闭成功')
    fetchDisputes()
    closeDialogVisible.value = false
  } catch {
    ElMessage.error('关闭失败')
  } finally {
    closeLoading.value = false
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchDisputes()
  fetchStatistics()
})
</script>

<template>
  <div class="dispute-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>服务纠纷处理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover" v-loading="statsLoading">
          <div class="stat-card">
            <div class="stat-value">{{ disputeStats.total || 0 }}</div>
            <div class="stat-label">纠纷总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" v-loading="statsLoading">
          <div class="stat-card">
            <div class="stat-value">{{ disputeStats.pending || 0 }}</div>
            <div class="stat-label">待处理</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" v-loading="statsLoading">
          <div class="stat-card">
            <div class="stat-value">{{ disputeStats.handling || 0 }}</div>
            <div class="stat-label">处理中</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" v-loading="statsLoading">
          <div class="stat-card">
            <div class="stat-value">{{ disputeStats.resolved || 0 }}</div>
            <div class="stat-label">已解决</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="search-card">
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索纠纷编号、用户或商家"
          :prefix-icon="Search"
          clearable
          style="max-width: 300px"
          @keyup.enter="handleSearch"
        />
        <el-select
          v-model="statusFilter"
          placeholder="处理状态"
          clearable
          style="width: 120px"
        >
          <el-option label="待处理" value="pending" />
          <el-option label="已受理" value="accepted" />
          <el-option label="处理中" value="handling" />
          <el-option label="协调中" value="mediating" />
          <el-option label="仲裁中" value="arbitrating" />
          <el-option label="已解决" value="resolved" />
          <el-option label="已关闭" value="closed" />
        </el-select>
        <el-select
          v-model="typeFilter"
          placeholder="纠纷类型"
          clearable
          style="width: 120px"
        >
          <el-option label="服务质量" value="service_quality" />
          <el-option label="退款纠纷" value="refund" />
          <el-option label="未履约" value="no_show" />
          <el-option label="其他" value="other" />
        </el-select>
        <el-select
          v-model="priorityFilter"
          placeholder="优先级"
          clearable
          style="width: 100px"
        >
          <el-option label="低" value="low" />
          <el-option label="中" value="medium" />
          <el-option label="高" value="high" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
      </div>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">纠纷处理列表</span>
          <el-button type="primary" @click="fetchDisputes" :loading="loading">
            刷新列表
          </el-button>
        </div>
      </template>

      <el-table
        :data="filteredDisputes"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="纠纷 ID" width="80" />
        <el-table-column prop="disputeNo" label="纠纷编号" min-width="150" />
        <el-table-column prop="username" label="用户" min-width="120" />
        <el-table-column prop="merchantName" label="商家" min-width="150" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">
              {{ typeMap[row.type] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="级别" width="80">
          <template #default="{ row }">
            <el-tag :type="priorityTagMap[row.priority]" size="small">
              {{ priorityMap[row.priority] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTagMap[row.status]" size="small">
              {{ statusMap[row.status] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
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
              v-if="!row.assignedHandlerId"
              type="warning"
              size="small"
              :icon="User"
              @click="handleAssignHandler(row)"
            >
              分配
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              :icon="CircleCheck"
              @click="handleAudit(row)"
            >
              审核
            </el-button>
            <el-button
              v-if="row.status === 'accepted' || row.status === 'handling'"
              type="warning"
              size="small"
              :icon="ChatLineRound"
              @click="handleMediate(row)"
            >
              协调
            </el-button>
            <el-button
              v-if="row.status === 'mediating'"
              type="danger"
              size="small"
              :icon="Switch"
              @click="handleArbitrate(row)"
            >
              仲裁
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

      <el-empty v-if="!loading && filteredDisputes.length === 0" description="暂无纠纷记录" />
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="纠纷详情" width="900px">
      <div v-if="selectedDispute" class="dispute-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="纠纷编号">{{ selectedDispute.disputeNo }}</el-descriptions-item>
          <el-descriptions-item label="纠纷 ID">{{ selectedDispute.id }}</el-descriptions-item>
          <el-descriptions-item label="用户">{{ selectedDispute.username }}</el-descriptions-item>
          <el-descriptions-item label="商家">{{ selectedDispute.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="纠纷类型">
            <el-tag size="small">
              {{ typeMap[selectedDispute.type] }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="优先级">
            <el-tag :type="priorityTagMap[selectedDispute.priority]" size="small">
              {{ priorityMap[selectedDispute.priority] }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="处理状态">
            <el-tag :type="statusTagMap[selectedDispute.status]" size="small">
              {{ statusMap[selectedDispute.status] }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="处理人">
            {{ selectedDispute.assignedHandlerName || '未分配' }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ formatDate(selectedDispute.createdAt) }}</el-descriptions-item>
          <el-descriptions-item label="纠纷原因" :span="2">{{ selectedDispute.reason }}</el-descriptions-item>
          <el-descriptions-item label="纠纷描述" :span="2">{{ selectedDispute.description }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedDispute.images && selectedDispute.images.length > 0" class="images-section">
          <h4>证据图片</h4>
          <div class="image-grid">
            <el-image
              v-for="(image, index) in selectedDispute.images"
              :key="index"
              :src="image"
              :preview-src-list="selectedDispute.images"
              :initial-index="index"
              fit="contain"
              style="width: 150px; height: 150px; margin-right: 10px; margin-bottom: 10px;"
            />
          </div>
        </div>

        <div v-if="selectedDispute.merchantResponse" class="response-section">
          <h4>商家回应</h4>
          <el-alert
            :title="selectedDispute.merchantResponse"
            type="info"
            :closable="false"
          />
          <div class="response-time">回应时间：{{ formatDate(selectedDispute.merchantResponseAt || '') }}</div>
        </div>

        <div v-if="selectedDispute.platformResult" class="result-section">
          <h4>平台处理结果</h4>
          <el-alert
            :title="selectedDispute.platformResult"
            type="success"
            :closable="false"
          />
          <div class="result-time">处理时间：{{ formatDate(selectedDispute.platformResultAt || '') }}</div>
        </div>

        <div class="action-buttons">
          <el-button
            v-if="!selectedDispute.assignedHandlerId"
            type="warning"
            :icon="User"
            @click="handleAssignHandler(selectedDispute)"
          >
            分配处理人
          </el-button>
          <el-button
            v-if="selectedDispute.status === 'pending'"
            type="success"
            :icon="CircleCheck"
            @click="handleAudit(selectedDispute)"
          >
            审核纠纷
          </el-button>
          <el-button
            v-if="selectedDispute.status === 'accepted' || selectedDispute.status === 'handling'"
            type="warning"
            :icon="ChatLineRound"
            @click="handleMediate(selectedDispute)"
          >
            协调纠纷
          </el-button>
          <el-button
            v-if="selectedDispute.status === 'mediating'"
            type="danger"
            :icon="Switch"
            @click="handleArbitrate(selectedDispute)"
          >
            仲裁纠纷
          </el-button>
          <el-button
            v-if="selectedDispute.status !== 'closed'"
            type="info"
            :icon="Document"
            @click="handleMerchantResponse(selectedDispute)"
          >
            商家回应
          </el-button>
          <el-button
            v-if="selectedDispute.platformResult && !selectedDispute.resolvedAt"
            type="success"
            :icon="CircleCheck"
            @click="handleConfirmResult(selectedDispute)"
          >
            用户确认
          </el-button>
          <el-button
            v-if="selectedDispute.status !== 'closed'"
            type="danger"
            :icon="CircleClose"
            @click="handleClose(selectedDispute)"
          >
            关闭纠纷
          </el-button>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="handlerDialogVisible" title="分配处理人" width="500px">
      <el-form label-width="100px">
        <el-form-item label="选择处理人">
          <el-select v-model="selectedHandlerId" placeholder="请选择处理人" style="width: 100%">
            <el-option label="管理员 A" :value="1" />
            <el-option label="管理员 B" :value="2" />
            <el-option label="客服主管" :value="3" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handlerDialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="handlerLoading"
            @click="handleConfirmAssign"
          >
            确认分配
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="auditDialogVisible" title="审核纠纷" width="600px">
      <el-form label-width="100px">
        <el-form-item label="审核结果">
          <el-input
            v-model="auditResult"
            type="textarea"
            :rows="4"
            placeholder="请输入审核结果"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="auditDialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="auditLoading"
            @click="handleConfirmAudit"
          >
            确认审核
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="mediateDialogVisible" title="协调纠纷" width="600px">
      <el-form label-width="100px">
        <el-form-item label="协调结果">
          <el-input
            v-model="mediationResult"
            type="textarea"
            :rows="4"
            placeholder="请输入协调结果"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="mediateDialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="mediateLoading"
            @click="handleConfirmMediate"
          >
            确认协调
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="arbitrateDialogVisible" title="仲裁纠纷" width="600px">
      <el-form label-width="100px">
        <el-form-item label="仲裁结果">
          <el-input
            v-model="arbitrationResult"
            type="textarea"
            :rows="4"
            placeholder="请输入仲裁结果"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="arbitrateDialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="arbitrateLoading"
            @click="handleConfirmArbitrate"
          >
            确认仲裁
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="merchantResponseDialogVisible" title="商家回应" width="600px">
      <el-form label-width="100px">
        <el-form-item label="回应内容">
          <el-input
            v-model="merchantResponseText"
            type="textarea"
            :rows="4"
            placeholder="请输入回应内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="merchantResponseDialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="merchantResponseLoading"
            @click="handleConfirmMerchantResponse"
          >
            确认回应
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="closeDialogVisible" title="关闭纠纷" width="600px">
      <el-form label-width="100px">
        <el-form-item label="关闭说明">
          <el-input
            v-model="closeComment"
            type="textarea"
            :rows="3"
            placeholder="请输入关闭说明（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeDialogVisible = false">取消</el-button>
          <el-button
            type="danger"
            :loading="closeLoading"
            @click="handleConfirmClose"
          >
            确认关闭
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.dispute-page {
  padding: 0;
}

.stats-cards {
  margin-top: 20px;
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
  padding: 20px 0;
}

.stat-value {
  font-size: 32px;
  font-weight: 600;
  color: #409EFF;
  margin-bottom: 10px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.search-card {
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

.dispute-detail {
  padding: 10px 0;
}

.images-section,
.response-section,
.result-section {
  margin-top: 20px;
}

.images-section h4,
.response-section h4,
.result-section h4 {
  margin-bottom: 10px;
  font-size: 14px;
  color: #606266;
}

.image-grid {
  display: flex;
  flex-wrap: wrap;
}

.response-time,
.result-time {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.action-buttons {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
