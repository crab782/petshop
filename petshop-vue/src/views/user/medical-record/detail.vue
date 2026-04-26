<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getUserMedicalRecordDetail, type MedicalRecord } from '@/api/medical'
import { ArrowLeft, Download, Printer, Document, Clock, User, House } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const medicalRecord = ref<MedicalRecord | null>(null)

const fetchMedicalRecordDetail = async () => {
  const id = Number(route.params.id)
  if (!id) {
    ElMessage.error('无效的医疗记录 ID')
    router.back()
    return
  }

  loading.value = true
  try {
    const res = await getUserMedicalRecordDetail(id)
    medicalRecord.value = res
  } catch {
    ElMessage.error('获取医疗记录详情失败')
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const handlePrint = () => {
  window.print()
}

const handleDownload = (fileUrl: string, fileName: string) => {
  const link = document.createElement('a')
  link.href = fileUrl
  link.download = fileName
  link.click()
}

const getStatusTagType = (status: string) => {
  switch (status) {
    case 'completed':
      return 'success'
    case 'pending':
      return 'warning'
    case 'cancelled':
      return 'danger'
    default:
      return 'info'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'completed':
      return '已完成'
    case 'pending':
      return '进行中'
    case 'cancelled':
      return '已取消'
    default:
      return status
  }
}

onMounted(() => {
  fetchMedicalRecordDetail()
})
</script>

<template>
  <div class="medical-record-detail">
    <div v-loading="loading" class="container">
      <template v-if="medicalRecord">
        <div class="page-header">
          <div class="header-left">
            <el-button :icon="ArrowLeft" circle @click="handleBack" />
            <div class="header-title">
              <h1 class="page-title">医疗记录详情</h1>
              <p class="page-description">就诊编号：{{ medicalRecord.id }}</p>
            </div>
          </div>
          <div class="header-actions">
            <el-button :icon="Printer" @click="handlePrint">打印</el-button>
          </div>
        </div>

        <div class="content-grid">
          <div class="main-content">
            <el-card class="info-card">
              <template #header>
                <div class="card-header">
                  <h3 class="card-title">基本信息</h3>
                  <el-tag :type="getStatusTagType(medicalRecord.status)" size="large">
                    {{ getStatusText(medicalRecord.status) }}
                  </el-tag>
                </div>
              </template>

              <el-descriptions :column="2" border>
                <el-descriptions-item label="宠物名称">
                  <div class="pet-info">
                    <el-avatar :size="32" :src="medicalRecord.petName" />
                    {{ medicalRecord.petName }}
                  </div>
                </el-descriptions-item>
                <el-descriptions-item label="就诊日期">
                  <el-icon><Clock /></el-icon>
                  {{ medicalRecord.visitDate }}
                </el-descriptions-item>
                <el-descriptions-item label="科室">
                  <el-icon><House /></el-icon>
                  {{ medicalRecord.departmentName }}
                </el-descriptions-item>
                <el-descriptions-item label="医生">
                  <el-icon><User /></el-icon>
                  {{ medicalRecord.doctorName }}
                </el-descriptions-item>
              </el-descriptions>
            </el-card>

            <el-card class="soap-card">
              <template #header>
                <h3 class="card-title">SOAP 病历记录</h3>
              </template>

              <div class="soap-content">
                <div class="soap-section">
                  <div class="soap-label">
                    <span class="label-badge">S</span>
                    <span>主观资料 (Subjective)</span>
                  </div>
                  <div class="soap-text">
                    {{ medicalRecord.symptoms || '无' }}
                  </div>
                </div>

                <div class="soap-section">
                  <div class="soap-label">
                    <span class="label-badge">O</span>
                    <span>客观资料 (Objective)</span>
                  </div>
                  <div class="soap-text">
                    {{ medicalRecord.diagnosis || '无' }}
                  </div>
                </div>

                <div class="soap-section">
                  <div class="soap-label">
                    <span class="label-badge">A</span>
                    <span>评估 (Assessment)</span>
                  </div>
                  <div class="soap-text">
                    {{ medicalRecord.diagnosis || '无' }}
                  </div>
                </div>

                <div class="soap-section">
                  <div class="soap-label">
                    <span class="label-badge">P</span>
                    <span>计划 (Plan)</span>
                  </div>
                  <div class="soap-text">
                    {{ medicalRecord.treatment || '无' }}
                  </div>
                </div>
              </div>
            </el-card>

            <el-card class="attachments-card" v-if="medicalRecord.attachments && medicalRecord.attachments.length > 0">
              <template #header>
                <h3 class="card-title">
                  <el-icon><Document /></el-icon>
                  附件列表
                </h3>
              </template>

              <el-table :data="medicalRecord.attachments" style="width: 100%">
                <el-table-column prop="fileName" label="文件名" min-width="200" />
                <el-table-column prop="fileType" label="类型" width="120" />
                <el-table-column prop="fileSize" label="大小" width="100">
                  <template #default="{ row }">
                    {{ (row.fileSize / 1024).toFixed(2) }} KB
                  </template>
                </el-table-column>
                <el-table-column prop="createdAt" label="上传时间" width="160" />
                <el-table-column label="操作" width="120">
                  <template #default="{ row }">
                    <el-button
                      type="primary"
                      size="small"
                      :icon="Download"
                      @click="handleDownload(row.fileUrl, row.fileName)"
                    >
                      下载
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>

            <el-card class="prescriptions-card">
              <template #header>
                <h3 class="card-title">相关处方</h3>
              </template>

              <el-empty v-if="!medicalRecord.attachments || medicalRecord.attachments.length === 0" description="暂无处方记录" />
              
              <el-table v-else :data="medicalRecord.attachments" style="width: 100%">
                <el-table-column prop="fileName" label="处方名称" min-width="200" />
                <el-table-column label="操作" width="120">
                  <template #default="{ row }">
                    <el-button
                      type="primary"
                      size="small"
                      :icon="Download"
                      @click="handleDownload(row.fileUrl, row.fileName)"
                    >
                      下载
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>

            <el-card class="examinations-card">
              <template #header>
                <h3 class="card-title">相关检查</h3>
              </template>

              <el-empty description="暂无检查记录" />
            </el-card>
          </div>

          <div class="sidebar">
            <el-card class="summary-card">
              <template #header>
                <h3 class="card-title">就诊摘要</h3>
              </template>

              <div class="summary-content">
                <div class="summary-item">
                  <div class="summary-label">就诊日期</div>
                  <div class="summary-value">{{ medicalRecord.visitDate }}</div>
                </div>

                <div class="summary-item">
                  <div class="summary-label">科室</div>
                  <div class="summary-value">{{ medicalRecord.departmentName }}</div>
                </div>

                <div class="summary-item">
                  <div class="summary-label">医生</div>
                  <div class="summary-value">{{ medicalRecord.doctorName }}</div>
                </div>

                <div class="summary-item">
                  <div class="summary-label">状态</div>
                  <div class="summary-value">
                    <el-tag :type="getStatusTagType(medicalRecord.status)">
                      {{ getStatusText(medicalRecord.status) }}
                    </el-tag>
                  </div>
                </div>

                <div class="summary-item" v-if="medicalRecord.followUpDate">
                  <div class="summary-label">复诊日期</div>
                  <div class="summary-value">{{ medicalRecord.followUpDate }}</div>
                </div>
              </div>
            </el-card>

            <el-card class="actions-card">
              <template #header>
                <h3 class="card-title">快捷操作</h3>
              </template>

              <div class="actions-list">
                <el-button type="primary" block @click="handlePrint">
                  打印病历
                </el-button>
                <el-button block @click="handleBack">
                  返回列表
                </el-button>
              </div>
            </el-card>
          </div>
        </div>
      </template>

      <el-empty v-else-if="!loading" description="医疗记录不存在" />
    </div>
  </div>
</template>

<style scoped>
.medical-record-detail {
  min-height: 100vh;
  padding: 20px;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-title {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.page-description {
  font-size: 14px;
  color: #666666;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 24px;
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.info-card,
.soap-card,
.attachments-card,
.prescriptions-card,
.examinations-card,
.summary-card,
.actions-card {
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.pet-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.soap-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.soap-section {
  padding: 16px;
  background-color: #f9f9f9;
  border-radius: 8px;
  border-left: 4px solid #4CAF50;
}

.soap-label {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  font-weight: 500;
  color: #333333;
}

.label-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background-color: #4CAF50;
  color: white;
  border-radius: 50%;
  font-weight: bold;
  font-size: 14px;
}

.soap-text {
  font-size: 14px;
  color: #666666;
  line-height: 1.6;
}

.summary-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.summary-label {
  font-size: 13px;
  color: #666666;
}

.summary-value {
  font-size: 15px;
  font-weight: 500;
  color: #333333;
}

.actions-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

@media print {
  .page-header,
  .header-actions,
  .actions-card {
    display: none;
  }

  .content-grid {
    display: block;
  }

  .sidebar {
    display: none;
  }

  .card {
    break-inside: avoid;
  }
}

@media (max-width: 768px) {
  .medical-record-detail {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .content-grid {
    grid-template-columns: 1fr;
  }

  .soap-section {
    padding: 12px;
  }
}
</style>
