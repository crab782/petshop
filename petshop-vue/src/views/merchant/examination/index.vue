<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElMessage,
  ElMessageBox,
  ElPagination,
  ElCard,
  ElTag,
  ElEmpty,
  ElDatePicker,
  ElSelect,
  ElOption,
  ElInput,
  ElDialog,
  ElUpload,
  ElUploadFile
} from 'element-plus'
import { Plus, Search, Refresh, View, Upload as UploadIcon, Download } from '@element-plus/icons-vue'
import {
  getMerchantExaminations,
  updateExaminationStatus,
  deleteMerchantExamination,
  updateMerchantExamination,
  type Examination,
  type ExaminationQuery
} from '@/api/medical'
import { usePagination } from '@/composables/usePagination'

const router = useRouter()

const examinationList = ref<Examination[]>([])
const loading = ref(false)
const uploadDialogVisible = ref(false)
const currentExamination = ref<Examination | null>(null)
const uploading = ref(false)

const searchForm = ref<ExaminationQuery>({
  keyword: '',
  recordId: undefined,
  examinationType: '',
  status: '',
  startDate: '',
  endDate: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = usePagination(1, 10)

const fetchExaminations = async () => {
  loading.value = true
  try {
    const params = {
      page: page.value - 1,
      pageSize: pageSize.value,
      ...searchForm.value
    }
    const res = await getMerchantExaminations(params)
    // request.ts拦截器已解包，res直接是数据
    examinationList.value = res || []
    setTotal(prescriptionList.value.length)
  } catch (error) {
    console.error('获取检查列表失败:', error)
    ElMessage.error('获取检查列表失败，请稍后重试')
    examinationList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  setPage(1)
  fetchExaminations()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    recordId: undefined,
    examinationType: '',
    status: '',
    startDate: '',
    endDate: ''
  }
  resetPagination()
  fetchExaminations()
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const handleViewDetail = (row: Examination) => {
  router.push({ path: '/merchant/examination/edit', query: { id: row.id, view: 'true' } })
}

const handleEdit = (row: Examination) => {
  router.push({ path: '/merchant/examination/edit', query: { id: row.id } })
}

const handleAdd = () => {
  router.push('/merchant/examination/edit')
}

const handleStatusChange = async (row: Examination, status: string) => {
  try {
    await updateExaminationStatus(row.id, status)
    ElMessage.success('状态更新成功')
    fetchExaminations()
  } catch (error) {
    console.error('状态更新失败:', error)
    ElMessage.error('状态更新失败，请稍后重试')
  }
}

const handleDelete = async (row: Examination) => {
  try {
    await ElMessageBox.confirm(`确定要删除检查 #${row.id} 吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteMerchantExamination(row.id)
    ElMessage.success('删除成功')
    fetchExaminations()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败，请稍后重试')
    }
  }
}

const handleUploadReport = (row: Examination) => {
  currentExamination.value = row
  uploadDialogVisible.value = true
}

const handleUploadFile = async (file: ElUploadFile) => {
  if (!currentExamination.value) return

  uploading.value = true
  try {
    // 这里应该调用上传 API，暂时模拟
    const mockReportUrl = URL.createObjectURL(file.raw as File)

    await updateMerchantExamination(currentExamination.value.id, {
      reportUrl: mockReportUrl
    })

    ElMessage.success('上传成功')
    uploadDialogVisible.value = false
    fetchExaminations()
  } catch (error) {
    console.error('上传失败:', error)
    ElMessage.error('上传失败，请稍后重试')
  } finally {
    uploading.value = false
  }
}

const handleDownloadReport = (row: Examination) => {
  if (row.reportUrl) {
    window.open(row.reportUrl, '_blank')
  } else {
    ElMessage.warning('暂无报告文件')
  }
}

const getStatusTagType = (status: string) => {
  const statusMap: Record<string, any> = {
    pending: 'warning',
    completed: 'success',
    cancelled: 'info'
  }
  return statusMap[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待检查',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return date.split('T')[0] + ' ' + (date.split('T')[1] || '').substring(0, 5)
}

const examinationTypeMap: Record<string, string> = {
  lab_test: '实验室检查',
  imaging: '影像学检查',
  ultrasound: '超声检查',
  x_ray: 'X 光检查',
  blood_test: '血液检查',
  urine_test: '尿液检查',
  other: '其他'
}

onMounted(() => {
  fetchExaminations()
})
</script>

<template>
  <div class="examination-management">
    <div class="page-header">
      <h2 class="page-title">检查管理</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新建检查
      </el-button>
    </div>

    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键字">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入宠物名称或检查名称"
            clearable
            style="width: 180px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="病历号">
          <el-input-number
            v-model="searchForm.recordId"
            placeholder="请输入病历号"
            controls-position="right"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="检查类型">
          <el-select v-model="searchForm.examinationType" placeholder="请选择类型" clearable style="width: 140px">
            <el-option label="全部" value="" />
            <el-option label="实验室检查" value="lab_test" />
            <el-option label="影像学检查" value="imaging" />
            <el-option label="超声检查" value="ultrasound" />
            <el-option label="X 光检查" value="x_ray" />
            <el-option label="血液检查" value="blood_test" />
            <el-option label="尿液检查" value="urine_test" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
            <el-option label="全部" value="" />
            <el-option label="待检查" value="pending" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
          <span style="margin: 0 8px">-</span>
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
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
    </el-card>

    <el-table
      :data="examinationList"
      v-loading="loading"
      style="width: 100%"
    >
      <el-table-column prop="id" label="检查 ID" width="80" />
      <el-table-column prop="recordId" label="病历号" width="100" />
      <el-table-column prop="petName" label="宠物名称" width="120" />
      <el-table-column prop="examinationName" label="检查名称" min-width="150" show-overflow-tooltip />
      <el-table-column label="检查类型" width="120">
        <template #default="{ row }">
          <span>{{ examinationTypeMap[row.examinationType] || row.examinationType }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="examinationDate" label="检查日期" width="160">
        <template #default="{ row }">
          {{ formatDate(row.examinationDate) }}
        </template>
      </el-table-column>
      <el-table-column prop="result" label="检查结果" min-width="180" show-overflow-tooltip />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)" size="small">
            {{ getStatusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="报告" width="80">
        <template #default="{ row }">
          <el-icon
            v-if="row.reportUrl"
            style="color: #409EFF; cursor: pointer;"
            @click="handleDownloadReport(row)"
          >
            <Download />
          </el-icon>
          <span v-else style="color: #909399; font-size: 12px;">无</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="240" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleViewDetail(row)">
            <el-icon><View /></el-icon>
            查看
          </el-button>
          <el-button
            v-if="row.status === 'pending'"
            type="success"
            link
            @click="handleStatusChange(row, 'completed')"
          >
            完成
          </el-button>
          <el-button
            v-if="!row.reportUrl"
            type="primary"
            link
            @click="handleUploadReport(row)"
          >
            <el-icon><UploadIcon /></el-icon>
            上传报告
          </el-button>
          <el-button
            v-if="row.reportUrl"
            type="primary"
            link
            @click="handleDownloadReport(row)"
          >
            <el-icon><Download /></el-icon>
            下载
          </el-button>
          <el-button
            v-if="row.status !== 'completed'"
            type="danger"
            link
            @click="handleDelete(row)"
          >
            <el-icon><Delete /></el-icon>
            删除
          </el-button>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty description="暂无检查数据" />
      </template>
    </el-table>

    <div class="pagination-container">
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

    <!-- 上传报告对话框 -->
    <el-dialog
      v-model="uploadDialogVisible"
      title="上传检查报告"
      width="500px"
    >
      <el-upload
        drag
        :auto-upload="false"
        :on-change="handleUploadFile"
        :show-file-list="false"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
      >
        <el-icon class="el-icon--upload">
          <UploadIcon />
        </el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 PDF、Word、图片格式，文件大小不超过 10MB
          </div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="uploading" @click="() => {}">上传</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.examination-management {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.search-card {
  margin-bottom: 16px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.el-icon--upload {
  font-size: 67px;
  color: #8c939d;
  margin: 40px 0 16px;
}
</style>
