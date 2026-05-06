<template>
  <div class="qualification-detail-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>资质详情</span>
          <div>
            <el-button @click="$router.back()">
              <el-icon><Back /></el-icon>
              返回
            </el-button>
            <el-button
              v-if="qualification.status === 'submitted'"
              type="warning"
              @click="$router.push(`/merchant/qualification/review?id=${qualification.id}`)"
            >
              <el-icon><Edit /></el-icon>
              审核
            </el-button>
          </div>
        </div>
      </template>

      <div v-loading="loading">
        <!-- 基本信息 -->
        <el-descriptions title="基本信息" :column="2" border class="mb-4">
          <el-descriptions-item label="资质ID">
            {{ qualification.id }}
          </el-descriptions-item>
          <el-descriptions-item label="商户ID">
            {{ qualification.merchantId }}
          </el-descriptions-item>
          <el-descriptions-item label="资质类型">
            {{ getQualificationTypeName(qualification.qualificationType) }}
          </el-descriptions-item>
          <el-descriptions-item label="资质名称">
            {{ qualification.qualificationName }}
          </el-descriptions-item>
          <el-descriptions-item label="状态" :span="2">
            <el-tag :type="getStatusType(qualification.status)">
              {{ qualification.statusDescription }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <!-- 时间信息 -->
        <el-descriptions title="时间信息" :column="2" border class="mb-4">
          <el-descriptions-item label="发证日期">
            {{ qualification.issueDate || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="有效期至">
            {{ qualification.expiryDate || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="剩余天数">
            <span :class="{ 'text-danger': qualification.remainingDays < 30 && qualification.remainingDays >= 0 }">
              {{ qualification.remainingDays !== null ? qualification.remainingDays + '天' : '-' }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ qualification.createdTime }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间" :span="2">
            {{ qualification.updatedTime }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 审核信息 -->
        <el-descriptions
          v-if="qualification.reviewTime || qualification.reviewComment"
          title="审核信息"
          :column="2"
          border
          class="mb-4"
        >
          <el-descriptions-item label="审核时间">
            {{ qualification.reviewTime || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="审核人ID">
            {{ qualification.reviewerId || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="审核备注" :span="2">
            {{ qualification.reviewComment || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 资质文件 -->
        <div v-if="qualification.fileUrl" class="file-section mb-4">
          <h4>资质文件</h4>
          <el-image
            :src="qualification.fileUrl"
            style="max-width: 100%; max-height: 500px"
            fit="contain"
            :preview-src-list="[qualification.fileUrl]"
          />
        </div>

        <!-- OCR识别结果 -->
        <div v-if="qualification.ocrData" class="ocr-section">
          <h4>OCR识别数据</h4>
          <pre class="json-display">{{ formatJSON(qualification.ocrData) }}</pre>
        </div>

        <!-- 操作按钮 -->
        <div class="action-buttons">
          <el-button type="primary" @click="handleDownload">
            <el-icon><Download /></el-icon>
            下载文件
          </el-button>
          <el-button type="info" @click="handlePrint">
            <el-icon><Printer /></el-icon>
            打印
          </el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Back, Edit, Download, Printer } from '@element-plus/icons-vue'
import { getQualification } from '@/api/merchant/merchant-qualification'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const qualification = ref<any>({})

const loadQualification = async () => {
  const id = Number(route.params.id)
  if (!id) {
    ElMessage.error('资质ID不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    const res = await getQualification(id)
    if (res.data.code === 200) {
      qualification.value = res.data.data || {}
    }
  } catch (error) {
    ElMessage.error('获取资质信息失败')
  } finally {
    loading.value = false
  }
}

const getQualificationTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    business_license: '营业执照',
    food_license: '食品经营许可证',
    animal_quarantine: '动物检疫合格证',
    veterinary_license: '兽药经营许可证',
    pet_service: '宠物服务经营许可证'
  }
  return typeMap[type] || type
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'info',
    submitted: 'warning',
    reviewing: 'warning',
    approved: 'success',
    rejected: 'danger',
    expired: 'info'
  }
  return typeMap[status] || 'info'
}

const formatJSON = (jsonStr: string) => {
  try {
    return JSON.stringify(JSON.parse(jsonStr), null, 2)
  } catch {
    return jsonStr
  }
}

const handleDownload = () => {
  if (qualification.value.fileUrl) {
    window.open(qualification.value.fileUrl, '_blank')
  }
}

const handlePrint = () => {
  window.print()
}

onMounted(() => {
  loadQualification()
})
</script>

<style scoped>
.qualification-detail-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mb-4 {
  margin-bottom: 16px;
}

.file-section h4,
.ocr-section h4 {
  margin-bottom: 12px;
  font-weight: bold;
}

.json-display {
  background-color: #f5f7fa;
  padding: 16px;
  border-radius: 4px;
  font-family: monospace;
  overflow-x: auto;
}

.action-buttons {
  margin-top: 20px;
  display: flex;
  gap: 12px;
}

.text-danger {
  color: #f56c6c;
}
</style>
