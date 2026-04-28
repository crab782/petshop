<template>
  <div class="assessment-detail">
    <el-card v-loading="loading">
      <template #header>
        <div class="card-header">
          <span>信用评估详情</span>
          <el-button @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            返回
          </el-button>
        </div>
      </template>

      <div v-if="assessment" class="detail-content">
        <div class="score-section">
          <div class="score-circle">
            <el-progress
              type="circle"
              :percentage="scorePercentage"
              :color="getCreditLevelColor(assessment.creditLevel)"
              :width="200"
            >
              <template #default>
                <div class="score-inner">
                  <div class="score-value" :style="{ color: getCreditLevelColor(assessment.creditLevel) }">
                    {{ assessment.creditScore }}
                  </div>
                  <div class="score-label">信用评分</div>
                </div>
              </template>
            </el-progress>
          </div>

          <div class="level-info">
            <div class="level-item">
              <span class="label">信用等级：</span>
              <el-tag :color="getCreditLevelColor(assessment.creditLevel)" effect="dark" size="large">
                {{ assessment.creditLevel }}
              </el-tag>
            </div>
            <div class="level-item">
              <span class="label">风险等级：</span>
              <el-tag :color="getRiskLevelColor(assessment.riskLevel)" effect="dark" size="large">
                {{ getRiskLevelText(assessment.riskLevel) }}
              </el-tag>
            </div>
          </div>
        </div>

        <el-divider />

        <div class="info-section">
          <h3>基本信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="评估ID">{{ assessment.id }}</el-descriptions-item>
            <el-descriptions-item label="用户ID">{{ assessment.userId || '-' }}</el-descriptions-item>
            <el-descriptions-item label="商家ID">{{ assessment.merchantId || '-' }}</el-descriptions-item>
            <el-descriptions-item label="评估状态">
              <el-tag :type="isValid ? 'success' : 'danger'">
                {{ isValid ? '有效' : '已过期' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="评估时间">{{ formatDateTime(assessment.assessedAt) }}</el-descriptions-item>
            <el-descriptions-item label="有效期至">{{ formatDate(assessment.validUntil) }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <el-divider />

        <div class="data-section">
          <h3>评估数据</h3>
          <div class="assessment-data">
            <pre>{{ formatAssessmentData(assessment.assessmentData) }}</pre>
          </div>
        </div>

        <el-divider />

        <div class="level-guide-section">
          <h3>信用等级参考</h3>
          <el-table :data="creditLevels" border stripe size="small">
            <el-table-column prop="level" label="等级" width="80" align="center">
              <template #default="{ row }">
                <el-tag :color="getCreditLevelColor(row.level)" effect="dark" size="small">
                  {{ row.level }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" />
            <el-table-column label="分数范围" width="120" align="center">
              <template #default="{ row }">
                {{ row.min }} - {{ row.max }}
              </template>
            </el-table-column>
            <el-table-column label="当前" width="80" align="center">
              <template #default="{ row }">
                <el-icon v-if="isCurrentLevel(row)" color="#67C23A" :size="20">
                  <CircleCheckFilled />
                </el-icon>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <el-empty v-else description="评估记录不存在" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft, CircleCheckFilled } from '@element-plus/icons-vue'
import {
  getAssessmentById,
  getCreditLevelColor,
  getRiskLevelColor,
  getRiskLevelText,
  CREDIT_LEVELS,
  type CreditAssessment
} from '@/api/finance/credit'

const router = useRouter()
const route = useRoute()
const loading = ref(false)
const assessment = ref<CreditAssessment | null>(null)

const creditLevels = CREDIT_LEVELS

const scorePercentage = computed(() => {
  if (!assessment.value) return 0
  return ((assessment.value.creditScore - 300) / 600) * 100
})

const isValid = computed(() => {
  if (!assessment.value) return false
  const validUntil = new Date(assessment.value.validUntil)
  return validUntil >= new Date()
})

const isCurrentLevel = (level: typeof CREDIT_LEVELS[0]) => {
  if (!assessment.value) return false
  return assessment.value.creditLevel === level.level
}

const loadAssessment = async () => {
  const id = route.params.id as string
  if (!id) {
    router.back()
    return
  }

  loading.value = true
  try {
    assessment.value = await getAssessmentById(parseInt(id))
  } catch (error) {
    console.error('加载评估详情失败:', error)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatAssessmentData = (data: string) => {
  if (!data) return '无数据'
  try {
    return JSON.stringify(JSON.parse(data), null, 2)
  } catch {
    return data
  }
}

onMounted(() => {
  loadAssessment()
})
</script>

<style scoped>
.assessment-detail {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-content {
  padding: 20px 0;
}

.score-section {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 60px;
  padding: 30px 0;
}

.score-circle {
  flex-shrink: 0;
}

.score-inner {
  text-align: center;
}

.score-value {
  font-size: 48px;
  font-weight: bold;
  line-height: 1;
}

.score-label {
  font-size: 14px;
  color: #909399;
  margin-top: 5px;
}

.level-info {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.level-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.level-item .label {
  font-size: 16px;
  color: #606266;
  font-weight: 500;
}

.info-section h3,
.data-section h3,
.level-guide-section h3 {
  margin-bottom: 15px;
  color: #303133;
  font-size: 16px;
  font-weight: 500;
}

.assessment-data {
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  overflow-x: auto;
}

.assessment-data pre {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
}
</style>
