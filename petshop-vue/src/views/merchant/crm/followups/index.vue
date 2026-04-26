<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import {
  ElButton, ElTable, ElTableColumn, ElInput, ElForm, ElFormItem,
  ElMessage, ElDialog, ElSelect, ElOption, ElDatePicker, ElTimePicker,
  ElEmpty, ElCard, ElTimeline, ElTimelineItem, ElIcon, ElTag, ElRadio, ElRadioGroup,
  ElDivider, ElPageHeader
} from 'element-plus'
import {
  Phone, Message, User, Clock, Edit, Delete, Plus, Back
} from '@element-plus/icons-vue'
import {
  getCustomerFollowups, addCustomerFollowup, getCustomers,
  type CustomerFollowup, type Customer
} from '@/api/crm'

const route = useRoute()
const customerIdFromRoute = computed(() => Number(route.query.customerId))

const followups = ref<CustomerFollowup[]>([])
const customers = ref<Customer[]>([])
const dialogVisible = ref(false)
const loading = ref(false)
const submitting = ref(false)

const selectedCustomerId = ref<number>(customerIdFromRoute.value || 0)

const formData = ref<Partial<CustomerFollowup>>({
  type: 'wechat',
  content: '',
  nextFollowupTime: undefined
})

const followupTypeOptions = [
  { value: 'phone', label: '电话跟进', icon: Phone },
  { value: 'wechat', label: '微信跟进', icon: Message },
  { value: 'visit', label: '上门拜访', icon: User },
  { value: 'sms', label: '短信跟进', icon: Message },
  { value: 'other', label: '其他方式', icon: User }
]

const loadFollowups = async () => {
  if (!selectedCustomerId.value) return

  loading.value = true
  try {
    const data = await getCustomerFollowups(selectedCustomerId.value)
    followups.value = data || []
  } catch (err: any) {
    ElMessage.error(err.message || '获取跟进记录失败')
  } finally {
    loading.value = false
  }
}

const loadCustomers = async () => {
  try {
    const result = await getCustomers({ page: 0, pageSize: 100 })
    customers.value = result?.data || []
  } catch (err: any) {
    console.error('获取客户列表失败:', err)
  }
}

const handleAdd = () => {
  if (!selectedCustomerId.value) {
    ElMessage.warning('请先选择客户')
    return
  }

  formData.value = {
    type: 'wechat',
    content: '',
    nextFollowupTime: undefined
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formData.value.content) {
    ElMessage.warning('请输入跟进内容')
    return
  }

  submitting.value = true
  try {
    await addCustomerFollowup(selectedCustomerId.value, {
      type: formData.value.type!,
      content: formData.value.content,
      nextFollowupTime: formData.value.nextFollowupTime
    })
    ElMessage.success('添加跟进记录成功')
    dialogVisible.value = false
    loadFollowups()
  } catch (err: any) {
    ElMessage.error(err.message || '添加跟进记录失败')
  } finally {
    submitting.value = false
  }
}

const handleClose = () => {
  dialogVisible.value = false
  formData.value = {
    type: 'wechat',
    content: '',
    nextFollowupTime: undefined
  }
}

const handleCustomerChange = (customerId: number) => {
  selectedCustomerId.value = customerId
  loadFollowups()
}

const getFollowupTypeLabel = (type: string) => {
  const option = followupTypeOptions.find(opt => opt.value === type)
  return option?.label || '其他'
}

const getFollowupTypeIcon = (type: string) => {
  const option = followupTypeOptions.find(opt => opt.value === type)
  return option?.icon || User
}

const getTypeColor = (type: string) => {
  const colorMap: Record<string, string> = {
    phone: '#409EFF',
    wechat: '#67C23A',
    visit: '#E6A23C',
    sms: '#909399',
    other: '#303133'
  }
  return colorMap[type] || '#303133'
}

const getTypeTagType = (type: string) => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info'> = {
    phone: 'primary',
    wechat: 'success',
    visit: 'warning',
    sms: 'info',
    other: 'info'
  }
  return typeMap[type] || 'info'
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const getSelectedCustomerName = () => {
  const customer = customers.value.find(c => c.id === selectedCustomerId.value)
  return customer?.name || '请选择客户'
}

onMounted(async () => {
  await loadCustomers()
  if (customerIdFromRoute.value) {
    selectedCustomerId.value = customerIdFromRoute.value
    await loadFollowups()
  }
})
</script>

<template>
  <div class="crm-followups">
    <el-page-header @back="$router.back()">
      <template #title>
        跟进记录
      </template>
    </el-page-header>

    <el-card style="margin-top: 20px">
      <div class="customer-selector">
        <el-form inline>
          <el-form-item label="选择客户">
            <el-select
              v-model="selectedCustomerId"
              placeholder="请选择客户"
              style="width: 300px"
              filterable
              @change="handleCustomerChange"
            >
              <el-option
                v-for="customer in customers"
                :key="customer.id"
                :label="`${customer.name} - ${customer.phone}`"
                :value="customer.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              :icon="Plus"
              :disabled="!selectedCustomerId"
              @click="handleAdd"
            >
              添加跟进记录
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-divider />

      <div v-if="!selectedCustomerId" class="empty-hint">
        <el-empty description="请先选择客户" />
      </div>

      <div v-else v-loading="loading" class="followups-list">
        <el-timeline v-if="followups.length > 0">
          <el-timeline-item
            v-for="followup in followups"
            :key="followup.id"
            :timestamp="formatDateTime(followup.createTime)"
            placement="top"
          >
            <el-card shadow="hover" class="followup-card">
              <div class="followup-item">
                <div class="followup-header">
                  <div class="followup-type">
                    <el-icon :size="18" :color="getTypeColor(followup.type)">
                      <component :is="getFollowupTypeIcon(followup.type)" />
                    </el-icon>
                    <el-tag size="small" :type="getTypeTagType(followup.type)">
                      {{ getFollowupTypeLabel(followup.type) }}
                    </el-tag>
                  </div>
                  <div class="followup-time">
                    <el-icon><Clock /></el-icon>
                    {{ formatDateTime(followup.createTime) }}
                  </div>
                </div>

                <el-divider style="margin: 12px 0" />

                <div class="followup-content">
                  <p>{{ followup.content }}</p>
                </div>

                <div v-if="followup.nextFollowupTime" class="followup-reminder">
                  <el-icon style="margin-right: 4px"><Clock /></el-icon>
                  下次跟进时间：{{ formatDateTime(followup.nextFollowupTime) }}
                </div>

                <div class="followup-footer">
                  <span class="followup-by">
                    跟进人：{{ followup.followupByName || '-' }}
                  </span>
                </div>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>

        <el-empty v-else description="暂无跟进记录" />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="添加跟进记录"
      width="600px"
      @close="handleClose"
    >
      <el-form label-width="100px">
        <el-form-item label="跟进方式" required>
          <el-radio-group v-model="formData.type">
            <el-radio
              v-for="option in followupTypeOptions"
              :key="option.value"
              :value="option.value"
            >
              <el-icon style="margin-right: 4px; vertical-align: middle">
                <component :is="option.icon" />
              </el-icon>
              {{ option.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="跟进内容" required>
          <el-input
            v-model="formData.content"
            type="textarea"
            :rows="5"
            placeholder="请输入跟进内容，包括沟通详情、客户需求等"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="下次跟进">
          <div class="next-followup-wrapper">
            <el-date-picker
              v-model="formData.nextFollowupTime"
              type="datetime"
              placeholder="选择下次跟进时间"
              style="width: 100%"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </div>
        </el-form-item>

        <el-form-item>
          <div class="customer-info">
            <el-tag size="small" type="info">当前客户</el-tag>
            <span>{{ getSelectedCustomerName() }}</span>
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
export default {
  methods: {
    getTypeColor(type: string) {
      const colorMap: Record<string, string> = {
        phone: '#409EFF',
        wechat: '#67C23A',
        visit: '#E6A23C',
        sms: '#909399',
        other: '#303133'
      }
      return colorMap[type] || '#303133'
    },
    getTypeTagType(type: string) {
      const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info'> = {
        phone: 'primary',
        wechat: 'success',
        visit: 'warning',
        sms: 'info',
        other: 'info'
      }
      return typeMap[type] || 'info'
    }
  }
}
</script>

<style scoped>
.crm-followups {
  padding: 0;
}

.customer-selector {
  margin-bottom: 10px;
}

.empty-hint {
  padding: 40px 0;
  text-align: center;
}

.followups-list {
  min-height: 400px;
}

.followup-card {
  border-radius: 8px;
}

.followup-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.followup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.followup-type {
  display: flex;
  align-items: center;
  gap: 8px;
}

.followup-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #909399;
}

.followup-content {
  margin: 8px 0;
}

.followup-content p {
  margin: 0;
  color: #606266;
  line-height: 1.8;
  white-space: pre-wrap;
}

.followup-reminder {
  margin-top: 8px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 13px;
  color: #606266;
}

.followup-footer {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}

.followup-by {
  font-size: 12px;
  color: #909399;
}

.next-followup-wrapper {
  width: 100%;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 4px;
}

:deep(.el-timeline-item__node) {
  width: 12px;
  height: 12px;
}
</style>
