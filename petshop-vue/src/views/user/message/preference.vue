<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import messageApi, { type MessagePreference } from '@/api/message'
import { useUserStore } from '@/stores/user'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

const userStore = useUserStore()
const userId = computed(() => userStore.userInfo?.id || 1)

const loading = ref(false)
const saving = ref(false)
const quietModeEnabled = ref(false)

const preference = reactive<MessagePreference>({
  userId: userId.value,
  channels: 'in_app,email,sms',
  types: 'system,order,payment,appointment,promotion,reminder,marketing',
  emailEnabled: true,
  smsEnabled: true,
  inAppEnabled: true
})

const selectedTypes = ref<string[]>([
  'system', 'order', 'payment', 'appointment', 'promotion', 'reminder', 'marketing'
])

const messageTypes = [
  { value: 'system', label: '系统消息' },
  { value: 'order', label: '订单消息' },
  { value: 'payment', label: '支付消息' },
  { value: 'appointment', label: '预约消息' },
  { value: 'promotion', label: '促销消息' },
  { value: 'reminder', label: '提醒消息' },
  { value: 'marketing', label: '营销消息' }
]

const loadPreference = async () => {
  loading.value = true
  try {
    const { data } = await messageApi.getPreference(userId.value)
    Object.assign(preference, data)
    
    if (data.types) {
      selectedTypes.value = data.types.split(',')
    }
    
    quietModeEnabled.value = !!(data.quietModeStart && data.quietModeEnd)
  } catch (error) {
    console.error('加载偏好设置失败', error)
  } finally {
    loading.value = false
  }
}

const handleSave = async () => {
  saving.value = true
  try {
    preference.types = selectedTypes.value.join(',')
    
    if (!quietModeEnabled.value) {
      preference.quietModeStart = undefined
      preference.quietModeEnd = undefined
    }
    
    await messageApi.updatePreference(preference)
    ElMessage.success('保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

const handleReset = () => {
  selectedTypes.value = ['system', 'order', 'payment', 'appointment', 'promotion', 'reminder', 'marketing']
  preference.emailEnabled = true
  preference.smsEnabled = true
  preference.inAppEnabled = true
  quietModeEnabled.value = false
  preference.quietModeStart = undefined
  preference.quietModeEnd = undefined
}

const toggleType = (type: string, checked: boolean) => {
  if (checked) {
    if (!selectedTypes.value.includes(type)) {
      selectedTypes.value.push(type)
    }
  } else {
    selectedTypes.value = selectedTypes.value.filter(t => t !== type)
  }
}

watch(quietModeEnabled, (val) => {
  if (!val) {
    preference.quietModeStart = undefined
    preference.quietModeEnd = undefined
  }
})

onMounted(() => {
  loadPreference()
})
</script>

<template>
  <div class="message-preference p-5">
    <Card>
      <CardHeader>
        <span class="font-medium">消息偏好设置</span>
      </CardHeader>
      <CardContent class="p-6">
        <div v-if="loading" class="flex justify-center py-8">
          <svg class="w-8 h-8 animate-spin text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        
        <div v-else class="space-y-6">
          <div>
            <h3 class="text-base font-medium text-gray-800 mb-4">接收渠道设置</h3>
            
            <div class="space-y-4">
              <div class="flex items-center justify-between py-2">
                <div class="flex-1">
                  <Label class="text-sm font-medium">站内信</Label>
                  <p class="text-xs text-gray-500 mt-1">开启后可在站内查看消息</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="preference.inAppEnabled"
                  :class="preference.inAppEnabled ? 'bg-green-500' : 'bg-gray-200'"
                  class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  @click="preference.inAppEnabled = !preference.inAppEnabled"
                >
                  <span
                    :class="preference.inAppEnabled ? 'translate-x-5' : 'translate-x-0'"
                    class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                  />
                </button>
              </div>
              
              <div class="flex items-center justify-between py-2">
                <div class="flex-1">
                  <Label class="text-sm font-medium">邮件通知</Label>
                  <p class="text-xs text-gray-500 mt-1">开启后将通过邮件接收消息</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="preference.emailEnabled"
                  :class="preference.emailEnabled ? 'bg-green-500' : 'bg-gray-200'"
                  class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  @click="preference.emailEnabled = !preference.emailEnabled"
                >
                  <span
                    :class="preference.emailEnabled ? 'translate-x-5' : 'translate-x-0'"
                    class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                  />
                </button>
              </div>
              
              <div class="flex items-center justify-between py-2">
                <div class="flex-1">
                  <Label class="text-sm font-medium">短信通知</Label>
                  <p class="text-xs text-gray-500 mt-1">开启后将通过短信接收消息</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="preference.smsEnabled"
                  :class="preference.smsEnabled ? 'bg-green-500' : 'bg-gray-200'"
                  class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  @click="preference.smsEnabled = !preference.smsEnabled"
                >
                  <span
                    :class="preference.smsEnabled ? 'translate-x-5' : 'translate-x-0'"
                    class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                  />
                </button>
              </div>
            </div>
          </div>

          <hr class="border-gray-200" />

          <div>
            <h3 class="text-base font-medium text-gray-800 mb-4">消息类型设置</h3>
            
            <div class="flex items-center gap-2 mb-2">
              <Label class="text-sm font-medium">接收消息类型</Label>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              <div 
                v-for="type in messageTypes" 
                :key="type.value"
                class="flex items-center gap-2 p-2 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
                @click="toggleType(type.value, !selectedTypes.includes(type.value))"
              >
                <Checkbox
                  :model-value="selectedTypes.includes(type.value)"
                  @update:model-value="toggleType(type.value, $event)"
                />
                <Label class="text-sm cursor-pointer">{{ type.label }}</Label>
              </div>
            </div>
          </div>

          <hr class="border-gray-200" />

          <div>
            <h3 class="text-base font-medium text-gray-800 mb-4">免打扰设置</h3>
            
            <div class="flex items-center justify-between py-2 mb-4">
              <div class="flex-1">
                <Label class="text-sm font-medium">免打扰模式</Label>
                <p class="text-xs text-gray-500 mt-1">开启后在指定时间段内不会收到消息通知</p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="quietModeEnabled"
                :class="quietModeEnabled ? 'bg-green-500' : 'bg-gray-200'"
                class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                @click="quietModeEnabled = !quietModeEnabled"
              >
                <span
                  :class="quietModeEnabled ? 'translate-x-5' : 'translate-x-0'"
                  class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                />
              </button>
            </div>
            
            <div v-if="quietModeEnabled" class="flex items-center gap-4 pl-4">
              <div class="flex items-center gap-2">
                <Label class="text-sm">开始时间</Label>
                <Input
                  v-model="preference.quietModeStart"
                  type="time"
                  class="w-[120px]"
                />
              </div>
              <span class="text-gray-500">至</span>
              <div class="flex items-center gap-2">
                <Label class="text-sm">结束时间</Label>
                <Input
                  v-model="preference.quietModeEnd"
                  type="time"
                  class="w-[120px]"
                />
              </div>
            </div>
          </div>

          <div class="flex gap-3 pt-4">
            <Button :loading="saving" @click="handleSave">
              保存设置
            </Button>
            <Button variant="outline" @click="handleReset">重置</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
