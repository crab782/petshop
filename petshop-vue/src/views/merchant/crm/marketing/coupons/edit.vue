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
  ElButton,
  ElTag,
  ElCascader
} from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { getCouponDetail, createCoupon, updateCoupon, type Coupon } from '@/api/crm'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

const couponId = computed(() => {
  const id = route.params.id || route.query.id
  return id ? Number(id) : null
})
const isEdit = computed(() => !!couponId.value)
const pageTitle = computed(() => isEdit.value ? '编辑优惠券' : '创建优惠券')

const formRef = ref<FormInstance>()
const loading = ref(false)

const couponTypes = [
  { label: '折扣券', value: 'discount' },
  { label: '满减券', value: 'reduction' },
  { label: '运费券', value: 'shipping' }
]

const validTypes = [
  { label: '日期范围', value: 'date' },
  { label: '固定天数', value: 'period' }
]

const initialFormData = {
  name: '',
  type: 'reduction',
  value: 0,
  minPurchase: 0,
  maxDiscount: 0,
  totalQuantity: 100,
  perLimit: 1,
  validType: 'date',
  validStart: '',
  validEnd: '',
  validDays: 30,
  applicableServices: [] as number[],
  applicableProducts: [] as number[]
}

const formData = ref<Partial<Coupon>>({ ...initialFormData })

const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入优惠券名称', trigger: 'blur' },
    { max: 100, message: '优惠券名称最多 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择优惠券类型', trigger: 'change' }
  ],
  value: [
    { required: true, message: '请输入面值/折扣', trigger: 'blur' }
  ],
  totalQuantity: [
    { required: true, message: '请输入发放数量', trigger: 'blur' },
    { type: 'number', min: 1, message: '发放数量最少为 1', trigger: 'blur' }
  ],
  perLimit: [
    { required: true, message: '请输入每人限领', trigger: 'blur' },
    { type: 'number', min: 1, message: '每人限领最少为 1', trigger: 'blur' }
  ],
  validType: [
    { required: true, message: '请选择有效期类型', trigger: 'change' }
  ]
})

const fetchCouponData = async () => {
  if (!couponId.value) return

  loading.value = true
  try {
    const data = await getCouponDetail(couponId.value)
    formData.value = {
      name: data.name || '',
      type: data.type || 'reduction',
      value: data.value || 0,
      minPurchase: data.minPurchase || 0,
      maxDiscount: data.maxDiscount || 0,
      totalQuantity: data.totalQuantity || 100,
      perLimit: data.perLimit || 1,
      validType: data.validType || 'date',
      validStart: data.validStart || '',
      validEnd: data.validEnd || '',
      validDays: data.validDays || 30,
      applicableServices: data.applicableServices || [],
      applicableProducts: data.applicableProducts || []
    }
  } catch (error) {
    console.error('获取优惠券信息失败:', error)
    ElMessage.error('获取优惠券信息失败')
    router.push('/merchant/crm/marketing/coupons')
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

  if (formData.value.validType === 'date') {
    if (!formData.value.validStart || !formData.value.validEnd) {
      ElMessage.error('请选择有效期起止时间')
      return
    }
    if (dayjs(formData.value.validEnd).isBefore(dayjs(formData.value.validStart))) {
      ElMessage.error('结束时间不能早于开始时间')
      return
    }
  }

  if (formData.value.type === 'discount' && (formData.value.value <= 0 || formData.value.value > 1)) {
    ElMessage.error('折扣券的折扣值必须在 0-1 之间')
    return
  }

  loading.value = true
  try {
    const data = {
      name: formData.value.name,
      type: formData.value.type,
      value: formData.value.value,
      minPurchase: formData.value.minPurchase,
      maxDiscount: formData.value.maxDiscount,
      totalQuantity: formData.value.totalQuantity,
      perLimit: formData.value.perLimit,
      validType: formData.value.validType,
      validStart: formData.value.validType === 'date' ? formData.value.validStart : undefined,
      validEnd: formData.value.validType === 'date' ? formData.value.validEnd : undefined,
      validDays: formData.value.validType === 'period' ? formData.value.validDays : undefined,
      applicableServices: formData.value.applicableServices,
      applicableProducts: formData.value.applicableProducts
    }

    if (isEdit.value && couponId.value) {
      await updateCoupon(couponId.value, data)
      ElMessage.success('更新成功')
    } else {
      await createCoupon(data)
      ElMessage.success('创建成功')
    }
    router.push('/merchant/crm/marketing/coupons')
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  router.push('/merchant/crm/marketing/coupons')
}

const valueLabel = computed(() => {
  return formData.value.type === 'discount' ? '折扣' : '面值'
})

const valuePlaceholder = computed(() => {
  return formData.value.type === 'discount' ? '例如：0.8 表示 8 折' : '请输入优惠金额'
})

const valueSuffix = computed(() => {
  return formData.value.type === 'discount' ? '折' : '元'
})

const valueStep = computed(() => {
  return formData.value.type === 'discount' ? 0.1 : 1
})

const valuePrecision = computed(() => {
  return formData.value.type === 'discount' ? 1 : 2
})

onMounted(() => {
  if (isEdit.value) {
    fetchCouponData()
  }
})
</script>

<template>
  <div class="coupon-edit-page">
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
        class="coupon-form"
        v-loading="loading"
      >
        <el-form-item label="优惠券名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入优惠券名称"
            maxlength="100"
            show-word-limit
            :disabled="loading"
          />
        </el-form-item>

        <el-form-item label="优惠券类型" prop="type">
          <el-select
            v-model="formData.type"
            placeholder="请选择优惠券类型"
            style="width: 100%"
            :disabled="loading"
          >
            <el-option
              v-for="item in couponTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item :label="valueLabel" prop="value">
          <el-input-number
            v-model="formData.value"
            :precision="valuePrecision"
            :min="0"
            :step="valueStep"
            :placeholder="valuePlaceholder"
            :disabled="loading"
            style="width: 200px"
          />
          <span style="margin-left: 8px; color: #909399">{{ valueSuffix }}</span>
        </el-form-item>

        <el-form-item
          v-if="formData.type !== 'shipping'"
          label="使用门槛"
          prop="minPurchase"
        >
          <el-input-number
            v-model="formData.minPurchase"
            :precision="2"
            :min="0"
            :step="10"
            placeholder="满多少可用，0 表示无门槛"
            :disabled="loading"
            style="width: 200px"
          />
          <span style="margin-left: 8px; color: #909399">元</span>
        </el-form-item>

        <el-form-item
          v-if="formData.type === 'discount'"
          label="最大折扣"
          prop="maxDiscount"
        >
          <el-input-number
            v-model="formData.maxDiscount"
            :precision="2"
            :min="0"
            :step="1"
            placeholder="最高优惠金额，0 表示不限制"
            :disabled="loading"
            style="width: 200px"
          />
          <span style="margin-left: 8px; color: #909399">元</span>
        </el-form-item>

        <el-form-item label="发放数量" prop="totalQuantity">
          <el-input-number
            v-model="formData.totalQuantity"
            :precision="0"
            :min="1"
            :step="10"
            placeholder="请输入发放总数量"
            :disabled="loading"
            style="width: 200px"
          />
          <span style="margin-left: 8px; color: #909399">张</span>
        </el-form-item>

        <el-form-item label="每人限领" prop="perLimit">
          <el-input-number
            v-model="formData.perLimit"
            :precision="0"
            :min="1"
            :step="1"
            placeholder="每人限领数量"
            :disabled="loading"
            style="width: 200px"
          />
          <span style="margin-left: 8px; color: #909399">张</span>
        </el-form-item>

        <el-form-item label="有效期类型" prop="validType">
          <el-radio-group v-model="formData.validType" :disabled="loading">
            <el-radio
              v-for="item in validTypes"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <template v-if="formData.validType === 'date'">
          <el-form-item label="有效期" prop="validStart">
            <div style="display: flex; gap: 12px; align-items: center">
              <el-date-picker
                v-model="formData.validStart"
                type="datetime"
                placeholder="开始时间"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 180px"
                :disabled="loading"
              />
              <span>至</span>
              <el-date-picker
                v-model="formData.validEnd"
                type="datetime"
                placeholder="结束时间"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 180px"
                :disabled="loading"
              />
            </div>
          </el-form-item>
        </template>

        <template v-else>
          <el-form-item label="有效天数" prop="validDays">
            <el-input-number
              v-model="formData.validDays"
              :precision="0"
              :min="1"
              :step="1"
              placeholder="领取后有效天数"
              :disabled="loading"
              style="width: 200px"
            />
            <span style="margin-left: 8px; color: #909399">天</span>
          </el-form-item>
        </template>

        <el-divider />

        <el-form-item label="适用范围">
          <div class="scope-info">
            <el-tag type="info" size="small">暂不限制，适用于所有商品和服务</el-tag>
          </div>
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
.coupon-edit-page {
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

.coupon-form {
  max-width: 800px;
}

.form-actions {
  margin-top: 32px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.scope-info {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
