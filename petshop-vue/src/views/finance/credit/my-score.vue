<template>
  <div class="my-credit-score">
    <el-card class="score-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <span>我的信用评分</span>
          <el-button type="primary" @click="refreshScore" :loading="refreshing">
            <el-icon><Refresh /></el-icon>
            重新评估
          </el-button>
        </div>
      </template>

      <div v-if="assessment" class="score-content">
        <div class="score-display">
          <div class="score-number" :style="{ color: getCreditLevelColor(assessment.creditLevel) }">
            {{ assessment.creditScore }}
          </div>
          <div class="score-label">信用评分</div>
        </div>

        <el-divider />

        <div class="score-details">
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="detail-item">
                <div class="detail-label">信用等级</div>
                <div class="detail-value">
                  <el-tag :color="getCreditLevelColor(assessment.creditLevel)" effect="dark" size="large">
                    {{ assessment.creditLevel }}
                  </el-tag>
                </div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="detail-item">
                <div class="detail-label">风险等级</div>
                <div class="detail-value">
                  <el-tag :color="getRiskLevelColor(assessment.riskLevel)" effect="dark" size="large">
                    {{ getRiskLevelText(assessment.riskLevel) }}
                  </el-tag>
                </div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="detail-item">
                <div class="detail-label">评估状态</div>
                <div class="detail-value">
                  <el-tag :type="isValid ? 'success' : 'danger'" size="large">
                    {{ isValid ? '有效' : '已过期' }}
                  </el-tag>
                </div>
              </div>
            </el-col>
          </el-row>

          <el-divider />

          <el-row :gutter="20">
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">评估时间：</span>
                <span class="info-value">{{ formatDateTime(assessment.assessedAt) }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">有效期至：</span>
                <span class="info-value">{{ formatDate(assessment.validUntil) }}</span>
              </div>
            </el-col>
          </el-row>
        </div>
      </div>

      <el-empty v-else description="暂无信用评估记录" />
    </el-card>

    <el-card class="level-guide-card">
      <template #header>
        <span>信用等级说明</span>
      </template>
      <el-table :data="creditLevels" border stripe>
        <el-table-column prop="level" label="信用等级" width="120" align="center">
          <template #default="{ row }">
            <el-tag :color="getCreditLevelColor(row.level)" effect="dark">
              {{ row.level }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="等级描述" />
        <el-table-column label="分数范围" width="150" align="center">
          <template #default="{ row }">
            {{ row.min }} - {{ row.max }}
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card class="history-card">
      <template #header>
        <span>评估历史</span>
      </template>
      <el-table :data="historyList" border stripe v-loading="historyLoading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="creditScore" label="信用评分" width="120" align="center">
          <template #default="{ row }">
            <span :style="{ color: getCreditLevelColor(row.creditLevel), fontWeight: 'bold' }">
              {{ row.creditScore }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="creditLevel" label="信用等级" width="120" align="center">
          <template #default="{ row }">
            <el-tag :color="getCreditLevelColor(row.creditLevel)" effect="dark">
              {{ row.creditLevel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="riskLevel" label="风险等级" width="120" align="center">
          <template #default="{ row }">
            <el-tag :color="getRiskLevelColor(row.riskLevel)" effect="dark">
              {{ getRiskLevelText(row.riskLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="assessedAt" label="评估时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.assessedAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="validUntil" label="有效期至" width="120">
          <template #default="{ row }">
            {{ formatDate(row.validUntil) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewDetail(row)">
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="评估详情" width="600px">
      <div v-if="currentDetail" class="detail-dialog-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="评估ID">{{ currentDetail.id }}</el-descriptions-item>
          <el-descriptions-item label="信用评分">
            <span :style="{ color: getCreditLevelColor(currentDetail.creditLevel), fontWeight: 'bold' }">
              {{ currentDetail.creditScore }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="信用等级">
            <el-tag :color="getCreditLevelColor(currentDetail.creditLevel)" effect="dark">
              {{ currentDetail.creditLevel }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="风险等级">
            <el-tag :color="getRiskLevelColor(currentDetail.riskLevel)" effect="dark">
              {{ getRiskLevelText(currentDetail.riskLevel) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="评估时间">{{ formatDateTime(currentDetail.assessedAt) }}</el-descriptions-item>
          <el-descriptions-item label="有效期至">{{ formatDate(currentDetail.validUntil) }}</el-descriptions-item>
        </el-descriptions>
        <el-divider />
        <div class="assessment-data">
          <h4>评估数据</h4>
          <pre>{{ formatAssessmentData(currentDetail.assessmentData) }}</pre>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import {
  getMyCreditScore,
  assessCredit,
  getUserAssessments,
  getCreditLevelColor,
  getRiskLevelColor,
  getRiskLevelText,
  CREDIT_LEVELS,
  type CreditAssessment
} from '@/api/finance/credit'

const loading = ref(false)
const refreshing = ref(false)
const historyLoading = ref(false)
const assessment = ref<CreditAssessment | null>(null)
const historyList = ref<CreditAssessment[]>([])
const detailDialogVisible = ref(false)
const currentDetail = ref<CreditAssessment | null>(null)

const creditLevels = CREDIT_LEVELS

const isValid = computed(() => {
  if (!assessment.value) return false
  const validUntil = new Date(assessment.value.validUntil)
  return validUntil >= new Date()
})

const loadMyScore = async () => {
  loading.value = true
  try {
    assessment.value = await getMyCreditScore()
  } catch (error) {
    console.error('加载信用评分失败:', error)
  } finally {
    loading.value = false
  }
}

const refreshScore = async () => {
  refreshing.value = true
  try {
    assessment.value = await assessCredit()
    ElMessage.success('信用评估完成')
    await loadHistory()
  } catch (error) {
    console.error('重新评估失败:', error)
    ElMessage.error('重新评估失败')
  } finally {
    refreshing.value = false
  }
}

const loadHistory = async () => {
  if (!assessment.value?.userId) return
  
  historyLoading.value = true
  try {
    historyList.value = await getUserAssessments(assessment.value.userId)
  } catch (error) {
    console.error('加载历史记录失败:', error)
  } finally {
    historyLoading.value = false
  }
}

const viewDetail = (row: CreditAssessment) => {
  currentDetail.value = row
  detailDialogVisible.value = true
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
  loadMyScore()
  loadHistory()
})
</script>

<style scoped>
.my-credit-score {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.score-card {
  margin-bottom: 20px;
}

.score-content {
  text-align: center;
}

.score-display {
  padding: 20px 0;
}

.score-number {
  font-size: 72px;
  font-weight: bold;
  line-height: 1;
  margin-bottom: 10px;
}

.score-label {
  font-size: 18px;
  color: #606266;
}

.score-details {
  padding: 20px 0;
}

.detail-item {
  text-align: center;
  padding: 10px 0;
}

.detail-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.detail-value {
  font-size: 16px;
}

.info-item {
  padding: 8px 0;
}

.info-label {
  color: #606266;
  font-weight: 500;
}

.info-value {
  color: #303133;
}

.level-guide-card,
.history-card {
  margin-bottom: 20px;
}

.detail-dialog-content {
  padding: 10px;
}

.assessment-data h4 {
  margin-bottom: 10px;
  color: #303133;
}

.assessment-data pre {
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 12px;
  line-height: 1.5;
}
</style>
