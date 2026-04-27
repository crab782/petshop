<template>
  <div class="application-form-container">
    <el-card class="form-card">
      <template #header>
        <div class="card-header">
          <el-button icon="ArrowLeft" @click="goBack">返回</el-button>
          <h2>企业商户入驻申请</h2>
          <div></div>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="160px"
        class="application-form"
      >
        <el-divider content-position="left">企业基本信息</el-divider>

        <el-form-item label="商户名称" prop="merchantName">
          <el-input
            v-model="formData.merchantName"
            placeholder="请输入企业商户名称"
            maxlength="100"
            show-word-limit
            clearable
          />
        </el-form-item>

        <el-form-item label="统一社会信用代码" prop="creditCode">
          <el-input
            v-model="formData.creditCode"
            placeholder="请输入统一社会信用代码"
            maxlength="18"
            show-word-limit
            clearable
          />
        </el-form-item>

        <el-form-item label="注册资本" prop="registeredCapital">
          <el-input-number
            v-model="formData.registeredCapital"
            :min="0"
            :precision="2"
            :step="1"
            placeholder="请输入注册资本（万元）"
            controls-position="right"
            style="width: 100%"
          />
          <span class="form-tip">单位：万元</span>
        </el-form-item>

        <el-form-item label="成立日期" prop="establishedDate">
          <el-date-picker
            v-model="formData.establishedDate"
            type="date"
            placeholder="选择成立日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="法人代表" prop="legalRepresentative">
          <el-input
            v-model="formData.legalRepresentative"
            placeholder="请输入法人代表姓名"
            maxlength="50"
            clearable
          />
        </el-form-item>

        <el-form-item label="经营范围" prop="businessScope">
          <el-input
            v-model="formData.businessScope"
            type="textarea"
            :rows="4"
            placeholder="请输入经营范围"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-divider content-position="left">联系人信息</el-divider>

        <el-form-item label="联系人" prop="contactPerson">
          <el-input
            v-model="formData.contactPerson"
            placeholder="请输入联系人姓名"
            maxlength="50"
            clearable
          />
        </el-form-item>

        <el-form-item label="联系电话" prop="contactPhone">
          <el-input
            v-model="formData.contactPhone"
            placeholder="请输入联系电话"
            maxlength="20"
            clearable
          />
        </el-form-item>

        <el-form-item label="邮箱" prop="contactEmail">
          <el-input
            v-model="formData.contactEmail"
            placeholder="请输入邮箱地址"
            maxlength="100"
            clearable
          />
        </el-form-item>

        <el-divider content-position="left">经营地址</el-divider>

        <el-form-item label="注册地址" prop="registeredAddress">
          <el-input
            v-model="formData.registeredAddress"
            type="textarea"
            :rows="3"
            placeholder="请输入企业注册地址"
            maxlength="255"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="经营地址" prop="businessAddress">
          <el-input
            v-model="formData.businessAddress"
            type="textarea"
            :rows="3"
            placeholder="请输入实际经营地址"
            maxlength="255"
            show-word-limit
          />
        </el-form-item>

        <el-divider content-position="left">备注信息</el-divider>

        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="formData.remarks"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息（选填）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item>
          <el-alert
            title="温馨提示"
            type="info"
            :closable="false"
            show-icon
          >
            <p>1. 请确保填写的信息真实、准确、完整，并与营业执照等证件一致</p>
            <p>2. 提交后需上传营业执照等相关资质证件</p>
            <p>3. 工作人员将在 1-3 个工作日内完成审核</p>
            <p>4. 审核结果将通过短信和邮箱通知您</p>
          </el-alert>
        </el-form-item>

        <el-form-item>
          <el-button @click="goBack">取消</el-button>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            提交申请
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { submitApplication } from '@/api/merchant/merchant-application'

const router = useRouter()
const formRef = ref<FormInstance>()
const submitting = ref(false)

const formData = reactive({
  merchantType: 'enterprise' as const,
  merchantName: '',
  creditCode: '',
  registeredCapital: undefined as number | undefined,
  establishedDate: '',
  legalRepresentative: '',
  businessScope: '',
  contactPerson: '',
  contactPhone: '',
  contactEmail: '',
  registeredAddress: '',
  businessAddress: '',
  remarks: '',
})

const validatePhone = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback(new Error('请输入联系电话'))
  } else if (!/^1[3-9]\d{9}$/.test(value)) {
    callback(new Error('请输入正确的手机号'))
  } else {
    callback()
  }
}

const validateEmail = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback(new Error('请输入邮箱地址'))
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    callback(new Error('请输入正确的邮箱格式'))
  } else {
    callback()
  }
}

const validateCreditCode = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback(new Error('请输入统一社会信用代码'))
  } else if (!/^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/.test(value)) {
    callback(new Error('请输入正确的统一社会信用代码格式'))
  } else {
    callback()
  }
}

const formRules: FormRules = {
  merchantName: [
    { required: true, message: '请输入商户名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' },
  ],
  creditCode: [
    { required: true, validator: validateCreditCode, trigger: 'blur' },
  ],
  establishedDate: [
    { required: true, message: '请选择成立日期', trigger: 'change' },
  ],
  legalRepresentative: [
    { required: true, message: '请输入法人代表姓名', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' },
  ],
  businessScope: [
    { required: true, message: '请输入经营范围', trigger: 'blur' },
    { max: 500, message: '不能超过 500 个字符', trigger: 'blur' },
  ],
  contactPerson: [
    { required: true, message: '请输入联系人姓名', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' },
  ],
  contactPhone: [
    { required: true, validator: validatePhone, trigger: 'blur' },
  ],
  contactEmail: [
    { required: true, validator: validateEmail, trigger: 'blur' },
  ],
  registeredAddress: [
    { required: true, message: '请输入注册地址', trigger: 'blur' },
    { max: 255, message: '不能超过 255 个字符', trigger: 'blur' },
  ],
  businessAddress: [
    { required: true, message: '请输入经营地址', trigger: 'blur' },
    { max: 255, message: '不能超过 255 个字符', trigger: 'blur' },
  ],
}

const goBack = () => {
  router.back()
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await submitApplication(formData)
        ElMessage.success('申请提交成功，请等待审核')
        router.push('/merchant/application/status')
      } catch (error) {
        console.error('提交申请失败:', error)
      } finally {
        submitting.value = false
      }
    } else {
      ElMessage.warning('请填写完整的申请信息')
    }
  })
}
</script>

<style scoped lang="scss">
.application-form-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px;

  .form-card {
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;

      h2 {
        margin: 0;
        font-size: 20px;
        color: #303133;
      }
    }

    .application-form {
      .form-tip {
        margin-left: 12px;
        font-size: 13px;
        color: #909399;
      }

      :deep(.el-divider) {
        margin: 24px 0 16px;

        .el-divider__text {
          font-weight: bold;
          color: #303133;
        }
      }

      :deep(.el-alert) {
        .el-alert__content {
          p {
            margin: 4px 0;
            font-size: 13px;
            line-height: 1.6;
          }
        }
      }
    }
  }
}
</style>
