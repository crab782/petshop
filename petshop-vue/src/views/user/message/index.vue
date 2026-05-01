<template>
  <div class="message-center">
    <el-card class="stats-card">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-statistic title="全部消息" :value="stats.totalMessages" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="未读消息" :value="stats.unreadCount">
            <template #suffix>
              <el-badge :value="stats.unreadCount" :hidden="stats.unreadCount === 0" class="unread-badge" />
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="已读消息" :value="stats.readCount" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="发送失败" :value="stats.failedCount" />
        </el-col>
      </el-row>
    </el-card>

    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="消息类型">
          <el-select v-model="filterForm.type" placeholder="全部类型" clearable style="width: 120px">
            <el-option label="系统消息" value="system" />
            <el-option label="订单消息" value="order" />
            <el-option label="支付消息" value="payment" />
            <el-option label="预约消息" value="appointment" />
            <el-option label="促销消息" value="promotion" />
            <el-option label="提醒消息" value="reminder" />
          </el-select>
        </el-form-item>
        <el-form-item label="阅读状态">
          <el-select v-model="filterForm.isRead" placeholder="全部" clearable style="width: 100px">
            <el-option label="未读" :value="false" />
            <el-option label="已读" :value="true" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="filterForm.priority" placeholder="全部" clearable style="width: 100px">
            <el-option label="低" :value="1" />
            <el-option label="普通" :value="2" />
            <el-option label="高" :value="3" />
            <el-option label="紧急" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input v-model="searchKeyword" placeholder="搜索消息" clearable style="width: 200px">
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="list-card">
      <template #header>
        <div class="card-header">
          <span>消息列表</span>
          <div class="header-actions">
            <el-button type="primary" text @click="handleMarkAllRead" :disabled="stats.unreadCount === 0">
              全部已读
            </el-button>
            <el-button type="danger" text @click="handleBatchDelete" :disabled="selectedIds.length === 0">
              批量删除
            </el-button>
            <el-button type="success" text @click="handleExport">
              <el-icon><Download /></el-icon>导出
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="messages"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag v-if="!row.isRead" type="danger" size="small">未读</el-tag>
            <el-tag v-else type="info" size="small">已读</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)" size="small">
              {{ getTypeName(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="200">
          <template #default="{ row }">
            <span :class="{ 'unread-title': !row.isRead }" @click="handleViewDetail(row)" style="cursor: pointer">
              {{ row.title }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="优先级" width="80">
          <template #default="{ row }">
            <el-tag :type="getPriorityTagType(row.priority)" size="small">
              {{ getPriorityName(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" text size="small" @click="handleViewDetail(row)">
              查看
            </el-button>
            <el-button v-if="!row.isRead" type="success" text size="small" @click="handleMarkRead(row)">
              标记已读
            </el-button>
            <el-button type="danger" text size="small" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="detailVisible" title="消息详情" width="600px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="消息标题">{{ currentMessage?.title }}</el-descriptions-item>
        <el-descriptions-item label="消息类型">{{ getTypeName(currentMessage?.type) }}</el-descriptions-item>
        <el-descriptions-item label="优先级">{{ getPriorityName(currentMessage?.priority) }}</el-descriptions-item>
        <el-descriptions-item label="发送时间">{{ formatDate(currentMessage?.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="消息内容">
          <div v-html="currentMessage?.content" class="message-content"></div>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button v-if="currentMessage && !currentMessage.isRead" type="primary" @click="handleMarkRead(currentMessage)">
          标记已读
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Download } from '@element-plus/icons-vue'
import messageApi, { type Message, type MessageStats } from '@/api/message'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const userId = computed(() => userStore.user?.id || 1)

const loading = ref(false)
const messages = ref<Message[]>([])
const selectedIds = ref<number[]>([])
const detailVisible = ref(false)
const currentMessage = ref<Message | null>(null)
const searchKeyword = ref('')

const stats = ref<MessageStats>({
  totalMessages: 0,
  unreadCount: 0,
  readCount: 0,
  sentCount: 0,
  failedCount: 0,
  typeStats: []
})

const filterForm = reactive({
  type: '',
  isRead: undefined as boolean | undefined,
  priority: undefined as number | undefined
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const loadMessages = async () => {
  loading.value = true
  try {
    const params: any = {
      userId: userId.value,
      page: pagination.page - 1,
      size: pagination.size,
      ...filterForm
    }
    
    const { data } = await messageApi.getMessages(params)
    messages.value = data
    pagination.total = data.length
  } catch (error) {
    ElMessage.error('加载消息失败')
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    const { data } = await messageApi.getMessageStats(userId.value)
    stats.value = data
  } catch (error) {
    console.error('加载统计失败', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  if (searchKeyword.value) {
    searchMessages()
  } else {
    loadMessages()
  }
}

const searchMessages = async () => {
  loading.value = true
  try {
    const { data } = await messageApi.searchMessages({
      userId: userId.value,
      keyword: searchKeyword.value,
      page: pagination.page - 1,
      size: pagination.size
    })
    messages.value = data
  } catch (error) {
    ElMessage.error('搜索失败')
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  filterForm.type = ''
  filterForm.isRead = undefined
  filterForm.priority = undefined
  searchKeyword.value = ''
  pagination.page = 1
  loadMessages()
}

const handleSelectionChange = (selection: Message[]) => {
  selectedIds.value = selection.map(item => item.id)
}

const handleViewDetail = (message: Message) => {
  currentMessage.value = message
  detailVisible.value = true
  if (!message.isRead) {
    handleMarkRead(message)
  }
}

const handleMarkRead = async (message: Message) => {
  try {
    await messageApi.markAsRead(message.id, userId.value)
    message.isRead = true
    loadStats()
    ElMessage.success('已标记为已读')
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleMarkAllRead = async () => {
  try {
    await ElMessageBox.confirm('确定将所有消息标记为已读吗？', '提示', {
      type: 'warning'
    })
    await messageApi.markAllAsRead(userId.value)
    loadMessages()
    loadStats()
    ElMessage.success('全部标记成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleDelete = async (message: Message) => {
  try {
    await ElMessageBox.confirm('确定删除该消息吗？', '提示', {
      type: 'warning'
    })
    await messageApi.deleteMessage(message.id, userId.value)
    loadMessages()
    loadStats()
    ElMessage.success('删除成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(`确定删除选中的 ${selectedIds.value.length} 条消息吗？`, '提示', {
      type: 'warning'
    })
    await messageApi.deleteBatch(selectedIds.value, userId.value)
    loadMessages()
    loadStats()
    ElMessage.success('批量删除成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleExport = () => {
  const data = messages.value.map(msg => ({
    标题: msg.title,
    类型: getTypeName(msg.type),
    内容: msg.content,
    状态: msg.isRead ? '已读' : '未读',
    时间: formatDate(msg.createdAt)
  }))
  
  const csv = [
    Object.keys(data[0]).join(','),
    ...data.map(row => Object.values(row).join(','))
  ].join('\n')
  
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `消息记录_${new Date().toLocaleDateString()}.csv`
  link.click()
  URL.revokeObjectURL(url)
  ElMessage.success('导出成功')
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  loadMessages()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  loadMessages()
}

const getTypeName = (type?: string) => {
  const typeMap: Record<string, string> = {
    system: '系统消息',
    order: '订单消息',
    payment: '支付消息',
    appointment: '预约消息',
    promotion: '促销消息',
    reminder: '提醒消息',
    marketing: '营销消息'
  }
  return typeMap[type || ''] || type
}

const getTypeTagType = (type?: string) => {
  const tagMap: Record<string, string> = {
    system: 'info',
    order: 'primary',
    payment: 'success',
    appointment: 'warning',
    promotion: 'danger',
    reminder: 'warning'
  }
  return tagMap[type || ''] || 'info'
}

const getPriorityName = (priority?: number) => {
  const priorityMap: Record<number, string> = {
    1: '低',
    2: '普通',
    3: '高',
    4: '紧急'
  }
  return priorityMap[priority || 2] || '普通'
}

const getPriorityTagType = (priority?: number) => {
  const tagMap: Record<number, string> = {
    1: 'info',
    2: '',
    3: 'warning',
    4: 'danger'
  }
  return tagMap[priority || 2] || ''
}

const formatDate = (date?: string) => {
  if (!date) return ''
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  loadMessages()
  loadStats()
})
</script>

<style scoped>
.message-center {
  padding: 20px;
}

.stats-card {
  margin-bottom: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.list-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.unread-title {
  font-weight: bold;
  color: #409eff;
}

.message-content {
  max-height: 300px;
  overflow-y: auto;
  line-height: 1.6;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.unread-badge {
  margin-left: 8px;
}
</style>
