<script setup lang="ts">
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { toast } from 'sonner'
import { User, Store, Lock, Clock, Bell, Eye, EyeOff } from 'lucide-vue-next'
import {
  getMerchantSettings,
  updateMerchantSettings,
  getMerchantInfo,
  changePassword,
  bindPhone,
  bindEmail,
  sendVerifyCode,
  type MerchantSettings,
  type MerchantInfo
} from '@/api/merchant'
import { useAsync, useForm } from '@/composables'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import Label from '@/components/ui/label/Label.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'

const activeTab = ref('info')

const weekDays = [
  { label: '周一', value: 1 },
  { label: '周二', value: 2 },
  { label: '周三', value: 3 },
  { label: '周四', value: 4 },
  { label: '周五', value: 5 },
  { label: '周六', value: 6 },
  { label: '周日', value: 0 }
]

const defaultSettings: MerchantSettings = {
  businessDays: [1, 2, 3, 4, 5],
  startTime: '09:00',
  endTime: '18:00',
  legalHolidayRest: false,
  customRestDays: [],
  maxAppointments: 10,
  advanceBookingHours: 24,
  isOpen: true,
  notificationSettings: {
    appointmentReminder: true,
    orderReminder: true,
    reviewReminder: true,
    notifyViaSms: false,
    notifyViaEmail: true
  }
}

const settingsAsync = useAsync(async () => {
  try {
    const result = await getMerchantSettings()
    return result
  } catch (error) {
    toast.error('获取店铺设置失败')
    return defaultSettings
  }
}, defaultSettings)

const merchantInfoAsync = useAsync(async () => {
  try {
    const result = await getMerchantInfo()
    return result
  } catch (error) {
    toast.error('获取商家信息失败')
    return null
  }
})

const settingsForm = computed(() => settingsAsync.data.value || defaultSettings)
const merchantInfo = computed(() => merchantInfoAsync.data.value)

const saving = ref(false)

const passwordDialogVisible = ref(false)
const phoneDialogVisible = ref(false)
const emailDialogVisible = ref(false)
const showPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const passwordForm = useForm({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const phoneForm = useForm({
  phone: '',
  verifyCode: ''
})

const emailForm = useForm({
  email: '',
  verifyCode: ''
})

const passwordLoading = ref(false)
const bindLoading = ref(false)
const verifyCodeSending = ref(false)
const verifyCodeCountdown = ref(0)
let verifyCodeTimer: ReturnType<typeof setInterval> | null = null

const verifyCodeText = computed(() => {
  if (verifyCodeCountdown.value > 0) {
    return `${verifyCodeCountdown.value}秒后重新发送`
  }
  return '发送验证码'
})

const passwordErrors = ref<Record<string, string>>({})
const phoneErrors = ref<Record<string, string>>({})
const emailErrors = ref<Record<string, string>>({})

const validatePasswordForm = () => {
  const errors: Record<string, string> = {}
  if (!passwordForm.formData.oldPassword) errors.oldPassword = '请输入原密码'
  if (!passwordForm.formData.newPassword) {
    errors.newPassword = '请输入新密码'
  } else if (passwordForm.formData.newPassword.length < 6) {
    errors.newPassword = '新密码长度不能少于6位'
  }
  if (!passwordForm.formData.confirmPassword) {
    errors.confirmPassword = '请再次输入新密码'
  } else if (passwordForm.formData.confirmPassword !== passwordForm.formData.newPassword) {
    errors.confirmPassword = '两次输入的密码不一致'
  }
  passwordErrors.value = errors
  return Object.keys(errors).length === 0
}

const validatePhoneForm = () => {
  const errors: Record<string, string> = {}
  if (!phoneForm.formData.phone) {
    errors.phone = '请输入手机号'
  } else if (!/^1[3-9]\d{9}$/.test(phoneForm.formData.phone)) {
    errors.phone = '请输入正确的手机号格式'
  }
  if (!phoneForm.formData.verifyCode) {
    errors.verifyCode = '请输入验证码'
  } else if (!/^\d{6}$/.test(phoneForm.formData.verifyCode)) {
    errors.verifyCode = '验证码为6位数字'
  }
  phoneErrors.value = errors
  return Object.keys(errors).length === 0
}

const validateEmailForm = () => {
  const errors: Record<string, string> = {}
  if (!emailForm.formData.email) {
    errors.email = '请输入邮箱'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailForm.formData.email)) {
    errors.email = '请输入正确的邮箱格式'
  }
  if (!emailForm.formData.verifyCode) {
    errors.verifyCode = '请输入验证码'
  } else if (!/^\d{6}$/.test(emailForm.formData.verifyCode)) {
    errors.verifyCode = '验证码为6位数字'
  }
  emailErrors.value = errors
  return Object.keys(errors).length === 0
}

const fetchSettings = async () => {
  await settingsAsync.execute()
}

const fetchMerchantInfo = async () => {
  await merchantInfoAsync.execute()
}

const handleSave = async () => {
  saving.value = true
  try {
    await updateMerchantSettings(settingsForm.value)
    toast.success('保存成功')
  } catch (error) {
    toast.error('保存失败，请稍后重试')
  } finally {
    saving.value = false
  }
}

const openPasswordDialog = () => {
  passwordForm.reset()
  passwordErrors.value = {}
  passwordDialogVisible.value = true
}

const handleChangePassword = async () => {
  if (!validatePasswordForm()) return

  passwordLoading.value = true
  try {
    await changePassword({
      oldPassword: passwordForm.formData.oldPassword,
      newPassword: passwordForm.formData.newPassword
    })
    toast.success('密码修改成功')
    passwordDialogVisible.value = false
    passwordForm.reset()
  } catch (error) {
    toast.error('密码修改失败')
  } finally {
    passwordLoading.value = false
  }
}

const openPhoneDialog = () => {
  phoneForm.reset()
  phoneErrors.value = {}
  phoneDialogVisible.value = true
}

const handleSendVerifyCode = async (type: 'phone' | 'email') => {
  const form = type === 'phone' ? phoneForm : emailForm
  const fieldName = type === 'phone' ? 'phone' : 'email'
  const value = form.formData[fieldName]

  if (!value) {
    toast.warning(`请输入${type === 'phone' ? '手机号' : '邮箱'}`)
    return
  }

  if (type === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.warning('请输入正确的邮箱格式')
      return
    }
  }

  if (type === 'phone') {
    if (!/^1[3-9]\d{9}$/.test(value)) {
      toast.warning('请输入正确的手机号格式')
      return
    }
  }

  verifyCodeSending.value = true
  try {
    await sendVerifyCode(type, value)
    toast.success('验证码发送成功')

    verifyCodeCountdown.value = 60
    if (verifyCodeTimer) clearInterval(verifyCodeTimer)

    verifyCodeTimer = setInterval(() => {
      verifyCodeCountdown.value--
      if (verifyCodeCountdown.value <= 0) {
        if (verifyCodeTimer) clearInterval(verifyCodeTimer)
        verifyCodeTimer = null
      }
    }, 1000)
  } catch (error) {
    toast.error('验证码发送失败')
  } finally {
    verifyCodeSending.value = false
  }
}

const handleBindPhone = async () => {
  if (!validatePhoneForm()) return

  bindLoading.value = true
  try {
    await bindPhone({
      phone: phoneForm.formData.phone,
      verifyCode: phoneForm.formData.verifyCode
    })
    toast.success('手机号绑定成功')
    phoneDialogVisible.value = false
    phoneForm.reset()
    fetchMerchantInfo()
  } catch (error) {
    toast.error('手机号绑定失败')
  } finally {
    bindLoading.value = false
  }
}

const openEmailDialog = () => {
  emailForm.reset()
  emailErrors.value = {}
  emailDialogVisible.value = true
}

const handleBindEmail = async () => {
  if (!validateEmailForm()) return

  bindLoading.value = true
  try {
    await bindEmail({
      email: emailForm.formData.email,
      verifyCode: emailForm.formData.verifyCode
    })
    toast.success('邮箱绑定成功')
    emailDialogVisible.value = false
    emailForm.reset()
    fetchMerchantInfo()
  } catch (error) {
    toast.error('邮箱绑定失败')
  } finally {
    bindLoading.value = false
  }
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, 'default' | 'success' | 'warning' | 'destructive' | 'secondary'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'destructive'
  }
  return statusMap[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return statusMap[status] || status
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const toggleDay = (dayValue: number) => {
  const days = [...(settingsForm.value.businessDays || [])]
  const index = days.indexOf(dayValue)
  if (index === -1) {
    days.push(dayValue)
  } else {
    days.splice(index, 1)
  }
  settingsForm.value.businessDays = days
}

onMounted(() => {
  fetchMerchantInfo()
  fetchSettings()
})

onUnmounted(() => {
  if (verifyCodeTimer) {
    clearInterval(verifyCodeTimer)
    verifyCodeTimer = null
  }
})
</script>

<template>
  <div class="shop-settings">
    <div class="page-header">
      <h2 class="page-title">店铺设置</h2>
    </div>

    <div class="mb-4 border-b border-gray-200">
      <div class="flex gap-4">
        <button
          v-for="tab in [
            { value: 'info', label: '店铺信息', icon: Shop },
            { value: 'business', label: '营业设置', icon: Clock },
            { value: 'notification', label: '通知设置', icon: Bell },
            { value: 'security', label: '账户安全', icon: Lock }
          ]"
          :key="tab.value"
          class="px-4 py-3 text-sm font-medium transition-colors relative border-b-2"
          :class="activeTab === tab.value ? 'text-primary border-primary' : 'text-gray-500 hover:text-gray-700 border-transparent'"
          @click="activeTab = tab.value"
        >
          <component :is="tab.icon" class="inline-block w-4 h-4 mr-1" />
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div v-if="activeTab === 'info'">
      <Card class="info-card">
        <CardHeader>
          <CardTitle>基本信息</CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="merchantInfoAsync.loading.value" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>

          <div v-else-if="merchantInfo" class="flex gap-6">
            <div class="flex flex-col items-center">
              <div class="w-[100px] h-[100px] rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                <img v-if="merchantInfo.logo" :src="merchantInfo.logo" class="w-full h-full object-cover" />
                <User v-else class="w-12 h-12 text-gray-400" />
              </div>
            </div>

            <div class="flex-1">
              <div class="rounded-md border divide-y">
                <div class="grid grid-cols-[120px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">商家名称</span>
                  <span class="text-sm">{{ merchantInfo.name }}</span>
                </div>
                <div class="grid grid-cols-[120px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">联系人</span>
                  <span class="text-sm">{{ merchantInfo.contactPerson || '-' }}</span>
                </div>
                <div class="grid grid-cols-[120px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">联系电话</span>
                  <span class="text-sm">{{ merchantInfo.phone || '-' }}</span>
                </div>
                <div class="grid grid-cols-[120px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">邮箱</span>
                  <span class="text-sm">{{ merchantInfo.email || '-' }}</span>
                </div>
                <div class="grid grid-cols-[120px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">地址</span>
                  <span class="text-sm">{{ merchantInfo.address || '-' }}</span>
                </div>
                <div class="grid grid-cols-[120px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">审核状态</span>
                  <Badge :variant="getStatusType(merchantInfo.status || '')">
                    {{ getStatusText(merchantInfo.status || '') }}
                  </Badge>
                </div>
                <div class="grid grid-cols-[120px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">注册时间</span>
                  <span class="text-sm">{{ formatDate(merchantInfo.createdAt || '') }}</span>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="text-center py-8 text-gray-500">
            暂无店铺信息
          </div>
        </CardContent>
      </Card>
    </div>

    <div v-else-if="activeTab === 'business'">
      <Card class="settings-card">
        <CardHeader>
          <CardTitle>营业设置</CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="settingsAsync.loading.value" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>

          <form v-else @submit.prevent="handleSave" class="space-y-6 max-w-[600px]">
            <div class="space-y-3">
              <Label>店铺状态</Label>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  :class="settingsForm.isOpen ? 'bg-primary' : 'bg-gray-200'"
                  @click="settingsForm.isOpen = !settingsForm.isOpen"
                >
                  <span
                    class="pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out"
                    :class="settingsForm.isOpen ? 'translate-x-5' : 'translate-x-0'"
                  />
                </button>
                <span class="text-sm" :class="settingsForm.isOpen ? 'text-green-600' : 'text-gray-500'">
                  {{ settingsForm.isOpen ? '店铺正在营业中' : '店铺已关闭，暂时不接受预约' }}
                </span>
              </div>
            </div>

            <div class="border-t pt-6 space-y-3">
              <Label>营业日设置</Label>
              <div class="flex flex-wrap gap-3">
                <button
                  v-for="day in weekDays"
                  :key="day.value"
                  type="button"
                  class="px-3 py-1.5 rounded-md text-sm border transition-colors"
                  :class="(settingsForm.businessDays || []).includes(day.value) ? 'bg-primary text-primary-foreground border-primary' : 'border-gray-200 hover:border-gray-300'"
                  @click="toggleDay(day.value)"
                >
                  {{ day.label }}
                </button>
              </div>
            </div>

            <div class="space-y-3">
              <Label>每日营业时间</Label>
              <div class="flex items-center gap-3">
                <Input
                  v-model="settingsForm.startTime"
                  type="time"
                  class="w-[150px]"
                />
                <span class="text-gray-500">至</span>
                <Input
                  v-model="settingsForm.endTime"
                  type="time"
                  class="w-[150px]"
                />
              </div>
            </div>

            <div class="border-t pt-6 space-y-3">
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  :class="settingsForm.legalHolidayRest ? 'bg-primary' : 'bg-gray-200'"
                  @click="settingsForm.legalHolidayRest = !settingsForm.legalHolidayRest"
                >
                  <span
                    class="pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out"
                    :class="settingsForm.legalHolidayRest ? 'translate-x-5' : 'translate-x-0'"
                  />
                </button>
                <Label class="cursor-pointer">法定节假日休息</Label>
              </div>
            </div>

            <div class="space-y-3">
              <Label>自定义休息日</Label>
              <p class="text-sm text-gray-500">请在日历中选择休息日期（多选）</p>
              <Input
                type="date"
                multiple
                class="w-full"
              />
            </div>

            <div class="border-t pt-6 space-y-3">
              <Label>最大预约人数</Label>
              <Input
                v-model.number="settingsForm.maxAppointments"
                type="number"
                :min="1"
                :max="100"
                class="w-[200px]"
              />
            </div>

            <div class="space-y-3">
              <Label>预约提前时间</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.advanceBookingHours"
                  type="number"
                  :min="1"
                  :max="168"
                  class="w-[200px]"
                />
                <span class="text-sm text-gray-500">小时</span>
              </div>
            </div>

            <div class="flex gap-2 pt-4">
              <Button type="submit" variant="default" :loading="saving">
                保存设置
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>

    <div v-else-if="activeTab === 'notification'">
      <Card class="settings-card">
        <CardHeader>
          <CardTitle>通知设置</CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="settingsAsync.loading.value" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>

          <form v-else @submit.prevent="handleSave" class="space-y-6 max-w-[600px]">
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <Label>预约提醒</Label>
                  <p class="text-sm text-gray-500">收到新预约时通知</p>
                </div>
                <button
                  type="button"
                  class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out"
                  :class="settingsForm.notificationSettings.appointmentReminder ? 'bg-primary' : 'bg-gray-200'"
                  @click="settingsForm.notificationSettings.appointmentReminder = !settingsForm.notificationSettings.appointmentReminder"
                >
                  <span
                    class="pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out"
                    :class="settingsForm.notificationSettings.appointmentReminder ? 'translate-x-5' : 'translate-x-0'"
                  />
                </button>
              </div>

              <div class="flex items-center justify-between">
                <div>
                  <Label>订单提醒</Label>
                  <p class="text-sm text-gray-500">收到新订单时通知</p>
                </div>
                <button
                  type="button"
                  class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out"
                  :class="settingsForm.notificationSettings.orderReminder ? 'bg-primary' : 'bg-gray-200'"
                  @click="settingsForm.notificationSettings.orderReminder = !settingsForm.notificationSettings.orderReminder"
                >
                  <span
                    class="pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out"
                    :class="settingsForm.notificationSettings.orderReminder ? 'translate-x-5' : 'translate-x-0'"
                  />
                </button>
              </div>

              <div class="flex items-center justify-between">
                <div>
                  <Label>评价提醒</Label>
                  <p class="text-sm text-gray-500">收到新评价时通知</p>
                </div>
                <button
                  type="button"
                  class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out"
                  :class="settingsForm.notificationSettings.reviewReminder ? 'bg-primary' : 'bg-gray-200'"
                  @click="settingsForm.notificationSettings.reviewReminder = !settingsForm.notificationSettings.reviewReminder"
                >
                  <span
                    class="pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out"
                    :class="settingsForm.notificationSettings.reviewReminder ? 'translate-x-5' : 'translate-x-0'"
                  />
                </button>
              </div>
            </div>

            <div class="border-t pt-6 space-y-3">
              <Label>通知方式</Label>
              <div class="flex gap-6">
                <label class="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    :checked="settingsForm.notificationSettings.notifyViaSms"
                    @update:checked="(val) => settingsForm.notificationSettings.notifyViaSms = val"
                  />
                  <span class="text-sm">短信通知</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    :checked="settingsForm.notificationSettings.notifyViaEmail"
                    @update:checked="(val) => settingsForm.notificationSettings.notifyViaEmail = val"
                  />
                  <span class="text-sm">邮件通知</span>
                </label>
              </div>
            </div>

            <div class="flex gap-2 pt-4">
              <Button type="submit" variant="default" :loading="saving">
                保存设置
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>

    <div v-else-if="activeTab === 'security'">
      <Card class="settings-card">
        <CardHeader>
          <CardTitle>账户安全</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="space-y-6">
            <div>
              <h3 class="text-sm font-semibold mb-3">修改密码</h3>
              <div class="flex items-center justify-between p-4 rounded-lg border">
                <div>
                  <p class="font-medium">登录密码</p>
                  <p class="text-sm text-gray-500">定期修改密码可以提高账户安全性</p>
                </div>
                <Button variant="outline" @click="openPasswordDialog">
                  修改密码
                </Button>
              </div>
            </div>

            <div>
              <h3 class="text-sm font-semibold mb-3">绑定手机号</h3>
              <div class="flex items-center justify-between p-4 rounded-lg border">
                <div>
                  <p class="font-medium">当前手机</p>
                  <p class="text-sm text-gray-500">{{ merchantInfo?.phone || '未绑定' }}</p>
                </div>
                <Button variant="outline" @click="openPhoneDialog">
                  {{ merchantInfo?.phone ? '更换手机号' : '绑定手机号' }}
                </Button>
              </div>
            </div>

            <div>
              <h3 class="text-sm font-semibold mb-3">绑定邮箱</h3>
              <div class="flex items-center justify-between p-4 rounded-lg border">
                <div>
                  <p class="font-medium">当前邮箱</p>
                  <p class="text-sm text-gray-500">{{ merchantInfo?.email || '未绑定' }}</p>
                </div>
                <Button variant="outline" @click="openEmailDialog">
                  {{ merchantInfo?.email ? '更换邮箱' : '绑定邮箱' }}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Dialog v-model:open="passwordDialogVisible">
      <DialogContent class="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>修改密码</DialogTitle>
        </DialogHeader>

        <div class="space-y-4">
          <div class="space-y-2">
            <Label for="oldPassword">原密码</Label>
            <div class="relative">
              <Input
                id="oldPassword"
                v-model="passwordForm.formData.oldPassword"
                :type="showPassword ? 'text' : 'password'"
                placeholder="请输入原密码"
                :class="{ 'border-red-500': passwordErrors.oldPassword }"
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                @click="showPassword = !showPassword"
              >
                <Eye v-if="!showPassword" class="h-4 w-4" />
                <EyeOff v-else class="h-4 w-4" />
              </button>
            </div>
            <p v-if="passwordErrors.oldPassword" class="text-sm text-red-500">{{ passwordErrors.oldPassword }}</p>
          </div>

          <div class="space-y-2">
            <Label for="newPassword">新密码</Label>
            <div class="relative">
              <Input
                id="newPassword"
                v-model="passwordForm.formData.newPassword"
                :type="showNewPassword ? 'text' : 'password'"
                placeholder="请输入新密码（至少6位）"
                :class="{ 'border-red-500': passwordErrors.newPassword }"
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                @click="showNewPassword = !showNewPassword"
              >
                <Eye v-if="!showNewPassword" class="h-4 w-4" />
                <EyeOff v-else class="h-4 w-4" />
              </button>
            </div>
            <p v-if="passwordErrors.newPassword" class="text-sm text-red-500">{{ passwordErrors.newPassword }}</p>
          </div>

          <div class="space-y-2">
            <Label for="confirmPassword">确认密码</Label>
            <div class="relative">
              <Input
                id="confirmPassword"
                v-model="passwordForm.formData.confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                placeholder="请再次输入新密码"
                :class="{ 'border-red-500': passwordErrors.confirmPassword }"
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                @click="showConfirmPassword = !showConfirmPassword"
              >
                <Eye v-if="!showConfirmPassword" class="h-4 w-4" />
                <EyeOff v-else class="h-4 w-4" />
              </button>
            </div>
            <p v-if="passwordErrors.confirmPassword" class="text-sm text-red-500">{{ passwordErrors.confirmPassword }}</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="passwordDialogVisible = false">取消</Button>
          <Button variant="default" :loading="passwordLoading" @click="handleChangePassword">
            确认修改
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="phoneDialogVisible">
      <DialogContent class="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>绑定手机号</DialogTitle>
        </DialogHeader>

        <div class="space-y-4">
          <div class="space-y-2">
            <Label for="phone">新手机号</Label>
            <Input
              id="phone"
              v-model="phoneForm.formData.phone"
              placeholder="请输入手机号"
              :class="{ 'border-red-500': phoneErrors.phone }"
            />
            <p v-if="phoneErrors.phone" class="text-sm text-red-500">{{ phoneErrors.phone }}</p>
          </div>

          <div class="space-y-2">
            <Label for="phoneCode">验证码</Label>
            <div class="flex gap-2">
              <Input
                id="phoneCode"
                v-model="phoneForm.formData.verifyCode"
                placeholder="请输入验证码"
                maxlength="6"
                class="flex-1"
                :class="{ 'border-red-500': phoneErrors.verifyCode }"
              />
              <Button
                variant="outline"
                :disabled="verifyCodeSending || verifyCodeCountdown > 0"
                @click="handleSendVerifyCode('phone')"
              >
                {{ verifyCodeText }}
              </Button>
            </div>
            <p v-if="phoneErrors.verifyCode" class="text-sm text-red-500">{{ phoneErrors.verifyCode }}</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="phoneDialogVisible = false">取消</Button>
          <Button variant="default" :loading="bindLoading" @click="handleBindPhone">
            确认绑定
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="emailDialogVisible">
      <DialogContent class="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>绑定邮箱</DialogTitle>
        </DialogHeader>

        <div class="space-y-4">
          <div class="space-y-2">
            <Label for="email">新邮箱</Label>
            <Input
              id="email"
              v-model="emailForm.formData.email"
              placeholder="请输入邮箱"
              :class="{ 'border-red-500': emailErrors.email }"
            />
            <p v-if="emailErrors.email" class="text-sm text-red-500">{{ emailErrors.email }}</p>
          </div>

          <div class="space-y-2">
            <Label for="emailCode">验证码</Label>
            <div class="flex gap-2">
              <Input
                id="emailCode"
                v-model="emailForm.formData.verifyCode"
                placeholder="请输入验证码"
                maxlength="6"
                class="flex-1"
                :class="{ 'border-red-500': emailErrors.verifyCode }"
              />
              <Button
                variant="outline"
                :disabled="verifyCodeSending || verifyCodeCountdown > 0"
                @click="handleSendVerifyCode('email')"
              >
                {{ verifyCodeText }}
              </Button>
            </div>
            <p v-if="emailErrors.verifyCode" class="text-sm text-red-500">{{ emailErrors.verifyCode }}</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="emailDialogVisible = false">取消</Button>
          <Button variant="default" :loading="bindLoading" @click="handleBindEmail">
            确认绑定
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.shop-settings {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.settings-card {
  max-width: 800px;
}

.info-card {
  max-width: 900px;
}
</style>
