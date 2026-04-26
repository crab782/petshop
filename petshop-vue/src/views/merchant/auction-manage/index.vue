<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, Edit, Delete, Clock, Money } from '@element-plus/icons-vue'

interface AuctionItem {
  id: number
  name: string
  description: string
  image: string
  startingPrice: number
  minimumBid: number
  depositAmount: number
  startTime: string
  endTime: string
  status: 'pending' | 'active' | 'ended'
  bidCount: number
  currentPrice: number
  winnerId?: number
  winnerName?: string
  createdAt: string
}

interface BidRecord {
  id: number
  auctionId: number
  userId: number
  userName: string
  bidPrice: number
  bidTime: string
}

const router = useRouter()
const auctionList = ref<AuctionItem[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const searchKeyword = ref('')
const statusFilter = ref<'all' | 'pending' | 'active' | 'ended'>('all')
const activeTab = ref('auctions')

const selectedAuction = ref<AuctionItem | null>(null)
const bidRecords = ref<BidRecord[]>([])
const bidsDialogVisible = ref(false)
const editDialogVisible = ref(false)
const createDialogVisible = ref(false)

const auctionForm = ref({
  name: '',
  description: '',
  startingPrice: 0,
  minimumBid: 0,
  depositAmount: 0,
  startTime: '',
  endTime: '',
  image: ''
})

const filteredList = computed(() => {
  let list = [...auctionList.value]

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.name.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword)
    )
  }

  if (statusFilter.value !== 'all') {
    list = list.filter(item => item.status === statusFilter.value)
  }

  return list
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  total.value = filteredList.value.length
  return filteredList.value.slice(start, end)
})

const fetchAuctions = async () => {
  loading.value = true
  try {
    const res = await fetch('/api/merchant/auctions')
    const data = await res.json()
    auctionList.value = data.data || data || []
  } catch {
    ElMessage.error('获取拍卖列表失败')
    auctionList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleCreate = () => {
  auctionForm.value = {
    name: '',
    description: '',
    startingPrice: 0,
    minimumBid: 0,
    depositAmount: 0,
    startTime: '',
    endTime: '',
    image: ''
  }
  createDialogVisible.value = true
}

const handleEdit = (auction: AuctionItem) => {
  selectedAuction.value = auction
  auctionForm.value = {
    name: auction.name,
    description: auction.description,
    startingPrice: auction.startingPrice,
    minimumBid: auction.minimumBid,
    depositAmount: auction.depositAmount,
    startTime: auction.startTime,
    endTime: auction.endTime,
    image: auction.image
  }
  editDialogVisible.value = true
}

const handleDelete = async (auction: AuctionItem) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除拍卖商品"${auction.name}"吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await fetch(`/api/merchant/auctions/${auction.id}`, {
      method: 'DELETE'
    })
    ElMessage.success('删除成功')
    fetchAuctions()
  } catch {
    // 用户取消或删除失败
  }
}

const handleViewBids = async (auction: AuctionItem) => {
  selectedAuction.value = auction
  try {
    const res = await fetch(`/api/merchant/auctions/${auction.id}/bids`)
    const data = await res.json()
    bidRecords.value = data.data || data || []
    bidsDialogVisible.value = true
  } catch {
    ElMessage.error('获取出价记录失败')
  }
}

const handleConfirmAuction = async (auction: AuctionItem) => {
  try {
    await ElMessageBox.confirm(
      `确定要确认成交吗？赢家：${auction.winnerName || '未知'}`,
      '确认成交',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    )
    
    await fetch(`/api/merchant/auctions/${auction.id}/confirm`, {
      method: 'POST'
    })
    ElMessage.success('成交确认成功')
    fetchAuctions()
  } catch {
    // 用户取消或确认失败
  }
}

const handleSubmitCreate = async () => {
  try {
    await fetch('/api/merchant/auctions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(auctionForm.value)
    })
    ElMessage.success('创建成功')
    createDialogVisible.value = false
    fetchAuctions()
  } catch {
    ElMessage.error('创建失败')
  }
}

const handleSubmitEdit = async () => {
  if (!selectedAuction.value) return
  
  try {
    await fetch(`/api/merchant/auctions/${selectedAuction.value.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(auctionForm.value)
    })
    ElMessage.success('更新成功')
    editDialogVisible.value = false
    fetchAuctions()
  } catch {
    ElMessage.error('更新失败')
  }
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'info',
    active: 'success',
    ended: 'warning'
  }
  return types[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: '未开始',
    active: '拍卖中',
    ended: '已结束'
  }
  return labels[status] || status
}

const formatCurrency = (value: number) => {
  return `¥${value.toFixed(2)}`
}

const formatDateTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

const getMinStartTime = () => {
  const now = new Date()
  return now.toISOString().slice(0, 16)
}

onMounted(() => {
  fetchAuctions()
})
</script>

<template>
  <div class="auction-manage-page">
    <div class="page-header">
      <h1 class="page-title">拍卖管理</h1>
      <el-button type="primary" :icon="Plus" @click="handleCreate">
        发布拍卖
      </el-button>
    </div>

    <el-card class="filter-card">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="拍卖管理" name="auctions" />
      </el-tabs>

      <div class="filter-row">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索拍卖商品名称"
          clearable
          style="width: 300px"
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button :icon="Search" @click="handleSearch" />
          </template>
        </el-input>

        <el-select v-model="statusFilter" placeholder="拍卖状态" style="width: 150px; margin-left: 12px">
          <el-option label="全部状态" value="all" />
          <el-option label="未开始" value="pending" />
          <el-option label="拍卖中" value="active" />
          <el-option label="已结束" value="ended" />
        </el-select>
      </div>
    </el-card>

    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="paginatedList"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="商品图片" width="100">
          <template #default="{ row }">
            <el-image
              :src="row.image || 'https://placeholder.com/80x80'"
              fit="cover"
              style="width: 60px; height: 60px; border-radius: 4px"
            />
          </template>
        </el-table-column>
        <el-table-column prop="name" label="商品名称" min-width="200" />
        <el-table-column label="价格信息" width="200">
          <template #default="{ row }">
            <div class="price-info">
              <div>起拍：{{ formatCurrency(row.startingPrice) }}</div>
              <div v-if="row.currentPrice > 0">
                当前：{{ formatCurrency(row.currentPrice) }}
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="保证金" width="100">
          <template #default="{ row }">
            {{ formatCurrency(row.depositAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="bidCount" label="出价次数" width="100" />
        <el-table-column label="时间信息" width="200">
          <template #default="{ row }">
            <div class="time-info">
              <div><el-icon><Clock /></el-icon> 开始：{{ formatDateTime(row.startTime) }}</div>
              <div><el-icon><Clock /></el-icon> 结束：{{ formatDateTime(row.endTime) }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="Money"
              @click="handleViewBids(row)"
            >
              出价记录
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'ended' && row.winnerId"
              type="success"
              size="small"
              @click="handleConfirmAuction(row)"
            >
              确认成交
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="currentPage = 1"
        />
      </div>
    </el-card>

    <el-dialog v-model="bidsDialogVisible" title="出价记录" width="700px">
      <div v-if="selectedAuction" class="auction-summary">
        <h4>{{ selectedAuction.name }}</h4>
        <div class="summary-info">
          <span>当前价：{{ formatCurrency(selectedAuction.currentPrice) }}</span>
          <span>出价次数：{{ selectedAuction.bidCount }}</span>
          <span v-if="selectedAuction.winnerName">赢家：{{ selectedAuction.winnerName }}</span>
        </div>
      </div>

      <el-table v-if="bidRecords.length > 0" :data="bidRecords" style="width: 100%">
        <el-table-column prop="userName" label="出价人" width="150" />
        <el-table-column label="出价金额" width="150">
          <template #default="{ row }">
            <span class="bid-price">{{ formatCurrency(row.bidPrice) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="bidTime" label="出价时间">
          <template #default="{ row }">
            {{ formatDateTime(row.bidTime) }}
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-else description="暂无出价记录" />

      <template #footer>
        <el-button @click="bidsDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="createDialogVisible" title="发布拍卖" width="600px">
      <el-form
        :model="auctionForm"
        label-width="100px"
        label-position="top"
      >
        <el-form-item label="商品名称" required>
          <el-input
            v-model="auctionForm.name"
            placeholder="请输入商品名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="商品描述" required>
          <el-input
            v-model="auctionForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入商品描述"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="商品图片" required>
          <el-input
            v-model="auctionForm.image"
            placeholder="请输入图片 URL 或上传"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="起拍价格" required>
              <el-input-number
                v-model="auctionForm.startingPrice"
                :min="0"
                :precision="2"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="加价幅度" required>
              <el-input-number
                v-model="auctionForm.minimumBid"
                :min="1"
                :precision="2"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="保证金" required>
          <el-input-number
            v-model="auctionForm.depositAmount"
            :min="0"
            :precision="2"
            :step="10"
            style="width: 100%"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始时间" required>
              <el-date-picker
                v-model="auctionForm.startTime"
                type="datetime"
                placeholder="选择开始时间"
                :disabled-date="(time: Date) => time.getTime() < Date.now() - 86400000"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间" required>
              <el-date-picker
                v-model="auctionForm.endTime"
                type="datetime"
                placeholder="选择结束时间"
                :disabled-date="(time: Date) => time.getTime() < Date.now()"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-alert
          title="注意事项"
          description="请确保拍卖时间设置合理，拍卖开始后将无法修改。保证金用于防止恶意竞拍。"
          type="info"
          :closable="false"
          show-icon
        />
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitCreate">
          发布
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="editDialogVisible" title="编辑拍卖" width="600px">
      <el-form
        :model="auctionForm"
        label-width="100px"
        label-position="top"
      >
        <el-form-item label="商品名称" required>
          <el-input
            v-model="auctionForm.name"
            placeholder="请输入商品名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="商品描述" required>
          <el-input
            v-model="auctionForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入商品描述"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="商品图片" required>
          <el-input
            v-model="auctionForm.image"
            placeholder="请输入图片 URL 或上传"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="起拍价格" required>
              <el-input-number
                v-model="auctionForm.startingPrice"
                :min="0"
                :precision="2"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="加价幅度" required>
              <el-input-number
                v-model="auctionForm.minimumBid"
                :min="1"
                :precision="2"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="保证金" required>
          <el-input-number
            v-model="auctionForm.depositAmount"
            :min="0"
            :precision="2"
            :step="10"
            style="width: 100%"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始时间" required>
              <el-date-picker
                v-model="auctionForm.startTime"
                type="datetime"
                placeholder="选择开始时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间" required>
              <el-date-picker
                v-model="auctionForm.endTime"
                type="datetime"
                placeholder="选择结束时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitEdit">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.auction-manage-page {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-row {
  margin-top: 16px;
  display: flex;
  align-items: center;
}

.table-card {
  margin-bottom: 20px;
}

.price-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
}

.time-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: #909399;
}

.time-info .el-icon {
  margin-right: 4px;
  vertical-align: middle;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.auction-summary {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 16px;
}

.auction-summary h4 {
  margin: 0 0 12px 0;
  color: #303133;
}

.summary-info {
  display: flex;
  gap: 20px;
  color: #606266;
}

.bid-price {
  color: #f56c6c;
  font-weight: bold;
}

:deep(.el-dialog__body) {
  max-height: 600px;
  overflow-y: auto;
}
</style>
