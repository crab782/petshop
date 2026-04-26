<template>
  <div class="warning-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>库存预警管理</span>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <el-statistic title="预警商品总数" :value="statistics.totalCount" value-style="color: #f56c6c">
            <template #prefix>
              <el-icon><Warning /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="严重预警" :value="statistics.severeCount" value-style="color: #f56c6c">
            <template #prefix>
              <el-icon><CircleClose /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="一般预警" :value="statistics.moderateCount" value-style="color: #e6a23c">
            <template #prefix>
              <el-icon><Warning /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="已处理" :value="statistics.processedCount">
            <template #prefix>
              <el-icon><CircleCheck /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>

      <!-- 表格 -->
      <el-table v-loading="loading" :data="tableData" border stripe style="width: 100%">
        <el-table-column prop="productCode" label="商品编码" width="150" />
        <el-table-column prop="productName" label="商品名称" min-width="200" />
        <el-table-column prop="warehouse" label="仓库" width="150" />
        <el-table-column prop="currentStock" label="当前库存" width="100" align="center" />
        <el-table-column prop="warningStock" label="预警库存" width="100" align="center" />
        <el-table-column prop="warningLevel" label="预警等级" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.warningLevel === 'severe'" type="danger">严重</el-tag>
            <el-tag v-else type="warning">一般</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warningDate" label="预警时间" width="160" />
        <el-table-column prop="status" label="处理状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'pending'" type="warning">待处理</el-tag>
            <el-tag v-else type="success">已处理</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">详情</el-button>
            <el-button v-if="row.status === 'pending'" link type="success" size="small" @click="handleProcess(row)">处理</el-button>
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

    <el-dialog v-model="dialogVisible" title="库存预警详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="商品编码">{{ currentWarning.productCode }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ currentWarning.productName }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ currentWarning.warehouse }}</el-descriptions-item>
        <el-descriptions-item label="预警等级">
          <el-tag v-if="currentWarning.warningLevel === 'severe'" type="danger">严重</el-tag>
          <el-tag v-else type="warning">一般</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="当前库存">{{ currentWarning.currentStock }}</el-descriptions-item>
        <el-descriptions-item label="预警库存">{{ currentWarning.warningStock }}</el-descriptions-item>
        <el-descriptions-item label="预警时间">{{ currentWarning.warningDate }}</el-descriptions-item>
        <el-descriptions-item label="处理状态">
          <el-tag v-if="currentWarning.status === 'pending'" type="warning">待处理</el-tag>
          <el-tag v-else type="success">已处理</el-tag>
        </el-descriptions-item>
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
import { Warning, CircleClose, CircleCheck } from '@element-plus/icons-vue'
import { getInventoryWarningList, processWarning } from '@/api/erp/inventory-warning'

const statistics = ref({ totalCount: 0, severeCount: 0, moderateCount: 0, processedCount: 0 })
const searchForm = reactive({ productName: '', warehouse: '', warningLevel: '', status: '' })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentWarning = ref({ productCode: '', productName: '', warehouse: '', currentStock: 0, warningStock: 0, warningLevel: '', warningDate: '', status: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getInventoryWarningList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.totalCount = res.data.total
      statistics.value.severeCount = res.data.records.filter((item: any) => item.warningLevel === 'severe').length
      statistics.value.processedCount = res.data.records.filter((item: any) => item.status === 'processed').length
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleProcess = async (row: any) => {
  try {
    const res = await processWarning({ id: row.id })
    if (res.code === 0) {
      ElMessage.success('处理成功')
      fetchData()
    }
  } catch (error) {
    ElMessage.error('处理失败')
  }
}

const handleViewDetail = (row: any) => { currentWarning.value = { ...row }; dialogVisible.value = true }

onMounted(() => { fetchData() })
</script>

<style scoped>
.warning-container { padding: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.mb-4 { margin-bottom: 16px; }
.mt-4 { margin-top: 16px; }
</style>
