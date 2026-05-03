<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getRuleSettings,
  updateRuleSettings,
  type RuleSettings
} from '@/api/merchant'
import { useAsync, useForm } from '@/composables'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import Tabs from '@/components/ui/tabs/Tabs.vue'
import TabsContent from '@/components/ui/tabs/TabsContent.vue'
import TabsList from '@/components/ui/tabs/TabsList.vue'
import TabsTrigger from '@/components/ui/tabs/TabsTrigger.vue'
import Label from '@/components/ui/label/Label.vue'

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

const settingsAsync = useAsync(async () => {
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
</script>

<template>
  <div class="rule-settings p-6 space-y-6">
    <div class="page-header">
      <h2 class="text-2xl font-semibold">规则设置</h2>
    </div>

    <Card>
      <div v-if="settingsAsync.loading.value" class="flex items-center justify-center py-12">
        <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
      <Tabs v-else v-model="activeTab" class="w-full">
        <TabsList class="grid w-full grid-cols-3">
          <TabsTrigger value="appointment">预约规则</TabsTrigger>
          <TabsTrigger value="queue">排队规则</TabsTrigger>
          <TabsTrigger value="cancellation">取消规则</TabsTrigger>
        </TabsList>

        <TabsContent value="appointment" class="p-6 space-y-6">
          <div class="grid gap-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">最少提前预约时间</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.appointmentRules.minAdvanceHours"
                  type="number"
                  min="0"
                  max="168"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">小时，0 表示允许随时预约</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">最多提前预约天数</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.appointmentRules.maxAdvanceDays"
                  type="number"
                  min="1"
                  max="365"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">天，用户最多可提前多少天预约</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">允许当天预约</Label>
              <div class="flex items-center gap-2">
                <Switch v-model:checked="settingsForm.appointmentRules.allowSameDayBooking" />
                <span class="text-sm text-muted-foreground">允许用户预约当天的服务</span>
              </div>
            </div>

            <div class="border-t my-4"></div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">每个时段最大预约数</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.appointmentRules.maxAppointmentsPerSlot"
                  type="number"
                  min="1"
                  max="10"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">同一时段最多可预约的人数</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">时段时长</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.appointmentRules.slotDurationMinutes"
                  type="number"
                  min="15"
                  max="120"
                  step="15"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">分钟，每个预约时段的时长</span>
              </div>
            </div>

            <div class="border-t my-4"></div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">取消截止提前时间</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.appointmentRules.cancellationDeadlineHours"
                  type="number"
                  min="0"
                  max="72"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">小时，超过此时间取消将收取费用</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">取消手续费率</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.appointmentRules.cancellationFeeRate"
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">范围：0-1，例如 0.1 表示收取 10% 手续费</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">未到场手续费率</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.appointmentRules.noShowFeeRate"
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">未到场将收取的费用比例</span>
              </div>
            </div>

            <div class="flex justify-end pt-4">
              <Button :loading="saving" @click="handleSave">
                保存设置
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="queue" class="p-6 space-y-6">
          <div class="grid gap-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">自动叫号</Label>
              <div class="flex items-center gap-2">
                <Switch v-model:checked="settingsForm.queueRules.autoCallEnabled" />
                <span class="text-sm text-muted-foreground">启用后系统将自动呼叫下一位顾客</span>
              </div>
            </div>

            <div v-if="settingsForm.queueRules.autoCallEnabled" class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">提前呼叫时间</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.queueRules.callAheadMinutes"
                  type="number"
                  min="1"
                  max="60"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">分钟，提前多久呼叫下一位顾客</span>
              </div>
            </div>

            <div class="border-t my-4"></div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">最大排队人数</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.queueRules.maxQueueSize"
                  type="number"
                  min="5"
                  max="100"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">超过此人数后不再接受现场取号</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">VIP 优先</Label>
              <div class="flex items-center gap-2">
                <Switch v-model:checked="settingsForm.queueRules.vipPriority" />
                <span class="text-sm text-muted-foreground">会员优先叫号</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">预计等待时间</Label>
              <div class="flex items-center gap-2">
                <Switch v-model:checked="settingsForm.queueRules.estimatedWaitTimeEnabled" />
                <span class="text-sm text-muted-foreground">显示预计等待时间</span>
              </div>
            </div>

            <div class="flex justify-end pt-4">
              <Button :loading="saving" @click="handleSave">
                保存设置
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="cancellation" class="p-6 space-y-6">
          <div class="grid gap-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">免费取消时间</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.cancellationRules.freeCancellationHours"
                  type="number"
                  min="0"
                  max="72"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">小时前取消可免费退款</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">部分退款比例</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.cancellationRules.partialRefundRate"
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">超过免费取消时间后退款比例</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">不可取消时间</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.cancellationRules.noRefundHours"
                  type="number"
                  min="0"
                  max="24"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">小时前取消将不退款</span>
              </div>
            </div>

            <div class="border-t my-4"></div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">商家取消补偿</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="settingsForm.cancellationRules.merchantCancellationPenalty"
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">商家取消预约时补偿用户的比例</span>
              </div>
            </div>

            <div class="border-t my-4"></div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">不可抗力政策</Label>
              <div class="flex items-center gap-2">
                <Select v-model="settingsForm.cancellationRules.forceMajeurePolicy">
                  <SelectTrigger class="w-[200px]">
                    <SelectValue placeholder="选择政策" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="opt in forceMajeureOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <span class="text-sm text-muted-foreground">因不可抗力导致服务取消的处理方式</span>
              </div>
            </div>

            <div class="flex justify-end pt-4">
              <Button :loading="saving" @click="handleSave">
                保存设置
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  </div>
</template>
