<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Check, Close, Refresh, Download, User, Office, Time, Document } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const approvalId = ref<number>(Number(route.params.id))

const loading = ref(false)
const approvalDetail = ref<any>(null)
const approvalRecords = ref<any[]>([])
const approvalNodes = ref<any[]>([])
const showOpinionDialog = ref(false)
const opinionText = ref('')
const currentAction = ref<'approve' | 'reject'>('approve')

// 状态标签映射
const statusMap: Record<string, { type: string, label: string }> = {
  pending: { type: 'warning', label: '待审批' },
  approving: { type: 'primary', label: '审批中' },
  approved: { type: 'success', label: '已通过' },
  rejected: { type: 'danger', label: '已拒绝' },
  revoked: { type: 'info', label: '已撤回' },
  cancelled: { type: 'info', label: '已取消' }
}

// 优先级标签映射
const priorityMap: Record<string, { type: string, label: string }> = {
  low: { type: 'info', label: '低' },
  normal: { type: '', label: '普通' },
  urgent: { type: 'warning', label: '紧急' },
  very_urgent: { type: 'danger', label: '非常紧急' }
}

// 审批记录动作映射
const actionMap: Record<string, { type: string, label: string, icon: string }> = {
  approve: { type: 'success', label: '同意', icon: 'Check' },
  reject: { type: 'danger', label: '拒绝', icon: 'Close' },
  delegate: { type: 'warning', label: '转交', icon: 'User' },
  transfer: { type: 'primary', label: '移交', icon: 'Refresh' },
  revoke: { type: 'info', label: '撤回', icon: 'Refresh' },
  cc: { type: '', label: '抄送', icon: 'Document' }
}

const canOperate = computed(() => {
  return approvalDetail.value && 
         ['pending', 'approving'].includes(approvalDetail.value.status)
})

const handleBack = () => {
  router.push('/admin/oa/approval')
}

const handleApprove = () => {
  currentAction.value = 'approve'
  opinionText.value = ''
  showOpinionDialog.value = true
}

const handleReject = () => {
  currentAction.value = 'reject'
  opinionText.value = ''
  showOpinionDialog.value = true
}

const submitOpinion = async () => {
  try {
    const endpoint = currentAction.value === 'approve' ? 'approve' : 'reject'
    const response = await fetch(`/api/admin/oa/approvals/${approvalId.value}/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        opinion: opinionText.value,
        ...(currentAction.value === 'reject' && { reason: opinionText.value })
      })
    })
    
    if (!response.ok) throw new Error('操作失败')
    
    ElMessage.success(currentAction.value === 'approve' ? '审批通过' : '已拒绝')
    showOpinionDialog.value = false
    loadApprovalDetail()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error submitting opinion:', error)
  }
}

const handleWithdraw = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要撤回该审批吗？',
      '撤回确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/oa/approvals/${approvalId.value}/withdraw`, {
      method: 'POST'
    })
    
    if (!response.ok) throw new Error('撤回失败')
    
    ElMessage.success('撤回成功')
    loadApprovalDetail()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('撤回失败')
      console.error('Error withdrawing:', error)
    }
  }
}

const loadApprovalDetail = async () => {
  loading.value = true
  try {
    // 获取审批详情
    const detailResponse = await fetch(`/api/admin/oa/approvals/${approvalId.value}`)
    if (!detailResponse.ok) throw new Error('获取审批详情失败')
    const detail = await detailResponse.json()
    approvalDetail.value = {
      id: detail.id,
      instanceNo: detail.instanceNo,
      title: detail.title,
      processName: detail.processName,
      processCode: detail.processCode,
      applicantName: detail.applicantName,
      applicantDepartment: detail.applicantDepartment,
      applicantPosition: detail.applicantPosition,
      reason: detail.reason,
      content: detail.content,
      status: detail.status,
      priority: detail.priority,
      expectedAmount: detail.expectedAmount,
      actualAmount: detail.actualAmount,
      attachments: detail.attachments,
      remark: detail.remark,
      createdAt: detail.createdAt ? new Date(detail.createdAt).toLocaleString('zh-CN') : '',
      updatedAt: detail.updatedAt ? new Date(detail.updatedAt).toLocaleString('zh-CN') : '',
      finishedAt: detail.finishedAt ? new Date(detail.finishedAt).toLocaleString('zh-CN') : ''
    }
    
    // 获取审批记录
    const recordsResponse = await fetch(`/api/admin/oa/approvals/${approvalId.value}/records`)
    if (recordsResponse.ok) {
      const records = await recordsResponse.json()
      approvalRecords.value = records.map((record: any) => ({
        id: record.id,
        nodeName: record.nodeName,
        nodeOrder: record.nodeOrder,
        approverName: record.approverName,
        action: record.action,
        opinion: record.opinion,
        rejectReason: record.rejectReason,
        approvalTime: record.approvalTime ? new Date(record.approvalTime).toLocaleString('zh-CN') : '',
        isTimeout: record.isTimeout
      }))
    }
    
    // 获取审批节点
    const nodesResponse = await fetch(`/api/admin/oa/approvals/${approvalId.value}/nodes`)
    if (nodesResponse.ok) {
      const nodes = await nodesResponse.json()
      approvalNodes.value = nodes.map((node: any) => ({
        id: node.id,
        nodeName: node.nodeName,
        nodeType: node.nodeType,
        approverName: node.approverName,
        status: node.status,
        opinion: node.opinion,
        operatedAt: node.operatedAt ? new Date(node.operatedAt).toLocaleString('zh-CN') : '',
        sort: node.sort
      })).sort((a: any, b: any) => a.sort - b.sort)
    }
  } catch (error) {
    ElMessage.error('加载审批详情失败')
    console.error('Error loading approval detail:', error)
  } finally {
    loading.value = false
  }
}

const downloadAttachment = (url: string) => {
  window.open(url, '_blank')
}

onMounted(() => {
  loadApprovalDetail()
})
</script>

<template>
  <div class="approval-detail">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa/approval' }">审批管理</el-breadcrumb-item>
      <el-breadcrumb-item>审批详情</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="header-card">
      <div class="header-content">
        <el-button type="primary" :icon="ArrowLeft" @click="handleBack">
          返回
        </el-button>
        <div class="title-section">
          <h2 class="approval-title">{{ approvalDetail?.title }}</h2>
          <div class="meta-info">
            <span class="instance-no">编号：{{ approvalDetail?.instanceNo }}</span>
            <el-tag v-if="approvalDetail?.status" :type="statusMap[approvalDetail.status]?.type" size="large">
              {{ statusMap[approvalDetail.status]?.label }}
            </el-tag>
            <el-tag v-if="approvalDetail?.priority" :type="priorityMap[approvalDetail.priority]?.type">
              {{ priorityMap[approvalDetail.priority]?.label }}
            </el-tag>
          </div>
        </div>
        <div class="action-section" v-if="canOperate">
          <el-button type="success" :icon="Check" @click="handleApprove">
            通过
          </el-button>
          <el-button type="danger" :icon="Close" @click="handleReject">
            拒绝
          </el-button>
          <el-button type="warning" @click="handleWithdraw">
            撤回
          </el-button>
        </div>
      </div>
    </el-card>

    <el-row :gutter="20" class="content-row">
      <el-col :span="16">
        <el-card shadow="hover" class="detail-card">
          <template #header>
            <div class="card-header">
              <span>审批信息</span>
            </div>
          </template>
          
          <el-descriptions :column="2" border v-loading="loading">
            <el-descriptions-item label="流程类型">
              {{ approvalDetail?.processName }}
            </el-descriptions-item>
            <el-descriptions-item label="流程编码">
              {{ approvalDetail?.processCode }}
            </el-descriptions-item>
            <el-descriptions-item label="申请人">
              <el-icon><User /></el-icon> {{ approvalDetail?.applicantName }}
            </el-descriptions-item>
            <el-descriptions-item label="申请部门">
              <el-icon><Office /></el-icon> {{ approvalDetail?.applicantDepartment }}
            </el-descriptions-item>
            <el-descriptions-item label="申请时间">
              <el-icon><Time /></el-icon> {{ approvalDetail?.createdAt }}
            </el-descriptions-item>
            <el-descriptions-item label="更新时间">
              {{ approvalDetail?.updatedAt }}
            </el-descriptions-item>
            <el-descriptions-item label="预期金额" v-if="approvalDetail?.expectedAmount">
              ¥{{ approvalDetail.expectedAmount.toFixed(2) }}
            </el-descriptions-item>
            <el-descriptions-item label="实际金额" v-if="approvalDetail?.actualAmount">
              ¥{{ approvalDetail.actualAmount.toFixed(2) }}
            </el-descriptions-item>
            <el-descriptions-item label="申请原因" :span="2">
              {{ approvalDetail?.reason }}
            </el-descriptions-item>
            <el-descriptions-item label="详细内容" :span="2">
              <div class="content-text">{{ approvalDetail?.content }}</div>
            </el-descriptions-item>
            <el-descriptions-item label="附件" :span="2" v-if="approvalDetail?.attachments && approvalDetail.attachments.length > 0">
              <div class="attachments">
                <el-tag
                  v-for="(attachment, index) in approvalDetail.attachments"
                  :key="index"
                  type="info"
                  class="attachment-tag"
                  @click="downloadAttachment(attachment)"
                >
                  <el-icon><Download /></el-icon> 附件{{ index + 1 }}
                </el-tag>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="备注" :span="2" v-if="approvalDetail?.remark">
              {{ approvalDetail.remark }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card shadow="hover" class="detail-card" style="margin-top: 20px;">
          <template #header>
            <div class="card-header">
              <span>审批流程</span>
            </div>
          </template>
          
          <div class="approval-flow" v-loading="loading">
            <div
              v-for="(node, index) in approvalNodes"
              :key="node.id"
              class="flow-node"
              :class="{
                'node-pending': node.status === 'pending',
                'node-approved': node.status === 'approved',
                'node-rejected': node.status === 'rejected',
                'node-current': index === approvalNodes.findIndex(n => n.status === 'pending')
              }"
            >
              <div class="node-icon">
                <el-icon v-if="node.status === 'approved'" color="#67C23A"><Check /></el-icon>
                <el-icon v-else-if="node.status === 'rejected'" color="#F56C6C"><Close /></el-icon>
                <el-icon v-else color="#909399"><User /></el-icon>
              </div>
              <div class="node-info">
                <div class="node-name">{{ node.nodeName }}</div>
                <div class="node-approver" v-if="node.approverName">
                  审批人：{{ node.approverName }}
                </div>
                <div class="node-status" v-if="node.status">
                  <el-tag :type="statusMap[node.status]?.type" size="small">
                    {{ statusMap[node.status]?.label }}
                  </el-tag>
                </div>
                <div class="node-opinion" v-if="node.opinion">
                  审批意见：{{ node.opinion }}
                </div>
                <div class="node-time" v-if="node.operatedAt">
                  {{ node.operatedAt }}
                </div>
              </div>
              <div v-if="index < approvalNodes.length - 1" class="flow-arrow">
                →
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="detail-card">
          <template #header>
            <div class="card-header">
              <span>审批记录</span>
            </div>
          </template>
          
          <div class="timeline" v-loading="loading">
            <el-timeline>
              <el-timeline-item
                v-for="record in approvalRecords"
                :key="record.id"
                :type="actionMap[record.action]?.type"
                :icon="actionMap[record.action]?.icon"
                :timestamp="record.approvalTime"
                placement="top"
              >
                <el-card>
                  <div class="record-header">
                    <span class="record-node">{{ record.nodeName }}</span>
                    <el-tag :type="actionMap[record.action]?.type" size="small">
                      {{ actionMap[record.action]?.label }}
                    </el-tag>
                  </div>
                  <div class="record-approver">
                    审批人：{{ record.approverName }}
                  </div>
                  <div class="record-opinion" v-if="record.opinion">
                    审批意见：{{ record.opinion }}
                  </div>
                  <div class="record-reason" v-if="record.rejectReason">
                    拒绝原因：{{ record.rejectReason }}
                  </div>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 审批意见对话框 -->
    <el-dialog
      v-model="showOpinionDialog"
      :title="currentAction === 'approve' ? '审批通过' : '拒绝审批'"
      width="500px"
    >
      <el-form>
        <el-form-item label="审批意见">
          <el-input
            v-model="opinionText"
            type="textarea"
            :rows="4"
            :placeholder="currentAction === 'approve' ? '请输入审批意见' : '请输入拒绝原因'"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showOpinionDialog = false">取消</el-button>
        <el-button
          :type="currentAction === 'approve' ? 'success' : 'danger'"
          @click="submitOpinion"
        >
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.approval-detail {
  padding: 0;
}

.header-card {
  margin-top: 20px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.title-section {
  flex: 1;
}

.approval-title {
  margin: 0 0 10px 0;
  font-size: 20px;
  color: #303133;
}

.meta-info {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #909399;
}

.instance-no {
  font-size: 14px;
}

.action-section {
  display: flex;
  gap: 10px;
}

.content-row {
  margin-top: 20px;
}

.detail-card {
  margin-bottom: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.content-text {
  white-space: pre-wrap;
  line-height: 1.6;
}

.attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.attachment-tag {
  cursor: pointer;
}

.approval-flow {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.flow-node {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  border-radius: 8px;
  background-color: #f5f7fa;
  position: relative;
}

.node-pending {
  background-color: #fdf6ec;
  border-left: 4px solid #E6A23C;
}

.node-approved {
  background-color: #f0f9ff;
  border-left: 4px solid #67C23A;
}

.node-rejected {
  background-color: #fef0f0;
  border-left: 4px solid #F56C6C;
}

.node-current {
  background-color: #ecf5ff;
  border-left: 4px solid #409EFF;
}

.node-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.node-info {
  flex: 1;
}

.node-name {
  font-weight: 600;
  color: #303133;
  margin-bottom: 5px;
}

.node-approver {
  font-size: 13px;
  color: #606266;
  margin-bottom: 5px;
}

.node-status {
  margin-bottom: 5px;
}

.node-opinion {
  font-size: 13px;
  color: #909399;
  margin-bottom: 5px;
}

.node-time {
  font-size: 12px;
  color: #C0C4CC;
}

.flow-arrow {
  text-align: center;
  color: #909399;
  font-size: 20px;
  padding: 10px 0;
}

.timeline {
  max-height: 600px;
  overflow-y: auto;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.record-node {
  font-weight: 600;
  color: #303133;
}

.record-approver {
  font-size: 13px;
  color: #606266;
  margin-bottom: 5px;
}

.record-opinion,
.record-reason {
  font-size: 13px;
  color: #909399;
  margin-top: 5px;
  padding-top: 5px;
  border-top: 1px solid #ebeef5;
}
</style>
