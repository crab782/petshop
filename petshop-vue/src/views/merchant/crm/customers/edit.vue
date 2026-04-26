<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElForm, ElFormItem, ElInput, ElButton, ElMessage, ElRadio, ElRadioGroup,
  ElDatePicker, ElUpload, ElAvatar, ElCard, ElDivider, ElPageHeader, ElEmpty
} from 'element-plus'
import { UploadFilled, Back } from '@element-plus/icons-vue'
import { getCustomerDetail, createCustomer, updateCustomer, type Customer } from '@/api/crm'
import type { UploadProps, FormInstance, FormRules } from 'element-plus'

const route = useRoute()
const router = useRouter()

const formRef = ref<FormInstance | null>(null)
const loading = ref(false)
const submitting = ref(false)
const isEdit = computed(() => !!route.query.id)

const formData = ref<Partial<Customer>>({
  name: '',
  phone: '',
  email: '',
  gender: undefined,
  birthday: undefined,
  source: '',
  level: '',
  avatar: '',
  remark: ''
})

const rules = computed<FormRules>(() => ({
  name: [
    { required: true, message: '请输入客户姓名', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入正确的手机号码',
      trigger: 'blur'
    }
  ],
  email: [
    {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: '请输入正确的邮箱格式',
      trigger: 'blur'
    }
  ],
  source: [
    { required: true, message: '请选择客户来源', trigger: 'change' }
  ]
}))

const loadCustomer = async () => {
  const customerId = route.query.id
  if (!customerId) return

  loading.value = true
  try {
    const data = await getCustomerDetail(Number(customerId))
    formData.value = {
      ...data,
      birthday: data.birthday ? new Date(data.birthday).toISOString().split('T')[0] : undefined
    }
  } catch (err: any) {
    ElMessage.error(err.message || '获取客户信息失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      if (isEdit.value) {
        await updateCustomer(Number(route.query.id), formData.value)
        ElMessage.success('更新成功')
      } else {
        await createCustomer(formData.value)
        ElMessage.success('创建成功')
      }
      router.push('/merchant/crm/customers')
    } catch (err: any) {
      ElMessage.error(err.message || (isEdit.value ? '更新失败' : '创建失败'))
    } finally {
      submitting.value = false
    }
  })
}

const handleCancel = () => {
  router.back()
}

const handleUploadChange: UploadProps['onChange'] = (uploadFile) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    formData.value.avatar = e.target?.result as string
  }
  reader.readAsDataURL(uploadFile.raw!)
}

const sourceOptions = [
  { label: '门店消费', value: 'store' },
  { label: '线上预约', value: 'online' },
  { label: '朋友推荐', value: 'referral' },
  { label: '美团/大众点评', value: 'meituan' },
  { label: '抖音/快手', value: 'social' },
  { label: '其他', value: 'other' }
]

const levelOptions = [
  { label: '普通客户', value: '普通' },
  { label: '白银会员', value: '白银' },
  { label: '黄金会员', value: '黄金' },
  { label: 'VIP 客户', value: 'VIP' }
]

onMounted(() => {
  loadCustomer()
})
</script>

<template>
  <div class="customer-edit">
    <el-page-header @back="handleCancel">
      <template #title>
        {{ isEdit ? '编辑客户' : '添加客户' }}
      </template>
    </el-page-header>

    <el-card v-loading="loading" style="margin-top: 20px">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
        label-position="top"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户姓名" prop="name">
              <el-input
                v-model="formData.name"
                placeholder="请输入客户姓名"
                maxlength="50"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="联系电话" prop="phone">
              <el-input
                v-model="formData.phone"
                placeholder="请输入联系电话"
                maxlength="11"
              />
            </el-form-item>

            <el-form-item label="电子邮箱" prop="email">
              <el-input
                v-model="formData.email"
                placeholder="请输入电子邮箱"
                maxlength="100"
              />
            </el-form-item>

            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="formData.gender">
                <el-radio value="male">男</el-radio>
                <el-radio value="female">女</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="生日" prop="birthday">
              <el-date-picker
                v-model="formData.birthday"
                type="date"
                placeholder="请选择生日"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="客户来源" prop="source">
              <el-select v-model="formData.source" placeholder="请选择客户来源" style="width: 100%">
                <el-option
                  v-for="item in sourceOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="客户等级" prop="level">
              <el-select v-model="formData.level" placeholder="请选择客户等级" style="width: 100%">
                <el-option
                  v-for="item in levelOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="客户头像" prop="avatar">
              <div class="avatar-upload">
                <el-avatar
                  v-if="formData.avatar"
                  :src="formData.avatar"
                  :size="100"
                  :icon="!formData.avatar ? undefined : undefined"
                />
                <el-empty v-else :image-size="60" description="暂无头像" />
              </div>
              <el-upload
                class="avatar-uploader"
                :show-file-list="false"
                :on-change="handleUploadChange"
                accept="image/*"
              >
                <el-button type="primary" plain>
                  选择图片
                </el-button>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider />

        <el-form-item label="备注说明" prop="remark">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="4"
            placeholder="请输入备注说明"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            {{ isEdit ? '保存修改' : '立即创建' }}
          </el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.customer-edit {
  padding: 0;
}

.avatar-upload {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar-uploader {
  display: inline-block;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>
