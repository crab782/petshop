<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  getExceptionList,
  handleException,
  batchHandleExceptions,
  exportExceptions,
  type ExceptionRecord,
  type ExceptionQueryParams,
  type ExceptionStatus,
  type ExceptionLevel,
  type ExceptionType
} from '@/api/admin/exception-management'

const router = useRouter()
const loading = ref(false)
const exceptionList = ref<ExceptionRecord[]>([])
const total = ref(0)
const searchFormRef = ref<FormInstance>()
const batchLoading = ref(false)

// 搜索表单
const searchForm = reactive<ExceptionQueryParams>({
  page: 1,
  pageSize: 20,
  type: undefined,
  level: undefined,
  status: undefined,
  module: undefined,
  keyword: undefined,
  startDate: undefined,
  endDate: undefined,
  orderBy: 'occurredAt',
  order: 'desc'
})

// 异常类型选项
const exceptionTypeOptions = [
  { value: 'system', label: '系统异常', type: 'danger' },
  { value: 'business', label: '业务异常', type: 'warning' },
  { value: 'data', label: '数据异常', type: 'info' },
  { value: 'security', label: '安全异常', type: 'danger' },
  { value: 'performance', label: '性能异常', type: 'warning' },
  { value: 'other', label: '其他异常', type: 'info' }
]

// 异常级别选项
const exceptionLevelOptions = [
  { value: 'critical', label: '严重', type: 'danger' },
  { value: 'major', label: '主要', type: 'warning' },
  { value: 'minor', label: '次要', type: 'info' },
  { value: 'warning', label: '警告', type: 'warning' },
  { value: 'info', label: '提示', type: 'info' }
]

// 异常状态选项
const exceptionStatusOptions = [
  { value: 'pending', label: '待处理', type: 'warning' },
  { value: 'processing', label: '处理中', type: 'primary' },
  { value: 'resolved', label: '已解决', type: 'success' },
  { value: 'ignored', label: '已忽略', type: 'info' },
  { value: 'escalated', label: '已升级', type: 'danger' }
]

// 表格选中项
const selectedExceptions = ref<number[]>([])

// 获取异常列表
const fetchExceptionList = async () => {
  loading.value = true
  try {
    const data = await getExceptionList(searchForm)
    exceptionList.value = data
    total.value = data.length
  } catch (error) {
    ElMessage.error('获取异常列表失败')
    console.error('Error fetching exception list:', error)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  searchForm.page = 1
  fetchExceptionList()
}

// 重置搜索
const handleReset = () => {
  searchFormRef.value?.resetFields()
  searchForm.page = 1
  fetchExceptionList()
}

// 查看详情
const handleViewDetail = (row: ExceptionRecord) => {
  router.push(`/admin/exceptions/${row.id}`)
}

// 处理异常
const handleProcess = async (row: ExceptionRecord) => {
  try {
    await ElMessageBox.prompt('请输入处理说明', '处理异常', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputType: 'textarea',
      inputPlaceholder: '请输入详细的处理过程和结果...'
    }).then(async ({ value }) => {
      await handleException(row.id, {
        action: 'process',
        comment: value
      })
      ElMessage.success('处理成功')
      fetchExceptionList()
    })
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('处理失败')
    }
  }
}

// 解决异常
const handleResolve = async (row: ExceptionRecord) => {
  try {
    await ElMessageBox.prompt('请输入解决方案', '解决异常', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputType: 'textarea',
      inputPlaceholder: '请输入解决方案和预防措施...'
    }).then(async ({ value }) => {
      await handleException(row.id, {
        action: 'resolve',
        comment: value
      })
      ElMessage.success('解决成功')
      fetchExceptionList()
    })
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('解决失败')
    }
  }
}

// 忽略异常
const handleIgnore = async (row: ExceptionRecord) => {
  try {
    await ElMessageBox.prompt('请输入忽略原因', '忽略异常', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputType: 'textarea',
      inputPlaceholder: '请说明忽略此异常的原因...'
    }).then(async ({ value }) => {
      await handleException(row.id, {
        action: 'ignore',
        comment: value
      })
      ElMessage.success('忽略成功')
      fetchExceptionList()
    })
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('忽略失败')
    }
  }
}

// 批量处理
const handleBatchProcess = async () => {
  if (selectedExceptions.value.length === 0) {
    ElMessage.warning('请至少选择一条记录')
    return
  }

  try {
    batchLoading.value = true
    await ElMessageBox.prompt('请输入处理说明', '批量处理异常', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputType: 'textarea',
      inputPlaceholder: '请输入批量处理说明...'
    }).then(async ({ value }) => {
      await batchHandleExceptions(selectedExceptions.value, 'process', { comment: value })
      ElMessage.success(`批量处理成功 ${selectedExceptions.value.length} 条记录`)
      selectedExceptions.value = []
      fetchExceptionList()
    })
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量处理失败')
    }
  } finally {
    batchLoading.value = false
  }
}

// 导出数据
const handleExport = async () => {
  try {
    const data = await exportExceptions(searchForm)
    const blob = new Blob([data], { type: 'application/vnd.ms-excel' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `异常数据_${new Date().toISOString().split('T')[0]}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

// 获取级别标签类型
const getLevelTagType = (level: ExceptionLevel) => {
  const option = exceptionLevelOptions.find((opt) => opt.value === level)
  return option?.type || 'info'
}

// 获取状态标签类型
const getStatusTagType = (status: ExceptionStatus) => {
  const option = exceptionStatusOptions.find((opt) => opt.value === status)
  return option?.type || 'info'
}

// 获取类型标签类型
const getTypeTagType = (type: ExceptionType) => {
  const option = exceptionTypeOptions.find((opt) => opt.value === type)
  return option?.type || 'info'
}

// 格式化日期
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchExceptionList()
})
</script>

<template>
  <div class="exception-list-page">
    <el-card shadow="hover" class="search-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">异常搜索</span>
        </div>
      </template>

      <el-form ref="searchFormRef" :model="searchForm" :inline="true">
        <el-form-item label="关键字" prop="keyword">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索标题、描述、错误码"
            clearable
            style="width: 240px"
          />
        </el-form-item>

        <el-form-item label="异常类型" prop="type">
          <el-select v-model="searchForm.type" placeholder="全部" clearable style="width: 150px">
            <el-option
              v-for="opt in exceptionTypeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="异常级别" prop="level">
          <el-select v-model="searchForm.level" placeholder="全部" clearable style="width: 120px">
            <el-option
              v-for="opt in exceptionLevelOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option
              v-for="opt in exceptionStatusOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="模块" prop="module">
          <el-input v-model="searchForm.module" placeholder="模块名称" clearable style="width: 150px" />
        </el-form-item>

        <el-form-item label="发生时间" prop="startDate">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 160px"
          />
        </el-form-item>

        <el-form-item label="至" prop="endDate">
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 160px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <i class="fa fa-search"></i>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <i class="fa fa-redo"></i>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="list-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">异常列表</span>
          <div class="header-actions">
            <el-button
              type="primary"
              :loading="batchLoading"
              @click="handleBatchProcess"
              :disabled="selectedExceptions.length === 0"
            >
              <i class="fa fa-bolt"></i>
              批量处理
            </el-button>
            <el-button type="success" @click="handleExport">
              <i class="fa fa-download"></i>
              导出
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="exceptionList"
        style="width: 100%"
        @selection-change="(val: any[]) => (selectedExceptions = val.map((item) => item.id))"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="异常类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)" size="small">
              {{ exceptionTypeOptions.find((opt) => opt.value === row.type)?.label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="级别" width="80">
          <template #default="{ row }">
            <el-tag :type="getLevelTagType(row.level)" size="small">
              {{ exceptionLevelOptions.find((opt) => opt.value === row.level)?.label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ exceptionStatusOptions.find((opt) => opt.value === row.status)?.label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="module" label="模块" width="120" show-overflow-tooltip />
        <el-table-column prop="errorCode" label="错误码" width="120" />
        <el-table-column label="发生时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.occurredAt) }}
          </template>
        </el-table-column>
        <el-table-column label="处理人" width="120">
          <template #default="{ row }">
            {{ row.assignedToName || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button
              v-if="row.status !== 'resolved'"
              type="success"
              link
              size="small"
              @click="handleProcess(row)"
            >
              处理
            </el-button>
            <el-button
              v-if="row.status !== 'resolved'"
              type="primary"
              link
              size="small"
              @click="handleResolve(row)"
            >
              解决
            </el-button>
            <el-button
              v-if="row.status !== 'resolved' && row.status !== 'ignored'"
              type="info"
              link
              size="small"
              @click="handleIgnore(row)"
            >
              忽略
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="searchForm.page"
          v-model:page-size="searchForm.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchExceptionList"
          @current-change="fetchExceptionList"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.exception-list-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.search-card,
.list-card {
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
}
</style>
