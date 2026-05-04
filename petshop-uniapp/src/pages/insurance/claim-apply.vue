<template>
  <view class="claim-apply">
    <van-notice-bar
      left-icon="info-o"
      background="#fff7cc"
      color="#ff976a"
    >
      请确保您已准备好所有理赔材料，包括医疗证明、费用发票等
    </van-notice-bar>
    
    <van-cell-group inset title="理赔信息">
      <van-field
        v-model="form.policyNumber"
        label="保单号"
        placeholder="请输入保单号"
        readonly
      />
      <van-field
        v-model="form.petName"
        label="被保宠物"
        placeholder="请输入被保宠物名称"
        readonly
      />
      <van-field
        v-model="form.claimType"
        is-link
        readonly
        label="理赔类型"
        placeholder="请选择理赔类型"
        @click="showClaimTypePicker = true"
      />
      <van-field
        v-model="form.claimAmount"
        type="number"
        label="理赔金额"
        placeholder="请输入理赔金额"
        :rules="[{ required: true, message: '请输入理赔金额' }]"
      />
      <van-field
        v-model="form.incidentDate"
        is-link
        readonly
        label="出险日期"
        placeholder="请选择出险日期"
        @click="showDatePicker = true"
      />
    </van-cell-group>
    
    <van-cell-group inset title="理赔说明">
      <van-field
        v-model="form.description"
        type="textarea"
        placeholder="请详细描述理赔原因和经过"
        rows="4"
        autosize
        :rules="[{ required: true, message: '请输入理赔说明' }]"
      />
    </van-cell-group>
    
    <van-cell-group inset title="上传材料">
      <van-field label="医疗证明">
        <template #input>
          <van-uploader
            v-model="medicalFiles"
            multiple
            :max-count="5"
            :after-read="afterRead"
          />
        </template>
      </van-field>
      <van-field label="费用发票">
        <template #input>
          <van-uploader
            v-model="invoiceFiles"
            multiple
            :max-count="5"
            :after-read="afterRead"
          />
        </template>
      </van-field>
      <van-field label="其他材料">
        <template #input>
          <van-uploader
            v-model="otherFiles"
            multiple
            :max-count="5"
            :after-read="afterRead"
          />
        </template>
      </van-field>
    </van-cell-group>
    
    <van-cell-group inset title="银行账户信息">
      <van-field
        v-model="form.bankName"
        label="开户银行"
        placeholder="请输入开户银行"
        :rules="[{ required: true, message: '请输入开户银行' }]"
      />
      <van-field
        v-model="form.bankAccount"
        label="银行账号"
        placeholder="请输入银行账号"
        :rules="[{ required: true, message: '请输入银行账号' }]"
      />
      <van-field
        v-model="form.accountName"
        label="账户名称"
        placeholder="请输入账户名称"
        :rules="[{ required: true, message: '请输入账户名称' }]"
      />
    </van-cell-group>
    
    <view class="submit-button">
      <van-button type="primary" round block :loading="submitting" @click="handleSubmit">
        提交理赔申请
      </van-button>
    </view>
    
    <van-popup v-model:show="showClaimTypePicker" position="bottom" round>
      <van-picker
        title="选择理赔类型"
        :columns="claimTypes"
        @confirm="onClaimTypeConfirm"
        @cancel="showClaimTypePicker = false"
      />
    </van-popup>
    
    <van-popup v-model:show="showDatePicker" position="bottom" round>
      <van-date-picker
        title="选择出险日期"
        :min-date="minDate"
        :max-date="maxDate"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>
    
    <van-loading v-if="loading" class="loading-overlay" />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showSuccessToast, showFailToast } from 'vant'

interface ClaimForm {
  policyNumber: string
  petName: string
  claimType: string
  claimAmount: string
  incidentDate: string
  description: string
  bankName: string
  bankAccount: string
  accountName: string
}

const loading = ref(false)
const submitting = ref(false)
const showClaimTypePicker = ref(false)
const showDatePicker = ref(false)

const form = ref<ClaimForm>({
  policyNumber: '',
  petName: '',
  claimType: '',
  claimAmount: '',
  incidentDate: '',
  description: '',
  bankName: '',
  bankAccount: '',
  accountName: ''
})

const medicalFiles = ref<any[]>([])
const invoiceFiles = ref<any[]>([])
const otherFiles = ref<any[]>([])

const claimTypes = [
  '意外医疗',
  '疾病治疗',
  '第三者责任',
  '住院津贴',
  '手术费用',
  '门诊费用'
]

const minDate = new Date(2020, 0, 1)
const maxDate = new Date()

const afterRead = (file: any) => {
  file.status = 'uploading'
  file.message = '上传中...'
  
  setTimeout(() => {
    file.status = 'done'
    file.message = '上传成功'
  }, 1000)
}

const onClaimTypeConfirm = ({ selectedValues }: any) => {
  form.value.claimType = selectedValues[0]
  showClaimTypePicker.value = false
}

const onDateConfirm = ({ selectedValues }: any) => {
  form.value.incidentDate = selectedValues.join('-')
  showDatePicker.value = false
}

const handleSubmit = async () => {
  if (!form.value.claimType) {
    showFailToast('请选择理赔类型')
    return
  }
  
  if (!form.value.claimAmount) {
    showFailToast('请输入理赔金额')
    return
  }
  
  if (!form.value.incidentDate) {
    showFailToast('请选择出险日期')
    return
  }
  
  if (!form.value.description) {
    showFailToast('请输入理赔说明')
    return
  }
  
  if (!form.value.bankName || !form.value.bankAccount || !form.value.accountName) {
    showFailToast('请完善银行账户信息')
    return
  }
  
  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    showSuccessToast('理赔申请提交成功')
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    showFailToast('提交失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const loadPolicyInfo = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    form.value.policyNumber = 'P2025110001'
    form.value.petName = '小白'
  } catch (error) {
    showFailToast('加载保单信息失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadPolicyInfo()
})
</script>

<style scoped lang="scss">
.claim-apply {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 100px;
}

.submit-button {
  margin: 24px 16px;
}

.loading-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
}
</style>
