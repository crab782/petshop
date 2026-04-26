<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElCard, ElDescriptions, ElDescriptionsItem, ElAvatar, ElTag, ElButton,
  ElTable, ElTableColumn, ElTabs, ElTabPane, ElTimeline, ElTimelineItem,
  ElMessage, ElEmpty, ElDivider, ElRow, ElCol, ElStatistic, ElIcon
} from 'element-plus'
import {
  Customer, Phone, Message, Calendar, Clock, Money, OrderList,
  TrendCharts, User, Edit, Back
} from '@element-plus/icons-vue'
import {
  getCustomerDetail, getCustomerPortrait, getCustomerFollowups,
  type Customer as CustomerType, type CustomerPortrait, type CustomerFollowup
} from '@/api/crm'
import { getMerchantAppointments } from '@/api/appointment'
import type ECharts from 'echarts'
import { useAsync } from '@/composables/useAsync'

const route = useRoute()
const router = useRouter()

const customer = ref<CustomerType | null>(null)
const portrait = ref<CustomerPortrait | null>(null)
const followups = ref<CustomerFollowup[]>([])
const appointments = ref<any[]>([])
const loading = ref(false)
const chartRef = ref<HTMLElement | null>(null)
let chartInstance: ECharts | null = null

const { execute: executePortrait } = useAsync(getCustomerPortrait)

const customerId = computed(() => {
  return Number(route.query.id || route.params.id)
})

const loadCustomerDetail = async () => {
  loading.value = true
  try {
    const data = await getCustomerDetail(customerId.value)
    customer.value = data
  } catch (err: any) {
    ElMessage.error(err.message || '获取客户详情失败')
  } finally {
    loading.value = false
  }
}

const loadCustomerPortrait = async () => {
  try {
    const data = await executePortrait(customerId.value)
    if (data) {
      portrait.value = data
      initChart()
    }
  } catch (err: any) {
    console.error('获取客户画像失败:', err)
  }
}

const loadFollowups = async () => {
  try {
    const data = await getCustomerFollowups(customerId.value)
    followups.value = data || []
  } catch (err: any) {
    console.error('获取跟进记录失败:', err)
  }
}

const loadAppointments = async () => {
  try {
    const data = await getMerchantAppointments({
      page: 0,
      size: 10,
      customerId: customerId.value
    })
    appointments.value = data?.content || []
  } catch (err: any) {
    console.error('获取预约记录失败:', err)
  }
}

const initChart = () => {
  if (!chartRef.value || !portrait.value) return

  if (!chartInstance) {
    chartInstance = (window as any).echarts.init(chartRef.value)
  }

  const option = {
    title: {
      text: '客户画像分析',
      left: 'center'
    },
    radar: {
      indicator: [
        { name: '消费能力', max: 100 },
        { name: '活跃度', max: 100 },
        { name: '忠诚度', max: 100 },
        { name: '复购率', max: 100 },
        { name: '满意度', max: 100 }
      ],
      center: ['50%', '55%'],
      radius: '65%'
    },
    series: [{
      type: 'radar',
      data: [{
        value: [
          portrait.value.totalConsumption > 5000 ? 90 : portrait.value.totalConsumption > 2000 ? 70 : 50,
          portrait.value.visitFrequency || 50,
          portrait.value.orderCount > 10 ? 90 : portrait.value.orderCount > 5 ? 70 : 50,
          portrait.value.orderCount > 5 ? 80 : 60,
          85
        ],
        name: '客户画像'
      }]
    }]
  }

  chartInstance.setOption(option)
}

const getGenderLabel = (gender: string | undefined) => {
  if (!gender) return '未知'
  return gender === 'male' ? '男' : '女'
}

const getFollowupTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    phone: '电话',
    visit: '拜访',
    wechat: '微信',
    sms: '短信',
    other: '其他'
  }
  return typeMap[type] || '其他'
}

const getFollowupTypeIcon = (type: string) => {
  const iconMap: Record<string, any> = {
    phone: Phone,
    visit: User,
    wechat: Message,
    sms: Message,
    other: Customer
  }
  return iconMap[type] || Customer
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const formatCurrency = (value: number) => {
  if (value === undefined || value === null) return '-'
  return `¥${value.toFixed(2)}`
}

const getAppointmentStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待处理',
    confirmed: '已确认',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

const getAppointmentStatusType = (status: string) => {
  const typeMap: Record<string, 'warning' | 'success' | 'info' | 'danger'> = {
    pending: 'warning',
    confirmed: 'success',
    completed: 'success',
    cancelled: 'danger'
  }
  return typeMap[status] || 'info'
}

const handleEdit = () => {
  router.push(`/merchant/crm/customers/edit?id=${customerId.value}`)
}

const handleBack = () => {
  router.back()
}

onMounted(async () => {
  await loadCustomerDetail()
  await loadCustomerPortrait()
  await loadFollowups()
  await loadAppointments()
})
</script>

<template>
  <div class="customer-detail">
    <div class="page-header">
      <el-button :icon="Back" @click="handleBack">返回</el-button>
      <h2 class="page-title">客户详情</h2>
      <el-button type="primary" :icon="Edit" @click="handleEdit">编辑客户</el-button>
    </div>

    <el-row v-loading="loading" :gutter="20">
      <el-col :span="8">
        <el-card shadow="hover" class="customer-card">
          <template #header>
            <span>基本信息</span>
          </template>
          <div class="customer-basic-info">
            <div class="avatar-section">
              <el-avatar :src="customer?.avatar" :size="100" :icon="!customer?.avatar ? User : undefined" />
              <div class="customer-name">{{ customer?.name }}</div>
              <div class="customer-level">
                <el-tag v-if="customer?.level" :type="customer.level === 'VIP' ? 'danger' : 'success'" size="small">
                  {{ customer.level }}
                </el-tag>
              </div>
            </div>

            <el-divider />

            <el-descriptions :column="1" size="small">
              <el-descriptions-item label="性别">
                {{ getGenderLabel(customer?.gender) }}
              </el-descriptions-item>
              <el-descriptions-item label="生日">
                {{ customer?.birthday ? formatDate(customer.birthday) : '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="电话">
                <el-tag size="small">{{ customer?.phone }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="邮箱">
                {{ customer?.email || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="来源">
                {{ customer?.source || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="注册时间">
                {{ formatDate(customer?.createTime) }}
              </el-descriptions-item>
            </el-descriptions>

            <el-divider />

            <div class="tags-section">
              <div class="section-title">客户标签</div>
              <div class="customer-tags">
                <el-tag
                  v-for="tag in customer?.tags"
                  :key="tag.id"
                  size="small"
                  :style="{ backgroundColor: tag.color, borderColor: tag.color, color: '#fff' }"
                >
                  {{ tag.name }}
                </el-tag>
                <el-empty v-if="!customer?.tags || customer.tags.length === 0" :image-size="50" description="暂无标签" />
              </div>
            </div>
          </div>
        </el-card>

        <el-card shadow="hover" class="stats-card" style="margin-top: 20px">
          <template #header>
            <span>消费统计</span>
          </template>
          <el-row :gutter="10">
            <el-col :span="12">
              <el-statistic title="累计消费" :value="portrait?.totalConsumption || 0">
                <template #prefix>¥</template>
              </el-statistic>
            </el-col>
            <el-col :span="12">
              <el-statistic title="订单数量" :value="portrait?.orderCount || 0" />
            </el-col>
            <el-col :span="12">
              <el-statistic title="平均客单价" :value="portrait?.avgOrderValue || 0">
                <template #prefix>¥</template>
              </el-statistic>
            </el-col>
            <el-col :span="12">
              <el-statistic title="最后消费" :value="formatDate(portrait?.lastOrderTime)" />
            </el-col>
          </el-row>
        </el-card>
      </el-col>

      <el-col :span="16">
        <el-tabs type="border-card">
          <el-tab-pane label="消费记录">
            <el-table :data="appointments" style="width: 100%" :empty-text="'暂无消费记录'">
              <el-table-column prop="id" label="订单号" width="100" />
              <el-table-column label="服务项目" min-width="150">
                <template #default="{ row }">
                  {{ row.serviceName || row.service?.name || '-' }}
                </template>
              </el-table-column>
              <el-table-column label="预约时间" width="160">
                <template #default="{ row }">
                  {{ formatDateTime(row.appointmentTime) }}
                </template>
              </el-table-column>
              <el-table-column label="金额" width="100">
                <template #default="{ row }">
                  <span style="color: #f56c6c; font-weight: 600">
                    {{ formatCurrency(row.totalPrice) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="80">
                <template #default="{ row }">
                  <el-tag :type="getAppointmentStatusType(row.status)" size="small">
                    {{ getAppointmentStatusLabel(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="创建时间" width="160">
                <template #default="{ row }">
                  {{ formatDateTime(row.createTime) }}
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>

          <el-tab-pane label="跟进记录">
            <div class="followups-section">
              <el-timeline>
                <el-timeline-item
                  v-for="followup in followups"
                  :key="followup.id"
                  :timestamp="formatDateTime(followup.createTime)"
                  placement="top"
                >
                  <el-card shadow="hover">
                    <div class="followup-item">
                      <div class="followup-header">
                        <el-icon :size="18" style="margin-right: 8px">
                          <component :is="getFollowupTypeIcon(followup.type)" />
                        </el-icon>
                        <el-tag size="small" type="info">
                          {{ getFollowupTypeLabel(followup.type) }}
                        </el-tag>
                        <span style="margin-left: auto; color: #909399; font-size: 12px">
                          跟进人：{{ followup.followupByName || '-' }}
                        </span>
                      </div>
                      <el-divider style="margin: 12px 0" />
                      <div class="followup-content">
                        <div class="followup-label">跟进内容:</div>
                        <p>{{ followup.content }}</p>
                      </div>
                      <div v-if="followup.nextFollowupTime" class="followup-next">
                        <el-icon style="margin-right: 4px"><Clock /></el-icon>
                        下次跟进：{{ formatDateTime(followup.nextFollowupTime) }}
                      </div>
                    </div>
                  </el-card>
                </el-timeline-item>
              </el-timeline>
              <el-empty v-if="followups.length === 0" description="暂无跟进记录" />
            </div>
          </el-tab-pane>

          <el-tab-pane label="客户画像">
            <div ref="chartRef" style="width: 100%; height: 400px"></div>
            <el-descriptions :column="2" border style="margin-top: 20px">
              <el-descriptions-item label="偏好服务">
                <el-tag
                  v-for="service in portrait?.favoriteServices"
                  :key="service"
                  size="small"
                  style="margin-right: 4px"
                >
                  {{ service }}
                </el-tag>
                <span v-if="!portrait?.favoriteServices || portrait.favoriteServices.length === 0">-</span>
              </el-descriptions-item>
              <el-descriptions-item label="偏好商品">
                <el-tag
                  v-for="product in portrait?.favoriteProducts"
                  :key="product"
                  size="small"
                  style="margin-right: 4px"
                >
                  {{ product }}
                </el-tag>
                <span v-if="!portrait?.favoriteProducts || portrait.favoriteProducts.length === 0">-</span>
              </el-descriptions-item>
              <el-descriptions-item label="流失风险">
                <el-tag :type="portrait?.churnRisk === 'high' ? 'danger' : portrait?.churnRisk === 'medium' ? 'warning' : 'success'" size="small">
                  {{ portrait?.churnRisk === 'high' ? '高' : portrait?.churnRisk === 'medium' ? '中' : '低' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="访问频率">
                {{ portrait?.visitFrequency || 0 }}次/月
              </el-descriptions-item>
            </el-descriptions>
          </el-tab-pane>
        </el-tabs>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.customer-detail {
  padding: 0;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  flex: 1;
}

.customer-card,
.stats-card {
  border-radius: 8px;
}

.customer-basic-info {
  padding: 10px 0;
}

.avatar-section {
  text-align: center;
  padding: 20px 0;
}

.customer-name {
  margin-top: 16px;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.customer-level {
  margin-top: 8px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}

.customer-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 50px;
}

.tags-section {
  padding: 0 10px;
}

.followups-section {
  padding: 20px;
}

.followup-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.followup-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.followup-content {
  margin-top: 8px;
}

.followup-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.followup-content p {
  margin: 0;
  color: #606266;
  line-height: 1.6;
}

.followup-next {
  margin-top: 8px;
  padding: 8px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 12px;
  color: #606266;
}

:deep(.el-tabs__content) {
  padding: 20px;
}
</style>
