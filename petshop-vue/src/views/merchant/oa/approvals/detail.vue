<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Check, Close } from '@element-plus/icons-vue'
import type { Approval, ApprovalRecord } from '@/api/oa'
import { getApprovalById, approveApproval, getApprovalRecords } from '@/api/oa'

const route = useRoute()
const router = useRouter()

// 加载状态
const loading = ref(false)
const submitting = ref(false)

// 审批详情
const approval = ref<Approval | null>(null)

// 审批记录
const records = ref<ApprovalRecord[]>([])

// 审批意见
const opinion = ref('')

// 获取审批详情
const getApprovalDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    ElMessage.error('审批 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    approval.value = await getApprovalById(Number(id))
  } catch (error) {
    console.error('获取审批详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取审批记录
const getRecords = async () => {
  const id = route.query.id as string
  if (!id) return

  try {
    records.value = await getApprovalRecords(Number(id))
  } catch (error) {
    console.error('获取审批记录失败:', error)
  }
}

// 审批操作
const handleApprove = async (approved: boolean) => {
  if (!approval.value) return

  submitting.value = true
  try {
    await approveApproval(approval.value.id, approved, opinion.value || undefined)
    ElMessage.success(approved ? '审批通过' : '已拒绝')
    getApprovalDetail()
    getRecords()
    opinion.value = ''
  } catch (error) {
    console.error('审批操作失败:', error)
  } finally {
    submitting.value = false
  }
}

// 返回列表
const goBack = () => {
  router.back()
}

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 获取类型名称
const getTypeName = (type: string) => {
  const types: Record<string, string> = {
    leave: '请假审批',
    expense: '费用报销',
    purchase: '采购申请',
    contract: '合同审批',
    other: '其他'
  }
  return types[type] || type
}

// 获取状态名称和类型
const getStatusInfo = (status: string) => {
  const statusMap: Record<string, { label: string; type: string }> = {
    pending: { label: '待审批', type: 'warning' },
    processing: { label: '审批中', type: 'primary' },
    approved: { label: '已通过', type: 'success' },
    rejected: { label: '已拒绝', type: 'danger' },
    withdrawn: { label: '已撤回', type: 'info' }
  }
  return statusMap[status] || { label: status, type: 'info' }
}

onMounted(() => {
  getApprovalDetail()
  getRecords()
})
</script>

<template>
  <div class="approval-detail">
    <el-card shadow="never" v-loading="loading">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="goBack">
            返回
          </el-button>
          <h2>审批详情</h2>
        </div>
      </template>

      <div v-if="approval" class="detail-content">
        <!-- 基本信息 -->
        <el-descriptions title="基本信息" :column="2" border>
          <el-descriptions-item label="审批 ID">{{ approval.id }}</el-descriptions-item>
          <el-descriptions-item label="审批类型">{{ getTypeName(approval.type) }}</el-descriptions-item>
          <el-descriptions-item label="审批名称" :span="2">{{ approval.name }}</el-descriptions-item>
          <el-descriptions-item label="申请人">{{ approval.applicantName }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusInfo(approval.status).type">
              {{ getStatusInfo(approval.status).label }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="申请原因" :span="2">
            {{ approval.reason }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDate(approval.createdAt) }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ formatDate(approval.updatedAt) }}</el-descriptions-item>
          <el-descriptions-item label="附件" :span="2" v-if="approval.attachments && approval.attachments.length > 0">
            <el-tag
              v-for="(file, index) in approval.attachments"
              :key="index"
              style="margin-right: 10px"
            >
              {{ file }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <!-- 审批进度 -->
        <div class="section">
          <h3>审批进度</h3>
          <el-steps :active="1" align-center>
            <el-step
              v-for="(record, index) in records"
              :key="index"
              :title="record.nodeName"
              :description="record.operatorName"
              :status="record.action === 'approve' ? 'finish' : record.action === 'reject' ? 'error' : 'process'"
            >
              <template #icon>
                <el-icon v-if="record.action === 'approve'" color="#67C23A"><Check /></el-icon>
                <el-icon v-else-if="record.action === 'reject'" color="#F56C6C"><Close /></el-icon>
                <span v-else>{{ index + 1 }}</span>
              </template>
            </el-step>
          </el-steps>
        </div>

        <!-- 审批记录 -->
        <div class="section">
          <h3>审批记录</h3>
          <el-timeline>
            <el-timeline-item
              v-for="record in records"
              :key="record.id"
              :timestamp="formatDate(record.operatedAt)"
              placement="top"
            >
              <el-card>
                <h4>{{ record.nodeName }} - {{ record.operatorName }}</h4>
                <p>
                  <el-tag :type="record.action === 'approve' ? 'success' : 'danger'" size="small">
                    {{ record.action === 'approve' ? '通过' : '拒绝' }}
                  </el-tag>
                </p>
                <p v-if="record.opinion">审批意见：{{ record.opinion }}</p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </div>

        <!-- 审批操作 -->
        <div v-if="approval.status === 'pending' || approval.status === 'processing'" class="approval-actions">
          <h3>审批操作</h3>
          <el-input
            v-model="opinion"
            type="textarea"
            :rows="3"
            placeholder="请输入审批意见（选填）"
            style="margin-bottom: 10px"
          />
          <el-button type="success" :icon="Check" :loading="submitting" @click="handleApprove(true)">
            通过
          </el-button>
          <el-button type="danger" :icon="Close" :loading="submitting" @click="handleApprove(false)">
            拒绝
          </el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.approval-detail {
  padding: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.detail-content {
  margin-top: 20px;
}

.section {
  margin-top: 30px;
}

.section h3 {
  margin-bottom: 15px;
  font-size: 16px;
  color: #303133;
  border-left: 4px solid #409EFF;
  padding-left: 10px;
}

.approval-actions {
  margin-top: 30px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.approval-actions h3 {
  margin-bottom: 15px;
  font-size: 16px;
  color: #303133;
}
</style>
