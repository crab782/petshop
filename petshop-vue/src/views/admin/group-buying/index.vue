<script setup lang="ts">
defineOptions({
  name: 'GroupBuying'
})

import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getGroupBuyingActivities,
  createGroupBuyingActivity,
  updateGroupBuyingActivity,
  deleteGroupBuyingActivity,
  startGroupBuying,
  endGroupBuying,
  getGroupOrders,
  type GroupBuyingActivity,
  type GroupOrder
} from '@/api/platform-operations'
import {
  Search,
  Refresh,
  Plus,
  Edit,
  Delete,
  VideoPlay,
  VideoPause,
  View
} from '@element-plus/icons-vue'

const loading = ref(false)
const activityList = ref<GroupBuyingActivity[]>([])
const selectedActivities = ref<GroupBuyingActivity[]>([])

const searchForm = ref({
  keyword: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const orderDialogVisible = ref(false)
const dialogTitle = computed(() => isEdit.value ? '编辑活动' : '创建活动')
const isEdit = ref(false)

const activityForm = ref<Partial<GroupBuyingActivity>>({
  title: '',
  description: '',
  productId: undefined,
  serviceName: '',
  groupSize: 3,
  groupPrice: 0,
  originalPrice: 0,
  startDate: '',
  endDate: '',
  status: 'pending'
})

const groupOrders = ref<GroupOrder[]>([])

const statusMap: Record<string, { label: string; type: string }> = {
  pending: { label: '未开始', type: 'info' },
  active: { label: '进行中', type: 'success' },
  completed: { label: '已完成', type: 'warning' },
  cancelled: { label: '已取消', type: 'danger' }
}

const filteredActivities = computed(() => {
  let result = [...activityList.value]

  if (searchForm.value.keyword) {
    const query = searchForm.value.keyword.toLowerCase()
    result = result.filter(activity =>
      activity.title.toLowerCase().includes(query) ||
      (activity.description && activity.description.toLowerCase().includes(query))
    )
  }

  if (searchForm.value.status) {
    result = result.filter(activity => activity.status === searchForm.value.status)
  }

  pagination.value.total = result.length
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return result.slice(start, end)
})

const fetchActivities = async () => {
  loading.value = true
  try {
    const response = await getGroupBuyingActivities({
      page: pagination.value.current,
      size: pagination.value.pageSize,
      status: searchForm.value.status
    })
    if (response.code === 200 && response.data) {
      activityList.value = Array.isArray(response.data) ? response.data : []
    }
  } catch (error) {
    ElMessage.error('获取活动列表失败')
    console.error('Error fetching activities:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchActivities()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    status: ''
  }
  pagination.value.current = 1
  fetchActivities()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  fetchActivities()
}

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  fetchActivities()
}

const handleAdd = () => {
  isEdit.value = false
  activityForm.value = {
    title: '',
    description: '',
    groupSize: 3,
    groupPrice: 0,
    originalPrice: 0,
    startDate: '',
    endDate: '',
    status: 'pending'
  }
  dialogVisible.value = true
}

const handleEdit = (row: GroupBuyingActivity) => {
  isEdit.value = true
  activityForm.value = { ...row }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    if (isEdit.value && activityForm.value.id) {
      await updateGroupBuyingActivity(activityForm.value.id, activityForm.value)
      ElMessage.success('更新成功')
    } else {
      await createGroupBuyingActivity(activityForm.value)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchActivities()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
    console.error('Error submitting activity:', error)
  }
}

const handleDelete = async (row: GroupBuyingActivity) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除活动"${row.title}"吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    if (row.id) {
      await deleteGroupBuyingActivity(row.id)
      ElMessage.success('删除成功')
      fetchActivities()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting activity:', error)
    }
  }
}

const handleStart = async (row: GroupBuyingActivity) => {
  try {
    await ElMessageBox.confirm(
      `确定要开始活动"${row.title}"吗？`,
      '开始确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    if (row.id) {
      await startGroupBuying(row.id)
      ElMessage.success('活动已开始')
      fetchActivities()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error starting activity:', error)
    }
  }
}

const handleEnd = async (row: GroupBuyingActivity) => {
  try {
    await ElMessageBox.confirm(
      `确定要结束活动"${row.title}"吗？`,
      '结束确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    if (row.id) {
      await endGroupBuying(row.id)
      ElMessage.success('活动已结束')
      fetchActivities()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error ending activity:', error)
    }
  }
}

const handleViewOrders = async (row: GroupBuyingActivity) => {
  try {
    if (row.id) {
      const response = await getGroupOrders(row.id)
      if (response.code === 200 && response.data) {
        groupOrders.value = Array.isArray(response.data) ? response.data : []
        orderDialogVisible.value = true
      }
    }
  } catch (error) {
    ElMessage.error('获取订单列表失败')
    console.error('Error fetching orders:', error)
  }
}

onMounted(() => {
  fetchActivities()
})
</script>

<template>
  <div class="group-buying-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>营销运营</el-breadcrumb-item>
      <el-breadcrumb-item>拼团活动</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="filter-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入活动名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择"
            clearable
            style="width: 120px"
          >
            <el-option label="全部" value="" />
            <el-option label="未开始" value="pending" />
            <el-option label="进行中" value="active" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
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
      <div class="table-header">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 创建活动
        </el-button>
      </div>

      <el-table
        :data="filteredActivities"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="活动名称" min-width="200" />
        <el-table-column prop="groupSize" label="拼团人数" width="100" />
        <el-table-column label="拼团价格" width="120">
          <template #default="{ row }">
            <span class="price">¥{{ row.groupPrice?.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="原价" width="120">
          <template #default="{ row }">
            <span class="original-price">¥{{ row.originalPrice?.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="startDate" label="开始时间" width="160" />
        <el-table-column prop="endDate" label="结束时间" width="160" />
        <el-table-column prop="participationCount" label="参与人数" width="100" />
        <el-table-column prop="successfulGroups" label="成团数" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type || 'info'" size="small">
              {{ statusMap[row.status]?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="320" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              :icon="VideoPlay"
              @click="handleStart(row)"
            >
              开始
            </el-button>
            <el-button
              v-if="row.status === 'active'"
              type="warning"
              size="small"
              :icon="VideoPause"
              @click="handleEnd(row)"
            >
              结束
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewOrders(row)"
            >
              订单
            </el-button>
            <el-button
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

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form
        :model="activityForm"
        label-width="100px"
        :rules="{
          title: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
          groupSize: [{ required: true, message: '请输入拼团人数', trigger: 'blur' }],
          groupPrice: [{ required: true, message: '请输入拼团价格', trigger: 'blur' }],
          originalPrice: [{ required: true, message: '请输入原价', trigger: 'blur' }],
          startDate: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
          endDate: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
        }"
      >
        <el-form-item label="活动名称" prop="title">
          <el-input v-model="activityForm.title" placeholder="请输入活动名称" />
        </el-form-item>
        <el-form-item label="活动描述" prop="description">
          <el-input
            v-model="activityForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入活动描述"
          />
        </el-form-item>
        <el-form-item label="商品 ID" prop="productId">
          <el-input-number
            v-model="activityForm.productId"
            :min="0"
            style="width: 100%"
            placeholder="关联商品 ID"
          />
        </el-form-item>
        <el-form-item label="服务名称" prop="serviceName">
          <el-input v-model="activityForm.serviceName" placeholder="关联服务名称" />
        </el-form-item>
        <el-form-item label="拼团人数" prop="groupSize">
          <el-input-number
            v-model="activityForm.groupSize"
            :min="2"
            :max="10"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="拼团价格" prop="groupPrice">
          <el-input-number
            v-model="activityForm.groupPrice"
            :min="0"
            :precision="2"
            :step="0.1"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="原价" prop="originalPrice">
          <el-input-number
            v-model="activityForm.originalPrice"
            :min="0"
            :precision="2"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="开始时间" prop="startDate">
          <el-date-picker
            v-model="activityForm.startDate"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endDate">
          <el-date-picker
            v-model="activityForm.endDate"
            type="datetime"
            placeholder="选择结束时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="orderDialogVisible" title="拼团订单" width="800px">
      <el-table :data="groupOrders" stripe>
        <el-table-column prop="id" label="订单 ID" width="100" />
        <el-table-column prop="activityId" label="活动 ID" width="100" />
        <el-table-column prop="userId" label="用户 ID" width="100" />
        <el-table-column prop="groupId" label="团 ID" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'success' ? 'success' : 'info'" size="small">
              {{ row.status === 'success' ? '成功' : row.status === 'pending' ? '待成团' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="paidAt" label="支付时间" width="180" />
        <el-table-column prop="createdAt" label="创建时间" width="180" />
      </el-table>
      <template #footer>
        <el-button @click="orderDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.group-buying-page {
  padding: 0;
}

.filter-card {
  margin-top: 20px;
}

.table-card {
  margin-top: 20px;
}

.table-header {
  margin-bottom: 16px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.price {
  color: #f56c6c;
  font-weight: 500;
}

.original-price {
  color: #909399;
  text-decoration: line-through;
}
</style>
