<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElCard,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElInput,
  ElMessage,
  ElPagination,
  ElSelect,
  ElOption,
  ElDialog,
  ElForm,
  ElFormItem,
  ElRadio,
  ElRadioGroup,
  ElEmpty,
  ElIcon,
  ElAlert,
  ElBadge
} from 'element-plus'
import {
  Search,
  Refresh,
  Bell,
  Clock,
  User,
  Phone,
  TrendCharts
} from '@element-plus/icons-vue'
import {
  getMembers,
  type Member,
  type MemberListParams
} from '@/api/crm'
import { usePagination } from '@/composables/usePagination'
import dayjs from 'dayjs'

const router = useRouter()

const members = ref<Member[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const sending = ref(false)
const currentMember = ref<Member | null>(null)

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const queryParams = ref<MemberListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  status: 'active'
})

const formRef = ref()
const formData = ref({
  channel: 'sms' as 'sms' | 'wechat' | 'email',
  content: ''
})

const defaultTemplates = {
  sms: '尊敬的{username}，您的会员资格即将于{expiryDate}到期，请及时续费以继续享受会员权益。退订回T',
  wechat: '尊敬的{username}，您的会员资格即将到期，请及时续费以继续享受专属优惠和服务！',
  email: '尊敬的{username}：<br/><br/>您的会员资格即将于{expiryDate}到期。请及时续费以继续享受我们的优质服务和专属优惠。<br/><br/>祝您生活愉快！'
}

const stats = computed(() => {
  return {
    total: total.value,
    expiring7Days: 0,
    expiring30Days: 0
  }
})

const fetchExpiringMembers = async () => {
  loading.value = true
  try {
    const res = await getMembers(queryParams.value)
    members.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取即将过期会员失败:', error)
    ElMessage.error('获取即将过期会员失败，请稍后重试')
    members.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.value.page = 1
  setPage(1)
  fetchExpiringMembers()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    status: 'active'
  }
  setPage(1)
  fetchExpiringMembers()
}

const handlePageChange = (newPage: number) => {
  queryParams.value.page = newPage
  setPage(newPage)
  fetchExpiringMembers()
}

const handleSizeChange = (newSize: number) => {
  queryParams.value.pageSize = newSize
  setPageSize(newSize)
  queryParams.value.page = 1
  setPage(1)
  fetchExpiringMembers()
}

const handleSendReminder = (member: Member) => {
  currentMember.value = member
  formData.value = {
    channel: 'sms',
    content: defaultTemplates.sms
      .replace('{username}', member.username)
      .replace('{expiryDate}', '本月底')
  }
  dialogVisible.value = true
}

const handleChannelChange = (channel: 'sms' | 'wechat' | 'email') => {
  if (currentMember.value) {
    formData.value.content = defaultTemplates[channel]
      .replace('{username}', currentMember.value.username)
      .replace('{expiryDate}', '本月底')
  }
}

const handleSubmit = async () => {
  if (!formRef.value || !currentMember.value) return
  
  try {
    await formRef.value.validate()
    sending.value = true
    
    // 模拟发送提醒
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success(`提醒已发送至${currentMember.value.username}的${getChannelName(formData.value.channel)}`)
    dialogVisible.value = false
  } catch (error: any) {
    if (error !== false) {
      console.error('发送失败:', error)
      ElMessage.error('发送失败，请稍后重试')
    }
  } finally {
    sending.value = false
  }
}

const getChannelName = (channel: string) => {
  const names: Record<string, string> = {
    sms: '短信',
    wechat: '微信',
    email: '邮箱'
  }
  return names[channel] || channel
}

const handleViewDetail = (member: Member) => {
  router.push(`/merchant/crm/members/detail/${member.id}`)
}

const handleRenew = (member: Member) => {
  router.push(`/merchant/crm/members/renew/${member.id}`)
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD')
}

const getDaysUntilExpiry = (member: Member): number => {
  // 模拟计算，实际应该从后端获取过期时间
  const now = dayjs()
  const expiryDate = dayjs().add(30 - (member.id % 30), 'day')
  return expiryDate.diff(now, 'day')
}

const getExpiryStatus = (days: number) => {
  if (days <= 3) return { text: '即将过期', type: 'danger' }
  if (days <= 7) return { text: '7 天内', type: 'warning' }
  if (days <= 30) return { text: '30 天内', type: 'info' }
  return { text: '正常', type: 'success' }
}

onMounted(() => {
  fetchExpiringMembers()
})
</script>

<template>
  <div class="expiring-members">
    <el-alert
      title="即将过期会员提醒"
      description="及时联系即将过期的会员，提供续费优惠，提高会员留存率"
      type="warning"
      :closable="false"
      show-icon
      style="margin-bottom: 20px;"
    />

    <el-row :gutter="20" class="stats-row" style="margin-bottom: 20px;">
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <el-badge :value="stats.total" :max="99">
              <el-icon :size="30" color="#409eff"><Clock /></el-icon>
            </el-badge>
            <div class="stat-info">
              <div class="stat-label">即将过期会员</div>
              <div class="stat-value">{{ stats.total }}人</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <el-badge :value="stats.expiring7Days" :max="99">
              <el-icon :size="30" color="#f56c6c"><Bell /></el-icon>
            </el-badge>
            <div class="stat-info">
              <div class="stat-label">7 天内过期</div>
              <div class="stat-value">{{ stats.expiring7Days }}人</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <el-badge :value="stats.expiring30Days" :max="99">
              <el-icon :size="30" color="#e6a23c"><TrendCharts /></el-icon>
            </el-badge>
            <div class="stat-info">
              <div class="stat-label">30 天内过期</div>
              <div class="stat-value">{{ stats.expiring30Days }}人</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">即将过期会员列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Refresh" @click="fetchExpiringMembers">刷新</el-button>
          </div>
        </div>
      </template>

      <div class="search-form">
        <el-row :gutter="16" align="middle">
          <el-col :span="8">
            <el-input
              v-model="queryParams.keyword"
              placeholder="搜索会员名称/手机号"
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :span="16">
            <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
            <el-button :icon="Refresh" @click="handleReset">重置</el-button>
          </el-col>
        </el-row>
      </div>

      <el-table :data="members" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="会员 ID" width="90" />
        <el-table-column label="会员信息" width="220">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :src="row.avatar" :size="40">
                <el-icon><User /></el-icon>
              </el-avatar>
              <div class="user-info">
                <div class="username">{{ row.username }}</div>
                <div class="phone">
                  <el-icon :size="12"><Phone /></el-icon>
                  {{ row.phone }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="levelName" label="会员等级" width="120">
          <template #default="{ row }">
            <el-tag size="small">
              {{ row.levelName || '普通会员' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="points" label="积分" width="80" align="right">
          <template #default="{ row }">
            {{ row.points }}
          </template>
        </el-table-column>
        <el-table-column prop="consumedAmount" label="累计消费" width="100" align="right">
          <template #default="{ row }">
            ¥{{ row.consumedAmount?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="lastOrderTime" label="最后消费" width="120">
          <template #default="{ row }">
            {{ row.lastOrderTime ? formatDate(row.lastOrderTime) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="过期时间" width="120">
          <template #default="{ row }">
            <div class="expiry-info">
              <span>{{ getDaysUntilExpiry(row) }}天后</span>
              <el-tag 
                :type="getExpiryStatus(getDaysUntilExpiry(row)).type" 
                size="small"
              >
                {{ getExpiryStatus(getDaysUntilExpiry(row)).text }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button type="warning" size="small" link :icon="Bell" @click="handleSendReminder(row)">
              发送提醒
            </el-button>
            <el-button type="success" size="small" link @click="handleRenew(row)">
              续费
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无即将过期会员" />
        </template>
      </el-table>

      <div class="pagination-container" v-if="total > 0">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog 
      v-model="dialogVisible" 
      title="发送续费提醒" 
      width="700px" 
      destroy-on-close
    >
      <div v-if="currentMember" class="reminder-dialog">
        <div class="member-info-section">
          <h4>会员信息</h4>
          <div class="info-row">
            <span class="label">会员名称：</span>
            <span class="value">{{ currentMember.username }}</span>
          </div>
          <div class="info-row">
            <span class="label">手机号：</span>
            <span class="value">{{ currentMember.phone }}</span>
          </div>
          <div class="info-row">
            <span class="label">会员等级：</span>
            <span class="value">{{ currentMember.levelName || '普通会员' }}</span>
          </div>
          <div class="info-row">
            <span class="label">当前积分：</span>
            <span class="value">{{ currentMember.points }}</span>
          </div>
          <div class="info-row">
            <span class="label">累计消费：</span>
            <span class="value">¥{{ currentMember.consumedAmount?.toFixed(2) }}</span>
          </div>
        </div>

        <el-divider />

        <el-form ref="formRef" :model="formData" label-width="100px">
          <el-form-item label="发送渠道">
            <el-radio-group v-model="formData.channel" @change="handleChannelChange">
              <el-radio value="sms">短信</el-radio>
              <el-radio value="wechat">微信</el-radio>
              <el-radio value="email">邮箱</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="提醒内容" prop="content">
            <el-input
              v-model="formData.content"
              type="textarea"
              :rows="6"
              placeholder="请输入提醒内容"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :icon="Bell" @click="handleSubmit" :loading="sending">
          立即发送
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.expiring-members {
  padding: 0;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 12px;
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.table-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.search-form {
  margin-bottom: 16px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.username {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.phone {
  font-size: 12px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 4px;
}

.expiry-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.reminder-dialog {
  padding: 8px 0;
}

.member-info-section h4 {
  margin: 0 0 16px 0;
  font-size: 14px;
  color: #303133;
}

.info-row {
  display: flex;
  margin-bottom: 12px;
  font-size: 14px;
}

.label {
  width: 100px;
  color: #606266;
  flex-shrink: 0;
}

.value {
  color: #303133;
}
</style>
