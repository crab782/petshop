<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getGroupBuyingActivities,
  getFlashSales,
  createGroupBuyingActivity,
  updateGroupBuyingActivity,
  deleteGroupBuyingActivity,
  startGroupBuying,
  endGroupBuying,
  createFlashSale,
  updateFlashSale,
  deleteFlashSale,
  startFlashSale,
  endFlashSale,
  type GroupBuyingActivity,
  type FlashSale
} from '@/api/platform-operations'
import type { PaginationResponse } from '@/types/api'

interface Activity {
  id: number
  type: 'group' | 'flash'
  title: string
  description?: string
  productId?: number
  serviceName?: string
  groupSize?: number
  groupPrice?: number
  flashPrice?: number
  originalPrice: number
  stock?: number
  soldCount?: number
  participationCount?: number
  successfulGroups?: number
  startDate: string
  endDate: string
  status: 'pending' | 'active' | 'completed' | 'cancelled'
  createdAt: string
  updatedAt: string
}

const loading = ref(false)
const dialogVisible = ref(false)
const statsDialogVisible = ref(false)
const currentActivity = ref<Partial<Activity>>({})
const currentStats = ref<any>(null)

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const activityList = ref<Activity[]>([])
const activityType = ref<'group' | 'flash'>('group')

const rules = {
  title: [{ required: true, message: '请输入活动标题', trigger: 'blur' }],
  originalPrice: [{ required: true, message: '请输入原价', trigger: 'blur' }],
  groupPrice: [{ required: true, message: '请输入拼团价格', trigger: 'blur' }],
  flashPrice: [{ required: true, message: '请输入秒杀价格', trigger: 'blur' }],
  groupSize: [{ required: true, message: '请输入成团人数', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入库存数量', trigger: 'blur' }],
  startDate: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

const fetchActivities = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      status: searchForm.status || undefined
    }
    
    let response
    if (activityType.value === 'group') {
      response = await getGroupBuyingActivities(params)
      if (response.data && response.data.data) {
        const data = response.data.data as any
        activityList.value = (data.data || []).map((item: GroupBuyingActivity) => ({
          id: item.id,
          type: 'group',
          title: item.title,
          description: item.description,
          productId: item.productId,
          serviceName: item.serviceName,
          groupSize: item.groupSize,
          groupPrice: item.groupPrice,
          originalPrice: item.originalPrice,
          participationCount: item.participationCount,
          successfulGroups: item.successfulGroups,
          startDate: item.startDate,
          endDate: item.endDate,
          status: item.status,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt
        }))
        pagination.total = data.total || 0
      }
    } else {
      response = await getFlashSales(params)
      if (response.data && response.data.data) {
        const data = response.data.data as any
        activityList.value = (data.data || []).map((item: FlashSale) => ({
          id: item.id,
          type: 'flash',
          title: item.title,
          description: item.description,
          productId: item.productId,
          serviceName: item.serviceName,
          flashPrice: item.flashPrice,
          originalPrice: item.originalPrice,
          stock: item.stock,
          soldCount: item.soldCount,
          startDate: item.startDate,
          endDate: item.endDate,
          status: item.status,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt
        }))
        pagination.total = data.total || 0
      }
    }
  } catch (error) {
    ElMessage.error('获取活动列表失败')
    console.error('Error fetching activities:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchActivities()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  pagination.page = 1
  fetchActivities()
}

const handleAdd = () => {
  currentActivity.value = {
    type: activityType.value,
    status: 'pending'
  }
  dialogVisible.value = true
}

const handleEdit = (row: Activity) => {
  currentActivity.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = async (row: Activity) => {
  try {
    await ElMessageBox.confirm('确定要删除该活动吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    if (row.type === 'group') {
      await deleteGroupBuyingActivity(row.id)
    } else {
      await deleteFlashSale(row.id)
    }
    
    ElMessage.success('删除成功')
    fetchActivities()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleSubmit = async () => {
  try {
    const data: any = {
      title: currentActivity.value.title,
      description: currentActivity.value.description,
      originalPrice: Number(currentActivity.value.originalPrice),
      startDate: currentActivity.value.startDate,
      endDate: currentActivity.value.endDate,
      status: currentActivity.value.status
    }
    
    if (activityType.value === 'group') {
      data.groupSize = Number(currentActivity.value.groupSize)
      data.groupPrice = Number(currentActivity.value.groupPrice)
      if (currentActivity.value.id) {
        await updateGroupBuyingActivity(currentActivity.value.id, data)
      } else {
        await createGroupBuyingActivity(data)
      }
    } else {
      data.flashPrice = Number(currentActivity.value.flashPrice)
      data.stock = Number(currentActivity.value.stock || 0)
      if (currentActivity.value.id) {
        await updateFlashSale(currentActivity.value.id, data)
      } else {
        await createFlashSale(data)
      }
    }
    
    ElMessage.success('保存成功')
    dialogVisible.value = false
    fetchActivities()
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('Error saving activity:', error)
  }
}

const handleStart = async (row: Activity) => {
  try {
    await ElMessageBox.confirm('确定要启动该活动吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })
    
    if (row.type === 'group') {
      await startGroupBuying(row.id)
    } else {
      await startFlashSale(row.id)
    }
    
    ElMessage.success('活动已启动')
    fetchActivities()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('启动失败')
    }
  }
}

const handleEnd = async (row: Activity) => {
  try {
    await ElMessageBox.confirm('确定要结束该活动吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })
    
    if (row.type === 'group') {
      await endGroupBuying(row.id)
    } else {
      await endFlashSale(row.id)
    }
    
    ElMessage.success('活动已结束')
    fetchActivities()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('结束失败')
    }
  }
}

const handleViewStats = async (row: Activity) => {
  currentStats.value = row
  statsDialogVisible.value = true
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchActivities()
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  pagination.page = 1
  fetchActivities()
}

const getStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'info',
    active: 'success',
    completed: '',
    cancelled: 'danger'
  }
  const textMap: Record<string, string> = {
    pending: '未开始',
    active: '进行中',
    completed: '已结束',
    cancelled: '已取消'
  }
  return {
    type: statusMap[status] || 'info',
    text: textMap[status] || status
  }
}

const switchActivityType = () => {
  activityType.value = activityType.value === 'group' ? 'flash' : 'group'
  pagination.page = 1
  fetchActivities()
}

onMounted(() => {
  fetchActivities()
})
</script>

<template>
  <div class="marketing-activity">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <span class="page-title">营销活动管理</span>
            <el-radio-group v-model="activityType" size="small" @change="switchActivityType">
              <el-radio-button label="group">拼团活动</el-radio-button>
              <el-radio-button label="flash">秒杀活动</el-radio-button>
            </el-radio-group>
          </div>
          <el-button type="primary" @click="handleAdd">
            <i class="fa fa-plus"></i> 创建活动
          </el-button>
        </div>
      </template>

      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="活动名称">
            <el-input
              v-model="searchForm.keyword"
              placeholder="请输入活动名称"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="活动状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 150px">
              <el-option label="未开始" value="pending" />
              <el-option label="进行中" value="active" />
              <el-option label="已结束" value="completed" />
              <el-option label="已取消" value="cancelled" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <i class="fa fa-search"></i> 搜索
            </el-button>
            <el-button @click="handleReset">
              <i class="fa fa-redo"></i> 重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="activity-table" v-loading="loading">
        <el-table :data="activityList" style="width: 100%">
          <el-table-column prop="id" label="活动 ID" width="80" />
          <el-table-column prop="title" label="活动名称" min-width="200" />
          
          <template v-if="activityType === 'group'">
            <el-table-column label="价格信息" width="200">
              <template #default="{ row }">
                <div>原价：¥{{ row.originalPrice }}</div>
                <div>拼团价：¥{{ row.groupPrice }}</div>
              </template>
            </el-table-column>
            <el-table-column label="成团信息" width="150">
              <template #default="{ row }">
                <div>{{ row.groupSize }}人团</div>
                <div>参与：{{ row.participationCount }}</div>
              </template>
            </el-table-column>
          </template>
          
          <template v-else>
            <el-table-column label="价格信息" width="200">
              <template #default="{ row }">
                <div>原价：¥{{ row.originalPrice }}</div>
                <div>秒杀价：¥{{ row.flashPrice }}</div>
              </template>
            </el-table-column>
            <el-table-column label="库存销量" width="150">
              <template #default="{ row }">
                <div>库存：{{ row.stock }}</div>
                <div>已售：{{ row.soldCount }}</div>
              </template>
            </el-table-column>
          </template>
          
          <el-table-column prop="startDate" label="开始时间" width="160">
            <template #default="{ row }">
              {{ new Date(row.startDate).toLocaleString('zh-CN') }}
            </template>
          </el-table-column>
          <el-table-column prop="endDate" label="结束时间" width="160">
            <template #default="{ row }">
              {{ new Date(row.endDate).toLocaleString('zh-CN') }}
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTag(row.status).type">
                {{ getStatusTag(row.status).text }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="280" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="row.status === 'pending'"
                type="success"
                size="small"
                link
                @click="handleStart(row)"
              >
                启动
              </el-button>
              <el-button
                v-if="row.status === 'active'"
                type="warning"
                size="small"
                link
                @click="handleEnd(row)"
              >
                结束
              </el-button>
              <el-button type="primary" size="small" link @click="handleEdit(row)">
                编辑
              </el-button>
              <el-button type="success" size="small" link @click="handleViewStats(row)">
                统计
              </el-button>
              <el-button type="danger" size="small" link @click="handleDelete(row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="pagination">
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
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="currentActivity.id ? '编辑活动' : '创建活动'"
      width="600px"
    >
      <el-form :model="currentActivity" :rules="rules" label-width="100px" ref="formRef">
        <el-form-item label="活动标题" prop="title">
          <el-input v-model="currentActivity.title" placeholder="请输入活动标题" />
        </el-form-item>
        <el-form-item label="活动描述" prop="description">
          <el-input
            v-model="currentActivity.description"
            type="textarea"
            :rows="3"
            placeholder="请输入活动描述"
          />
        </el-form-item>
        <el-form-item label="原价" prop="originalPrice">
          <el-input-number
            v-model="currentActivity.originalPrice"
            :min="0"
            :precision="2"
            style="width: 100%"
          />
        </el-form-item>
        
        <template v-if="activityType === 'group'">
          <el-form-item label="拼团价格" prop="groupPrice">
            <el-input-number
              v-model="currentActivity.groupPrice"
              :min="0"
              :precision="2"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="成团人数" prop="groupSize">
            <el-input-number
              v-model="currentActivity.groupSize"
              :min="2"
              style="width: 100%"
            />
          </el-form-item>
        </template>
        
        <template v-else>
          <el-form-item label="秒杀价格" prop="flashPrice">
            <el-input-number
              v-model="currentActivity.flashPrice"
              :min="0"
              :precision="2"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="库存数量" prop="stock">
            <el-input-number
              v-model="currentActivity.stock"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
        </template>
        
        <el-form-item label="开始时间" prop="startDate">
          <el-date-picker
            v-model="currentActivity.startDate"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endDate">
          <el-date-picker
            v-model="currentActivity.endDate"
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

    <el-dialog v-model="statsDialogVisible" title="活动效果统计" width="600px">
      <div v-if="currentStats" class="stats-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="活动名称">{{ currentStats.title }}</el-descriptions-item>
          <el-descriptions-item label="活动状态">
            <el-tag :type="getStatusTag(currentStats.status).type">
              {{ getStatusTag(currentStats.status).text }}
            </el-tag>
          </el-descriptions-item>
          
          <template v-if="activityType === 'group'">
            <el-descriptions-item label="参与人数">{{ currentStats.participationCount || 0 }}</el-descriptions-item>
            <el-descriptions-item label="成团数量">{{ currentStats.successfulGroups || 0 }}</el-descriptions-item>
            <el-descriptions-item label="拼团价格">¥{{ currentStats.groupPrice }}</el-descriptions-item>
            <el-descriptions-item label="成团人数">{{ currentStats.groupSize }}人</el-descriptions-item>
          </template>
          
          <template v-else>
            <el-descriptions-item label="库存数量">{{ currentStats.stock || 0 }}</el-descriptions-item>
            <el-descriptions-item label="已售数量">{{ currentStats.soldCount || 0 }}</el-descriptions-item>
            <el-descriptions-item label="秒杀价格">¥{{ currentStats.flashPrice }}</el-descriptions-item>
            <el-descriptions-item label="原价">¥{{ currentStats.originalPrice }}</el-descriptions-item>
          </template>
          
          <el-descriptions-item label="开始时间">
            {{ new Date(currentStats.startDate).toLocaleString('zh-CN') }}
          </el-descriptions-item>
          <el-descriptions-item label="结束时间">
            {{ new Date(currentStats.endDate).toLocaleString('zh-CN') }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <el-button @click="statsDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.marketing-activity {
  min-height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.search-form {
  margin-bottom: 20px;
}

.activity-table {
  margin-top: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.stats-content {
  padding: 10px 0;
}
</style>
