<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElCard, ElTable, ElTableColumn, ElButton, ElTag, ElDialog, ElForm, ElFormItem, ElSelect, ElOption, ElDatePicker, ElInput, ElMessage, ElPagination } from 'element-plus'
import { Plus, Download, View } from '@element-plus/icons-vue'
import { usePagination } from '@/composables/usePagination'

interface InRecord {
  id: string
  warehouse: string
  supplier: string
  inType: 'purchase' | 'return' | 'transfer_in' | 'other'
  totalAmount: number
  operator: string
  createTime: string
  status: 'pending' | 'completed' | 'cancelled'
}

const records = ref<InRecord[]>([])
const createDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const selectedRecord = ref<InRecord | null>(null)

const createForm = ref({
  warehouse: '',
  supplier: '',
  inType: 'purchase',
  products: [] as Array<{ name: string; quantity: number; price: number }>
})

const pagination = usePagination(1, 10)

const inTypeMap: Record<string, any> = {
  purchase: { label: '采购入库', type: 'success' },
  return: { label: '退货入库', type: 'warning' },
  transfer_in: { label: '调拨入库', type: 'primary' },
  other: { label: '其他入库', type: 'info' }
}

const statusMap: Record<string, any> = {
  pending: { label: '待入库', type: 'warning' },
  completed: { label: '已完成', type: 'success' },
  cancelled: { label: '已取消', type: 'danger' }
}

const fetchRecords = async () => {
  records.value = Array.from({ length: 10 }, (_, i) => ({
    id: `RK${new Date().getFullYear()}${String(i + 1).padStart(4, '0')}`,
    warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    supplier: `供应商${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
    inType: ['purchase', 'return', 'transfer_in', 'other'][Math.floor(Math.random() * 4)] as any,
    totalAmount: Math.floor(Math.random() * 10000) + 100,
    operator: `操作员${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
    createTime: new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000).toISOString().split('T')[0],
    status: ['pending', 'completed', 'cancelled'][Math.floor(Math.random() * 3)] as any
  }))
  pagination.setTotal(50)
}

const handleCreate = () => {
  createDialogVisible.value = true
}

const handleViewDetail = (row: InRecord) => {
  selectedRecord.value = row
  detailDialogVisible.value = true
}

const handleSubmitCreate = () => {
  ElMessage.success('入库单创建成功')
  createDialogVisible.value = false
  fetchRecords()
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

const formatCurrency = (value: number) => {
  return `¥${value.toFixed(2)}`
}

onMounted(() => {
  fetchRecords()
})
</script>

<template>
  <div class="inventory-in-record">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="page-title">入库记录</span>
          <div class="header-actions">
            <el-button :icon="Download" @click="handleExport">导出</el-button>
            <el-button type="primary" :icon="Plus" @click="handleCreate">创建入库单</el-button>
          </div>
        </div>
      </template>

      <el-table :data="records" v-loading="false" style="width: 100%">
        <el-table-column prop="id" label="入库单号" width="180" />
        <el-table-column prop="warehouse" label="仓库" width="120" />
        <el-table-column prop="supplier" label="供应商" width="150" />
        <el-table-column label="入库类型" width="120">
          <template #default="{ row }">
            <el-tag :type="inTypeMap[row.inType].type">
              {{ inTypeMap[row.inType].label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="总金额" width="120">
          <template #default="{ row }">
            <span class="amount">{{ formatCurrency(row.totalAmount) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column prop="createTime" label="创建时间" width="120" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status].type">
              {{ statusMap[row.status].label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="View" @click="handleViewDetail(row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page.value"
          v-model:page-size="pagination.pageSize.value"
          :page-sizes="[10, 20, 50]"
          :total="pagination.total.value"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>

    <el-dialog v-model="createDialogVisible" title="创建入库单" width="700px">
      <el-form :model="createForm" label-width="120px">
        <el-form-item label="入库仓库" required>
          <el-select v-model="createForm.warehouse" placeholder="请选择仓库" style="width: 100%">
            <el-option label="主仓库" value="main" />
            <el-option label="分仓库 A" value="sub_a" />
            <el-option label="分仓库 B" value="sub_b" />
          </el-select>
        </el-form-item>
        <el-form-item label="入库类型" required>
          <el-select v-model="createForm.inType" placeholder="请选择入库类型" style="width: 100%">
            <el-option label="采购入库" value="purchase" />
            <el-option label="退货入库" value="return" />
            <el-option label="调拨入库" value="transfer_in" />
            <el-option label="其他入库" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="供应商" v-if="createForm.inType === 'purchase'">
          <el-select v-model="createForm.supplier" placeholder="请选择供应商" style="width: 100%">
            <el-option label="供应商 A" value="a" />
            <el-option label="供应商 B" value="b" />
            <el-option label="供应商 C" value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="入库商品" required>
          <el-table :data="createForm.products" style="width: 100%">
            <el-table-column prop="name" label="商品名称" />
            <el-table-column label="数量" width="120">
              <template #default="{ row }">
                <el-input-number v-model="row.quantity" :min="1" style="width: 100px" />
              </template>
            </el-table-column>
            <el-table-column label="单价" width="120">
              <template #default="{ row }">
                <el-input-number v-model="row.price" :min="0" :precision="2" style="width: 100px" />
              </template>
            </el-table-column>
          </el-table>
          <el-button type="primary" size="small" style="margin-top: 10px">添加商品</el-button>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitCreate">提交</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="入库单详情" width="800px">
      <el-descriptions :column="2" border v-if="selectedRecord">
        <el-descriptions-item label="入库单号">{{ selectedRecord.id }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ selectedRecord.warehouse }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ selectedRecord.supplier }}</el-descriptions-item>
        <el-descriptions-item label="入库类型">
          <el-tag :type="inTypeMap[selectedRecord.inType].type" size="small">
            {{ inTypeMap[selectedRecord.inType].label }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="总金额">{{ formatCurrency(selectedRecord.totalAmount) }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ selectedRecord.operator }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ selectedRecord.createTime }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusMap[selectedRecord.status].type" size="small">
            {{ statusMap[selectedRecord.status].label }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <el-divider>入库商品明细</el-divider>
      <el-table :data="[]" empty-text="暂无商品明细">
        <el-table-column prop="productName" label="商品名称" />
        <el-table-column prop="quantity" label="数量" />
        <el-table-column prop="price" label="单价" />
        <el-table-column prop="totalPrice" label="小计" />
      </el-table>
    </el-dialog>
  </div>
</template>

<style scoped>
.inventory-in-record {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.amount {
  color: #f56c6c;
  font-weight: 600;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
