<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { getMerchantTreatmentOrders } from '@/api/merchant-medical'
import { useAsync } from '@/composables'

const router = useRouter()

// 搜索表单
const searchForm = reactive({
  keyword: '',
  treatmentType: '',
  status: '',
  startDate: '',
  endDate: ''
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 获取诊疗列表
const {
  data: treatmentsData,
  loading: tableLoading,
  execute: fetchTreatments
} = useAsync<any>(async () => {
  const params: any = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: searchForm.keyword || undefined,
    treatmentType: searchForm.treatmentType || undefined,
    status: searchForm.status || undefined,
    startDate: searchForm.startDate || undefined,
    endDate: searchForm.endDate || undefined
  }
  const res = await getMerchantTreatmentOrders(params)
  pagination.total = res.total || 0
  return res.data || []
})

// 状态映射
const statusMap: Record<string, { text: string; type: string }> = {
  pending: { text: '待接诊', type: 'info' },
  in_progress: { text: '治疗中', type: 'warning' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'danger' }
}

// 查看详情
const handleView = (row: any) => {
  router.push(`/merchant/his/treatment/detail/${row.id}`)
}

// 编辑诊疗
const handleEdit = (row: any) => {
  router.push(`/merchant/his/treatment/edit/${row.id}`)
}

// 新建诊疗
const handleCreate = () => {
  router.push('/merchant/his/treatment/edit')
}

// 接诊
const handleAdmit = (row: any) => {
  ElMessageBox.confirm('确定要接诊该病例吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('接诊成功')
    fetchTreatments()
  }).catch(() => {})
}

// 完成诊疗
const handleComplete = (row: any) => {
  ElMessageBox.confirm('确定要完成该诊疗吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('完成诊疗')
    fetchTreatments()
  }).catch(() => {})
}

// 取消诊疗
const handleCancel = (row: any) => {
  ElMessageBox.confirm('确定要取消该诊疗吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('取消诊疗')
    fetchTreatments()
  }).catch(() => {})
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  fetchTreatments()
}

// 重置搜索
const handleReset = () => {
  searchForm.keyword = ''
  searchForm.treatmentType = ''
  searchForm.status = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  pagination.page = 1
  fetchTreatments()
}

// 分页变化
const handlePageChange = (page: number) => {
  pagination.page = page
  fetchTreatments()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchTreatments()
}

onMounted(() => {
  fetchTreatments()
})
</script>

<template>
  <div class="treatment-list">
    <div class="page-header">
      <h2 class="page-title">诊疗管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleCreate">新建诊疗</el-button>
      </div>
    </div>
    
    <!-- 搜索表单 -->
    <el-card class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键字">
          <el-input 
            v-model="searchForm.keyword" 
            placeholder="宠物名称/诊断"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="治疗类型">
          <el-select v-model="searchForm.treatmentType" placeholder="请选择" clearable style="width: 150px">
            <el-option label="内科治疗" value="internal" />
            <el-option label="外科治疗" value="surgical" />
            <el-option label="康复治疗" value="rehabilitation" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 120px">
            <el-option label="待接诊" value="pending" />
            <el-option label="治疗中" value="in_progress" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="至">
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 数据表格 -->
    <el-card class="table-container">
      <el-table 
        v-loading="tableLoading" 
        :data="treatmentsData" 
        style="width: 100%"
        border
      >
        <el-table-column prop="id" label="诊疗编号" width="100" />
        <el-table-column prop="petName" label="宠物名称" width="120" />
        <el-table-column prop="petType" label="类型" width="80" />
        <el-table-column prop="ownerName" label="主人" width="120" />
        <el-table-column prop="treatmentType" label="治疗类型" width="120">
          <template #default="{ row }">
            {{ row.treatmentType === 'internal' ? '内科治疗' : 
               row.treatmentType === 'surgical' ? '外科治疗' : 
               row.treatmentType === 'rehabilitation' ? '康复治疗' : '其他' }}
          </template>
        </el-table-column>
        <el-table-column prop="diagnosis" label="诊断" min-width="180" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="320" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="handleView(row)">查看</el-button>
            <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button 
              v-if="row.status === 'pending'"
              size="small" 
              type="success"
              @click="handleAdmit(row)"
            >
              接诊
            </el-button>
            <el-button 
              v-if="row.status === 'in_progress'"
              size="small" 
              type="success"
              @click="handleComplete(row)"
            >
              完成
            </el-button>
            <el-button 
              v-if="row.status !== 'completed' && row.status !== 'cancelled'"
              size="small" 
              type="danger"
              @click="handleCancel(row)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.treatment-list {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.search-form {
  background: #f5f7fa;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.table-container {
  border-radius: 8px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

:deep(.el-pagination) {
  padding: 10px 0;
}
</style>
