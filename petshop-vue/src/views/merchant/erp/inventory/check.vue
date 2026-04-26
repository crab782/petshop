<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElCard, ElTable, ElTableColumn, ElButton, ElDialog, ElForm, ElFormItem, ElSelect, ElOption, ElDatePicker, ElTag, ElMessage, ElSteps, ElStep, Empty, Icon } from 'element-plus'
import { Plus, Search, Refresh, View, Check, Download } from '@element-plus/icons-vue'
import { useAsync } from '@/composables/useAsync'

interface CheckTask {
  id: string
  warehouse: string
  checkDate: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  operator: string
  totalItems: number
  completedItems: number
}

const tasks = ref<CheckTask[]>([])
const createDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const selectedTask = ref<CheckTask | null>(null)

const createForm = ref({
  warehouse: '',
  checkScope: 'all',
  operators: [] as string[]
})

const { loading, execute } = useAsync<{ content: CheckTask[] }>(
  () => Promise.resolve({
    content: Array.from({ length: 10 }, (_, i) => ({
      id: `CP${new Date().getFullYear()}${String(i + 1).padStart(4, '0')}`,
      warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
      checkDate: new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000).toISOString().split('T')[0],
      status: ['pending', 'in_progress', 'completed', 'cancelled'][Math.floor(Math.random() * 4)] as any,
      operator: `操作员${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
      totalItems: Math.floor(Math.random() * 100) + 20,
      completedItems: Math.floor(Math.random() * 80) + 10
    }))
  })
)

const statusMap: Record<string, any> = {
  pending: { label: '待开始', type: 'info' },
  in_progress: { label: '进行中', type: 'warning' },
  completed: { label: '已完成', type: 'success' },
  cancelled: { label: '已取消', type: 'danger' }
}

const fetchTasks = async () => {
  const result = await execute()
  if (result) {
    tasks.value = result.content
  }
}

const handleCreate = () => {
  createDialogVisible.value = true
}

const handleViewDetail = (row: CheckTask) => {
  selectedTask.value = row
  detailDialogVisible.value = true
}

const handleSubmitCreate = async () => {
  ElMessage.success('盘点任务创建成功')
  createDialogVisible.value = false
  fetchTasks()
}

const handleExecute = (row: CheckTask) => {
  ElMessage.info('进入盘点执行页面')
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchTasks()
})
</script>

<template>
  <div class="inventory-check">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="page-title">库存盘点</span>
          <el-button type="primary" :icon="Plus" @click="handleCreate">创建盘点任务</el-button>
        </div>
      </template>

      <el-table :data="tasks" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="盘点单号" width="180" />
        <el-table-column prop="warehouse" label="仓库" width="120" />
        <el-table-column prop="checkDate" label="盘点日期" width="120" />
        <el-table-column prop="operator" label="操作人" width="120" />
        <el-table-column label="盘点进度" width="200">
          <template #default="{ row }">
            <div class="progress-info">
              <span>{{ row.completedItems }} / {{ row.totalItems }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status].type">
              {{ statusMap[row.status].label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'in_progress'"
              type="primary"
              size="small"
              @click="handleExecute(row)"
            >
              执行盘点
            </el-button>
            <el-button
              type="info"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="createDialogVisible" title="创建盘点任务" width="600px">
      <el-form :model="createForm" label-width="120px">
        <el-form-item label="盘点仓库" required>
          <el-select v-model="createForm.warehouse" placeholder="请选择仓库" style="width: 100%">
            <el-option label="主仓库" value="main" />
            <el-option label="分仓库 A" value="sub_a" />
            <el-option label="分仓库 B" value="sub_b" />
          </el-select>
        </el-form-item>
        <el-form-item label="盘点范围" required>
          <el-select v-model="createForm.checkScope" placeholder="请选择盘点范围" style="width: 100%">
            <el-option label="全部商品" value="all" />
            <el-option label="指定分类" value="category" />
            <el-option label="指定商品" value="product" />
          </el-select>
        </el-form-item>
        <el-form-item label="盘点人员" required>
          <el-select
            v-model="createForm.operators"
            multiple
            placeholder="请选择盘点人员"
            style="width: 100%"
          >
            <el-option label="张三" value="zhangsan" />
            <el-option label="李四" value="lisi" />
            <el-option label="王五" value="wangwu" />
          </el-select>
        </el-form-item>
        <el-form-item label="盘点日期" required>
          <el-date-picker
            v-model="createForm.checkScope"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitCreate">创建</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="盘点任务详情" width="800px">
      <el-descriptions :column="2" border v-if="selectedTask">
        <el-descriptions-item label="盘点单号">{{ selectedTask.id }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ selectedTask.warehouse }}</el-descriptions-item>
        <el-descriptions-item label="盘点日期">{{ selectedTask.checkDate }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ selectedTask.operator }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusMap[selectedTask.status].type">
            {{ statusMap[selectedTask.status].label }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="盘点进度">
          {{ selectedTask.completedItems }} / {{ selectedTask.totalItems }}
        </el-descriptions-item>
      </el-descriptions>
      <el-divider>盘点明细</el-divider>
      <el-table :data="[]" empty-text="暂无盘点明细">
        <el-table-column prop="productName" label="商品名称" />
        <el-table-column prop="systemStock" label="系统库存" />
        <el-table-column prop="actualStock" label="实际库存" />
        <el-table-column label="差异">
          <template #default="{ row }">
            <span :class="row.diff > 0 ? 'positive' : row.diff < 0 ? 'negative' : ''">
              {{ row.diff > 0 ? '+' : '' }}{{ row.diff }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<style scoped>
.inventory-check {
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

.progress-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.positive {
  color: #67c23a;
  font-weight: 600;
}

.negative {
  color: #f56c6c;
  font-weight: 600;
}
</style>
