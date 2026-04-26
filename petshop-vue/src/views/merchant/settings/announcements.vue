<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  ElCard,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElMessage,
  ElMessageBox,
  ElTabs,
  ElTabPane,
  ElDivider,
  ElSwitch,
  ElPagination,
  ElInputNumber,
  ElTimeSelect,
  ElRate
} from 'element-plus'
import { Plus, Edit, Delete, Search, Bell, ChatDotRound, Document } from '@element-plus/icons-vue'
import {
  getMerchantAnnouncements,
  createMerchantAnnouncement,
  updateMerchantAnnouncement,
  deleteMerchantAnnouncement,
  publishAnnouncement,
  archiveAnnouncement,
  getMessagePushSettings,
  updateMessagePushSettings,
  getReviewManagementStats,
  getReviewsForManagement,
  replyToReview,
  type MerchantAnnouncement,
  type MerchantAnnouncementQuery,
  type MessagePushSettings,
  type Review,
  type ReviewQuery
} from '@/api/merchant'
import { useForm } from '@/composables'

const activeTab = ref('announcements')
const loading = ref(false)
const dialogVisible = ref(false)
const editMode = ref(false)
const currentId = ref<number>()
const replyDialogVisible = ref(false)
const currentReviewId = ref<number>()
const replyContent = ref('')
const replyLoading = ref(false)

// 公告相关
const announcements = ref<MerchantAnnouncement[]>([])
const announcementTotal = ref(0)

const announcementQuery = useForm<MerchantAnnouncementQuery>({
  page: 1,
  pageSize: 10,
  keyword: '',
  type: undefined,
  status: 'all'
})

const defaultAnnouncement: Omit<MerchantAnnouncement, 'id' | 'viewCount' | 'createdAt' | 'updatedAt'> = {
  title: '',
  content: '',
  type: 'notice',
  priority: 'normal',
  scope: 'all',
  status: 'draft',
  publishTime: undefined,
  expireTime: undefined,
  image: '',
  attachments: []
}

const announcementForm = useForm(defaultAnnouncement)

const announcementTypeOptions = [
  { value: 'notice', label: '普通通知' },
  { value: 'promotion', label: '促销通知' },
  { value: 'system', label: '系统通知' },
  { value: 'emergency', label: '紧急通知' }
]

const priorityOptions = [
  { value: 'low', label: '低' },
  { value: 'normal', label: '普通' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' }
]

const scopeOptions = [
  { value: 'all', label: '所有人' },
  { value: 'customers', label: '顾客' },
  { value: 'members', label: '会员' },
  { value: 'staff', label: '员工' }
]

// 消息推送设置
const messageSettingsAsync = ref<MessagePushSettings>({
  appointmentReminders: {
    enabled: true,
    remindBeforeMinutes: [60, 24 * 60],
    viaSms: true,
    viaWechat: true,
    viaPhone: false
  },
  orderNotifications: {
    enabled: true,
    newOrder: true,
    orderStatusChange: true,
    paymentReceived: true,
    viaSms: false,
    viaWechat: true
  },
  promotionNotifications: {
    enabled: true,
    newPromotion: true,
    expiringPromotion: true,
    viaSms: false,
    viaWechat: true
  },
  reviewNotifications: {
    enabled: true,
    newReview: true,
    lowRatingAlert: true,
    lowRatingThreshold: 3,
    viaSms: false,
    viaWechat: true
  },
  quietHours: {
    enabled: true,
    startTime: '22:00',
    endTime: '08:00'
  }
})

const messageSettingsLoading = ref(false)
const messageSettingsSaving = ref(false)

// 评价管理
const reviewStats = ref({
  totalReviews: 0,
  averageRating: 0,
  ratingDistribution: { five: 0, four: 0, three: 0, two: 0, one: 0 },
  pendingReplies: 0,
  repliedRate: 0,
  recentTrend: []
})

const reviews = ref<Review[]>([])
const reviewTotal = ref(0)

const reviewQuery = useForm<ReviewQuery>({
  page: 1,
  pageSize: 10,
  rating: undefined,
  startDate: undefined,
  endDate: undefined,
  keyword: ''
})

// 公告方法
const getTypeTag = (type: string) => {
  const map: Record<string, string> = {
    notice: '',
    promotion: 'success',
    system: 'info',
    emergency: 'danger'
  }
  return map[type] || ''
}

const getPriorityTag = (priority: string) => {
  const map: Record<string, string> = {
    low: 'info',
    normal: '',
    high: 'warning',
    urgent: 'danger'
  }
  return map[priority] || ''
}

const fetchAnnouncements = async () => {
  loading.value = true
  try {
    const result = await getMerchantAnnouncements(announcementQuery.formData)
    announcements.value = result.list
    announcementTotal.value = result.total
  } catch (error) {
    ElMessage.error('获取公告列表失败')
  } finally {
    loading.value = false
  }
}

const handleAnnouncementSearch = () => {
  announcementQuery.formData.page = 1
  fetchAnnouncements()
}

const handleAnnouncementPageChange = (page: number) => {
  announcementQuery.formData.page = page
  fetchAnnouncements()
}

const openAnnouncementDialog = () => {
  editMode.value = false
  currentId.value = undefined
  announcementForm.reset()
  announcementForm.formData = { ...defaultAnnouncement }
  dialogVisible.value = true
}

const openEditAnnouncementDialog = async (row: MerchantAnnouncement) => {
  editMode.value = true
  currentId.value = row.id
  try {
    const detail = await getMerchantAnnouncementDetail(row.id)
    announcementForm.formData = { ...detail }
    dialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取公告详情失败')
  }
}

const handleAnnouncementSubmit = async () => {
  try {
    if (editMode.value && currentId.value) {
      await updateMerchantAnnouncement(currentId.value, announcementForm.formData)
      ElMessage.success('更新成功')
    } else {
      await createMerchantAnnouncement(announcementForm.formData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchAnnouncements()
  } catch (error) {
    ElMessage.error(editMode.value ? '更新失败' : '创建失败')
  }
}

const handleDeleteAnnouncement = async (row: MerchantAnnouncement) => {
  try {
    await ElMessageBox.confirm('确定要删除此公告吗？', '提示', {
      type: 'warning'
    })
    await deleteMerchantAnnouncement(row.id)
    ElMessage.success('删除成功')
    fetchAnnouncements()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handlePublishAnnouncement = async (row: MerchantAnnouncement) => {
  try {
    await publishAnnouncement(row.id)
    ElMessage.success('发布成功')
    fetchAnnouncements()
  } catch (error) {
    ElMessage.error('发布失败')
  }
}

const handleArchiveAnnouncement = async (row: MerchantAnnouncement) => {
  try {
    await ElMessageBox.confirm('确定要归档此公告吗？', '提示', {
      type: 'warning'
    })
    await archiveAnnouncement(row.id)
    ElMessage.success('归档成功')
    fetchAnnouncements()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('归档失败')
    }
  }
}

// 消息推送设置方法
const fetchMessageSettings = async () => {
  messageSettingsLoading.value = true
  try {
    const result = await getMessagePushSettings()
    messageSettingsAsync.value = result
  } catch (error) {
    ElMessage.error('获取消息设置失败')
  } finally {
    messageSettingsLoading.value = false
  }
}

const handleSaveMessageSettings = async () => {
  messageSettingsSaving.value = true
  try {
    await updateMessagePushSettings(messageSettingsAsync.value)
    ElMessage.success('保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    messageSettingsSaving.value = false
  }
}

// 评价管理方法
const fetchReviewStats = async () => {
  try {
    const result = await getReviewManagementStats()
    reviewStats.value = result
  } catch (error) {
    ElMessage.error('获取评价统计失败')
  }
}

const fetchReviews = async () => {
  try {
    const result = await getReviewsForManagement(reviewQuery.formData)
    reviews.value = result.list
    reviewTotal.value = result.total
  } catch (error) {
    ElMessage.error('获取评价列表失败')
  }
}

const handleReviewSearch = () => {
  reviewQuery.formData.page = 1
  fetchReviews()
}

const handleReviewPageChange = (page: number) => {
  reviewQuery.formData.page = page
  fetchReviews()
}

const openReplyDialog = (row: Review) => {
  currentReviewId.value = row.id
  replyContent.value = ''
  replyDialogVisible.value = true
}

const handleSubmitReply = async () => {
  if (!replyContent.value.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }

  replyLoading.value = true
  try {
    await replyToReview(currentReviewId.value!, replyContent.value)
    ElMessage.success('回复成功')
    replyDialogVisible.value = false
    fetchReviews()
  } catch (error) {
    ElMessage.error('回复失败')
  } finally {
    replyLoading.value = false
  }
}

onMounted(() => {
  fetchAnnouncements()
  fetchMessageSettings()
  fetchReviewStats()
  fetchReviews()
})
</script>

<template>
  <div class="announcements-page">
    <div class="page-header">
      <h2 class="page-title">公告和消息</h2>
    </div>

    <el-card>
      <el-tabs v-model="activeTab">
        <!-- 店铺公告管理 -->
        <el-tab-pane label="店铺公告" name="announcements">
          <div class="toolbar">
            <el-form :inline="true" :model="announcementQuery.formData">
              <el-form-item label="关键字">
                <el-input
                  v-model="announcementQuery.formData.keyword"
                  placeholder="公告标题"
                  clearable
                  style="width: 200px;"
                />
              </el-form-item>

              <el-form-item label="类型">
                <el-select v-model="announcementQuery.formData.type" clearable placeholder="全部" style="width: 150px;">
                  <el-option
                    v-for="option in announcementTypeOptions"
                    :key="option.value"
                    :label="option.label"
                    :value="option.value"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="状态">
                <el-select v-model="announcementQuery.formData.status" style="width: 120px;">
                  <el-option label="全部" value="all" />
                  <el-option label="草稿" value="draft" />
                  <el-option label="已发布" value="published" />
                  <el-option label="已归档" value="archived" />
                </el-select>
              </el-form-item>

              <el-form-item>
                <el-button type="primary" :icon="Search" @click="handleAnnouncementSearch">
                  搜索
                </el-button>
                <el-button type="primary" :icon="Plus" @click="openAnnouncementDialog">
                  发布公告
                </el-button>
              </el-form-item>
            </el-form>
          </div>

          <el-divider />

          <el-table :data="announcements" v-loading="loading" style="width: 100%;">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="title" label="标题" min-width="200" />
            <el-table-column prop="type" label="类型" width="120">
              <template #default="{ row }">
                <el-tag :type="getTypeTag(row.type)">
                  {{ announcementTypeOptions.find(o => o.value === row.type)?.label || row.type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="priority" label="优先级" width="100">
              <template #default="{ row }">
                <el-tag :type="getPriorityTag(row.priority)" size="small">
                  {{ priorityOptions.find(o => o.value === row.priority)?.label || row.priority }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="scope" label="范围" width="100">
              <template #default="{ row }">
                {{ scopeOptions.find(o => o.value === row.scope)?.label || row.scope }}
              </template>
            </el-table-column>
            <el-table-column prop="viewCount" label="阅读量" width="100" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'published' ? 'success' : 'info'">
                  {{ row.status === 'published' ? '已发布' : row.status === 'draft' ? '草稿' : '已归档' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="280" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-if="row.status === 'draft'"
                  type="success"
                  size="small"
                  @click="handlePublishAnnouncement(row)"
                >
                  发布
                </el-button>
                <el-button
                  v-if="row.status === 'published'"
                  type="warning"
                  size="small"
                  @click="handleArchiveAnnouncement(row)"
                >
                  归档
                </el-button>
                <el-button
                  type="primary"
                  size="small"
                  :icon="Edit"
                  @click="openEditAnnouncementDialog(row)"
                >
                  编辑
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  :icon="Delete"
                  @click="handleDeleteAnnouncement(row)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="announcementQuery.formData.page"
            v-model:page-size="announcementQuery.formData.pageSize"
            :total="announcementTotal"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="handleAnnouncementPageChange"
            style="margin-top: 20px; justify-content: flex-end;"
          />
        </el-tab-pane>

        <!-- 消息推送设置 -->
        <el-tab-pane label="消息推送" name="messages">
          <el-form
            v-loading="messageSettingsLoading"
            :model="messageSettingsAsync"
            label-width="160px"
            label-position="left"
          >
            <el-divider content-position="left">预约提醒</el-divider>
            <el-form-item label="启用预约提醒">
              <el-switch v-model="messageSettingsAsync.appointmentReminders.enabled" />
            </el-form-item>

            <el-form-item label="提醒时间" v-if="messageSettingsAsync.appointmentReminders.enabled">
              <el-select
                v-model="messageSettingsAsync.appointmentReminders.remindBeforeMinutes"
                multiple
                style="width: 300px;"
              >
                <el-option label="提前 1 小时" :value="60" />
                <el-option label="提前 2 小时" :value="120" />
                <el-option label="提前 12 小时" :value="720" />
                <el-option label="提前 24 小时" :value="1440" />
              </el-select>
            </el-form-item>

            <el-form-item label="通知方式" v-if="messageSettingsAsync.appointmentReminders.enabled">
              <el-checkbox v-model="messageSettingsAsync.appointmentReminders.viaSms">短信</el-checkbox>
              <el-checkbox v-model="messageSettingsAsync.appointmentReminders.viaWechat">微信</el-checkbox>
              <el-checkbox v-model="messageSettingsAsync.appointmentReminders.viaPhone">电话</el-checkbox>
            </el-form-item>

            <el-divider content-position="left">订单通知</el-divider>
            <el-form-item label="启用订单通知">
              <el-switch v-model="messageSettingsAsync.orderNotifications.enabled" />
            </el-form-item>

            <el-form-item label="通知类型" v-if="messageSettingsAsync.orderNotifications.enabled">
              <el-checkbox v-model="messageSettingsAsync.orderNotifications.newOrder">新订单</el-checkbox>
              <el-checkbox v-model="messageSettingsAsync.orderNotifications.orderStatusChange">订单状态变更</el-checkbox>
              <el-checkbox v-model="messageSettingsAsync.orderNotifications.paymentReceived">收款通知</el-checkbox>
            </el-form-item>

            <el-form-item label="通知方式" v-if="messageSettingsAsync.orderNotifications.enabled">
              <el-checkbox v-model="messageSettingsAsync.orderNotifications.viaSms">短信</el-checkbox>
              <el-checkbox v-model="messageSettingsAsync.orderNotifications.viaWechat">微信</el-checkbox>
            </el-form-item>

            <el-divider content-position="left">促销通知</el-divider>
            <el-form-item label="启用促销通知">
              <el-switch v-model="messageSettingsAsync.promotionNotifications.enabled" />
            </el-form-item>

            <el-divider content-position="left">评价通知</el-divider>
            <el-form-item label="启用评价通知">
              <el-switch v-model="messageSettingsAsync.reviewNotifications.enabled" />
            </el-form-item>

            <el-form-item label="低分提醒" v-if="messageSettingsAsync.reviewNotifications.enabled">
              <el-rate v-model="messageSettingsAsync.reviewNotifications.lowRatingThreshold" :max="5" />
              <span class="form-tip">低于此评分时发送提醒</span>
            </el-form-item>

            <el-divider content-position="left">免打扰时段</el-divider>
            <el-form-item label="启用免打扰">
              <el-switch v-model="messageSettingsAsync.quietHours.enabled" />
            </el-form-item>

            <el-form-item label="免打扰时间" v-if="messageSettingsAsync.quietHours.enabled">
              <el-time-select
                v-model="messageSettingsAsync.quietHours.startTime"
                placeholder="开始时间"
                start="00:00"
                step="01:00"
                end="23:00"
                style="width: 150px; margin-right: 10px;"
              />
              <span>至</span>
              <el-time-select
                v-model="messageSettingsAsync.quietHours.endTime"
                placeholder="结束时间"
                start="00:00"
                step="01:00"
                end="23:00"
                style="width: 150px; margin-left: 10px;"
              />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="messageSettingsSaving" @click="handleSaveMessageSettings">
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 评价管理 -->
        <el-tab-pane label="评价管理" name="reviews">
          <div class="review-stats">
            <el-row :gutter="20">
              <el-col :span="6">
                <el-card shadow="hover">
                  <div class="stat-item">
                    <div class="stat-label">总评价数</div>
                    <div class="stat-value">{{ reviewStats.totalReviews }}</div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card shadow="hover">
                  <div class="stat-item">
                    <div class="stat-label">平均评分</div>
                    <div class="stat-value">
                      <el-rate v-model="reviewStats.averageRating" disabled />
                      <span class="rating-text">{{ reviewStats.averageRating.toFixed(1) }}</span>
                    </div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card shadow="hover">
                  <div class="stat-item">
                    <div class="stat-label">待回复</div>
                    <div class="stat-value">{{ reviewStats.pendingReplies }}</div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card shadow="hover">
                  <div class="stat-item">
                    <div class="stat-label">回复率</div>
                    <div class="stat-value">{{ (reviewStats.repliedRate * 100).toFixed(1) }}%</div>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>

          <el-divider />

          <div class="toolbar">
            <el-form :inline="true" :model="reviewQuery.formData">
              <el-form-item label="关键字">
                <el-input
                  v-model="reviewQuery.formData.keyword"
                  placeholder="用户名称或评价内容"
                  clearable
                  style="width: 200px;"
                />
              </el-form-item>

              <el-form-item label="评分">
                <el-select v-model="reviewQuery.formData.rating" clearable placeholder="全部" style="width: 120px;">
                  <el-option label="5 星" :value="5" />
                  <el-option label="4 星" :value="4" />
                  <el-option label="3 星" :value="3" />
                  <el-option label="2 星" :value="2" />
                  <el-option label="1 星" :value="1" />
                </el-select>
              </el-form-item>

              <el-form-item>
                <el-button type="primary" :icon="Search" @click="handleReviewSearch">
                  搜索
                </el-button>
              </el-form-item>
            </el-form>
          </div>

          <el-divider />

          <el-table :data="reviews" style="width: 100%;">
            <el-table-column prop="userName" label="用户" width="120" />
            <el-table-column prop="serviceName" label="服务/商品" min-width="150" />
            <el-table-column prop="rating" label="评分" width="150">
              <template #default="{ row }">
                <el-rate v-model="row.rating" disabled />
              </template>
            </el-table-column>
            <el-table-column prop="content" label="评价内容" min-width="250" show-overflow-tooltip />
            <el-table-column prop="reviewTime" label="评价时间" width="160" />
            <el-table-column prop="replyStatus" label="回复状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.replyStatus === 'replied' ? 'success' : 'warning'">
                  {{ row.replyStatus === 'replied' ? '已回复' : '待回复' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-if="row.replyStatus === 'pending'"
                  type="primary"
                  size="small"
                  @click="openReplyDialog(row)"
                >
                  回复
                </el-button>
                <el-button
                  v-else
                  type="info"
                  size="small"
                  plain
                  disabled
                >
                  已回复
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="reviewQuery.formData.page"
            v-model:page-size="reviewQuery.formData.pageSize"
            :total="reviewTotal"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="handleReviewPageChange"
            style="margin-top: 20px; justify-content: flex-end;"
          />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 公告编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="editMode ? '编辑公告' : '发布公告'"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form :model="announcementForm.formData" label-width="120px" label-position="left">
        <el-form-item label="公告标题" required>
          <el-input v-model="announcementForm.formData.title" placeholder="请输入公告标题" maxlength="200" />
        </el-form-item>

        <el-form-item label="公告内容" required>
          <el-input
            v-model="announcementForm.formData.content"
            type="textarea"
            :rows="6"
            placeholder="公告内容"
            maxlength="2000"
          />
        </el-form-item>

        <el-form-item label="公告类型">
          <el-select v-model="announcementForm.formData.type" style="width: 150px;">
            <el-option
              v-for="option in announcementTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="优先级">
          <el-select v-model="announcementForm.formData.priority" style="width: 150px;">
            <el-option
              v-for="option in priorityOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="发布范围">
          <el-select v-model="announcementForm.formData.scope" style="width: 150px;">
            <el-option
              v-for="option in scopeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="announcementForm.formData.status" style="width: 150px;">
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAnnouncementSubmit">
          {{ editMode ? '保存' : '发布' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 评价回复对话框 -->
    <el-dialog
      v-model="replyDialogVisible"
      title="回复评价"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form>
        <el-form-item label="回复内容">
          <el-input
            v-model="replyContent"
            type="textarea"
            :rows="4"
            placeholder="请输入回复内容"
            maxlength="500"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="replyDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="replyLoading" @click="handleSubmitReply">
          提交回复
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.announcements-page {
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

.toolbar {
  margin-bottom: 10px;
}

.review-stats {
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  color: #303133;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.rating-text {
  font-size: 18px;
  color: #67c23a;
}

.form-tip {
  margin-left: 12px;
  color: #909399;
  font-size: 13px;
}

:deep(.el-pagination) {
  display: flex;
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
</style>
