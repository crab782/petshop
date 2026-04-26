<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import type { AlertRule, AlertCondition, AlertAction } from '@/api/bi/alerts'
import { createAlertRule, updateAlertRule, getAlertRuleDetail, testAlertRule } from '@/api/bi/alerts'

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

const conditionForm = reactive<Partial<AlertCondition>>({
  metric: '',
  operator: 'gt',
  threshold: 0,
  aggregation: 'avg',
  duration: 0
})

const actionForm = reactive<Partial<AlertAction>>({
  type: 'notification',
  config: {
    recipients: [],
    channels: ['in_app']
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
    ElMessage.error('加载规则失败')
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
    ElMessage.warning('请先保存规则')
    return
  }
  
  try {
    const res = await testAlertRule(ruleForm.id)
    if (res.success) {
      ElMessage.success(res.message || '测试成功')
    } else {
      ElMessage.warning(res.message || '测试未触发告警')
    }
  } catch (error) {
    ElMessage.error('测试失败')
  }
}

const handleSubmit = async () => {
  saving.value = true
  try {
    if (ruleForm.id) {
      await updateAlertRule(ruleForm.id, ruleForm)
      ElMessage.success('更新规则成功')
    } else {
      await createAlertRule(ruleForm)
      ElMessage.success('创建规则成功')
    }
    router.push({ name: 'bi-alerts' })
  } catch (error) {
    ElMessage.error('保存规则失败')
  } finally {
    saving.value = false
  }
}

const handleCancel = () => {
  router.back()
}

onMounted(() => {
  loadRule()
})
</script>

<template>
  <div class="bi-alerts-create">
    <h2 class="page-title">{{ ruleForm.id ? '编辑告警规则' : '创建告警规则' }}</h2>

    <el-card shadow="hover" v-loading="loading">
      <el-form :model="ruleForm" label-width="120px">
        <el-form-item label="规则名称" required>
          <el-input v-model="ruleForm.name" placeholder="请输入规则名称" />
        </el-form-item>
        
        <el-form-item label="规则描述">
          <el-input
            v-model="ruleForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入规则描述"
          />
        </el-form-item>

        <el-form-item label="规则类型" required>
          <el-select v-model="ruleForm.type" placeholder="请选择规则类型">
            <el-option label="营收预警" value="revenue" />
            <el-option label="订单预警" value="order" />
            <el-option label="库存预警" value="inventory" />
            <el-option label="质量预警" value="quality" />
            <el-option label="合规预警" value="compliance" />
            <el-option label="系统预警" value="system" />
            <el-option label="安全预警" value="security" />
          </el-select>
        </el-form-item>

        <el-form-item label="分类" required>
          <el-select v-model="ruleForm.category" placeholder="请选择分类">
            <el-option label="业务" value="business" />
            <el-option label="技术" value="technical" />
            <el-option label="安全" value="security" />
            <el-option label="合规" value="compliance" />
          </el-select>
        </el-form-item>

        <el-form-item label="启用状态">
          <el-switch v-model="ruleForm.enabled" />
        </el-form-item>

        <el-divider content-position="left">告警条件</el-divider>
        
        <el-form-item label="条件列表">
          <el-button type="primary" size="small" @click="handleAddCondition">
            <el-icon><Plus /></el-icon>
            添加条件
          </el-button>
        </el-form-item>

        <el-card v-for="(condition, index) in ruleForm.conditions" :key="index" shadow="hover" class="condition-card">
          <div class="condition-header">
            <span>条件 {{ index + 1 }}</span>
            <el-button link type="danger" size="small" @click="handleRemoveCondition(index)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </div>
          
          <el-form :model="condition" label-width="100px" class="condition-form">
            <el-form-item label="监控指标" required>
              <el-select v-model="condition.metric" placeholder="请选择指标">
                <el-option
                  v-for="metric in metrics"
                  :key="metric.value"
                  :label="metric.label"
                  :value="metric.value"
                />
              </el-select>
            </el-form-item>
            
            <el-form-item label="聚合方式">
              <el-select v-model="condition.aggregation" placeholder="请选择">
                <el-option
                  v-for="agg in aggregations"
                  :key="agg.value"
                  :label="agg.label"
                  :value="agg.value"
                />
              </el-select>
            </el-form-item>
            
            <el-form-item label="操作符" required>
              <el-select v-model="condition.operator" placeholder="请选择">
                <el-option
                  v-for="op in operators"
                  :key="op.value"
                  :label="op.label"
                  :value="op.value"
                />
              </el-select>
            </el-form-item>
            
            <el-form-item label="阈值" required>
              <el-input-number v-model="condition.threshold" :precision="2" :step="0.1" />
            </el-form-item>
            
            <el-form-item label="持续时间 (分钟)">
              <el-input-number v-model="condition.duration" :min="0" :step="1" />
            </el-form-item>
          </el-form>
        </el-card>

        <el-divider content-position="left">通知配置</el-divider>
        
        <el-form-item label="行动列表">
          <el-button type="primary" size="small" @click="handleAddAction">
            <el-icon><Plus /></el-icon>
            添加通知
          </el-button>
        </el-form-item>

        <el-card v-for="(action, index) in ruleForm.actions" :key="index" shadow="hover" class="action-card">
          <div class="action-header">
            <span>通知 {{ index + 1 }}</span>
            <el-button link type="danger" size="small" @click="handleRemoveAction(index)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </div>
          
          <el-form :model="action" label-width="100px" class="action-form">
            <el-form-item label="通知类型" required>
              <el-select v-model="action.type" placeholder="请选择">
                <el-option
                  v-for="type in actionTypes"
                  :key="type.value"
                  :label="type.label"
                  :value="type.value"
                />
              </el-select>
            </el-form-item>
            
            <el-form-item label="通知渠道" v-if="action.type === 'notification' || action.type === 'email' || action.type === 'sms'">
              <el-checkbox-group v-model="(action.config as any).channels">
                <el-checkbox
                  v-for="channel in notificationChannels"
                  :key="channel.value"
                  :label="channel.value"
                >
                  {{ channel.label }}
                </el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            
            <el-form-item label="接收人" v-if="action.type !== 'auto_resolve'">
              <el-select
                v-model="(action.config as any).recipients"
                multiple
                filterable
                allow-create
                default-first-option
                placeholder="请输入接收人邮箱或手机号"
                style="width: 100%"
              />
            </el-form-item>
          </el-form>
        </el-card>

        <el-divider content-position="left">高级设置</el-divider>
        
        <el-form-item label="时间计划">
          <el-switch v-model="ruleForm.schedule?.enabled" v-if="ruleForm.schedule" />
        </el-form-item>
        
        <el-card v-if="ruleForm.schedule?.enabled" shadow="hover" class="schedule-card">
          <el-form :model="ruleForm.schedule" label-width="100px">
            <el-form-item label="开始时间">
              <el-time-picker
                v-model="ruleForm.schedule.startTime"
                format="HH:mm"
                value-format="HH:mm"
                placeholder="选择时间"
              />
            </el-form-item>
            <el-form-item label="结束时间">
              <el-time-picker
                v-model="ruleForm.schedule.endTime"
                format="HH:mm"
                value-format="HH:mm"
                placeholder="选择时间"
              />
            </el-form-item>
            <el-form-item label="生效日期">
              <el-checkbox-group v-model="ruleForm.schedule.daysOfWeek">
                <el-checkbox :label="1">周一</el-checkbox>
                <el-checkbox :label="2">周二</el-checkbox>
                <el-checkbox :label="3">周三</el-checkbox>
                <el-checkbox :label="4">周四</el-checkbox>
                <el-checkbox :label="5">周五</el-checkbox>
                <el-checkbox :label="6">周六</el-checkbox>
                <el-checkbox :label="0">周日</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-form>
        </el-card>

        <el-form-item label="频率限制">
          <el-switch v-model="ruleForm.throttle?.enabled" v-if="ruleForm.throttle" />
        </el-form-item>
        
        <el-card v-if="ruleForm.throttle?.enabled" shadow="hover" class="throttle-card">
          <el-form :model="ruleForm.throttle" label-width="120px">
            <el-form-item label="时间窗口 (分钟)">
              <el-input-number v-model="ruleForm.throttle.window" :min="1" :step="1" />
            </el-form-item>
            <el-form-item label="最大告警数">
              <el-input-number v-model="ruleForm.throttle.maxAlerts" :min="1" :step="1" />
            </el-form-item>
          </el-form>
        </el-card>
      </el-form>

      <div class="form-actions">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="warning" @click="handleTestRule" :disabled="!ruleForm.id">
          测试规则
        </el-button>
        <el-button type="primary" @click="handleSubmit" :loading="saving">
          保存
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.bi-alerts-create {
  padding: 0;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 24px;
  color: #333;
}

.condition-card,
.action-card,
.schedule-card,
.throttle-card {
  margin-bottom: 16px;
}

.condition-header,
.action-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-weight: bold;
  font-size: 14px;
}

.condition-form,
.action-form {
  margin-top: 16px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #ebeef5;
}
</style>
