<template>
  <div class="transfer-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>库存调拨管理</span>
          <el-button type="primary" @click="handleCreate">
            <el-icon><Plus /></el-icon>
            创建调拨单
          </el-button>
        </div>
      </template>

      <!-- 表格 -->
      <el-table v-loading="loading" :data="tableData" border stripe style="width: 100%">
        <el-table-column prop="transferNo" label="调拨单号" width="180" />
        <el-table-column prop="fromWarehouse" label="调出仓库" width="150" />
        <el-table-column prop="toWarehouse" label="调入仓库" width="150" />
        <el-table-column prop="productName" label="商品名称" min-width="200" />
        <el-table-column prop="quantity" label="调拨数量" width="100" align="center" />
        <el-table-column prop="applyDate" label="申请日期" width="160" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'pending'" type="warning">待审核</el-tag>
            <el-tag v-else-if="row.status === 'approved'" type="success">已完成</el-tag>
            <el-tag v-else type="info">已取消</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">详情</el-button>
            <el-button v-if="row.status === 'pending'" link type="success" size="small" @click="handleApprove(row)">审核</el-button>
          </template>
        </el-table-column>
      </el-table>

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

    <el-dialog v-model="dialogVisible" title="库存调拨详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="调拨单号">{{ currentTransfer.transferNo }}</el-descriptions-item>
        <el-descriptions-item label="申请日期">{{ currentTransfer.applyDate }}</el-descriptions-item>
        <el-descriptions-item label="调出仓库">{{ currentTransfer.fromWarehouse }}</el-descriptions-item>
        <el-descriptions-item label="调入仓库">{{ currentTransfer.toWarehouse }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ currentTransfer.productName }}</el-descriptions-item>
        <el-descriptions-item label="调拨数量">{{ currentTransfer.quantity }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentTransfer.status === 'pending'" type="warning">待审核</el-tag>
          <el-tag v-else-if="currentTransfer.status === 'approved'" type="success">已完成</el-tag>
          <el-tag v-else type="info">已取消</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentTransfer.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getInventoryTransferList, approveTransfer } from '@/api/erp/inventory-transfer'

const searchForm = reactive({ transferNo: '', status: '', dateRange: [] })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentTransfer = ref({ transferNo: '', fromWarehouse: '', toWarehouse: '', productName: '', quantity: 0, applyDate: '', status: '', remark: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getInventoryTransferList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleApprove = async (row: any) => {
  try {
    const res = await approveTransfer({ id: row.id })
    if (res.code === 0) {
      ElMessage.success('审核成功')
      fetchData()
    }
  } catch (error) {
    ElMessage.error('审核失败')
  }
}

const handleCreate = () => { ElMessage.info('创建调拨单功能待实现') }
const handleViewDetail = (row: any) => { currentTransfer.value = { ...row }; dialogVisible.value = true }

onMounted(() => { fetchData() })
</script>

<style scoped>
.transfer-container { padding: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.mb-4 { margin-bottom: 16px; }
.mt-4 { margin-top: 16px; }
</style>
