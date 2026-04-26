<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  ElCard,
  ElForm,
  ElFormItem,
  ElInputNumber,
  ElSwitch,
  ElSelect,
  ElOption,
  ElButton,
  ElMessage,
  ElTabs,
  ElTabPane,
  ElDivider,
  ElTimeSelect,
  ElRadioGroup,
  ElRadioButton
} from 'element-plus'
import {
  getRuleSettings,
  updateRuleSettings,
  type RuleSettings
} from '@/api/merchant'
import { useAsync, useForm } from '@/composables'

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
    ElMessage.error('获取规则设置失败')
    return defaultSettings
  }
}, defaultSettings)

const settingsForm = computed(() => settingsAsync.data.value || defaultSettings)

const forceMajeureOptions = [
  { value: 'full_refund', label: '全额退款' },
  { value: 'reschedule', label: '免费改期' },
  { value: 'credit', label: ' store credit' }
]

const fetchSettings = async () => {
  await settingsAsync.execute()
}

const handleSave = async () => {
  saving.value = true
  try {
    await updateRuleSettings(settingsForm.value)
    ElMessage.success('保存成功')
  } catch (error) {
    ElMessage.error('保存失败，请稍后重试')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchSettings()
})
</script>

<template>
  <div class="rule-settings">
    <div class="page-header">
      <h2 class="page-title">规则设置</h2>
    </div>

    <el-card v-loading="settingsAsync.loading.value">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="预约规则" name="appointment">
          <el-form label-width="180px" label-position="left">
            <el-form-item label="最少提前预约时间">
              <el-input-number
                v-model="settingsForm.appointmentRules.minAdvanceHours"
                :min="0"
                :max="168"
                style="width: 200px;"
              />
              <span class="form-tip">小时，0 表示允许随时预约</span>
            </el-form-item>

            <el-form-item label="最多提前预约天数">
              <el-input-number
                v-model="settingsForm.appointmentRules.maxAdvanceDays"
                :min="1"
                :max="365"
                style="width: 200px;"
              />
              <span class="form-tip">天，用户最多可提前多少天预约</span>
            </el-form-item>

            <el-form-item label="允许当天预约">
              <el-switch v-model="settingsForm.appointmentRules.allowSameDayBooking" />
              <span class="form-tip">允许用户预约当天的服务</span>
            </el-form-item>

            <el-divider />

            <el-form-item label="每个时段最大预约数">
              <el-input-number
                v-model="settingsForm.appointmentRules.maxAppointmentsPerSlot"
                :min="1"
                :max="10"
                style="width: 200px;"
              />
              <span class="form-tip">同一时段最多可预约的人数</span>
            </el-form-item>

            <el-form-item label="时段时长">
              <el-input-number
                v-model="settingsForm.appointmentRules.slotDurationMinutes"
                :min="15"
                :max="120"
                :step="15"
                style="width: 200px;"
              />
              <span class="form-tip">分钟，每个预约时段的时长</span>
            </el-form-item>

            <el-divider />

            <el-form-item label="取消截止提前时间">
              <el-input-number
                v-model="settingsForm.appointmentRules.cancellationDeadlineHours"
                :min="0"
                :max="72"
                style="width: 200px;"
              />
              <span class="form-tip">小时，超过此时间取消将收取费用</span>
            </el-form-item>

            <el-form-item label="取消手续费率">
              <el-input-number
                v-model="settingsForm.appointmentRules.cancellationFeeRate"
                :min="0"
                :max="1"
                :step="0.01"
                :precision="2"
                style="width: 200px;"
              />
              <span class="form-tip">范围：0-1，例如 0.1 表示收取 10% 手续费</span>
            </el-form-item>

            <el-form-item label="未到场手续费率">
              <el-input-number
                v-model="settingsForm.appointmentRules.noShowFeeRate"
                :min="0"
                :max="1"
                :step="0.01"
                :precision="2"
                style="width: 200px;"
              />
              <span class="form-tip">未到场将收取的费用比例</span>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="saving" @click="handleSave">
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="排队规则" name="queue">
          <el-form label-width="180px" label-position="left">
            <el-form-item label="自动叫号">
              <el-switch v-model="settingsForm.queueRules.autoCallEnabled" />
              <span class="form-tip">启用后系统将自动呼叫下一位顾客</span>
            </el-form-item>

            <el-form-item label="提前呼叫时间" v-if="settingsForm.queueRules.autoCallEnabled">
              <el-input-number
                v-model="settingsForm.queueRules.callAheadMinutes"
                :min="1"
                :max="60"
                style="width: 200px;"
              />
              <span class="form-tip">分钟，提前多久呼叫下一位顾客</span>
            </el-form-item>

            <el-divider />

            <el-form-item label="最大排队人数">
              <el-input-number
                v-model="settingsForm.queueRules.maxQueueSize"
                :min="5"
                :max="100"
                style="width: 200px;"
              />
              <span class="form-tip">超过此人数后不再接受现场取号</span>
            </el-form-item>

            <el-form-item label="VIP 优先">
              <el-switch v-model="settingsForm.queueRules.vipPriority" />
              <span class="form-tip">会员优先叫号</span>
            </el-form-item>

            <el-form-item label="预计等待时间">
              <el-switch v-model="settingsForm.queueRules.estimatedWaitTimeEnabled" />
              <span class="form-tip">显示预计等待时间</span>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="saving" @click="handleSave">
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="取消规则" name="cancellation">
          <el-form label-width="180px" label-position="left">
            <el-form-item label="免费取消时间">
              <el-input-number
                v-model="settingsForm.cancellationRules.freeCancellationHours"
                :min="0"
                :max="72"
                style="width: 200px;"
              />
              <span class="form-tip">小时前取消可免费退款</span>
            </el-form-item>

            <el-form-item label="部分退款比例">
              <el-input-number
                v-model="settingsForm.cancellationRules.partialRefundRate"
                :min="0"
                :max="1"
                :step="0.01"
                :precision="2"
                style="width: 200px;"
              />
              <span class="form-tip">超过免费取消时间后退款比例</span>
            </el-form-item>

            <el-form-item label="不可取消时间">
              <el-input-number
                v-model="settingsForm.cancellationRules.noRefundHours"
                :min="0"
                :max="24"
                style="width: 200px;"
              />
              <span class="form-tip">小时前取消将不退款</span>
            </el-form-item>

            <el-divider />

            <el-form-item label="商家取消补偿">
              <el-input-number
                v-model="settingsForm.cancellationRules.merchantCancellationPenalty"
                :min="0"
                :max="1"
                :step="0.01"
                :precision="2"
                style="width: 200px;"
              />
              <span class="form-tip">商家取消预约时补偿用户的比例</span>
            </el-form-item>

            <el-divider />

            <el-form-item label="不可抗力政策">
              <el-radio-group v-model="settingsForm.cancellationRules.forceMajeurePolicy">
                <el-radio-button
                  v-for="option in forceMajeureOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </el-radio-button>
              </el-radio-group>
              <span class="form-tip">因不可抗力导致服务取消的处理方式</span>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="saving" @click="handleSave">
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<style scoped>
.rule-settings {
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

.form-tip {
  margin-left: 12px;
  color: #909399;
  font-size: 13px;
}

:deep(.el-tabs__nav-wrap) {
  background: #fff;
  padding: 0 20px;
  border-radius: 8px 8px 0 0;
}

:deep(.el-tabs__content) {
  background: #f5f7fa;
  padding: 20px;
}

:deep(.el-card) {
  border-radius: 8px;
}

:deep(.el-divider--horizontal) {
  margin: 24px 0;
}
</style>
