<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  ElCard, ElTable, ElTableColumn, ElButton, ElForm, ElFormItem, ElInput,
  ElMessage, ElPagination, ElSelect, ElOption, ElTag, ElDatePicker,
  ElRow, ElCol, ElSpace, ElEmpty, ElDialog, ElRadio, ElRadioGroup,
  ElCheckbox, ElCheckboxGroup
} from 'element-plus'
import {
  Search, Refresh, Bell, Send, Checked
} from '@element-plus/icons-vue'
import {
  getRepurchaseReminders, sendRepurchaseReminder, type RepurchaseReminder, type RepurchaseReminderListParams
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'
import { usePagination } from '@/composables/usePagination'

const reminders = ref<RepurchaseReminder[]>([])
const selectedRows = ref<RepurchaseReminder[]>([])
const dialogVisible = ref(false)
const batchDialogVisible = ref(false)
const selectedReminder = ref<RepurchaseReminder | null>(null)

const sendForm = ref({
  customerId: 0,
  productId: undefined as number | undefined,
  serviceId: undefined as number | undefined,
  channel: 'sms' as 'sms' | 'wechat' | 'email',
  content: ''
})

const queryParams = ref<RepurchaseReminderListParams>({
  page: 1,
  pageSize: 10,
  status: undefined,
  daysUntilRepurchase: undefined
})

const { loading, error, execute } = useAsync(getRepurchaseReminders)
const pagination = usePagination(1, 10)

const statusMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'info' }> = {
  pending: { text: '待发送', type: 'warning' },
  sent: { text: '已发送', type: 'success' },
  ignored: { text: '已忽略', type: 'info' }
}

const channelMap: Record<string, { text: string; icon: string }> = {
  sms: { text: '短信', icon: '📱' },
  wechat: { text: '微信', icon: '💬' },
  email: { text: '邮件', icon: '📧' }
}

const fetchReminders = async () => {
  const params: any = {
    page: pagination.page.value - 1,
    pageSize: pagination.pageSize.value,
    status: queryParams.value.status,
    daysUntilRepurchase: queryParams.value.daysUntilRepurchase
  }

  const result = await execute(params)
  if (result) {
    reminders.value = result.data || []
    pagination.setTotal(result.total || 0)
  }

  if (error.value) {
    ElMessage.error('获取复购提醒列表失败')
  }
}

const handleSearch = () => {
  pagination.firstPage()
  fetchReminders()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    status: undefined,
    daysUntilRepurchase: undefined
  }
  pagination.reset()
  fetchReminders()
}

const handlePageChange = (page: number) => {
  pagination.setPage(page)
  fetchReminders()
}

const handleSizeChange = (size: number) => {
  pagination.setPageSize(size)
  fetchReminders()
}

const handleSelectionChange = (rows: RepurchaseReminder[]) => {
  selectedRows.value = rows
}

const handleSend = (row: RepurchaseReminder) => {
  selectedReminder.value = row
  sendForm.value = {
    customerId: row.customerId,
    productId: row.productId,
    serviceId: row.serviceId,
    channel: 'sms',
    content: `尊敬的${row.customerName}，您购买的${row.productName || row.serviceName}该复查/补货了，现在下单享 8 折优惠！`
  }
  dialogVisible.value = true
}

const handleBatchSend = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要发送的提醒')
    return
  }
  batchDialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    await sendRepurchaseReminder(sendForm.value)
    ElMessage.success('发送成功')
    dialogVisible.value = false
    fetchReminders()
  } catch (error) {
    ElMessage.error('发送失败')
  }
}

const handleBatchSubmit = async () => {
  try {
    for (const row of selectedRows.value) {
      await sendRepurchaseReminder({
        customerId: row.customerId,
        productId: row.productId,
        serviceId: row.serviceId,
        channel: 'sms',
        content: `尊敬的${row.customerName}，您购买的${row.productName || row.serviceName}该复查/补货了，现在下单享 8 折优惠！`
      })
    }
    ElMessage.success(`批量发送${selectedRows.value.length}条提醒成功`)
    batchDialogVisible.value = false
    fetchReminders()
  } catch (error) {
    ElMessage.error('批量发送失败')
  }
}

const formatDateTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

const getDaysDisplay = (days: number) => {
  if (days < 0) {
    return { text: `已过期${Math.abs(days)}天`, type: 'danger' }
  } else if (days === 0) {
    return { text: '今天', type: 'warning' }
  } else if (days <= 3) {
    return { text: `${days} 天后`, type: 'warning' }
  } else {
    return { text: `${days} 天后`, type: 'info' }
  }
}

onMounted(() => {
  fetchReminders()
})
</script>

<template>
  <div class="repurchase-reminders-page">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">复购提醒</span>
          <el-button
            type="primary"
            :icon="Send"
            @click="handleBatchSend"
            :disabled="selectedRows.length === 0"
          >
            批量发送
          </el-button>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="filter-card">
      <el-form :model="queryParams" inline>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="待发送" value="pending" />
            <el-option label="已发送" value="sent" />
            <el-option label="已忽略" value="ignored" />
          </el-select>
        </el-form-item>
        <el-form-item label="提醒时间">
          <el-select
            v-model="queryParams.daysUntilRepurchase"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option label="今天" :value="0" />
            <el-option label="3 天内" :value="3" />
            <el-option label="7 天内" :value="7" />
            <el-option label="15 天内" :value="15" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-space>
            <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
            <el-button :icon="Refresh" @click="handleReset">重置</el-button>
          </el-space>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card" v-loading="loading">
      <el-table
        :data="reminders"
        @selection-change="handleSelectionChange"
        stripe
        border
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="customerName" label="客户" width="120" />
        <el-table-column prop="productName" label="商品/服务" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.productName || row.serviceName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="lastPurchaseTime" label="最后购买时间" width="160" />
        <el-table-column prop="estimatedRepurchaseTime" label="预计复购时间" width="160" />
        <el-table-column prop="daysUntilRepurchase" label="剩余天数" width="100" align="center">
          <template #default="{ row }">
            <el-tag
              :type="getDaysDisplay(row.daysUntilRepurchase).type as any"
              size="small"
            >
              {{ getDaysDisplay(row.daysUntilRepurchase).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sendChannel" label="发送渠道" width="100">
          <template #default="{ row }">
            <span v-if="row.sendChannel">
              {{ channelMap[row.sendChannel]?.icon }} {{ channelMap[row.sendChannel]?.text }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="sendTime" label="发送时间" width="160" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'pending'"
              type="primary"
              size="small"
              :icon="Bell"
              @click="handleSend(row)"
            >
              发送
            </el-button>
            <el-tag v-else size="small" type="info">已处理</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page.value"
        v-model:page-size="pagination.pageSize.value"
        :total="pagination.total.value"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
        class="pagination"
      />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="发送复购提醒"
      width="600px"
    >
      <el-form :model="sendForm" label-width="100px">
        <el-form-item label="客户">
          <el-input
            :value="selectedReminder?.customerName"
            disabled
          />
        </el-form-item>
        <el-form-item label="商品/服务">
          <el-input
            :value="selectedReminder?.productName || selectedReminder?.serviceName"
            disabled
          />
        </el-form-item>
        <el-form-item label="发送渠道" required>
          <el-radio-group v-model="sendForm.channel">
            <el-radio label="sms">📱 短信</el-radio>
            <el-radio label="wechat">💬 微信</el-radio>
            <el-radio label="email">📧 邮件</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="提醒内容" required>
          <el-input
            v-model="sendForm.content"
            type="textarea"
            :rows="4"
            placeholder="请输入提醒内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :icon="Send" @click="handleSubmit">发送</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="batchDialogVisible"
      title="批量发送提醒"
      width="500px"
    >
      <el-result
        icon="success"
        title="确认批量发送"
        :sub-title="`将向 ${selectedRows.length} 位客户发送复购提醒`"
      >
        <template #extra>
          <el-button type="primary" @click="handleBatchSubmit">确认发送</el-button>
        </template>
      </el-result>
    </el-dialog>
  </div>
</template>

<style scoped>
.repurchase-reminders-page {
  padding: 20px;
}

.title-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
}

.filter-card {
  margin-bottom: 16px;
}

.table-card {
  min-height: 500px;
}

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}
</style>
