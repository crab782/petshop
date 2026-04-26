<template>
  <div class="supplier-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>供应商管理</span>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <el-statistic title="总供应商数" :value="statistics.total">
            <template #prefix>
              <el-icon><Shop /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="活跃供应商" :value="statistics.active">
            <template #prefix>
              <el-icon class="text-success"><CircleCheck /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="不活跃供应商" :value="statistics.inactive">
            <template #prefix>
              <el-icon class="text-warning"><Warning /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="黑名单供应商" :value="statistics.blacklisted">
            <template #prefix>
              <el-icon class="text-danger"><CircleClose /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>

      <!-- 搜索栏 -->
      <el-form :model="searchForm" :inline="true" class="mb-4">
        <el-form-item label="供应商名称">
          <el-input v-model="searchForm.name" placeholder="请输入供应商名称" clearable />
        </el-form-item>
        <el-form-item label="供应商类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
            <el-option label="商品供应商" value="product" />
            <el-option label="服务供应商" value="service" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待审核" value="pending" />
            <el-option label="活跃" value="active" />
            <el-option label="不活跃" value="inactive" />
            <el-option label="黑名单" value="blacklisted" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetSearch">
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
      >
        <el-table-column prop="supplierName" label="供应商名称" min-width="180" />
        <el-table-column prop="supplierType" label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="row.supplierType === 'product' ? 'success' : 'primary'">
              {{ row.supplierType === 'product' ? '商品' : '服务' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="level" label="等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelType(row.level)">
              {{ getLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rating" label="评分" width="100" sortable>
          <template #default="{ row }">
            <el-rate v-model="row.rating" disabled show-score text-color="#ff9900" />
          </template>
        </el-table-column>
        <el-table-column prop="contactPerson" label="联系人" width="120" />
        <el-table-column prop="contactPhone" label="联系电话" width="150" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleView(row)">
              查看
            </el-button>
            <el-button link type="primary" size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button
              v-if="row.status !== 'blacklisted'"
              link
              type="danger"
              size="small"
              @click="handleBlacklist(row)"
            >
              加入黑名单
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
    <el-dialog v-model="dialogVisible" title="供应商详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="供应商名称">{{ currentSupplier.supplierName }}</el-descriptions-item>
        <el-descriptions-item label="供应商类型">
          {{ currentSupplier.supplierType === 'product' ? '商品供应商' : '服务供应商' }}
        </el-descriptions-item>
        <el-descriptions-item label="联系人">{{ currentSupplier.contactPerson }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentSupplier.contactPhone }}</el-descriptions-item>
        <el-descriptions-item label="联系邮箱">{{ currentSupplier.contactEmail }}</el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">{{ currentSupplier.address }}</el-descriptions-item>
        <el-descriptions-item label="等级">
          <el-tag :type="getLevelType(currentSupplier.level)">
            {{ getLevelText(currentSupplier.level) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="评分">
          <el-rate v-model="currentSupplier.rating" disabled />
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentSupplier.status)">
            {{ getStatusText(currentSupplier.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="资质" :span="2">
          {{ currentSupplier.qualification || '暂无' }}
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { Shop, CircleCheck, Warning, CircleClose, Search, Refresh } from '@element-plus/icons-vue'
import { getSupplierList, updateSupplier, blacklistSupplier } from '@/api/erp/supplier'

// 统计
const statistics = ref({
  total: 0,
  active: 0,
  inactive: 0,
  blacklisted: 0
})

// 搜索表单
const searchForm = reactive({
  name: '',
  type: '',
  status: ''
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
const currentSupplier = ref<any>({})

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const res = await getSupplierList({
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    })
    tableData.value = res.data.list
    pagination.total = res.data.total
    
    // 更新统计
    statistics.value = res.data.statistics || {
      total: 0,
      active: 0,
      inactive: 0,
      blacklisted: 0
    }
  } catch (error) {
    ElMessage.error('加载失败')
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
const resetSearch = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

// 查看
const handleView = (row: any) => {
  currentSupplier.value = { ...row }
  dialogVisible.value = true
}

// 编辑
const handleEdit = async (row: any) => {
  // TODO: 实现编辑逻辑
  ElMessage.info('编辑功能开发中')
}

// 加入黑名单
const handleBlacklist = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要将该供应商加入黑名单吗？', '提示', {
      type: 'warning'
    })
    await blacklistSupplier(row.id)
    ElMessage.success('操作成功')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

// 获取等级类型
const getLevelType = (level: string) => {
  const types: any = {
    normal: 'info',
    quality: 'success',
    gold: 'warning',
    diamond: 'danger'
  }
  return types[level] || 'info'
}

// 获取等级文本
const getLevelText = (level: string) => {
  const texts: any = {
    normal: '普通',
    quality: '优质',
    gold: '金牌',
    diamond: '钻石'
  }
  return texts[level] || level
}

// 获取状态类型
const getStatusType = (status: string) => {
  const types: any = {
    pending: 'warning',
    active: 'success',
    inactive: 'info',
    blacklisted: 'danger'
  }
  return types[status] || 'info'
}

// 获取状态文本
const getStatusText = (status: string) => {
  const texts: any = {
    pending: '待审核',
    active: '活跃',
    inactive: '不活跃',
    blacklisted: '黑名单'
  }
  return texts[status] || status
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.supplier-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mb-4 {
  margin-bottom: 16px;
}

.mt-4 {
  margin-top: 16px;
}

.text-success {
  color: #67c23a;
}

.text-warning {
  color: #e6a23c;
}

.text-danger {
  color: #f56c6c;
}
</style>
