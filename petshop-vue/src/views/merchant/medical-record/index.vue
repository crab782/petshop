<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElButton, ElTable, ElTableColumn, ElDialog, ElForm, ElFormItem, ElInput, ElMessage, ElMessageBox, ElPagination, ElSelect, ElOption, ElTag, ElDatePicker, ElImage } from 'element-plus'
import { Plus, Edit, Delete, Search, Refresh, View } from '@element-plus/icons-vue'
import { getMerchantMedicalRecords, deleteMerchantMedicalRecord, type MedicalRecord } from '@/api/merchant-medical'
import { usePagination } from '@/composables/usePagination'
import { useSearch } from '@/composables/useSearch'

const router = useRouter()

// 病历列表数据
const medicalRecords = ref<MedicalRecord[]>([])
const loading = ref(false)

// 搜索和筛选参数
const { keyword, debouncedKeyword, filters, setKeyword, setFilter, clearFilters } = useSearch(300)

// 日期范围筛选
const dateRange = ref<[Date, Date] | null>(null)

// 分页
const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

// 筛选后的病历列表
const filteredRecords = computed(() => {
  let result = [...medicalRecords.value]

  // 关键字搜索
  if (debouncedKeyword.value) {
    const searchLower = debouncedKeyword.value.toLowerCase()
    result = result.filter(r => 
      r.petName.toLowerCase().includes(searchLower) ||
      r.diagnosis.toLowerCase().includes(searchLower) ||
      (r.id.toString().includes(searchLower))
    )
  }

  // 日期范围筛选
  if (dateRange.value && dateRange.value.length === 2) {
    const [startDate, endDate] = dateRange.value
    result = result.filter(r => {
      const recordDate = new Date(r.visitDate)
      return recordDate >= startDate && recordDate <= endDate
    })
  }

  // 宠物筛选
  if (filters.value.petId && filters.value.petId !== 'all') {
    result = result.filter(r => r.petId === Number(filters.value.petId))
  }

  // 科室筛选
  if (filters.value.departmentId && filters.value.departmentId !== 'all') {
    result = result.filter(r => r.departmentId === Number(filters.value.departmentId))
  }

  // 状态筛选
  if (filters.value.status && filters.value.status !== 'all') {
    result = result.filter(r => r.status === filters.value.status)
  }

  return result
})

// 分页后的病历列表
const paginatedRecords = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredRecords.value.slice(start, end)
})

// 监听筛选结果变化，更新总数
watch(filteredRecords, (newVal) => {
  setTotal(newVal.length)
})

// 获取病历列表
const fetchMedicalRecords = async () => {
  loading.value = true
  try {
    const res = await getMerchantMedicalRecords()
    // request.ts拦截器已解包，res直接是数据数组
    medicalRecords.value = res || []
    setTotal(medicalRecords.value.length)
  } catch (error) {
    ElMessage.error('获取病历列表失败')
    console.error('获取病历列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 跳转到创建病历页面
const handleAdd = () => {
  router.push('/merchant/medical-record/edit')
}

// 跳转到编辑病历页面
const handleEdit = (row: MedicalRecord) => {
  router.push(`/merchant/medical-record/edit?id=${row.id}`)
}

// 跳转到详情页面
const handleViewDetail = (row: MedicalRecord) => {
  router.push(`/merchant/medical-record/detail?id=${row.id}`)
}

// 删除病历
const handleDelete = async (row: MedicalRecord) => {
  try {
    await ElMessageBox.confirm(`确定要删除病历"${row.petName} - ${row.diagnosis}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteMerchantMedicalRecord(row.id)
    ElMessage.success('删除成功')
    fetchMedicalRecords()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('删除失败:', error)
    }
  }
}

// 搜索
const handleSearch = () => {
  setPage(1)
}

// 重置筛选
const handleReset = () => {
  setKeyword('')
  dateRange.value = null
  clearFilters()
  setPage(1)
}

// 分页变化
const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

// 格式化日期
const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

// 格式化日期时间
const formatDateTime = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

// 状态标签类型
const getStatusTagType = (status: string) => {
  const tagTypeMap: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    'completed': 'success',
    'pending': 'warning',
    'cancelled': 'danger'
  }
  return tagTypeMap[status] || 'info'
}

// 状态文本
const getStatusText = (status: string) => {
  const statusTextMap: Record<string, string> = {
    'completed': '已完成',
    'pending': '待处理',
    'cancelled': '已取消'
  }
  return statusTextMap[status] || status
}

// 初始化
onMounted(() => {
  fetchMedicalRecords()
})
</script>

<template>
  <div class="medical-record-list">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">病历管理</h2>
      <div class="header-actions">
        <el-button type="primary" :icon="Plus" @click="handleAdd">新建病历</el-button>
      </div>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-form">
      <el-form :inline="true">
        <el-form-item label="关键字">
          <el-input 
            v-model="keyword" 
            placeholder="请输入病历编号、宠物名称或诊断" 
            clearable 
            style="width: 200px" 
          />
        </el-form-item>
        <el-form-item label="就诊日期">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select 
            :model-value="filters.status || 'all'" 
            style="width: 120px"
            @change="(val: string) => setFilter('status', val)"
          >
            <el-option label="全部" value="all" />
            <el-option label="待处理" value="pending" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 病历列表表格 -->
    <el-table 
      :data="paginatedRecords" 
      v-loading="loading" 
      style="width: 100%" 
    >
      <el-table-column prop="id" label="病历编号" width="100" />
      <el-table-column prop="petName" label="宠物名称" width="120" />
      <el-table-column prop="visitDate" label="就诊日期" width="120">
        <template #default="{ row }">
          {{ formatDate(row.visitDate) }}
        </template>
      </el-table-column>
      <el-table-column prop="departmentName" label="科室" width="120" />
      <el-table-column prop="diagnosis" label="诊断结果" min-width="200" show-overflow-tooltip />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="附件" width="80">
        <template #default="{ row }">
          <span v-if="row.attachments && row.attachments.length > 0">
            {{ row.attachments.length }}
          </span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link :icon="View" @click="handleViewDetail(row)">详情</el-button>
          <el-button type="primary" link :icon="Edit" @click="handleEdit(row)">编辑</el-button>
          <el-button type="danger" link :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </div>
  </div>
</template>

<style scoped>
.medical-record-list {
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

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
