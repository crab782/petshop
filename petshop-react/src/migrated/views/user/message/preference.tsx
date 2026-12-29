// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/message/preference.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted, watch } from '@/migration/compat'
import { toast } from 'sonner'
import messageApi, { type MessagePreference } from '@/api/message'
import { getUserStore } from '@/migration/compat/stores'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

export const Preference = PreferencePage
export default function PreferencePage() {
  const __vm = useCompatSetup(() => {
const userStore = getUserStore()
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
    toast.success('保存成功')
  } catch (error) {
    toast.error('保存失败')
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

    return { __jsx: () => (
<div className={"vs-dz4393 message-preference p-5"}><Card ><CardHeader ><span className={"font-medium"}>消息偏好设置</span></CardHeader>
<CardContent className={"p-6"}><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"} /></div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
