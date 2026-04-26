<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getServiceStandards,
  getServiceStandardDetail,
  createServiceStandard,
  updateServiceStandard,
  deleteServiceStandard,
  publishServiceStandard,
  archiveServiceStandard,
  type ServiceStandard,
  type ServiceStandardRequest
} from '@/api/pms/service-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  Refresh,
  Plus,
  Edit,
  Delete,
  View,
  DocumentChecked,
  Clock
} from '@element-plus/icons-vue'

const loading = ref(false)
const standardList = ref<ServiceStandard[]>([])
const searchQuery = ref('')
const selectedStandards = ref<ServiceStandard[]>([])

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const serviceTypeFilter = ref('')

const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const versionDialogVisible = ref(false)
const currentStandard = ref<ServiceStandard | null>(null)
const editingStandard = ref<ServiceStandard | null>(null)
const submitting = ref(false)

const standardForm = ref<ServiceStandardRequest>({
  categoryId: undefined,
  serviceType: '',
  standardName: '',
  content: '',
  version: '1.0.0',
  effectiveDate: '',
  status: 'draft'
})

const formRef = ref()

const formRules = {
  serviceType: [
    { required: true, message: '请选择服务类型', trigger: 'change' }
  ],
  standardName: [
    { required: true, message: '请输入标准名称', trigger: 'blur' },
    { max: 200, message: '标准名称不能超过 200 个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入标准内容', trigger: 'blur' }
  ]
}

const filteredList = computed(() => {
  let result = standardList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (serviceTypeFilter.value) {
    result = result.filter(item => item.serviceType === serviceTypeFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.standardName?.toLowerCase().includes(query) ||
        item.categoryName?.toLowerCase().includes(query)
    )
  }

  return result
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const handleSearch = () => {
  setPage(1)
  setTotal(filteredList.value.length)
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  serviceTypeFilter.value = ''
  loadStandards()
}

const handleAdd = () => {
  editingStandard.value = null
  standardForm.value = {
    categoryId: undefined,
    serviceType: '',
    standardName: '',
    content: '',
    version: '1.0.0',
    effectiveDate: '',
    status: 'draft'
  }
  dialogVisible.value = true
}

const handleEdit = async (standard: ServiceStandard) => {
  try {
    const res = await getServiceStandardDetail(standard.id)
    if (res.code === 200 && res.data) {
      editingStandard.value = res.data
      standardForm.value = {
        categoryId: res.data.categoryId,
        serviceType: res.data.serviceType,
        standardName: res.data.standardName,
        content: res.data.content,
        version: res.data.version,
        effectiveDate: res.data.effectiveDate,
        status: res.data.status
      }
      dialogVisible.value = true
    }
  } catch (error) {
    ElMessage.error('获取标准详情失败')
    console.error('Error getting standard detail:', error)
  }
}

const handleDelete = async (standard: ServiceStandard) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除标准 "${standard.standardName}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const res = await deleteServiceStandard(standard.id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      loadStandards()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting standard:', error)
    }
  }
}

const handleViewDetail = async (standard: ServiceStandard) => {
  try {
    const res = await getServiceStandardDetail(standard.id)
    if (res.code === 200 && res.data) {
      currentStandard.value = res.data
      detailDialogVisible.value = true
    }
  } catch (error) {
    ElMessage.error('获取标准详情失败')
    console.error('Error getting standard detail:', error)
  }
}

const handlePublish = async (standard: ServiceStandard) => {
  try {
    await ElMessageBox.confirm(
      `确定要发布标准 "${standard.standardName}" 吗？`,
      '发布确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const res = await publishServiceStandard(standard.id)
    if (res.code === 200) {
      ElMessage.success('发布成功')
      loadStandards()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发布失败')
      console.error('Error publishing standard:', error)
    }
  }
}

const handleArchive = async (standard: ServiceStandard) => {
  try {
    await ElMessageBox.confirm(
      `确定要归档标准 "${standard.standardName}" 吗？`,
      '归档确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const res = await archiveServiceStandard(standard.id)
    if (res.code === 200) {
      ElMessage.success('归档成功')
      loadStandards()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('归档失败')
      console.error('Error archiving standard:', error)
    }
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()

    submitting.value = true
    let res

    if (editingStandard.value) {
      res = await updateServiceStandard(editingStandard.value.id, standardForm.value)
    } else {
      res = await createServiceStandard(standardForm.value)
    }

    if (res.code === 200) {
      ElMessage.success(editingStandard.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadStandards()
    }
  } catch (error: any) {
    if (error.message !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error saving standard:', error)
    }
  } finally {
    submitting.value = false
  }
}

const handleViewVersions = (standard: ServiceStandard) => {
  currentStandard.value = standard
  versionDialogVisible.value = true
}

const loadStandards = async () => {
  loading.value = true
  try {
    const res = await getServiceStandards({
      status: statusFilter.value || undefined,
      serviceType: serviceTypeFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    })
    if (res.code === 200 && res.data) {
      standardList.value = res.data
      setTotal(res.data.length)
    }
  } catch (error) {
    ElMessage.error('加载标准列表失败')
    console.error('Error loading standards:', error)
  } finally {
    loading.value = false
  }
}

const getStatusTagType = (status: string) => {
  const types: Record<string, string> = {
    draft: 'info',
    published: 'success',
    archived: 'warning'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已归档'
  }
  return texts[status] || status
}

onMounted(() => {
  loadStandards()
})
</script>

<template>
  <div class="service-standard">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/pms/dashboard' }">PMS 首页</el-breadcrumb-item>
      <el-breadcrumb-item>服务项目管控</el-breadcrumb-item>
      <el-breadcrumb-item>服务标准管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入标准名称或分类名称"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="服务类型">
          <el-select v-model="serviceTypeFilter" placeholder="全部" clearable style="width: 150px">
            <el-option label="宠物美容" value="grooming" />
            <el-option label="宠物医疗" value="medical" />
            <el-option label="宠物训练" value="training" />
            <el-option label="宠物寄养" value="boarding" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="statusFilter" placeholder="全部" clearable style="width: 120px">
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
          <el-button type="success" @click="handleAdd">
            <el-icon><Plus /></el-icon> 创建标准
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="paginatedList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="标准 ID" width="80" />
        <el-table-column prop="standardName" label="标准名称" min-width="200" />
        <el-table-column prop="categoryName" label="分类" width="120" />
        <el-table-column prop="serviceType" label="服务类型" width="120">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.serviceType }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="version" label="版本" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="effectiveDate" label="生效日期" width="120" />
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="320" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status === 'draft'"
              type="primary"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'draft'"
              type="success"
              size="small"
              :icon="DocumentChecked"
              @click="handlePublish(row)"
            >
              发布
            </el-button>
            <el-button
              v-if="row.status === 'published'"
              type="warning"
              size="small"
              :icon="Clock"
              @click="handleArchive(row)"
            >
              归档
            </el-button>
            <el-button
              type="info"
              size="small"
              @click="handleViewVersions(row)"
            >
              版本
            </el-button>
            <el-button
              v-if="row.status === 'draft'"
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="setPage"
          @size-change="setPageSize"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="editingStandard ? '编辑标准' : '创建标准'"
      width="800px"
      @close="formRef?.resetFields()"
    >
      <el-form
        ref="formRef"
        :model="standardForm"
        :rules="formRules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="服务类型" prop="serviceType">
              <el-select v-model="standardForm.serviceType" placeholder="请选择服务类型" style="width: 100%">
                <el-option label="宠物美容" value="grooming" />
                <el-option label="宠物医疗" value="medical" />
                <el-option label="宠物训练" value="training" />
                <el-option label="宠物寄养" value="boarding" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="标准名称" prop="standardName">
              <el-input
                v-model="standardForm.standardName"
                placeholder="请输入标准名称"
                maxlength="200"
                show-word-limit
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="版本号">
              <el-input
                v-model="standardForm.version"
                placeholder="请输入版本号"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="生效日期">
              <el-date-picker
                v-model="standardForm.effectiveDate"
                type="date"
                placeholder="选择生效日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="标准内容" prop="content">
          <el-input
            v-model="standardForm.content"
            type="textarea"
            :rows="10"
            placeholder="请输入标准内容（支持富文本格式）"
          />
        </el-form-item>

        <el-form-item label="状态" v-if="editingStandard">
          <el-radio-group v-model="standardForm.status">
            <el-radio label="draft">草稿</el-radio>
            <el-radio label="published">已发布</el-radio>
            <el-radio label="archived">已归档</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="submitting"
          @click="handleSubmit"
        >
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="detailDialogVisible"
      :title="currentStandard?.standardName"
      width="800px"
    >
      <el-descriptions :column="2" border v-if="currentStandard">
        <el-descriptions-item label="标准 ID">{{ currentStandard.id }}</el-descriptions-item>
        <el-descriptions-item label="标准名称">{{ currentStandard.standardName }}</el-descriptions-item>
        <el-descriptions-item label="服务类型">{{ currentStandard.serviceType }}</el-descriptions-item>
        <el-descriptions-item label="分类">{{ currentStandard.categoryName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="版本号">{{ currentStandard.version }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentStandard.status)" size="small">
            {{ getStatusText(currentStandard.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="生效日期">{{ currentStandard.effectiveDate }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentStandard.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="标准内容" :span="2">
          <div class="standard-content" v-html="currentStandard.content"></div>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog
      v-model="versionDialogVisible"
      title="版本历史"
      width="600px"
    >
      <el-timeline v-if="currentStandard">
        <el-timeline-item
          :timestamp="currentStandard.createdAt"
          placement="top"
        >
          <el-card>
            <h4>版本 {{ currentStandard.version }}</h4>
            <p>状态：<el-tag :type="getStatusTagType(currentStandard.status)" size="small">
              {{ getStatusText(currentStandard.status) }}
            </el-tag></p>
            <p>生效日期：{{ currentStandard.effectiveDate }}</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.service-standard {
  padding: 20px;

  .el-breadcrumb {
    margin-bottom: 20px;
  }

  .search-card {
    margin-top: 20px;

    .search-form {
      margin-bottom: 0;
    }
  }

  .table-card {
    margin-top: 20px;

    .pagination-wrapper {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .standard-content {
    line-height: 1.8;
    white-space: pre-wrap;
  }
}
</style>
