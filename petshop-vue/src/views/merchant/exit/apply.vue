<template>
  <div class="merchant-exit-apply-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>申请退出</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        v-loading="loading"
      >
        <el-alert
          v-if="eligibilityMessage"
          :title="eligibilityMessage"
          :type="eligibilityCheck?.eligible ? 'success' : 'warning'"
          show-icon
          :closable="false"
          style="margin-bottom: 20px"
        />

        <el-form-item label="退出类型" prop="exitType">
          <el-radio-group v-model="formData.exitType">
            <el-radio label="voluntary">主动退出</el-radio>
            <el-radio label="forced" disabled>强制清退（平台操作）</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="退出原因" prop="exitReason">
          <el-select v-model="formData.exitReason" placeholder="请选择退出原因" style="width: 100%">
            <el-option label="经营不善，主动退出" value="经营不善，主动退出" />
            <el-option label="业务转型，退出平台" value="业务转型，退出平台" />
            <el-option label="个人原因，无法继续经营" value="个人原因，无法继续经营" />
            <el-option label="其他原因" value="其他原因" />
          </el-select>
        </el-form-item>

        <el-form-item label="退出说明" prop="exitDescription">
          <el-input
            v-model="formData.exitDescription"
            type="textarea"
            :rows="4"
            placeholder="请填写退出说明（选填）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-divider content-position="left">退出条件检查</el-divider>

        <el-descriptions :column="2" border>
          <el-descriptions-item label="未完成订单数">
            <el-tag :type="eligibilityCheck?.pendingOrderCount === 0 ? 'success' : 'danger'">
              {{ eligibilityCheck?.pendingOrderCount ?? '-' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="待结算金额">
            ¥{{ eligibilityCheck?.pendingSettlementAmount ?? '0.00' }}
          </el-descriptions-item>
          <el-descriptions-item label="待退款金额">
            ¥{{ eligibilityCheck?.pendingRefundAmount ?? '0.00' }}
          </el-descriptions-item>
          <el-descriptions-item label="退出资格">
            <el-tag :type="eligibilityCheck?.eligible ? 'success' : 'danger'">
              {{ eligibilityCheck?.eligible ? '符合' : '不符合' }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-form-item style="margin-top: 30px">
          <el-button type="primary" @click="handleSubmit" :disabled="!eligibilityCheck?.eligible">
            提交申请
          </el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { applyExit, checkExitEligibility, type MerchantExitRequest } from '@/api/merchant/merchant-exit'

const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)

const formData = ref<MerchantExitRequest>({
  merchantId: 1,
  exitType: 'voluntary',
  exitReason: '',
  exitDescription: ''
})

const rules = reactive<FormRules>({
  exitType: [{ required: true, message: '请选择退出类型', trigger: 'change' }],
  exitReason: [{ required: true, message: '请选择退出原因', trigger: 'change' }]
})

const eligibilityCheck = ref<any>(null)
const eligibilityMessage = ref('')

const checkEligibility = async () => {
  try {
    const res = await checkExitEligibility(formData.value.merchantId)
    eligibilityCheck.value = res
    if (!res.eligible) {
      eligibilityMessage.value = res.message
    } else {
      eligibilityMessage.value = '恭喜！您符合退出条件，可以提交退出申请'
    }
  } catch (error) {
    ElMessage.error('检查退出条件失败')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    try {
      await ElMessageBox.confirm(
        '提交退出申请后，平台将进行审核，审核通过后将进入结算流程。确认提交吗？',
        '确认退出',
        {
          confirmButtonText: '确认提交',
          cancelButtonText: '再想想',
          type: 'warning'
        }
      )

      loading.value = true
      await applyExit(formData.value)
      ElMessage.success('退出申请提交成功')
      router.push('/merchant/exit/status')
    } catch (error: any) {
      if (error !== 'cancel') {
        ElMessage.error(error.response?.data?.message || '提交失败')
      }
    } finally {
      loading.value = false
    }
  })
}

const handleCancel = () => {
  router.back()
}

onMounted(() => {
  checkEligibility()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
