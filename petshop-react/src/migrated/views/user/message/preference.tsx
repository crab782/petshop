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
<CardContent className={"p-6"}>{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"} /></div>) : (<div className={"space-y-6"}><div ><h3 className={"text-base font-medium text-gray-800 mb-4"}>接收渠道设置</h3>
<div className={"space-y-4"}><div className={"flex items-center justify-between py-2"}><div className={"flex-1"}><Label className={"text-sm font-medium"}>站内信</Label>
<p className={"text-xs text-gray-500 mt-1"}>开启后可在站内查看消息</p></div>
<button type={"button"} role={"switch"} ariaChecked={preference.inAppEnabled} onClick={(e) => { preference.inAppEnabled = !preference.inAppEnabled }} className={cn("relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", preference.inAppEnabled ? 'bg-green-500' : 'bg-gray-200')}><span className={cn("pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out", preference.inAppEnabled ? 'translate-x-5' : 'translate-x-0')} /></button></div>
<div className={"flex items-center justify-between py-2"}><div className={"flex-1"}><Label className={"text-sm font-medium"}>邮件通知</Label>
<p className={"text-xs text-gray-500 mt-1"}>开启后将通过邮件接收消息</p></div>
<button type={"button"} role={"switch"} ariaChecked={preference.emailEnabled} onClick={(e) => { preference.emailEnabled = !preference.emailEnabled }} className={cn("relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", preference.emailEnabled ? 'bg-green-500' : 'bg-gray-200')}><span className={cn("pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out", preference.emailEnabled ? 'translate-x-5' : 'translate-x-0')} /></button></div>
<div className={"flex items-center justify-between py-2"}><div className={"flex-1"}><Label className={"text-sm font-medium"}>短信通知</Label>
<p className={"text-xs text-gray-500 mt-1"}>开启后将通过短信接收消息</p></div>
<button type={"button"} role={"switch"} ariaChecked={preference.smsEnabled} onClick={(e) => { preference.smsEnabled = !preference.smsEnabled }} className={cn("relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", preference.smsEnabled ? 'bg-green-500' : 'bg-gray-200')}><span className={cn("pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out", preference.smsEnabled ? 'translate-x-5' : 'translate-x-0')} /></button></div></div></div>
<hr className={"border-gray-200"} />
<div ><h3 className={"text-base font-medium text-gray-800 mb-4"}>消息类型设置</h3>
<div className={"flex items-center gap-2 mb-2"}><Label className={"text-sm font-medium"}>接收消息类型</Label></div>
<div className={"grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"}>{(messageTypes)?.map((type) => (<div className={"flex items-center gap-2 p-2 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"} key={type.value} onClick={(e) => { toggleType(type.value, !selectedTypes.value?.includes(type.value)) }}><Checkbox modelValue={selectedTypes.value?.includes(type.value)} onUpdate={(v) => { toggleType(type.value, v) }} />
<Label className={"text-sm cursor-pointer"}>{type.label}</Label></div>))}</div></div>
<hr className={"border-gray-200"} />
<div ><h3 className={"text-base font-medium text-gray-800 mb-4"}>免打扰设置</h3>
<div className={"flex items-center justify-between py-2 mb-4"}><div className={"flex-1"}><Label className={"text-sm font-medium"}>免打扰模式</Label>
<p className={"text-xs text-gray-500 mt-1"}>开启后在指定时间段内不会收到消息通知</p></div>
<button type={"button"} role={"switch"} ariaChecked={quietModeEnabled.value} onClick={(e) => { quietModeEnabled.value = !quietModeEnabled.value }} className={cn("relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", quietModeEnabled.value ? 'bg-green-500' : 'bg-gray-200')}><span className={cn("pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out", quietModeEnabled.value ? 'translate-x-5' : 'translate-x-0')} /></button></div>
{quietModeEnabled.value ? (<div className={"flex items-center gap-4 pl-4"}><div className={"flex items-center gap-2"}><Label className={"text-sm"}>开始时间</Label>
<Input className={"w-[120px]"} value={preference.quietModeStart ?? ''} onChange={(e) => { preference.quietModeStart = e.target?.value ?? e }} type={"time"} /></div>
<span className={"text-gray-500"}>至</span>
<div className={"flex items-center gap-2"}><Label className={"text-sm"}>结束时间</Label>
<Input className={"w-[120px]"} value={preference.quietModeEnd ?? ''} onChange={(e) => { preference.quietModeEnd = e.target?.value ?? e }} type={"time"} /></div></div>) : null}</div>
<div className={"flex gap-3 pt-4"}><Button loading={saving.value} onClick={handleSave}> 保存设置 </Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>)}
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
