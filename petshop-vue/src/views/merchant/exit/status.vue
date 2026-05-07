<template>
  <div class="merchant-exit-status-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>退出进度</span>
        </div>
      </template>

      <div v-if="exitInfo" v-loading="loading">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="退出申请编号">{{ exitInfo.id }}</el-descriptions-item>
          <el-descriptions-item label="退出类型">
            <el-tag :type="exitInfo.exitType === 'voluntary' ? 'primary' : 'danger'">
              {{ exitInfo.exitTypeLabel }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="退出原因">{{ exitInfo.exitReason }}</el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ exitInfo.applyTime }}</el-descriptions-item>
          <el-descriptions-item label="审核状态">
            <el-tag :type="getReviewStatusType(exitInfo.reviewStatus)">
              {{ exitInfo.reviewStatusLabel }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="当前状态">
            <el-tag :type="getStatusType(exitInfo.status)">
              {{ exitInfo.statusLabel }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="结算金额" v-if="exitInfo.settlementAmount">
            ¥{{ exitInfo.settlementAmount }}
          </el-descriptions-item>
          <el-descriptions-item label="待退款金额" v-if="exitInfo.pendingRefundAmount">
            ¥{{ exitInfo.pendingRefundAmount }}
          </el-descriptions-item>
          <el-descriptions-item label="资质已注销" v-if="exitInfo.qualificationsCancelled !== undefined">
            <el-tag :type="exitInfo.qualificationsCancelled ? 'success' : 'info'">
              {{ exitInfo.qualificationsCancelled ? '是' : '否' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="账户已关闭" v-if="exitInfo.accountClosed !== undefined">
            <el-tag :type="exitInfo.accountClosed ? 'success' : 'info'">
              {{ exitInfo.accountClosed ? '是' : '否' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="审核时间" v-if="exitInfo.reviewedAt">{{ exitInfo.reviewedAt }}</el-descriptions-item>
          <el-descriptions-item label="审核人" v-if="exitInfo.reviewerName">{{ exitInfo.reviewerName }}</el-descriptions-item>
          <el-descriptions-item label="审核意见" v-if="exitInfo.reviewComment" :span="2">
            {{ exitInfo.reviewComment }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">退出流程进度</el-divider>

        <el-steps :active="currentStep" finish-status="success" style="margin: 20px 0">
          <el-step title="提交申请" description="商户提交退出申请" />
          <el-step title="平台审核" description="平台管理员审核" />
          <el-step title="结算中" description="资金结算" />
          <el-step title="注销资质" description="注销经营资质" />
          <el-step title="完成退出" description="退出流程完成" />
        </el-steps>

        <div style="margin-top: 20px; text-align: center">
          <el-button type="primary" @click="router.back()">返回</el-button>
        </div>
      </div>

      <el-empty v-else description="暂无退出申请记录">
        <el-button type="primary" @click="router.push('/merchant/exit/apply')">
          申请退出
        </el-button>
      </el-empty>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getExitById } from '@/api/merchant/merchant-exit'

const router = useRouter()
const loading = ref(false)
const exitInfo = ref<any>(null)

const currentStep = computed(() => {
  if (!exitInfo.value) return 0

  const statusMap: Record<string, number> = {
    'applying': 0,
    'reviewing': 1,
    'approved': 2,
    'settling': 2,
    'completed': 4,
    'rejected': 0
  }

  return statusMap[exitInfo.value.reviewStatus] || 0
})

const getReviewStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'applying': 'info',
    'reviewing': 'warning',
    'approved': 'success',
    'rejected': 'danger',
    'completed': 'success'
  }
  return typeMap[status] || 'info'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'active': 'success',
    'frozen': 'danger',
    'settling': 'warning',
    'cancelled': 'info'
  }
  return typeMap[status] || 'info'
}

const loadExitInfo = async () => {
  loading.value = true
  try {
    const exitId = 1
    const res = await getExitById(exitId)
    exitInfo.value = res.data.data
  } catch (error) {
    ElMessage.error('加载退出信息失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadExitInfo()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
