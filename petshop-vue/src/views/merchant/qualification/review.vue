<template>
  <div class="qualification-review-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>资质审核</span>
          <el-button @click="$router.back()">
            <el-icon><Back /></el-icon>
            返回
          </el-button>
        </div>
      </template>

      <div v-loading="loading">
        <!-- 资质信息 -->
        <el-descriptions title="资质信息" :column="2" border class="mb-4">
          <el-descriptions-item label="资质类型">
            {{ getQualificationTypeName(qualification.qualificationType) }}
          </el-descriptions-item>
          <el-descriptions-item label="资质名称">
            {{ qualification.qualificationName }}
          </el-descriptions-item>
          <el-descriptions-item label="当前状态">
            <el-tag :type="getStatusType(qualification.status)">
              {{ qualification.statusDescription }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="商户ID">
            {{ qualification.merchantId }}
          </el-descriptions-item>
          <el-descriptions-item label="发证日期" :span="2">
            {{ qualification.issueDate || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="有效期至" :span="2">
            {{ qualification.expiryDate || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">
            {{ qualification.createdTime }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 资质文件预览 -->
        <div v-if="qualification.fileUrl" class="file-preview-section mb-4">
          <h4>资质文件</h4>
          <el-image
            :src="qualification.fileUrl"
            style="max-width: 100%; max-height: 500px"
            fit="contain"
            :preview-src-list="[qualification.fileUrl]"
          />
        </div>

        <!-- OCR识别结果 -->
        <div v-if="qualification.ocrData" class="ocr-result-section mb-4">
          <h4>OCR识别结果</h4>
          <el-input
            type="textarea"
            :value="qualification.ocrData"
            :rows="4"
            readonly
          />
        </div>

        <!-- 审核表单 -->
        <el-divider />
        <h4 class="mb-4">审核操作</h4>
        <el-form
          ref="formRef"
          :model="reviewForm"
          :rules="reviewRules"
          label-width="100px"
          style="max-width: 600px"
        >
          <el-form-item label="审核结果" prop="reviewResult">
            <el-radio-group v-model="reviewForm.reviewResult">
              <el-radio label="approved">
                <el-tag type="success">通过</el-tag>
              </el-radio>
              <el-radio label="rejected">
                <el-tag type="danger">拒绝</el-tag>
              </el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="审核备注" prop="reviewComment">
            <el-input
              v-model="reviewForm.reviewComment"
              type="textarea"
              :rows="4"
              placeholder="请输入审核备注（拒绝时必填）"
            />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
              提交审核
            </el-button>
            <el-button @click="$router.back()">取消</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Back } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { getQualification, reviewQualification } from '@/api/merchant/merchant-qualification'

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()

const loading = ref(false)
const submitLoading = ref(false)
const qualification = ref<any>({})

const reviewForm = reactive({
  reviewResult: 'approved',
  reviewComment: '',
  reviewerId: 1
})

const reviewRules: FormRules = {
  reviewResult: [{ required: true, message: '请选择审核结果', trigger: 'change' }]
}

const loadQualification = async () => {
  const id = Number(route.query.id)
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

const handleSubmit = async () => {
  if (!formRef.value) return

  // 如果拒绝，备注必填
  if (reviewForm.reviewResult === 'rejected' && !reviewForm.reviewComment) {
    ElMessage.warning('拒绝时审核备注必填')
    return
  }

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await ElMessageBox.confirm('确认提交审核结果？', '提示', {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning'
        })

        const id = Number(route.query.id)
        const res = await reviewQualification(id, reviewForm)
        if (res.data.code === 200) {
          ElMessage.success('审核成功')
          router.push('/merchant/qualification')
        }
      } catch (error: any) {
        if (error !== 'cancel') {
          ElMessage.error('审核失败')
        }
      }
    }
  })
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

onMounted(() => {
  loadQualification()
})
</script>

<style scoped>
.qualification-review-container {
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

.file-preview-section h4,
.ocr-result-section h4 {
  margin-bottom: 12px;
  font-weight: bold;
}
</style>
