<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElCard, ElTable, ElTableColumn, ElButton, ElTag, ElForm, ElFormItem, ElSelect, ElOption, ElDatePicker, ElMessage } from 'element-plus'
import { Download, Search, Refresh } from '@element-plus/icons-vue'

interface LedgerRecord {
  id: number
  productName: string
  changeType: 'in' | 'out' | 'adjust_in' | 'adjust_out' | 'transfer_in' | 'transfer_out'
  changeQuantity: number
  beforeStock: number
  afterStock: number
  warehouse: string
  operator: string
  createTime: string
  remark: string
}

const records = ref<LedgerRecord[]>([])
const queryParams = ref({
  productId: '',
  warehouse: 'all',
  changeType: 'all',
  startDate: '',
  endDate: ''
})

const warehouseOptions = [
  { label: '全部', value: 'all' },
  { label: '主仓库', value: 'main' },
  { label: '分仓库 A', value: 'sub_a' },
  { label: '分仓库 B', value: 'sub_b' }
]

const changeTypeMap: Record<string, any> = {
  in: { label: '入库', type: 'success' },
  out: { label: '出库', type: 'danger' },
  adjust_in: { label: '盘盈', type: 'warning' },
  adjust_out: { label: '盘亏', type: 'warning' },
  transfer_in: { label: '调入', type: 'primary' },
  transfer_out: { label: '调出', type: 'primary' }
}

const fetchRecords = async () => {
  records.value = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    productName: `商品名称${i + 1}`,
    changeType: ['in', 'out', 'adjust_in', 'adjust_out', 'transfer_in', 'transfer_out'][Math.floor(Math.random() * 6)] as any,
    changeQuantity: Math.floor(Math.random() * 100) + 1,
    beforeStock: Math.floor(Math.random() * 200) + 50,
    afterStock: 0,
    warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    operator: `操作员${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
    createTime: new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000).toISOString(),
    remark: '备注说明'
  })).map(item => ({
    ...item,
    afterStock: item.changeType.includes('in') || item.changeType === 'transfer_in' 
      ? item.beforeStock + item.changeQuantity 
      : item.beforeStock - item.changeQuantity
  }))
}

const handleSearch = () => {
  ElMessage.success('搜索成功')
  fetchRecords()
}

const handleReset = () => {
  queryParams.value = {
    productId: '',
    warehouse: 'all',
    changeType: 'all',
    startDate: '',
    endDate: ''
  }
  fetchRecords()
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchRecords()
})
</script>

<template>
  <div class="inventory-ledger">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="page-title">库存台账</span>
          <el-button :icon="Download" @click="handleExport">导出</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="queryParams" class="search-form">
        <el-form-item label="商品">
          <el-select v-model="queryParams.productId" placeholder="请选择商品" style="width: 200px" clearable>
            <el-option label="商品 A" value="a" />
            <el-option label="商品 B" value="b" />
            <el-option label="商品 C" value="c" />
          </el-select>
        </el-form-item>

        <el-form-item label="仓库">
          <el-select v-model="queryParams.warehouse" style="width: 150px" clearable>
            <el-option label="全部" value="all" />
            <el-option
              v-for="item in warehouseOptions.filter(i => i.value !== 'all')"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="变动类型">
          <el-select v-model="queryParams.changeType" style="width: 150px" clearable>
            <el-option label="全部" value="all" />
            <el-option
              v-for="item in Object.entries(changeTypeMap)"
              :key="item[0]"
              :label="item[1].label"
              :value="item[0]"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="日期范围">
          <el-date-picker
            v-model="queryParams.startDate"
            type="date"
            placeholder="开始日期"
            style="width: 150px"
          />
          <span style="margin: 0 8px">至</span>
          <el-date-picker
            v-model="queryParams.endDate"
            type="date"
            placeholder="结束日期"
            style="width: 150px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="records" v-loading="false" style="width: 100%">
        <el-table-column prop="productName" label="商品名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="warehouse" label="仓库" width="120" />
        <el-table-column label="变动类型" width="120">
          <template #default="{ row }">
            <el-tag :type="changeTypeMap[row.changeType].type" size="small">
              {{ changeTypeMap[row.changeType].label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="变动数量" width="120">
          <template #default="{ row }">
            <span :class="row.changeType.includes('in') || row.changeType === 'transfer_in' ? 'positive' : 'negative'">
              {{ row.changeType.includes('in') || row.changeType === 'transfer_in' ? '+' : '-' }}{{ row.changeQuantity }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="变动前库存" width="120">
          <template #default="{ row }">
            {{ row.beforeStock }}
          </template>
        </el-table-column>
        <el-table-column label="变动后库存" width="120">
          <template #default="{ row }">
            <span class="after-stock">{{ row.afterStock }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column prop="createTime" label="操作时间" width="160" />
        <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.inventory-ledger {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.search-form {
  margin-bottom: 16px;
}

.positive {
  color: #67c23a;
  font-weight: 600;
}

.negative {
  color: #f56c6c;
  font-weight: 600;
}

.after-stock {
  font-weight: 600;
  color: #303133;
}
</style>
