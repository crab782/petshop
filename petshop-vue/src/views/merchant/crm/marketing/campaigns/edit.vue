<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElMessage,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElDatePicker,
  ElRadio,
  ElRadioGroup,
  ElCard,
  ElDivider,
  ElButton
} from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { getCampaignDetail, createCampaign, updateCampaign, type MarketingCampaign } from '@/api/crm'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

const campaignId = computed(() => {
  const id = route.params.id || route.query.id
  return id ? Number(id) : null
})
const isEdit = computed(() => !!campaignId.value)
const pageTitle = computed(() => isEdit.value ? '编辑活动' : '创建活动')

const formRef = ref<FormInstance>()
const loading = ref(false)

const activityTypes = [
  { label: '折扣活动', value: 'discount' },
  { label: '优惠券活动', value: 'coupon' },
  { label: '积分活动', value: 'points' },
  { label: '赠品活动', value: 'gift' },
  { label: '团购活动', value: 'groupbuy' },
  { label: '秒杀活动', value: 'seckill' }
]

const targetAudiences = [
  { label: '所有客户', value: 'all' },
  { label: '新客户', value: 'new' },
  { label: '活跃客户', value: 'active' },
  { label: 'VIP 客户', value: 'vip' }
]

const initialFormData = {
  name: '',
  type: 'discount',
  description: '',
  startTime: '',
  endTime: '',
  budget: 0,
  targetAudience: 'all'
}

const formData = ref<Partial<MarketingCampaign>>({ ...initialFormData })

const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入活动名称', trigger: 'blur' },
    { max: 100, message: '活动名称最多 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择活动类型', trigger: 'change' }
  ],
  startTime: [
    { required: true, message: '请选择开始时间', trigger: 'change' }
  ],
  endTime: [
    { required: true, message: '请选择结束时间', trigger: 'change' }
  ],
  budget: [
    { required: true, message: '请输入活动预算', trigger: 'blur' },
    { type: 'number', min: 0, message: '预算最小为 0', trigger: 'blur' }
  ],
  targetAudience: [
    { required: true, message: '请选择目标客户群', trigger: 'change' }
  ]
})

const fetchCampaignData = async () => {
  if (!campaignId.value) return

  loading.value = true
  try {
    const data = await getCampaignDetail(campaignId.value)
    formData.value = {
      name: data.name || '',
      type: data.type || 'discount',
      description: data.description || '',
      startTime: data.startTime || '',
      endTime: data.endTime || '',
      budget: data.budget || 0,
      targetAudience: data.targetAudience || 'all'
    }
  } catch (error) {
    console.error('获取活动信息失败:', error)
    ElMessage.error('获取活动信息失败')
    router.push('/merchant/crm/marketing/campaigns')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return
  } catch {
    return
  }

  if (dayjs(formData.value.endTime).isBefore(dayjs(formData.value.startTime))) {
    ElMessage.error('结束时间不能早于开始时间')
    return
  }

  loading.value = true
  try {
    const data = {
      name: formData.value.name,
      type: formData.value.type,
      description: formData.value.description,
      startTime: formData.value.startTime,
      endTime: formData.value.endTime,
      budget: formData.value.budget,
      targetAudience: formData.value.targetAudience
    }

    if (isEdit.value && campaignId.value) {
      await updateCampaign(campaignId.value, data)
      ElMessage.success('更新成功')
    } else {
      await createCampaign(data)
      ElMessage.success('创建成功')
    }
    router.push('/merchant/crm/marketing/campaigns')
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  router.push('/merchant/crm/marketing/campaigns')
}

const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 86400000
}

onMounted(() => {
  if (isEdit.value) {
    fetchCampaignData()
  }
})
</script>

<template>
  <div class="campaign-edit-page">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">{{ pageTitle }}</span>
          <el-button @click="handleCancel">返回列表</el-button>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="form-card">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="140px"
        class="campaign-form"
        v-loading="loading"
      >
        <el-form-item label="活动名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入活动名称"
            maxlength="100"
            show-word-limit
            :disabled="loading"
          />
        </el-form-item>

        <el-form-item label="活动类型" prop="type">
          <el-select
            v-model="formData.type"
            placeholder="请选择活动类型"
            style="width: 100%"
            :disabled="loading"
          >
            <el-option
              v-for="item in activityTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="目标客户群" prop="targetAudience">
          <el-radio-group v-model="formData.targetAudience" :disabled="loading">
            <el-radio
              v-for="item in targetAudiences"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="活动时间" prop="startTime">
          <div style="display: flex; gap: 12px; align-items: center">
            <el-date-picker
              v-model="formData.startTime"
              type="datetime"
              placeholder="选择开始时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 200px"
              :disabled="loading"
              :disabled-date="disabledDate"
            />
            <span>至</span>
            <el-date-picker
              v-model="formData.endTime"
              type="datetime"
              placeholder="选择结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 200px"
              :disabled="loading"
              :disabled-date="disabledDate"
            />
          </div>
        </el-form-item>

        <el-form-item label="活动预算" prop="budget">
          <el-input-number
            v-model="formData.budget"
            :precision="2"
            :min="0"
            :step="100"
            placeholder="请输入活动预算"
            :disabled="loading"
            style="width: 200px"
          />
          <span style="margin-left: 8px; color: #909399">元</span>
        </el-form-item>

        <el-form-item label="活动描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="4"
            placeholder="请输入活动描述（选填）"
            maxlength="500"
            show-word-limit
            :disabled="loading"
          />
        </el-form-item>

        <el-divider />

        <el-form-item class="form-actions">
          <el-button @click="handleCancel" :disabled="loading">
            取消
          </el-button>
          <el-button
            type="primary"
            :loading="loading"
            @click="handleSubmit"
          >
            {{ isEdit ? '更新' : '保存' }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.campaign-edit-page {
  padding: 0;
}

.title-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.form-card {
  border-radius: 12px;
}

.campaign-form {
  max-width: 800px;
}

.form-actions {
  margin-top: 32px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
