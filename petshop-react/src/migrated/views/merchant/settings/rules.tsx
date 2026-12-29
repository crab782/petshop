// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/settings/rules.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getRuleSettings,
  updateRuleSettings,
  type RuleSettings
} from '@/api/merchant'
import { createForm } from '@/migration/compat/hooks'
import { createAsync } from '@/migration/compat/useAsync'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { Tabs } from '@/components/ui/tabs'
import { TabsContent } from '@/components/ui/tabs'
import { TabsList } from '@/components/ui/tabs'
import { TabsTrigger } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'

export const Rules = RulesPage
export default function RulesPage() {
  const __vm = useCompatSetup(() => {
const activeTab = ref('appointment')
const saving = ref(false)

const defaultSettings: RuleSettings = {
  appointmentRules: {
    minAdvanceHours: 2,
    maxAdvanceDays: 30,
    cancellationDeadlineHours: 24,
    cancellationFeeRate: 0.1,
    noShowFeeRate: 0.5,
    allowSameDayBooking: true,
    maxAppointmentsPerSlot: 1,
    slotDurationMinutes: 60
  },
  queueRules: {
    autoCallEnabled: false,
    callAheadMinutes: 10,
    maxQueueSize: 20,
    vipPriority: true,
    estimatedWaitTimeEnabled: true
  },
  cancellationRules: {
    freeCancellationHours: 24,
    partialRefundRate: 0.5,
    noRefundHours: 12,
    merchantCancellationPenalty: 0.1,
    forceMajeurePolicy: 'full_refund'
  }
}

const settingsAsync = createAsync(async () => {
  try {
    const result = await getRuleSettings()
    return result
  } catch (error) {
    toast.error('获取规则设置失败')
    return defaultSettings
  }
}, defaultSettings)

const settingsForm = computed(() => settingsAsync.data.value || defaultSettings)

const forceMajeureOptions = [
  { value: 'full_refund', label: '全额退款' },
  { value: 'reschedule', label: '免费改期' },
  { value: 'credit', label: 'store credit' }
]

const fetchSettings = async () => {
  await settingsAsync.execute()
}

const handleSave = async () => {
  saving.value = true
  try {
    await updateRuleSettings(settingsForm.value)
    toast.success('保存成功')
  } catch (error) {
    toast.error('保存失败，请稍后重试')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchSettings()
})

    return { __jsx: () => (
<div className={"vs-6qu35u rule-settings p-6 space-y-6"}><div className={"page-header"}><h2 className={"text-2xl font-semibold"}>规则设置</h2></div>
<Card ><div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>
null</Card></div>
    ) }
  })
  return __vm.__jsx()
}
