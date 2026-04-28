<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import {
  getCampaignDetail,
  createCampaign,
  updateCampaign,
  type MarketingCampaign,
  type CampaignRules
} from '@/api/admin/crm/marketing'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitLoading = ref(false)
const isEdit = ref(false)
const campaignId = ref<number | null>(null)

const formRef = ref()

const formData = ref<Partial<MarketingCampaign>>({
  name: '',
  type: 'discount',
  description: '',
  startTime: '',
  endTime: '',
  budget: undefined,
  targetAudience: 'all',
  rules: {
    discountType: 'percentage',
    discountValue: undefined,
    minPurchase: undefined,
    maxDiscount: undefined,
    participationLimit: undefined,
    requirements: ''
  },
  status: 'draft'
})

const rules = {
  name: [
    { required: true, message: '请输入活动名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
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
    { required: false, message: '请输入预算', trigger: 'blur' }
  ]
}

const campaignTypes = [
  { label: '折扣活动', value: 'discount' },
  { label: '优惠券活动', value: 'coupon' },
  { label: '积分活动', value: 'points' },
  { label: '赠品活动', value: 'gift' },
  { label: '团购活动', value: 'groupbuy' },
  { label: '秒杀活动', value: 'seckill' }
]

const targetAudiences = [
  { label: '所有用户', value: 'all' },
  { label: '新用户', value: 'new' },
  { label: '活跃用户', value: 'active' },
  { label: 'VIP 用户', value: 'vip' }
]

const discountTypes = [
  { label: '百分比折扣', value: 'percentage' },
  { label: '固定金额折扣', value: 'fixed' }
]

const showPreview = ref(false)

const previewData = computed(() => {
  return {
    ...formData.value,
    rules: formData.value.rules || {}
  }
})

const loadCampaign = async () => {
  const id = route.query.id as string
  if (!id) {
    isEdit.value = false
    return
  }

  isEdit.value = true
  campaignId.value = parseInt(id)
  loading.value = true

  try {
    const data = await getCampaignDetail(campaignId.value)
    formData.value = {
      ...data,
      rules: data.rules || {
        discountType: 'percentage',
        discountValue: undefined,
        minPurchase: undefined,
        maxDiscount: undefined,
        participationLimit: undefined,
        requirements: ''
      }
    }
  } catch (error) {
    ElMessage.error('加载活动详情失败')
    console.error('Error loading campaign:', error)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    if (!formData.value.startTime || !formData.value.endTime) {
      ElMessage.warning('请选择开始和结束时间')
      return
    }

    if (new Date(formData.value.endTime) <= new Date(formData.value.startTime)) {
      ElMessage.warning('结束时间必须晚于开始时间')
      return
    }

    if (formData.value.budget !== undefined && formData.value.budget < 0) {
      ElMessage.warning('预算不能为负数')
      return
    }

    submitLoading.value = true
    try {
      if (isEdit.value && campaignId.value !== null) {
        await updateCampaign(campaignId.value, formData.value)
        ElMessage.success('更新成功')
      } else {
        await createCampaign(formData.value)
        ElMessage.success('创建成功')
      }
      router.push('/admin/crm/campaigns')
    } catch (error) {
      ElMessage.error('保存失败')
      console.error('Error saving campaign:', error)
    } finally {
      submitLoading.value = false
    }
  })
}

const handleCancel = () => {
  router.back()
}

const handleOpenPreview = () => {
  showPreview.value = true
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

const formatCurrency = (value?: number) => {
  if (value === undefined || value === null) return '-'
  return `¥ ${value.toFixed(2)}`
}

onMounted(() => {
  loadCampaign()
})
</script>

<template>
  <div class="campaign-edit">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/crm/campaigns' }">营销活动</el-breadcrumb-item>
      <el-breadcrumb-item>{{ isEdit ? '编辑活动' : '创建活动' }}</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="form-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑活动' : '创建活动' }}</span>
          <el-button @click="handleCancel">
            <el-icon><ArrowLeft /></el-icon> 返回列表
          </el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        class="campaign-form"
      >
        <el-form-item label="活动名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入活动名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="活动类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择活动类型" style="width: 100%">
            <el-option
              v-for="item in campaignTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="目标用户" prop="targetAudience">
          <el-select v-model="formData.targetAudience" placeholder="请选择目标用户" style="width: 100%">
            <el-option
              v-for="item in targetAudiences"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="活动描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            placeholder="请输入活动描述"
            :rows="4"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="活动时间" prop="startTime">
          <el-date-picker
            v-model="formData.startTime"
            type="datetime"
            placeholder="请选择开始时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="formData.endTime"
            type="datetime"
            placeholder="请选择结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="活动预算" prop="budget">
          <el-input-number
            v-model="formData.budget"
            :min="0"
            :precision="2"
            :step="100"
            placeholder="请输入预算金额"
            style="width: 100%"
            controls-position="right"
          >
            <template #prefix>¥</template>
          </el-input-number>
        </el-form-item>

        <el-divider content-position="left">活动规则配置</el-divider>

        <el-form-item label="折扣类型" prop="rules.discountType">
          <el-select
            v-model="formData.rules!.discountType"
            placeholder="请选择折扣类型"
            style="width: 100%"
          >
            <el-option
              v-for="item in discountTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="折扣值" prop="rules.discountValue">
          <el-input-number
            v-model="formData.rules!.discountValue"
            :min="0"
            :precision="2"
            :step="0.1"
            :placeholder="formData.rules?.discountType === 'percentage' ? '请输入折扣百分比（如 80 表示 8 折）' : '请输入折扣金额'"
            style="width: 100%"
            controls-position="right"
          >
            <template #prefix>
              {{ formData.rules?.discountType === 'percentage' ? '%' : '¥' }}
            </template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="最低消费" prop="rules.minPurchase">
          <el-input-number
            v-model="formData.rules!.minPurchase"
            :min="0"
            :precision="2"
            :step="10"
            placeholder="请输入最低消费金额"
            style="width: 100%"
            controls-position="right"
          >
            <template #prefix>¥</template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="最大折扣" prop="rules.maxDiscount">
          <el-input-number
            v-model="formData.rules!.maxDiscount"
            :min="0"
            :precision="2"
            :step="10"
            placeholder="请输入最大折扣金额"
            style="width: 100%"
            controls-position="right"
          >
            <template #prefix>¥</template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="参与限制" prop="rules.participationLimit">
          <el-input-number
            v-model="formData.rules!.participationLimit"
            :min="1"
            :step="1"
            placeholder="请输入每人参与次数限制"
            style="width: 100%"
            controls-position="right"
          />
        </el-form-item>

        <el-form-item label="参与条件" prop="rules.requirements">
          <el-input
            v-model="formData.rules!.requirements"
            type="textarea"
            placeholder="请输入参与条件说明"
            :rows="3"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="活动状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="draft">草稿</el-radio>
            <el-radio label="active">进行中</el-radio>
            <el-radio label="ended">已结束</el-radio>
            <el-radio label="disabled">已禁用</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
            保存
          </el-button>
          <el-button @click="handleOpenPreview">
            预览
          </el-button>
          <el-button @click="handleCancel">
            取消
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-dialog
      v-model="showPreview"
      title="活动预览"
      width="800px"
    >
      <div class="preview-content">
        <el-descriptions title="活动基本信息" :column="2" border>
          <el-descriptions-item label="活动名称">{{ previewData.name || '-' }}</el-descriptions-item>
          <el-descriptions-item label="活动类型">
            {{ campaignTypes.find(t => t.value === previewData.type)?.label || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="目标用户">
            {{ targetAudiences.find(t => t.value === previewData.targetAudience)?.label || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="活动状态">
            <el-tag :type="previewData.status === 'active' ? 'success' : 'info'">
              {{ previewData.status }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="开始时间" :span="2">
            {{ formatDate(previewData.startTime || '') }}
          </el-descriptions-item>
          <el-descriptions-item label="结束时间" :span="2">
            {{ formatDate(previewData.endTime || '') }}
          </el-descriptions-item>
          <el-descriptions-item label="活动预算" :span="2">
            {{ formatCurrency(previewData.budget) }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>活动描述</el-divider>
        <p class="preview-text">{{ previewData.description || '无描述' }}</p>

        <el-divider>活动规则</el-divider>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="折扣类型">
            {{ discountTypes.find(t => t.value === previewData.rules?.discountType)?.label || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="折扣值">
            {{ previewData.rules?.discountValue !== undefined ? 
              (previewData.rules.discountType === 'percentage' ? 
                `${previewData.rules.discountValue}%` : 
                `¥${previewData.rules.discountValue}`) : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="最低消费">
            {{ formatCurrency(previewData.rules?.minPurchase) }}
          </el-descriptions-item>
          <el-descriptions-item label="最大折扣">
            {{ formatCurrency(previewData.rules?.maxDiscount) }}
          </el-descriptions-item>
          <el-descriptions-item label="参与限制">
            {{ previewData.rules?.participationLimit ? `${previewData.rules.participationLimit}次/人` : '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>参与条件</el-divider>
        <p class="preview-text">{{ previewData.rules?.requirements || '无特殊要求' }}</p>
      </div>

      <template #footer>
        <el-button @click="showPreview = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.campaign-edit {
  padding: 0;
}

.form-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.campaign-form {
  max-width: 800px;
  margin: 0 auto;
}

.preview-content {
  padding: 20px 0;
}

.preview-text {
  font-size: 14px;
  line-height: 1.6;
  color: #666;
  margin: 10px 0;
}
</style>
