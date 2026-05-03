<template>
  <div class="max-w-4xl mx-auto p-6">
    <Card>
      <CardHeader class="flex flex-row items-center justify-between pb-2">
        <Button variant="outline" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回
        </Button>
        <CardTitle class="text-xl font-semibold text-gray-900">企业商户入驻申请</CardTitle>
        <div class="w-20"></div>
      </CardHeader>
      <CardContent>
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div class="border-b pb-2 mb-4">
            <h3 class="font-semibold text-gray-900">企业基本信息</h3>
          </div>

          <div class="space-y-2">
            <Label for="merchantName">商户名称 <span class="text-red-500">*</span></Label>
            <Input
              id="merchantName"
              v-model="formData.merchantName"
              placeholder="请输入企业商户名称"
              maxlength="100"
              :class="{ 'border-red-500': errors.merchantName }"
            />
            <p v-if="errors.merchantName" class="text-sm text-red-500">{{ errors.merchantName }}</p>
            <p class="text-xs text-gray-400">{{ formData.merchantName.length }}/100</p>
          </div>

          <div class="space-y-2">
            <Label for="creditCode">统一社会信用代码 <span class="text-red-500">*</span></Label>
            <Input
              id="creditCode"
              v-model="formData.creditCode"
              placeholder="请输入统一社会信用代码"
              maxlength="18"
              :class="{ 'border-red-500': errors.creditCode }"
            />
            <p v-if="errors.creditCode" class="text-sm text-red-500">{{ errors.creditCode }}</p>
          </div>

          <div class="space-y-2">
            <Label for="registeredCapital">注册资本 <span class="text-red-500">*</span></Label>
            <Input
              id="registeredCapital"
              v-model.number="formData.registeredCapital"
              type="number"
              min="0"
              step="1"
              placeholder="请输入注册资本（万元）"
              :class="{ 'border-red-500': errors.registeredCapital }"
            />
            <p v-if="errors.registeredCapital" class="text-sm text-red-500">{{ errors.registeredCapital }}</p>
            <p class="text-xs text-gray-400">单位：万元</p>
          </div>

          <div class="space-y-2">
            <Label for="establishedDate">成立日期 <span class="text-red-500">*</span></Label>
            <Input
              id="establishedDate"
              v-model="formData.establishedDate"
              type="date"
              :class="{ 'border-red-500': errors.establishedDate }"
            />
            <p v-if="errors.establishedDate" class="text-sm text-red-500">{{ errors.establishedDate }}</p>
          </div>

          <div class="space-y-2">
            <Label for="legalRepresentative">法人代表 <span class="text-red-500">*</span></Label>
            <Input
              id="legalRepresentative"
              v-model="formData.legalRepresentative"
              placeholder="请输入法人代表姓名"
              maxlength="50"
              :class="{ 'border-red-500': errors.legalRepresentative }"
            />
            <p v-if="errors.legalRepresentative" class="text-sm text-red-500">{{ errors.legalRepresentative }}</p>
          </div>

          <div class="space-y-2">
            <Label for="businessScope">经营范围 <span class="text-red-500">*</span></Label>
            <textarea
              id="businessScope"
              v-model="formData.businessScope"
              rows="4"
              placeholder="请输入经营范围"
              maxlength="500"
              class="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"
              :class="{ 'border-red-500': errors.businessScope }"
            />
            <p v-if="errors.businessScope" class="text-sm text-red-500">{{ errors.businessScope }}</p>
            <p class="text-xs text-gray-400">{{ formData.businessScope.length }}/500</p>
          </div>

          <div class="border-b pb-2 mb-4 mt-6">
            <h3 class="font-semibold text-gray-900">联系人信息</h3>
          </div>

          <div class="space-y-2">
            <Label for="contactPerson">联系人 <span class="text-red-500">*</span></Label>
            <Input
              id="contactPerson"
              v-model="formData.contactPerson"
              placeholder="请输入联系人姓名"
              maxlength="50"
              :class="{ 'border-red-500': errors.contactPerson }"
            />
            <p v-if="errors.contactPerson" class="text-sm text-red-500">{{ errors.contactPerson }}</p>
          </div>

          <div class="space-y-2">
            <Label for="contactPhone">联系电话 <span class="text-red-500">*</span></Label>
            <Input
              id="contactPhone"
              v-model="formData.contactPhone"
              placeholder="请输入联系电话"
              maxlength="20"
              :class="{ 'border-red-500': errors.contactPhone }"
            />
            <p v-if="errors.contactPhone" class="text-sm text-red-500">{{ errors.contactPhone }}</p>
          </div>

          <div class="space-y-2">
            <Label for="contactEmail">邮箱 <span class="text-red-500">*</span></Label>
            <Input
              id="contactEmail"
              v-model="formData.contactEmail"
              type="email"
              placeholder="请输入邮箱地址"
              maxlength="100"
              :class="{ 'border-red-500': errors.contactEmail }"
            />
            <p v-if="errors.contactEmail" class="text-sm text-red-500">{{ errors.contactEmail }}</p>
          </div>

          <div class="border-b pb-2 mb-4 mt-6">
            <h3 class="font-semibold text-gray-900">经营地址</h3>
          </div>

          <div class="space-y-2">
            <Label for="registeredAddress">注册地址 <span class="text-red-500">*</span></Label>
            <textarea
              id="registeredAddress"
              v-model="formData.registeredAddress"
              rows="3"
              placeholder="请输入企业注册地址"
              maxlength="255"
              class="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"
              :class="{ 'border-red-500': errors.registeredAddress }"
            />
            <p v-if="errors.registeredAddress" class="text-sm text-red-500">{{ errors.registeredAddress }}</p>
            <p class="text-xs text-gray-400">{{ formData.registeredAddress.length }}/255</p>
          </div>

          <div class="space-y-2">
            <Label for="businessAddress">经营地址 <span class="text-red-500">*</span></Label>
            <textarea
              id="businessAddress"
              v-model="formData.businessAddress"
              rows="3"
              placeholder="请输入实际经营地址"
              maxlength="255"
              class="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"
              :class="{ 'border-red-500': errors.businessAddress }"
            />
            <p v-if="errors.businessAddress" class="text-sm text-red-500">{{ errors.businessAddress }}</p>
            <p class="text-xs text-gray-400">{{ formData.businessAddress.length }}/255</p>
          </div>

          <div class="border-b pb-2 mb-4 mt-6">
            <h3 class="font-semibold text-gray-900">备注信息</h3>
          </div>

          <div class="space-y-2">
            <Label for="remarks">备注</Label>
            <textarea
              id="remarks"
              v-model="formData.remarks"
              rows="3"
              placeholder="请输入备注信息（选填）"
              maxlength="500"
              class="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
            <p class="text-xs text-gray-400">{{ formData.remarks.length }}/500</p>
          </div>

          <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 class="font-medium text-blue-800 mb-2">温馨提示</h4>
            <ul class="text-sm text-blue-700 space-y-1">
              <li>1. 请确保填写的信息真实、准确、完整，并与营业执照等证件一致</li>
              <li>2. 提交后需上传营业执照等相关资质证件</li>
              <li>3. 工作人员将在 1-3 个工作日内完成审核</li>
              <li>4. 审核结果将通过短信和邮箱通知您</li>
            </ul>
          </div>

          <div class="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" @click="goBack">取消</Button>
            <Button type="submit" :disabled="submitting">
              <span v-if="submitting" class="animate-spin mr-2">⏳</span>
              {{ submitting ? '提交中...' : '提交申请' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { submitApplication } from '@/api/merchant/merchant-application'

const router = useRouter()
const submitting = ref(false)
const errors = reactive<Record<string, string>>({})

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

const validatePhone = (value: string) => {
  if (!value) return '请输入联系电话'
  if (!/^1[3-9]\d{9}$/.test(value)) return '请输入正确的手机号'
  return ''
}

const validateEmail = (value: string) => {
  if (!value) return '请输入邮箱地址'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return '请输入正确的邮箱格式'
  return ''
}

const validateCreditCode = (value: string) => {
  if (!value) return '请输入统一社会信用代码'
  if (!/^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/.test(value)) return '请输入正确的统一社会信用代码格式'
  return ''
}

const validate = () => {
  Object.keys(errors).forEach(key => errors[key] = '')
  let valid = true

  if (!formData.merchantName.trim()) {
    errors.merchantName = '请输入商户名称'
    valid = false
  } else if (formData.merchantName.length < 2) {
    errors.merchantName = '长度在 2 到 100 个字符'
    valid = false
  }

  const creditError = validateCreditCode(formData.creditCode)
  if (creditError) {
    errors.creditCode = creditError
    valid = false
  }

  if (!formData.establishedDate) {
    errors.establishedDate = '请选择成立日期'
    valid = false
  }

  if (!formData.legalRepresentative.trim()) {
    errors.legalRepresentative = '请输入法人代表姓名'
    valid = false
  } else if (formData.legalRepresentative.length < 2) {
    errors.legalRepresentative = '长度在 2 到 50 个字符'
    valid = false
  }

  if (!formData.businessScope.trim()) {
    errors.businessScope = '请输入经营范围'
    valid = false
  } else if (formData.businessScope.length > 500) {
    errors.businessScope = '不能超过 500 个字符'
    valid = false
  }

  if (!formData.contactPerson.trim()) {
    errors.contactPerson = '请输入联系人姓名'
    valid = false
  } else if (formData.contactPerson.length < 2) {
    errors.contactPerson = '长度在 2 到 50 个字符'
    valid = false
  }

  const phoneError = validatePhone(formData.contactPhone)
  if (phoneError) {
    errors.contactPhone = phoneError
    valid = false
  }

  const emailError = validateEmail(formData.contactEmail)
  if (emailError) {
    errors.contactEmail = emailError
    valid = false
  }

  if (!formData.registeredAddress.trim()) {
    errors.registeredAddress = '请输入注册地址'
    valid = false
  } else if (formData.registeredAddress.length > 255) {
    errors.registeredAddress = '不能超过 255 个字符'
    valid = false
  }

  if (!formData.businessAddress.trim()) {
    errors.businessAddress = '请输入经营地址'
    valid = false
  } else if (formData.businessAddress.length > 255) {
    errors.businessAddress = '不能超过 255 个字符'
    valid = false
  }

  return valid
}

const goBack = () => {
  router.back()
}

const handleSubmit = async () => {
  if (!validate()) {
    toast.warning('请填写完整的申请信息')
    return
  }

  submitting.value = true
  try {
    await submitApplication(formData)
    toast.success('申请提交成功，请等待审核')
    router.push('/merchant/application/status')
  } catch (error) {
    console.error('提交申请失败:', error)
  } finally {
    submitting.value = false
  }
}
</script>
