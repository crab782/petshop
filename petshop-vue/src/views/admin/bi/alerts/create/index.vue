<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-vue-next'
import type { AlertRule, AlertCondition, AlertAction } from '@/api/bi/alerts'
import { createAlertRule, updateAlertRule, getAlertRuleDetail, testAlertRule } from '@/api/bi/alerts'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const saving = ref(false)
const ruleForm = reactive<Partial<AlertRule>>({
  name: '',
  description: '',
  type: 'revenue',
  category: 'business',
  enabled: true,
  conditions: [],
  actions: [],
  schedule: {
    enabled: false,
    startTime: '00:00',
    endTime: '23:59',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 0]
  },
  throttle: {
    enabled: false,
    window: 60,
    maxAlerts: 1
  }
})

const metrics = [
  { label: '营收金额', value: 'revenue_amount' },
  { label: '订单数量', value: 'order_count' },
  { label: '用户数量', value: 'user_count' },
  { label: '商品库存', value: 'inventory_count' },
  { label: '预约数量', value: 'appointment_count' },
  { label: '转化率', value: 'conversion_rate' },
  { label: '客单价', value: 'avg_order_value' },
  { label: '退款率', value: 'refund_rate' }
]

const operators = [
  { label: '大于', value: 'gt' },
  { label: '小于', value: 'lt' },
  { label: '等于', value: 'eq' },
  { label: '不等于', value: 'ne' },
  { label: '大于等于', value: 'gte' },
  { label: '小于等于', value: 'lte' },
  { label: '之间', value: 'between' },
  { label: '百分比变化', value: 'percentage_change' }
]

const aggregations = [
  { label: '平均值', value: 'avg' },
  { label: '总和', value: 'sum' },
  { label: '最大值', value: 'max' },
  { label: '最小值', value: 'min' },
  { label: '计数', value: 'count' }
]

const actionTypes = [
  { label: '站内通知', value: 'notification' },
  { label: '邮件', value: 'email' },
  { label: '短信', value: 'sms' },
  { label: 'Webhook', value: 'webhook' },
  { label: '自动解决', value: 'auto_resolve' }
]

const notificationChannels = [
  { label: '站内消息', value: 'in_app' },
  { label: '邮件', value: 'email' },
  { label: '短信', value: 'sms' },
  { label: '企业微信', value: 'wechat' },
  { label: '钉钉', value: 'dingtalk' }
]

const loadRule = async () => {
  const editId = route.query.edit as string
  const copyFrom = route.query.copyFrom as string
  const ruleId = editId || copyFrom
  
  if (!ruleId) return
  
  loading.value = true
  try {
    const data = await getAlertRuleDetail(Number(ruleId))
    Object.assign(ruleForm, data)
    if (copyFrom) {
      ruleForm.id = undefined
      ruleForm.name = `${data.name} (副本)`
    }
  } catch (error) {
    toast.error('加载规则失败')
  } finally {
    loading.value = false
  }
}

const handleAddCondition = () => {
  if (!ruleForm.conditions) {
    ruleForm.conditions = []
  }
  ruleForm.conditions.push({
    metric: '',
    operator: 'gt',
    threshold: 0,
    aggregation: 'avg',
    duration: 0
  })
}

const handleRemoveCondition = (index: number) => {
  ruleForm.conditions?.splice(index, 1)
}

const handleAddAction = () => {
  if (!ruleForm.actions) {
    ruleForm.actions = []
  }
  ruleForm.actions.push({
    type: 'notification',
    config: {
      recipients: [],
      channels: ['in_app']
    }
  })
}

const handleRemoveAction = (index: number) => {
  ruleForm.actions?.splice(index, 1)
}

const handleTestRule = async () => {
  if (!ruleForm.id) {
    toast.warning('请先保存规则')
    return
  }
  
  try {
    const res = await testAlertRule(ruleForm.id)
    if (res.success) {
      toast.success(res.message || '测试成功')
    } else {
      toast.warning(res.message || '测试未触发告警')
    }
  } catch (error) {
    toast.error('测试失败')
  }
}

const handleSubmit = async () => {
  saving.value = true
  try {
    if (ruleForm.id) {
      await updateAlertRule(ruleForm.id, ruleForm)
      toast.success('更新规则成功')
    } else {
      await createAlertRule(ruleForm)
      toast.success('创建规则成功')
    }
    router.push({ name: 'bi-alerts' })
  } catch (error) {
    toast.error('保存规则失败')
  } finally {
    saving.value = false
  }
}

const handleCancel = () => {
  router.back()
}

const toggleChannel = (action: any, channel: string) => {
  const channels = action.config.channels as string[]
  const index = channels.indexOf(channel)
  if (index > -1) {
    channels.splice(index, 1)
  } else {
    channels.push(channel)
  }
}

const toggleDayOfWeek = (day: number) => {
  if (!ruleForm.schedule) return
  const days = ruleForm.schedule.daysOfWeek
  const index = days.indexOf(day)
  if (index > -1) {
    days.splice(index, 1)
  } else {
    days.push(day)
  }
}

const getActionRecipients = (action: AlertAction) => {
  return ((action.config as any)?.recipients as string[])?.join(',') || ''
}

onMounted(() => {
  loadRule()
})
</script>

<template>
  <div class="p-6">
    <h2 class="text-2xl font-bold text-gray-900 mb-6">{{ ruleForm.id ? '编辑告警规则' : '创建告警规则' }}</h2>

    <Card>
      <CardContent class="pt-6">
        <div class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <Label for="name">规则名称 <span class="text-red-500">*</span></Label>
              <Input id="name" v-model="ruleForm.name" placeholder="请输入规则名称" />
            </div>
            
            <div class="space-y-2">
              <Label for="type">规则类型 <span class="text-red-500">*</span></Label>
              <Select v-model="ruleForm.type">
                <SelectTrigger>
                  <SelectValue placeholder="请选择规则类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue">营收预警</SelectItem>
                  <SelectItem value="order">订单预警</SelectItem>
                  <SelectItem value="inventory">库存预警</SelectItem>
                  <SelectItem value="quality">质量预警</SelectItem>
                  <SelectItem value="compliance">合规预警</SelectItem>
                  <SelectItem value="system">系统预警</SelectItem>
                  <SelectItem value="security">安全预警</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="space-y-2">
            <Label for="description">规则描述</Label>
            <textarea
              id="description"
              v-model="ruleForm.description"
              rows="3"
              placeholder="请输入规则描述"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <Label for="category">分类 <span class="text-red-500">*</span></Label>
              <Select v-model="ruleForm.category">
                <SelectTrigger>
                  <SelectValue placeholder="请选择分类" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="business">业务</SelectItem>
                  <SelectItem value="technical">技术</SelectItem>
                  <SelectItem value="security">安全</SelectItem>
                  <SelectItem value="compliance">合规</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="flex items-center space-x-2 pt-8">
              <Checkbox id="enabled" v-model:checked="ruleForm.enabled" />
              <Label for="enabled" class="cursor-pointer">启用状态</Label>
            </div>
          </div>

          <div class="border-t pt-6">
            <h3 class="text-lg font-semibold mb-4">告警条件</h3>
            <Button variant="outline" size="sm" @click="handleAddCondition" class="mb-4">
              <Plus class="w-4 h-4 mr-2" />
              添加条件
            </Button>

            <div v-for="(condition, index) in ruleForm.conditions" :key="index" class="bg-gray-50 rounded-lg p-4 mb-4">
              <div class="flex justify-between items-center mb-4">
                <span class="font-medium">条件 {{ index + 1 }}</span>
                <Button variant="ghost" size="sm" class="text-red-600 hover:text-red-700" @click="handleRemoveCondition(index)">
                  <Trash2 class="w-4 h-4 mr-1" />
                  删除
                </Button>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <div class="space-y-2">
                  <Label>监控指标 <span class="text-red-500">*</span></Label>
                  <Select v-model="condition.metric">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择指标" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="metric in metrics" :key="metric.value" :value="metric.value">
                        {{ metric.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div class="space-y-2">
                  <Label>聚合方式</Label>
                  <Select v-model="condition.aggregation">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="agg in aggregations" :key="agg.value" :value="agg.value">
                        {{ agg.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div class="space-y-2">
                  <Label>操作符 <span class="text-red-500">*</span></Label>
                  <Select v-model="condition.operator">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="op in operators" :key="op.value" :value="op.value">
                        {{ op.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div class="space-y-2">
                  <Label>阈值 <span class="text-red-500">*</span></Label>
                  <Input type="number" v-model.number="condition.threshold" step="0.1" />
                </div>
                
                <div class="space-y-2">
                  <Label>持续时间 (分钟)</Label>
                  <Input type="number" v-model.number="condition.duration" min="0" />
                </div>
              </div>
            </div>
          </div>

          <div class="border-t pt-6">
            <h3 class="text-lg font-semibold mb-4">通知配置</h3>
            <Button variant="outline" size="sm" @click="handleAddAction" class="mb-4">
              <Plus class="w-4 h-4 mr-2" />
              添加通知
            </Button>

            <div v-for="(action, index) in ruleForm.actions" :key="index" class="bg-gray-50 rounded-lg p-4 mb-4">
              <div class="flex justify-between items-center mb-4">
                <span class="font-medium">通知 {{ index + 1 }}</span>
                <Button variant="ghost" size="sm" class="text-red-600 hover:text-red-700" @click="handleRemoveAction(index)">
                  <Trash2 class="w-4 h-4 mr-1" />
                  删除
                </Button>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label>通知类型 <span class="text-red-500">*</span></Label>
                  <Select v-model="action.type">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="type in actionTypes" :key="type.value" :value="type.value">
                        {{ type.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div class="space-y-2" v-if="action.type !== 'auto_resolve'">
                  <Label>接收人</Label>
                  <Input :value="getActionRecipients(action)" placeholder="请输入接收人邮箱或手机号" />
                </div>
              </div>
              
              <div v-if="action.type === 'notification' || action.type === 'email' || action.type === 'sms'" class="mt-4">
                <Label class="mb-2 block">通知渠道</Label>
                <div class="flex flex-wrap gap-4">
                  <label v-for="channel in notificationChannels" :key="channel.value" class="flex items-center space-x-2 cursor-pointer">
                    <Checkbox
                      :checked="(action.config as any).channels?.includes(channel.value)"
                      @update:checked="toggleChannel(action, channel.value)"
                    />
                    <span class="text-sm">{{ channel.label }}</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div class="border-t pt-6">
            <h3 class="text-lg font-semibold mb-4">高级设置</h3>
            
            <div class="space-y-4">
              <div class="flex items-center space-x-2">
                <Checkbox id="schedule-enabled" v-model:checked="ruleForm.schedule!.enabled" />
                <Label for="schedule-enabled" class="cursor-pointer">启用时间计划</Label>
              </div>
              
              <div v-if="ruleForm.schedule?.enabled" class="bg-gray-50 rounded-lg p-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div class="space-y-2">
                    <Label>开始时间</Label>
                    <Input type="time" v-model="ruleForm.schedule.startTime" />
                  </div>
                  <div class="space-y-2">
                    <Label>结束时间</Label>
                    <Input type="time" v-model="ruleForm.schedule.endTime" />
                  </div>
                </div>
                <div>
                  <Label class="mb-2 block">生效日期</Label>
                  <div class="flex flex-wrap gap-4">
                    <label v-for="(day, idx) in ['周一', '周二', '周三', '周四', '周五', '周六', '周日']" :key="idx" class="flex items-center space-x-2 cursor-pointer">
                      <Checkbox
                        :checked="ruleForm.schedule?.daysOfWeek?.includes(idx === 6 ? 0 : idx + 1)"
                        @update:checked="toggleDayOfWeek(idx === 6 ? 0 : idx + 1)"
                      />
                      <span class="text-sm">{{ day }}</span>
                    </label>
                  </div>
                </div>
              </div>

              <div class="flex items-center space-x-2">
                <Checkbox id="throttle-enabled" v-model:checked="ruleForm.throttle!.enabled" />
                <Label for="throttle-enabled" class="cursor-pointer">启用频率限制</Label>
              </div>
              
              <div v-if="ruleForm.throttle?.enabled" class="bg-gray-50 rounded-lg p-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <Label>时间窗口 (分钟)</Label>
                    <Input type="number" v-model.number="ruleForm.throttle.window" min="1" />
                  </div>
                  <div class="space-y-2">
                    <Label>最大告警数</Label>
                    <Input type="number" v-model.number="ruleForm.throttle.maxAlerts" min="1" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-3 pt-6 border-t">
            <Button variant="outline" @click="handleCancel">取消</Button>
            <Button variant="secondary" @click="handleTestRule" :disabled="!ruleForm.id">
              测试规则
            </Button>
            <Button @click="handleSubmit" :disabled="saving">
              保存
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
