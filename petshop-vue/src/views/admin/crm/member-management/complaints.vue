<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useMemberStore } from '@/stores/member'
import type { MemberComplaint, ComplaintStats } from '@/api/admin/crm'
import { Search, Refresh, View, Edit, Check, Close } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const memberStore = useMemberStore()

const loading = ref(false)
const complaints = ref<MemberComplaint[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const searchQuery = ref('')
const selectedType = ref<string | null>(null)
const selectedStatus = ref<string | null>(null)
const selectedPriority = ref<string | null>(null)

const complaintStats = ref<ComplaintStats | null>(null)
const typeDistributionChart = ref<HTMLElement | null>(null)
const statusDistributionChart = ref<HTMLElement | null>(null)

const detailDialogVisible = ref(false)
const processDialogVisible = ref(false)
const currentComplaint = ref<MemberComplaint | null>(null)

const processForm = ref({
  status: 'processing' as 'pending' | 'processing' | 'resolved' | 'closed',
  response: '',
  satisfaction: 0
})

const statusMap: Record<string, { text: string; type: string }> = {
  pending: { text: '待处理', type: 'warning' },
  processing: { text: '处理中', type: 'primary' },
  resolved: { text: '已解决', type: 'success' },
  closed: { text: '已关闭', type: 'info' }
}

const priorityMap: Record<string, { text: string; type: string }> = {
  low: { text: '低', type: 'info' },
  medium: { text: '中', type: 'warning' },
  high: { text: '高', type: 'danger' },
  urgent: { text: '紧急', type: 'danger' }
}

const typeMap: Record<string, string> = {
  service: '服务问题',
  product: '商品问题',
  price: '价格问题',
  attitude: '态度问题',
  other: '其他'
}

const filteredComplaints = ref<MemberComplaint[]>([])

const handleSearch = () => {
  let result = complaints.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(complaint =>
      complaint.memberName.toLowerCase().includes(query) ||
      complaint.title.toLowerCase().includes(query) ||
      complaint.content.toLowerCase().includes(query)
    )
  }
  
  if (selectedType.value) {
    result = result.filter(complaint => complaint.type === selectedType.value)
  }
  
  if (selectedStatus.value) {
    result = result.filter(complaint => complaint.status === selectedStatus.value)
  }
  
  if (selectedPriority.value) {
    result = result.filter(complaint => complaint.priority === selectedPriority.value)
  }
  
  filteredComplaints.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  selectedType.value = null
  selectedStatus.value = null
  selectedPriority.value = null
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  handleSearch()
}

const handleViewDetail = (complaint: MemberComplaint) => {
  currentComplaint.value = complaint
  detailDialogVisible.value = true
}

const handleProcess = (complaint: MemberComplaint) => {
  currentComplaint.value = complaint
  processForm.value = {
    status: complaint.status,
    response: complaint.response || '',
    satisfaction: complaint.satisfaction || 0
  }
  processDialogVisible.value = true
}

const handleSubmitProcess = async () => {
  if (!currentComplaint.value) return
  
  try {
    await memberStore.updateComplaint(currentComplaint.value.id, {
      status: processForm.value.status,
      response: processForm.value.response
    })
    
    if (processForm.value.response) {
      await memberStore.recordComplaintResponse(currentComplaint.value.id, {
        response: processForm.value.response,
        satisfaction: processForm.value.satisfaction
      })
    }
    
    ElMessage.success('处理成功')
    processDialogVisible.value = false
    loadComplaints()
    loadComplaintStats()
  } catch (error) {
    ElMessage.error('处理失败')
    console.error('Error processing complaint:', error)
  }
}

const handleUpdateStatus = async (complaint: MemberComplaint, status: 'pending' | 'processing' | 'resolved' | 'closed') => {
  try {
    await ElMessageBox.confirm(
      `确定要将投诉状态更新为"${statusMap[status].text}"吗？`,
      '状态更新确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await memberStore.updateComplaintStatus(complaint.id, status)
    ElMessage.success('状态更新成功')
    loadComplaints()
    loadComplaintStats()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('状态更新失败')
      console.error('Error updating status:', error)
    }
  }
}

const initTypeDistributionChart = () => {
  if (!typeDistributionChart.value || !complaintStats.value) return
  
  const chart = echarts.init(typeDistributionChart.value)
  
  const option: EChartsOption = {
    title: {
      text: '投诉类型分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        type: 'pie',
        radius: '60%',
        data: complaintStats.value.typeDistribution.map(item => ({
          value: item.count,
          name: typeMap[item.type] || item.type
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  chart.setOption(option)
  
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

const initStatusDistributionChart = () => {
  if (!statusDistributionChart.value || !complaintStats.value) return
  
  const chart = echarts.init(statusDistributionChart.value)
  
  const option: EChartsOption = {
    title: {
      text: '投诉状态分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        type: 'pie',
        radius: '60%',
        data: complaintStats.value.statusDistribution.map(item => ({
          value: item.count,
          name: statusMap[item.status]?.text || item.status
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  chart.setOption(option)
  
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

const loadComplaints = async () => {
  loading.value = true
  try {
    const response = await memberStore.getComplaints({
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    })
    complaints.value = response.data?.data || []
    pagination.value.total = response.data?.total || 0
    handleSearch()
  } catch (error) {
    ElMessage.error('加载投诉列表失败')
    console.error('Error loading complaints:', error)
  } finally {
    loading.value = false
  }
}

const loadComplaintStats = async () => {
  try {
    const response = await memberStore.getComplaintStats()
    complaintStats.value = response.data?.data || null
    
    await nextTick()
    initTypeDistributionChart()
    initStatusDistributionChart()
  } catch (error) {
    console.error('加载投诉统计失败:', error)
  }
}

onMounted(() => {
  loadComplaints()
  loadComplaintStats()
})
</script>

<template>
  <div class="complaint-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>会员管理</el-breadcrumb-item>
      <el-breadcrumb-item>投诉处理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="stats-card" v-loading="loading">
      <template #header>
        <h2 class="card-title">投诉统计概览</h2>
      </template>

      <div class="stats-grid">
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ complaintStats?.totalComplaints || 0 }}</div>
            <div class="stat-label">总投诉数</div>
          </div>
        </el-card>
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ complaintStats?.pendingComplaints || 0 }}</div>
            <div class="stat-label">待处理</div>
          </div>
        </el-card>
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ complaintStats?.processingComplaints || 0 }}</div>
            <div class="stat-label">处理中</div>
          </div>
        </el-card>
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ complaintStats?.resolvedComplaints || 0 }}</div>
            <div class="stat-label">已解决</div>
          </div>
        </el-card>
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ complaintStats?.closedComplaints || 0 }}</div>
            <div class="stat-label">已关闭</div>
          </div>
        </el-card>
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ complaintStats?.avgSatisfaction?.toFixed(1) || 0 }}</div>
            <div class="stat-label">平均满意度</div>
          </div>
        </el-card>
      </div>

      <div class="charts-row">
        <div ref="typeDistributionChart" class="chart-container"></div>
        <div ref="statusDistributionChart" class="chart-container"></div>
      </div>
    </el-card>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入会员名或投诉内容"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="投诉类型">
          <el-select
            v-model="selectedType"
            placeholder="全部类型"
            clearable
            style="width: 150px"
            @change="handleSearch"
          >
            <el-option label="服务问题" value="service" />
            <el-option label="商品问题" value="product" />
            <el-option label="价格问题" value="price" />
            <el-option label="态度问题" value="attitude" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="selectedStatus"
            placeholder="全部状态"
            clearable
            style="width: 120px"
            @change="handleSearch"
          >
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已解决" value="resolved" />
            <el-option label="已关闭" value="closed" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select
            v-model="selectedPriority"
            placeholder="全部优先级"
            clearable
            style="width: 120px"
            @change="handleSearch"
          >
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="紧急" value="urgent" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="filteredComplaints.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="投诉 ID" width="80" />
        <el-table-column prop="memberName" label="会员名" min-width="120" />
        <el-table-column prop="memberPhone" label="手机号" width="130">
          <template #default="{ row }">
            {{ row.memberPhone || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="type" label="投诉类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">
              {{ typeMap[row.type] || row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="投诉标题" min-width="200" />
        <el-table-column prop="priority" label="优先级" width="80">
          <template #default="{ row }">
            <el-tag :type="priorityMap[row.priority]?.type" size="small">
              {{ priorityMap[row.priority]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type" size="small">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="handlerName" label="处理人" width="100">
          <template #default="{ row }">
            {{ row.handlerName || '未分配' }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="投诉时间" width="180" />
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              type="warning"
              size="small"
              :icon="Edit"
              @click="handleProcess(row)"
            >
              处理
            </el-button>
            <el-dropdown v-if="row.status !== 'closed'" size="small">
              <el-button size="small">
                更新状态<el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-if="row.status !== 'processing'"
                    @click="handleUpdateStatus(row, 'processing')"
                  >
                    处理中
                  </el-dropdown-item>
                  <el-dropdown-item
                    v-if="row.status !== 'resolved'"
                    @click="handleUpdateStatus(row, 'resolved')"
                  >
                    已解决
                  </el-dropdown-item>
                  <el-dropdown-item
                    v-if="row.status !== 'closed'"
                    @click="handleUpdateStatus(row, 'closed')"
                  >
                    已关闭
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <!-- 投诉详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="投诉详情"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-descriptions v-if="currentComplaint" :column="2" border>
        <el-descriptions-item label="投诉 ID">{{ currentComplaint.id }}</el-descriptions-item>
        <el-descriptions-item label="会员名">{{ currentComplaint.memberName }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ currentComplaint.memberPhone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="投诉类型">
          <el-tag size="small">
            {{ typeMap[currentComplaint.type] || currentComplaint.type }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="优先级">
          <el-tag :type="priorityMap[currentComplaint.priority]?.type" size="small">
            {{ priorityMap[currentComplaint.priority]?.text }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusMap[currentComplaint.status]?.type" size="small">
            {{ statusMap[currentComplaint.status]?.text }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="投诉标题" :span="2">{{ currentComplaint.title }}</el-descriptions-item>
        <el-descriptions-item label="投诉内容" :span="2">
          {{ currentComplaint.content }}
        </el-descriptions-item>
        <el-descriptions-item label="处理人">
          {{ currentComplaint.handlerName || '未分配' }}
        </el-descriptions-item>
        <el-descriptions-item label="投诉时间">{{ currentComplaint.createTime }}</el-descriptions-item>
        <el-descriptions-item label="处理回复" :span="2">
          {{ currentComplaint.response || '暂无回复' }}
        </el-descriptions-item>
        <el-descriptions-item label="满意度" v-if="currentComplaint.satisfaction">
          <el-rate v-model="currentComplaint.satisfaction" disabled />
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 处理投诉弹窗 -->
    <el-dialog
      v-model="processDialogVisible"
      title="处理投诉"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form v-if="currentComplaint" :model="processForm" label-width="100px">
        <el-alert
          :title="`投诉标题：${currentComplaint.title}`"
          type="info"
          :closable="false"
          style="margin-bottom: 20px"
        />
        <el-form-item label="处理状态">
          <el-select v-model="processForm.status" placeholder="请选择处理状态" style="width: 100%">
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已解决" value="resolved" />
            <el-option label="已关闭" value="closed" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理回复">
          <el-input
            v-model="processForm.response"
            type="textarea"
            :rows="4"
            placeholder="请输入处理回复内容"
          />
        </el-form-item>
        <el-form-item label="满意度评分">
          <el-rate v-model="processForm.satisfaction" :colors="['#99A9BF', '#F7BA2A', '#FF9900']" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="processDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitProcess">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.complaint-management {
  padding: 0;
}

.stats-card {
  margin-top: 20px;
}

.card-title {
  font-size: 18px;
  font-weight: bold;
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.stat-item {
  border-radius: 8px;
  overflow: hidden;
}

.stat-content {
  text-align: center;
  padding: 20px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #F56C6C;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.charts-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-top: 20px;
}

.chart-container {
  height: 300px;
  width: 100%;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 1200px) {
  .charts-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
