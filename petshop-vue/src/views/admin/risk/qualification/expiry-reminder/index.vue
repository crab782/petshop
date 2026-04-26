<template>
  <div class="expiry-reminder">
    <el-card class="filter-card">
      <el-form :model="filterForm" :inline="true">
        <el-form-item label="店铺名称">
          <el-input 
            v-model="filterForm.shopName" 
            placeholder="搜索店铺名称" 
            style="width: 200px" 
            clearable 
          />
        </el-form-item>
        <el-form-item label="资质类型">
          <el-select v-model="filterForm.qualificationType" placeholder="全部" clearable style="width: 150px">
            <el-option label="营业执照" value="business_license" />
            <el-option label="食品经营许可证" value="food_license" />
            <el-option label="动物防疫合格证" value="animal_epidemic" />
            <el-option label="宠物诊疗许可证" value="pet_clinic" />
            <el-option label="其他资质" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="到期状态">
          <el-select v-model="filterForm.expiryStatus" placeholder="全部" clearable style="width: 150px">
            <el-option label="已过期" value="expired" />
            <el-option label="7 天内到期" value="within_7_days" />
            <el-option label="15 天内到期" value="within_15_days" />
            <el-option label="30 天内到期" value="within_30_days" />
          </el-select>
        </el-form-item>
        <el-form-item label="提醒状态">
          <el-select v-model="filterForm.reminderStatus" placeholder="全部" clearable style="width: 120px">
            <el-option label="未提醒" value="unreminded" />
            <el-option label="已提醒" value="reminded" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="overview-card">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-alert
            title="已过期"
            type="error"
            :closable="false"
            show-icon
          >
            <template #default>
              <div class="overview-item">
                <el-statistic :value="overview.expired" />
                <span class="unit">个资质</span>
              </div>
            </template>
          </el-alert>
        </el-col>
        <el-col :span="6">
          <el-alert
            title="7 天内到期"
            type="error"
            :closable="false"
            show-icon
          >
            <template #default>
              <div class="overview-item">
                <el-statistic :value="overview.within7Days" />
                <span class="unit">个资质</span>
              </div>
            </template>
          </el-alert>
        </el-col>
        <el-col :span="6">
          <el-alert
            title="15 天内到期"
            type="warning"
            :closable="false"
            show-icon
          >
            <template #default>
              <div class="overview-item">
                <el-statistic :value="overview.within15Days" />
                <span class="unit">个资质</span>
              </div>
            </template>
          </el-alert>
        </el-col>
        <el-col :span="6">
          <el-alert
            title="30 天内到期"
            type="info"
            :closable="false"
            show-icon
          >
            <template #default>
              <div class="overview-item">
                <el-statistic :value="overview.within30Days" />
                <span class="unit">个资质</span>
              </div>
            </template>
          </el-alert>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="table-card">
      <div class="toolbar">
        <div class="batch-actions">
          <el-button 
            type="warning" 
            :disabled="selectedRows.length === 0"
            @click="handleBatchRemind"
          >
            <el-icon><Bell /></el-icon>
            批量发送提醒
          </el-button>
          <el-button 
            type="primary" 
            :disabled="selectedRows.length === 0"
            @click="handleBatchExtend"
          >
            <el-icon><Refresh /></el-icon>
            批量续期审核
          </el-button>
          <span class="selected-count">已选择 {{ selectedRows.length }} 项</span>
        </div>
        <div class="actions">
          <el-button type="success" @click="handleSendAllReminders">
            <el-icon><BellFilled /></el-icon>
            全部提醒
          </el-button>
          <el-button @click="handleExportList">
            <el-icon><Download /></el-icon>
            导出列表
          </el-button>
        </div>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="店铺信息" min-width="200">
          <template #default="{ row }">
            <div class="shop-info">
              <el-avatar :src="row.shopLogo" shape="square" size="default" />
              <div class="shop-detail">
                <div class="shop-name">{{ row.shopName }}</div>
                <div class="contact">{{ row.contactPerson }} - {{ row.phone }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="资质信息" min-width="180">
          <template #default="{ row }">
            <div class="qualification-info">
              <div class="type">{{ getQualificationTypeLabel(row.qualificationType) }}</div>
              <div class="code">信用代码：{{ row.creditCode || '-' }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="到期时间" width="150">
          <template #default="{ row }">
            <div class="expiry-info">
              <div class="date">{{ row.expiryDate }}</div>
              <div class="days" :class="getDaysClass(row.daysToExpiry)">
                <el-icon><Clock /></el-icon>
                {{ getDaysText(row.daysToExpiry) }}
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="提醒记录" width="200">
          <template #default="{ row }">
            <div class="reminder-info">
              <div v-if="row.reminderRecords && row.reminderRecords.length > 0" class="records">
                <el-tag 
                  v-for="(record, index) in row.reminderRecords.slice(0, 2)" 
                  :key="index"
                  size="small"
                  style="margin-right: 4px; margin-bottom: 4px"
                >
                  {{ getReminderTypeLabel(record.type) }}
                </el-tag>
                <el-tag v-if="row.reminderRecords.length > 2" size="small">
                  +{{ row.reminderRecords.length - 2 }}
                </el-tag>
                <div class="last-time">
                  最近：{{ formatTime(row.reminderRecords[0].sendTime) }}
                </div>
              </div>
              <el-empty v-else :image-size="40" description="未发送提醒" />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="续期状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.extendStatus === 'pending' ? 'warning' : 'success'">
              {{ row.extendStatus === 'pending' ? '待续期' : '已续期' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
            <el-button link type="warning" @click="handleRemind(row)">
              <el-icon><Bell /></el-icon>
              提醒
            </el-button>
            <el-button link type="success" @click="handleExtend(row)">续期</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      :title="detailTitle"
      width="800px"
      destroy-on-close
    >
      <div v-loading="detailLoading" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="店铺名称">{{ currentDetail.shopName }}</el-descriptions-item>
          <el-descriptions-item label="联系人">
            {{ currentDetail.contactPerson }} - {{ currentDetail.phone }}
          </el-descriptions-item>
          <el-descriptions-item label="资质类型">
            {{ getQualificationTypeLabel(currentDetail.qualificationType) }}
          </el-descriptions-item>
          <el-descriptions-item label="到期时间">
            <el-tag :type="getExpiryTag(currentDetail.daysToExpiry)">
              {{ currentDetail.expiryDate }} ({{ getDaysText(currentDetail.daysToExpiry) }})
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="续期状态">
            <el-tag :type="currentDetail.extendStatus === 'pending' ? 'warning' : 'success'">
              {{ currentDetail.extendStatus === 'pending' ? '待续期' : '已续期' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="提醒次数">
            {{ currentDetail.reminderCount || 0 }}次
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>提醒记录</el-divider>
        <el-timeline>
          <el-timeline-item
            v-for="(record, index) in currentDetail.reminderRecords"
            :key="index"
            :timestamp="formatTime(record.sendTime)"
            placement="top"
            :type="getReminderTimelineType(record.type)"
          >
            <el-card>
              <div class="reminder-record">
                <div class="record-header">
                  <el-tag size="small">{{ getReminderTypeLabel(record.type) }}</el-tag>
                  <span class="status">{{ record.status === 'sent' ? '发送成功' : '发送失败' }}</span>
                </div>
                <div class="record-content">{{ record.content }}</div>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>
        <el-empty v-if="!currentDetail.reminderRecords || currentDetail.reminderRecords.length === 0" description="暂无提醒记录" />

        <el-divider>发送提醒</el-divider>
        <el-form :model="reminderForm" label-width="100px">
          <el-form-item label="提醒方式" required>
            <el-checkbox-group v-model="reminderForm.types">
              <el-checkbox value="sms">短信</el-checkbox>
              <el-checkbox value="站内信">站内信</el-checkbox>
              <el-checkbox value="email">邮件</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item label="提醒内容">
            <el-input
              v-model="reminderForm.content"
              type="textarea"
              :rows="4"
              :placeholder="defaultReminderContent"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">取消</el-button>
        <el-button type="warning" @click="sendReminder">
          <el-icon><Bell /></el-icon>
          发送提醒
        </el-button>
      </template>
    </el-dialog>

    <!-- 批量提醒弹窗 -->
    <el-dialog
      v-model="batchRemindVisible"
      title="批量发送提醒"
      width="600px"
    >
      <el-form :model="batchReminderForm" label-width="100px">
        <el-form-item label="提醒方式" required>
          <el-checkbox-group v-model="batchReminderForm.types">
            <el-checkbox value="sms">短信</el-checkbox>
            <el-checkbox value="站内信">站内信</el-checkbox>
            <el-checkbox value="email">邮件</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="提醒内容">
          <el-input
            v-model="batchReminderForm.content"
            type="textarea"
            :rows="4"
            placeholder="请输入提醒内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchRemindVisible = false">取消</el-button>
        <el-button type="warning" @click="submitBatchRemind">发送提醒</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Bell, BellFilled, Refresh, Download, Clock } from '@element-plus/icons-vue'
import { qualificationControlApi } from '@/api/risk/qualification-control'

interface QualificationItem {
  id: number
  shopId: number
  shopName: string
  shopLogo: string
  contactPerson: string
  phone: string
  qualificationType: string
  creditCode?: string
  expiryDate: string
  daysToExpiry: number
  extendStatus: string
  reminderCount: number
  reminderRecords?: {
    type: string
    sendTime: string
    status: string
    content: string
  }[]
}

interface Overview {
  expired: number
  within7Days: number
  within15Days: number
  within30Days: number
}

const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('资质到期详情')
const batchRemindVisible = ref(false)
const selectedRows = ref<QualificationItem[]>([])

const filterForm = reactive({
  shopName: '',
  qualificationType: '',
  expiryStatus: '',
  reminderStatus: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const overview = ref<Overview>({
  expired: 0,
  within7Days: 0,
  within15Days: 0,
  within30Days: 0
})

const tableData = ref<QualificationItem[]>([])

const currentDetail = ref<QualificationItem>({
  id: 0,
  shopId: 0,
  shopName: '',
  shopLogo: '',
  contactPerson: '',
  phone: '',
  qualificationType: '',
  expiryDate: '',
  daysToExpiry: 0,
  extendStatus: 'pending',
  reminderCount: 0
})

const reminderForm = reactive({
  types: ['站内信'] as string[],
  content: ''
})

const batchReminderForm = reactive({
  types: ['站内信'] as string[],
  content: ''
})

const defaultReminderContent = computed(() => {
  return `尊敬的${currentDetail.value.shopName}：
  
您店铺的${getQualificationTypeLabel(currentDetail.value.qualificationType)}将于${currentDetail.value.expiryDate}到期（剩余${currentDetail.value.daysToExpiry}天），请及时办理续期手续，以免影响正常经营。

如有疑问，请联系平台客服。`
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    }
    const res = await qualificationControlApi.getExpiringQualifications(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await qualificationControlApi.getExpiryStatistics()
    overview.value = stats
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.shopName = ''
  filterForm.qualificationType = ''
  filterForm.expiryStatus = ''
  filterForm.reminderStatus = ''
  pagination.page = 1
  fetchData()
}

const handleSelectionChange = (selection: QualificationItem[]) => {
  selectedRows.value = selection
}

const handleViewDetail = async (row: QualificationItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '资质到期详情'
  
  try {
    const detail = await qualificationControlApi.getQualificationDetail(row.id)
    currentDetail.value = detail
    reminderForm.types = ['站内信']
    reminderForm.content = ''
  } catch (error) {
    ElMessage.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

const handleRemind = async (row: QualificationItem) => {
  try {
    await ElMessageBox.confirm(`确认向"${row.shopName}"发送到期提醒？`, '提示', {
      type: 'info'
    })
    await qualificationControlApi.sendReminder(row.id, {
      types: ['sms', '站内信'],
      content: ''
    })
    ElMessage.success('提醒发送成功')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handleExtend = async (row: QualificationItem) => {
  try {
    await ElMessageBox.confirm(`确认发起"${row.shopName}"的资质续期审核？`, '提示', {
      type: 'info'
    })
    await qualificationControlApi.initiateExtend(row.id)
    ElMessage.success('续期审核已发起')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handleBatchRemind = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要提醒的项目')
    return
  }
  batchRemindVisible.value = true
  batchReminderForm.types = ['站内信']
  batchReminderForm.content = ''
}

const handleBatchExtend = async () => {
  try {
    await ElMessageBox.confirm(`确认批量发起 ${selectedRows.value.length} 个资质的续期审核？`, '提示', {
      type: 'warning'
    })
    const ids = selectedRows.value.map(item => item.id)
    await qualificationControlApi.batchInitiateExtend(ids)
    ElMessage.success('批量续期审核已发起')
    selectedRows.value = []
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handleSendAllReminders = async () => {
  try {
    await ElMessageBox.confirm('确认向所有即将到期的店铺发送提醒？', '提示', {
      type: 'warning'
    })
    await qualificationControlApi.sendAllReminders({
      types: ['sms', '站内信'],
      content: ''
    })
    ElMessage.success('已全部发送提醒')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handleExportList = () => {
  ElMessage.info('导出功能开发中')
}

const sendReminder = async () => {
  try {
    await qualificationControlApi.sendReminder(currentDetail.value.id, {
      types: reminderForm.types,
      content: reminderForm.content || undefined
    })
    ElMessage.success('提醒发送成功')
    detailVisible.value = false
    fetchData()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const submitBatchRemind = async () => {
  try {
    const ids = selectedRows.value.map(item => item.id)
    await qualificationControlApi.batchSendReminder(ids, {
      types: batchReminderForm.types,
      content: batchReminderForm.content || undefined
    })
    ElMessage.success('批量提醒发送成功')
    batchRemindVisible.value = false
    selectedRows.value = []
    fetchData()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const getQualificationTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    business_license: '营业执照',
    food_license: '食品经营许可证',
    animal_epidemic: '动物防疫合格证',
    pet_clinic: '宠物诊疗许可证',
    other: '其他资质'
  }
  return map[type] || type
}

const getDaysText = (days: number) => {
  if (days < 0) return '已过期'
  if (days === 0) return '今天到期'
  return `剩余${days}天`
}

const getDaysClass = (days: number) => {
  if (days < 0) return 'expired'
  if (days <= 7) return 'urgent'
  if (days <= 15) return 'warning'
  return 'normal'
}

const getExpiryTag = (days: number) => {
  if (days < 0) return 'danger'
  if (days <= 7) return 'danger'
  if (days <= 15) return 'warning'
  if (days <= 30) return ''
  return 'success'
}

const getReminderTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    sms: '短信',
    '站内信': '站内信',
    email: '邮件'
  }
  return map[type] || type
}

const getReminderTimelineType = (type: string) => {
  const map: Record<string, any> = {
    sms: 'warning',
    '站内信': '',
    email: 'success'
  }
  return map[type] || ''
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.expiry-reminder {
  padding: 20px;

  .filter-card {
    margin-bottom: 16px;
  }

  .overview-card {
    margin-bottom: 16px;

    .overview-item {
      display: flex;
      flex-direction: column;
      align-items: center;

      .unit {
        font-size: 14px;
        color: #909399;
        margin-top: 4px;
      }
    }
  }

  .table-card {
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;

      .batch-actions {
        display: flex;
        align-items: center;
        gap: 8px;

        .selected-count {
          margin-left: 12px;
          color: #909399;
          font-size: 14px;
        }
      }

      .actions {
        display: flex;
        gap: 8px;
      }
    }

    .shop-info {
      display: flex;
      align-items: center;
      gap: 12px;

      .shop-detail {
        .shop-name {
          font-weight: 600;
          color: #303133;
          margin-bottom: 4px;
        }

        .contact {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .qualification-info {
      .type {
        font-weight: 500;
        color: #303133;
        margin-bottom: 4px;
      }

      .code {
        font-size: 12px;
        color: #909399;
      }
    }

    .expiry-info {
      .date {
        font-weight: 500;
        color: #303133;
        margin-bottom: 4px;
      }

      .days {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 13px;

        &.expired {
          color: #f56c6c;
          font-weight: 600;
        }

        &.urgent {
          color: #f56c6c;
        }

        &.warning {
          color: #e6a23c;
        }

        &.normal {
          color: #67c23a;
        }
      }
    }

    .reminder-info {
      .records {
        .last-time {
          font-size: 12px;
          color: #909399;
          margin-top: 4px;
        }
      }
    }

    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .detail-content {
    .reminder-record {
      .record-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;

        .status {
          font-size: 13px;
          color: #909399;
        }
      }

      .record-content {
        font-size: 14px;
        color: #606266;
        line-height: 1.6;
        background: #f5f7fa;
        padding: 12px;
        border-radius: 4px;
      }
    }
  }
}
</style>
