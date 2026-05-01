<template>
  <div class="message-preference">
    <el-card>
      <template #header>
        <span>消息偏好设置</span>
      </template>

      <el-form :model="preference" label-width="120px" v-loading="loading">
        <el-divider content-position="left">接收渠道设置</el-divider>
        
        <el-form-item label="站内信">
          <el-switch v-model="preference.inAppEnabled" />
          <span class="form-tip">开启后可在站内查看消息</span>
        </el-form-item>
        
        <el-form-item label="邮件通知">
          <el-switch v-model="preference.emailEnabled" />
          <span class="form-tip">开启后将通过邮件接收消息</span>
        </el-form-item>
        
        <el-form-item label="短信通知">
          <el-switch v-model="preference.smsEnabled" />
          <span class="form-tip">开启后将通过短信接收消息</span>
        </el-form-item>

        <el-divider content-position="left">消息类型设置</el-divider>
        
        <el-form-item label="接收消息类型">
          <el-checkbox-group v-model="selectedTypes">
            <el-checkbox label="system">系统消息</el-checkbox>
            <el-checkbox label="order">订单消息</el-checkbox>
            <el-checkbox label="payment">支付消息</el-checkbox>
            <el-checkbox label="appointment">预约消息</el-checkbox>
            <el-checkbox label="promotion">促销消息</el-checkbox>
            <el-checkbox label="reminder">提醒消息</el-checkbox>
            <el-checkbox label="marketing">营销消息</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-divider content-position="left">免打扰设置</el-divider>
        
        <el-form-item label="免打扰模式">
          <el-switch v-model="quietModeEnabled" />
          <span class="form-tip">开启后在指定时间段内不会收到消息通知</span>
        </el-form-item>
        
        <el-form-item label="免打扰时间" v-if="quietModeEnabled">
          <el-time-select
            v-model="preference.quietModeStart"
            placeholder="开始时间"
            start="00:00"
            step="00:30"
            end="23:30"
            style="width: 120px"
          />
          <span style="margin: 0 10px">至</span>
          <el-time-select
            v-model="preference.quietModeEnd"
            placeholder="结束时间"
            start="00:00"
            step="00:30"
            end="23:30"
            :min-time="preference.quietModeStart"
            style="width: 120px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSave" :loading="saving">
            保存设置
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import messageApi, { type MessagePreference } from '@/api/message'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const userId = computed(() => userStore.user?.id || 1)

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

<style scoped>
.message-preference {
  padding: 20px;
}

.form-tip {
  margin-left: 10px;
  color: #909399;
  font-size: 12px;
}

.el-divider {
  margin: 20px 0;
}
</style>
