<script setup lang="ts">
defineOptions({
  name: 'FlashSale'
})

import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getFlashSales,
  createFlashSale,
  updateFlashSale,
  deleteFlashSale,
  startFlashSale,
  endFlashSale,
  getFlashOrders,
  type FlashSale,
  type FlashOrder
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
const flashSaleList = ref<FlashSale[]>([])
const selectedFlashSales = ref<FlashSale[]>([])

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

const flashSaleForm = ref<Partial<FlashSale>>({
  title: '',
  description: '',
  productId: undefined,
  serviceName: '',
  flashPrice: 0,
  originalPrice: 0,
  stock: 100,
  soldCount: 0,
  startDate: '',
  endDate: '',
  status: 'pending'
})

const flashOrders = ref<FlashOrder[]>([])

const statusMap: Record<string, { label: string; type: string }> = {
  pending: { label: '未开始', type: 'info' },
  active: { label: '进行中', type: 'success' },
  completed: { label: '已完成', type: 'warning' },
  cancelled: { label: '已取消', type: 'danger' }
}

const filteredFlashSales = computed(() => {
  let result = [...flashSaleList.value]

  if (searchForm.value.keyword) {
    const query = searchForm.value.keyword.toLowerCase()
    result = result.filter(sale =>
      sale.title.toLowerCase().includes(query) ||
      (sale.description && sale.description.toLowerCase().includes(query))
    )
  }

  if (searchForm.value.status) {
    result = result.filter(sale => sale.status === searchForm.value.status)
  }

  pagination.value.total = result.length
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return result.slice(start, end)
})

const fetchFlashSales = async () => {
  loading.value = true
  try {
    const response = await getFlashSales({
      page: pagination.value.current,
      size: pagination.value.pageSize,
      status: searchForm.value.status
    })
    if (response.code === 200 && response.data) {
      flashSaleList.value = Array.isArray(response.data) ? response.data : []
    }
  } catch (error) {
    ElMessage.error('获取秒杀活动列表失败')
    console.error('Error fetching flash sales:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchFlashSales()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    status: ''
  }
  pagination.value.current = 1
  fetchFlashSales()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  fetchFlashSales()
}

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  fetchFlashSales()
}

const handleAdd = () => {
  isEdit.value = false
  flashSaleForm.value = {
    title: '',
    description: '',
    flashPrice: 0,
    originalPrice: 0,
    stock: 100,
    soldCount: 0,
    startDate: '',
    endDate: '',
    status: 'pending'
  }
  dialogVisible.value = true
}

const handleEdit = (row: FlashSale) => {
  isEdit.value = true
  flashSaleForm.value = { ...row }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    if (isEdit.value && flashSaleForm.value.id) {
      await updateFlashSale(flashSaleForm.value.id, flashSaleForm.value)
      ElMessage.success('更新成功')
    } else {
      await createFlashSale(flashSaleForm.value)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchFlashSales()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
    console.error('Error submitting flash sale:', error)
  }
}

const handleDelete = async (row: FlashSale) => {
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
      await deleteFlashSale(row.id)
      ElMessage.success('删除成功')
      fetchFlashSales()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting flash sale:', error)
    }
  }
}

const handleStart = async (row: FlashSale) => {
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
      await startFlashSale(row.id)
      ElMessage.success('活动已开始')
      fetchFlashSales()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error starting flash sale:', error)
    }
  }
}

const handleEnd = async (row: FlashSale) => {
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
      await endFlashSale(row.id)
      ElMessage.success('活动已结束')
      fetchFlashSales()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error ending flash sale:', error)
    }
  }
}

const handleViewOrders = async (row: FlashSale) => {
  try {
    if (row.id) {
      const response = await getFlashOrders(row.id)
      if (response.code === 200 && response.data) {
        flashOrders.value = Array.isArray(response.data) ? response.data : []
        orderDialogVisible.value = true
      }
    }
  } catch (error) {
    ElMessage.error('获取订单列表失败')
    console.error('Error fetching orders:', error)
  }
}

onMounted(() => {
  fetchFlashSales()
})
</script>

<template>
  <div class="flash-sale-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>营销运营</el-breadcrumb-item>
      <el-breadcrumb-item>秒杀活动</el-breadcrumb-item>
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
        :data="filteredFlashSales"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="活动名称" min-width="200" />
        <el-table-column label="秒杀价格" width="120">
          <template #default="{ row }">
            <span class="price">¥{{ row.flashPrice?.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="原价" width="120">
          <template #default="{ row }">
            <span class="original-price">¥{{ row.originalPrice?.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="100" />
        <el-table-column prop="soldCount" label="已售" width="100" />
        <el-table-column prop="startDate" label="开始时间" width="160" />
        <el-table-column prop="endDate" label="结束时间" width="160" />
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
        :model="flashSaleForm"
        label-width="100px"
        :rules="{
          title: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
          flashPrice: [{ required: true, message: '请输入秒杀价格', trigger: 'blur' }],
          originalPrice: [{ required: true, message: '请输入原价', trigger: 'blur' }],
          stock: [{ required: true, message: '请输入库存数量', trigger: 'blur' }],
          startDate: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
          endDate: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
        }"
      >
        <el-form-item label="活动名称" prop="title">
          <el-input v-model="flashSaleForm.title" placeholder="请输入活动名称" />
        </el-form-item>
        <el-form-item label="活动描述" prop="description">
          <el-input
            v-model="flashSaleForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入活动描述"
          />
        </el-form-item>
        <el-form-item label="商品 ID" prop="productId">
          <el-input-number
            v-model="flashSaleForm.productId"
            :min="0"
            style="width: 100%"
            placeholder="关联商品 ID"
          />
        </el-form-item>
        <el-form-item label="服务名称" prop="serviceName">
          <el-input v-model="flashSaleForm.serviceName" placeholder="关联服务名称" />
        </el-form-item>
        <el-form-item label="秒杀价格" prop="flashPrice">
          <el-input-number
            v-model="flashSaleForm.flashPrice"
            :min="0"
            :precision="2"
            :step="0.1"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="原价" prop="originalPrice">
          <el-input-number
            v-model="flashSaleForm.originalPrice"
            :min="0"
            :precision="2"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="库存数量" prop="stock">
          <el-input-number
            v-model="flashSaleForm.stock"
            :min="0"
            :max="10000"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="开始时间" prop="startDate">
          <el-date-picker
            v-model="flashSaleForm.startDate"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endDate">
          <el-date-picker
            v-model="flashSaleForm.endDate"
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

    <el-dialog v-model="orderDialogVisible" title="秒杀订单" width="800px">
      <el-table :data="flashOrders" stripe>
        <el-table-column prop="id" label="订单 ID" width="100" />
        <el-table-column prop="flashSaleId" label="活动 ID" width="100" />
        <el-table-column prop="userId" label="用户 ID" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'paid' ? 'success' : 'info'" size="small">
              {{ row.status === 'paid' ? '已支付' : row.status === 'pending' ? '待支付' : row.status === 'completed' ? '已完成' : '已取消' }}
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
.flash-sale-page {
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
