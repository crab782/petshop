<template>
  <div class="purchase-order-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>采购订单管理</span>
          <el-button type="primary" @click="handleCreate">
            <el-icon><Plus /></el-icon>
            创建订单
          </el-button>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <el-statistic title="总采购订单数" :value="statistics.total">
            <template #prefix>
              <el-icon><ShoppingCart /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="待审核订单数" :value="statistics.pending">
            <template #prefix>
              <el-icon><Clock /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="本月采购金额" :value="statistics.monthAmount" :precision="2" prefix="¥">
            <template #prefix>
              <el-icon><Money /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="准时交付率" :value="statistics.onTimeRate" suffix="%">
            <template #prefix>
              <el-icon><CircleCheck /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>

      <!-- 搜索栏 -->
      <el-form :model="searchForm" :inline="true" class="mb-4">
        <el-form-item label="订单编号">
          <el-input v-model="searchForm.orderNo" placeholder="请输入订单编号" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="供应商">
          <el-input v-model="searchForm.supplierName" placeholder="请输入供应商名称" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 150px">
            <el-option label="待审核" value="pending" />
            <el-option label="审核通过" value="approved" />
            <el-option label="已驳回" value="rejected" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column prop="supplierName" label="供应商名称" width="200" />
        <el-table-column prop="productInfo" label="采购商品" min-width="200" show-overflow-tooltip />
        <el-table-column prop="totalAmount" label="订单金额" width="120" align="right">
          <template #default="{ row }">
            <span class="text-price">¥{{ row.totalAmount.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="orderDate" label="下单时间" width="160" />
        <el-table-column prop="expectedDeliveryDate" label="预计交付日期" width="160" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'pending'" type="warning">待审核</el-tag>
            <el-tag v-else-if="row.status === 'approved'" type="success">审核通过</el-tag>
            <el-tag v-else-if="row.status === 'rejected'" type="danger">已驳回</el-tag>
            <el-tag v-else-if="row.status === 'completed'" type="info">已完成</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              link
              type="success"
              size="small"
              @click="handleApprove(row)"
            >
              审核
            </el-button>
            <el-button
              v-if="row.status === 'approved'"
              link
              type="warning"
              size="small"
              @click="handleStockIn(row)"
            >
              入库
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchData"
        @current-change="fetchData"
        class="mt-4"
      />
    </el-card>

    <!-- 查看详情对话框 -->
    <el-dialog v-model="dialogVisible" title="采购订单详情" width="900px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单编号">{{ currentOrder.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentOrder.supplierName }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">
          <span class="text-price">¥{{ currentOrder.totalAmount.toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentOrder.status === 'pending'" type="warning">待审核</el-tag>
          <el-tag v-else-if="currentOrder.status === 'approved'" type="success">审核通过</el-tag>
          <el-tag v-else-if="currentOrder.status === 'rejected'" type="danger">已驳回</el-tag>
          <el-tag v-else-if="currentOrder.status === 'completed'" type="info">已完成</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ currentOrder.orderDate }}</el-descriptions-item>
        <el-descriptions-item label="预计交付日期">{{ currentOrder.expectedDeliveryDate }}</el-descriptions-item>
        <el-descriptions-item label="实际交付日期" :span="2">{{ currentOrder.actualDeliveryDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentOrder.remark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>采购商品列表</el-divider>
      <el-table :data="currentOrder.items" border style="margin-top: 10px">
        <el-table-column prop="productName" label="商品名称" />
        <el-table-column prop="specification" label="规格" width="150" />
        <el-table-column prop="quantity" label="数量" width="100" align="center" />
        <el-table-column prop="unitPrice" label="单价" width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.unitPrice.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="subtotal" label="小计" width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.subtotal.toFixed(2) }}
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog v-model="auditDialogVisible" title="采购订单审核" width="500px">
      <el-form :model="auditForm" label-width="80px">
        <el-form-item label="审核结果" required>
          <el-radio-group v-model="auditForm.approved">
            <el-radio :label="true">通过</el-radio>
            <el-radio :label="false">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核备注">
          <el-input
            v-model="auditForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入审核意见"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAudit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ShoppingCart,
  Clock,
  Money,
  CircleCheck,
  Search,
  Refresh,
  Plus
} from '@element-plus/icons-vue'
import { getPurchaseOrderList, approveOrder, stockInOrder, deleteOrder } from '@/api/erp/purchase'

// 统计
const statistics = ref({
  total: 0,
  pending: 0,
  monthAmount: 0,
  onTimeRate: 95.5
})

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  supplierName: '',
  status: '',
  dateRange: []
})

// 表格数据
const tableData = ref([])
const loading = ref(false)

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 对话框
const dialogVisible = ref(false)
const auditDialogVisible = ref(false)
const currentOrder = ref({
  orderNo: '',
  supplierName: '',
  totalAmount: 0,
  status: '',
  orderDate: '',
  expectedDeliveryDate: '',
  actualDeliveryDate: '',
  remark: '',
  items: []
})

// 审核表单
const auditForm = reactive({
  orderId: null,
  approved: true,
  remark: ''
})

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getPurchaseOrderList(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      // 更新统计数据
      statistics.value.total = res.data.total
      statistics.value.pending = res.data.records.filter((item: any) => item.status === 'pending').length
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

// 重置
const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.supplierName = ''
  searchForm.status = ''
  searchForm.dateRange = []
  handleSearch()
}

// 查看详情
const handleViewDetail = async (row: any) => {
  currentOrder.value = { ...row }
  dialogVisible.value = true
}

// 审核
const handleApprove = (row: any) => {
  auditForm.orderId = row.id
  auditForm.approved = true
  auditForm.remark = ''
  auditDialogVisible.value = true
}

// 提交审核
const submitAudit = async () => {
  try {
    const res = await approveOrder({
      id: auditForm.orderId,
      approved: auditForm.approved,
      remark: auditForm.remark
    })
    if (res.code === 0) {
      ElMessage.success('审核成功')
      auditDialogVisible.value = false
      fetchData()
    }
  } catch (error) {
    ElMessage.error('审核失败')
  }
}

// 入库
const handleStockIn = async (row: any) => {
  try {
    await ElMessageBox.confirm('确认对该订单进行入库操作吗？', '提示', {
      type: 'warning'
    })
    const res = await stockInOrder({ id: row.id })
    if (res.code === 0) {
      ElMessage.success('入库成功')
      fetchData()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('入库失败')
    }
  }
}

// 删除
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确认删除该订单吗？', '警告', {
      type: 'warning'
    })
    const res = await deleteOrder({ id: row.id })
    if (res.code === 0) {
      ElMessage.success('删除成功')
      fetchData()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 批量操作
const selectedRows = ref([])
const handleSelectionChange = (selection: any[]) => {
  selectedRows.value = selection
}

// 创建订单
const handleCreate = () => {
  ElMessage.info('创建订单功能待实现')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.purchase-order-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.text-price {
  color: #f56c6c;
  font-weight: bold;
}

.mb-4 {
  margin-bottom: 16px;
}

.mt-4 {
  margin-top: 16px;
}
</style>
