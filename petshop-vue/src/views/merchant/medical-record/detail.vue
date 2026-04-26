<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElTimeline, ElTimelineItem, ElTag, ElButton, ElDescriptions, ElDescriptionsItem, ElImage, ElTable, ElTableColumn } from 'element-plus'
import {
  getMerchantMedicalRecordDetail,
  getMerchantPrescriptions,
  getMerchantExaminations,
  type MedicalRecord,
  type Prescription,
  type Examination
} from '@/api/medical'
import { Edit, Back, Printer, Download } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const recordId = computed(() => {
  const id = route.params.id || route.query.id
  return id ? Number(id) : null
})

const medicalRecord = ref<MedicalRecord | null>(null)
const loading = ref(false)

// 相关处方
const prescriptions = ref<Prescription[]>([])
const loadingPrescriptions = ref(false)

// 相关检查
const examinations = ref<Examination[]>([])
const loadingExaminations = ref(false)

// 宠物病历时间线
const medicalHistory = ref<MedicalRecord[]>([])
const loadingHistory = ref(false)

// 获取病历详情
const fetchMedicalRecord = async () => {
  if (!recordId.value) return

  loading.value = true
  try {
    const result = await getMerchantMedicalRecordDetail(recordId.value)
    if (result) {
      medicalRecord.value = result

      // 加载宠物的其他病历
      await fetchMedicalHistory(result.petId)
    } else {
      ElMessage.error('获取病历详情失败')
      router.push('/merchant/medical-record')
    }
  } catch (error) {
    console.error('获取病历详情失败:', error)
    ElMessage.error('获取病历详情失败')
    router.push('/merchant/medical-record')
  } finally {
    loading.value = false
  }
}

// 获取宠物病历历史
const fetchMedicalHistory = async (petId: number) => {
  loadingHistory.value = true
  try {
    // 这里应该调用 API 获取该宠物的所有病历
    // 暂时使用模拟数据
    medicalHistory.value = [
      {
        id: 1,
        petId: petId,
        petName: '宠物 1',
        merchantId: 1,
        departmentId: 1,
        departmentName: '内科',
        diagnosis: '感冒',
        symptoms: '流鼻涕、打喷嚏',
        treatment: '药物治疗',
        doctorName: '张医生',
        visitDate: '2024-01-15',
        status: 'completed',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T11:00:00Z'
      },
      {
        id: 2,
        petId: petId,
        petName: '宠物 1',
        merchantId: 1,
        departmentId: 2,
        departmentName: '外科',
        diagnosis: '皮肤外伤',
        symptoms: '腿部划伤',
        treatment: '清创缝合',
        doctorName: '李医生',
        visitDate: '2024-03-20',
        status: 'completed',
        createdAt: '2024-03-20T14:00:00Z',
        updatedAt: '2024-03-20T15:00:00Z'
      }
    ]
  } catch (error) {
    console.error('获取病历历史失败:', error)
  } finally {
    loadingHistory.value = false
  }
}

// 获取相关处方
const fetchPrescriptions = async () => {
  if (!recordId.value) return

  loadingPrescriptions.value = true
  try {
    const res = await getMerchantPrescriptions({ recordId: recordId.value })
    // request.ts拦截器已解包，res直接是数据数组
    prescriptions.value = res || []
  } catch (error) {
    console.error('获取处方列表失败:', error)
  } finally {
    loadingPrescriptions.value = false
  }
}

// 获取相关检查
const fetchExaminations = async () => {
  if (!recordId.value) return

  loadingExaminations.value = true
  try {
    const res = await getMerchantExaminations({ recordId: recordId.value })
    // request.ts拦截器已解包，res直接是数据数组
    examinations.value = res || []
  } catch (error) {
    console.error('获取检查列表失败:', error)
  } finally {
    loadingExaminations.value = false
  }
}

// 编辑病历
const handleEdit = () => {
  router.push(`/merchant/medical-record/edit?id=${recordId.value}`)
}

// 返回列表
const handleBack = () => {
  router.back()
}

// 打印病历
const handlePrint = () => {
  window.print()
}

// 下载附件
const handleDownloadAttachment = (attachment: any) => {
  // 实现下载逻辑
  const link = document.createElement('a')
  link.href = attachment.fileUrl
  link.download = attachment.fileName
  link.click()
}

// 格式化日期
const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

// 格式化日期时间
const formatDateTime = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

// 状态标签类型
const getStatusTagType = (status: string) => {
  const tagTypeMap: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    'completed': 'success',
    'pending': 'warning',
    'cancelled': 'danger'
  }
  return tagTypeMap[status] || 'info'
}

// 状态文本
const getStatusText = (status: string) => {
  const statusTextMap: Record<string, string> = {
    'completed': '已完成',
    'pending': '待处理',
    'cancelled': '已取消'
  }
  return statusTextMap[status] || status
}

// 打印样式
const printStyles = `
@media print {
  .no-print {
    display: none !important;
  }
  .print-only {
    display: block !important;
  }
  body {
    background: white;
  }
  .el-card {
    box-shadow: none !important;
    border: 1px solid #ddd !important;
  }
}
`

onMounted(() => {
  if (recordId.value) {
    fetchMedicalRecord()
    fetchPrescriptions()
    fetchExaminations()
  }
})
</script>

<template>
  <div class="medical-record-detail">
    <style v-html="printStyles"></style>

    <!-- 页面头部操作 -->
    <div class="page-header no-print">
      <div class="header-left">
        <el-button :icon="Back" @click="handleBack">返回</el-button>
        <h2 class="page-title">病历详情</h2>
      </div>
      <div class="header-actions">
        <el-button :icon="Printer" @click="handlePrint">打印</el-button>
        <el-button type="primary" :icon="Edit" @click="handleEdit">编辑</el-button>
      </div>
    </div>

    <div v-loading="loading" class="detail-content">
      <template v-if="medicalRecord">
        <!-- 基本信息卡片 -->
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">基本信息</span>
              <el-tag :type="getStatusTagType(medicalRecord.status)" size="large">
                {{ getStatusText(medicalRecord.status) }}
              </el-tag>
            </div>
          </template>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="病历编号">{{ medicalRecord.id }}</el-descriptions-item>
            <el-descriptions-item label="宠物名称">{{ medicalRecord.petName }}</el-descriptions-item>
            <el-descriptions-item label="科室">{{ medicalRecord.departmentName }}</el-descriptions-item>
            <el-descriptions-item label="医生">{{ medicalRecord.doctorName }}</el-descriptions-item>
            <el-descriptions-item label="就诊日期">{{ formatDateTime(medicalRecord.visitDate) }}</el-descriptions-item>
            <el-descriptions-item label="复诊日期">
              {{ medicalRecord.followUpDate ? formatDateTime(medicalRecord.followUpDate) : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDateTime(medicalRecord.createdAt) }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{ formatDateTime(medicalRecord.updatedAt) }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- SOAP 病历卡片 -->
        <el-card class="info-card soap-card">
          <template #header>
            <span class="card-title">SOAP 病历记录</span>
          </template>

          <div class="soap-sections">
            <div class="soap-section">
              <h4 class="soap-title">
                <span class="soap-letter">S</span>
                主观症状 (Subjective)
              </h4>
              <p class="soap-content">{{ medicalRecord.symptoms || '无' }}</p>
            </div>

            <div class="soap-section">
              <h4 class="soap-title">
                <span class="soap-letter">O</span>
                客观检查 (Objective)
              </h4>
              <p class="soap-content">{{ medicalRecord.treatment || '无' }}</p>
            </div>

            <div class="soap-section">
              <h4 class="soap-title">
                <span class="soap-letter">A</span>
                评估诊断 (Assessment)
              </h4>
              <p class="soap-content">{{ medicalRecord.diagnosis || '无' }}</p>
            </div>

            <div class="soap-section">
              <h4 class="soap-title">
                <span class="soap-letter">P</span>
                治疗计划 (Plan)
              </h4>
              <p class="soap-content">{{ medicalRecord.treatment || '无' }}</p>
            </div>
          </div>
        </el-card>

        <!-- 附件卡片 -->
        <el-card v-if="medicalRecord.attachments && medicalRecord.attachments.length > 0" class="info-card">
          <template #header>
            <span class="card-title">附件</span>
          </template>

          <div class="attachment-list">
            <div
              v-for="attachment in medicalRecord.attachments"
              :key="attachment.id"
              class="attachment-item"
            >
              <div class="attachment-info">
                <el-icon class="attachment-icon"><Download /></el-icon>
                <span class="attachment-name">{{ attachment.fileName }}</span>
                <span class="attachment-size">({{ (attachment.fileSize / 1024).toFixed(2) }} KB)</span>
              </div>
              <el-button type="primary" link :icon="Download" @click="handleDownloadAttachment(attachment)">
                下载
              </el-button>
            </div>
          </div>
        </el-card>

        <!-- 病历时间线 -->
        <el-card class="info-card">
          <template #header>
            <span class="card-title">宠物病历历史</span>
          </template>

          <div v-loading="loadingHistory">
            <el-timeline>
              <el-timeline-item
                v-for="record in medicalHistory"
                :key="record.id"
                :timestamp="formatDateTime(record.visitDate)"
                placement="top"
                :type="record.status === 'completed' ? 'success' : record.status === 'cancelled' ? 'danger' : 'warning'"
              >
                <el-card class="timeline-card">
                  <div class="timeline-content">
                    <div class="timeline-header">
                      <span class="timeline-department">{{ record.departmentName }}</span>
                      <el-tag :type="getStatusTagType(record.status)" size="small">
                        {{ getStatusText(record.status) }}
                      </el-tag>
                    </div>
                    <div class="timeline-diagnosis">
                      <strong>诊断：</strong>{{ record.diagnosis }}
                    </div>
                    <div class="timeline-doctor">
                      <strong>医生：</strong>{{ record.doctorName }}
                    </div>
                  </div>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </div>
        </el-card>

        <!-- 相关处方 -->
        <el-card v-loading="loadingPrescriptions" class="info-card">
          <template #header>
            <span class="card-title">相关处方</span>
          </template>

          <el-table v-if="prescriptions.length > 0" :data="prescriptions" style="width: 100%">
            <el-table-column prop="id" label="处方编号" width="100" />
            <el-table-column prop="diagnosis" label="诊断" min-width="150" show-overflow-tooltip />
            <el-table-column label="药品明细" min-width="200">
              <template #default="{ row }">
                <div v-if="row.items && row.items.length > 0">
                  <div v-for="item in row.items" :key="item.id" class="medicine-item">
                    {{ item.medicineName }} × {{ item.quantity }}
                  </div>
                </div>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="总金额" width="100">
              <template #default="{ row }">
                ¥{{ row.totalAmount.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusTagType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>

          <el-empty v-else description="暂无相关处方" />
        </el-card>

        <!-- 相关检查 -->
        <el-card v-loading="loadingExaminations" class="info-card">
          <template #header>
            <span class="card-title">相关检查</span>
          </template>

          <el-table v-if="examinations.length > 0" :data="examinations" style="width: 100%">
            <el-table-column prop="id" label="检查编号" width="100" />
            <el-table-column prop="examinationName" label="检查项目" min-width="150" />
            <el-table-column prop="examinationType" label="检查类型" width="120" />
            <el-table-column prop="examinationDate" label="检查日期" width="120">
              <template #default="{ row }">
                {{ formatDate(row.examinationDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="result" label="检查结果" min-width="200" show-overflow-tooltip />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusTagType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>

          <el-empty v-else description="暂无相关检查" />
        </el-card>
      </template>
    </div>
  </div>
</template>

<style scoped>
.medical-record-detail {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.soap-card {
  background: #f8f9fa;
}

.soap-sections {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.soap-section {
  background: white;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.soap-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 12px 0;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.soap-letter {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #409eff;
  color: white;
  font-weight: bold;
  font-size: 16px;
}

.soap-content {
  margin: 0;
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
}

.attachment-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.attachment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
}

.attachment-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.attachment-icon {
  font-size: 20px;
  color: #409eff;
}

.attachment-name {
  font-weight: 500;
  color: #303133;
}

.attachment-size {
  color: #909399;
  font-size: 12px;
}

.timeline-card {
  background: #f8f9fa;
}

.timeline-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timeline-department {
  font-weight: 600;
  color: #303133;
}

.timeline-diagnosis,
.timeline-doctor {
  color: #606266;
  font-size: 14px;
}

.medicine-item {
  padding: 4px 0;
  border-bottom: 1px solid #f0f0f0;
}

.medicine-item:last-child {
  border-bottom: none;
}

@media print {
  .no-print {
    display: none !important;
  }

  .info-card {
    break-inside: avoid;
    box-shadow: none !important;
    border: 1px solid #ddd !important;
  }
}
</style>
