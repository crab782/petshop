<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  getCompliancePolicies,
  createCompliancePolicy,
  updateCompliancePolicy,
  deleteCompliancePolicy,
  publishPolicy,
  getPolicyConsents,
  type CompliancePolicy,
  type PolicyConsent
} from '@/api/platform-operations'
import { Search, Refresh, Plus, Edit, Delete, View, Document, Upload } from '@element-plus/icons-vue'

defineOptions({
  name: 'CompliancePolicy'
})

const loading = ref(false)
const dialogVisible = ref(false)
const consentDialogVisible = ref(false)
const dialogTitle = ref('添加政策')
const formLoading = ref(false)

const searchForm = ref({
  keyword: '',
  type: '',
  status: ''
})

const policyList = ref<CompliancePolicy[]>([])
const selectedRows = ref<CompliancePolicy[]>([])
const selectedPolicy = ref<CompliancePolicy | null>(null)
const consentRecords = ref<PolicyConsent[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const formData = ref<Partial<CompliancePolicy>>({
  title: '',
  type: '',
  content: '',
  version: '1.0.0',
  status: 'draft',
  effectiveDate: new Date().toISOString().split('T')[0]
})

const formRef = ref<FormInstance>()

const formRules: FormRules = {
  title: [
    { required: true, message: '请输入政策标题', trigger: 'blur' },
    { max: 255, message: '长度不能超过 255 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择政策类型', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入政策内容', trigger: 'blur' }
  ],
  version: [
    { required: true, message: '请输入版本号', trigger: 'blur' },
    { pattern: /^\d+\.\d+\.\d+$/, message: '版本号格式不正确 (例：1.0.0)', trigger: 'blur' }
  ],
  effectiveDate: [
    { required: true, message: '请选择生效日期', trigger: 'change' }
  ]
}

const typeOptions = [
  { label: '隐私政策', value: 'privacy_policy' },
  { label: '用户协议', value: 'user_agreement' },
  { label: '数据保护政策', value: 'data_protection' },
  { label: 'Cookie 政策', value: 'cookie_policy' },
  { label: '服务条款', value: 'terms_of_service' },
  { label: '商家入驻协议', value: 'merchant_agreement' },
  { label: '其他', value: 'other' }
]

const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '已发布', value: 'published' },
  { label: '已归档', value: 'archived' }
]

const filteredList = computed(() => {
  let result = policyList.value
  
  if (searchForm.value.keyword) {
    const keyword = searchForm.value.keyword.toLowerCase()
    result = result.filter(item => 
      item.title.toLowerCase().includes(keyword) ||
      item.type.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.value.type) {
    result = result.filter(item => item.type === searchForm.value.type)
  }
  
  if (searchForm.value.status) {
    result = result.filter(item => item.status === searchForm.value.status)
  }
  
  return result
})

const paginatedList = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredList.value.slice(start, end)
})

const loadPolicies = async () => {
  loading.value = true
  try {
    const res = await getCompliancePolicies({
      page: pagination.value.current,
      size: pagination.value.pageSize,
      status: searchForm.value.status || undefined,
      type: searchForm.value.type || undefined
    })
    
    if (res.code === 200 && res.data) {
      policyList.value = Array.isArray(res.data) ? res.data : []
      pagination.value.total = policyList.value.length
    }
  } catch (error) {
    ElMessage.error('加载政策列表失败')
    console.error('Error loading compliance policies:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadPolicies()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    type: '',
    status: ''
  }
  pagination.value.current = 1
  loadPolicies()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: CompliancePolicy[]) => {
  selectedRows.value = selection
}

const handleAdd = () => {
  dialogTitle.value = '添加政策'
  formData.value = {
    title: '',
    type: '',
    content: '',
    version: '1.0.0',
    status: 'draft',
    effectiveDate: new Date().toISOString().split('T')[0]
  }
  formRef.value?.clearValidate()
  dialogVisible.value = true
}

const handleEdit = (row: CompliancePolicy) => {
  dialogTitle.value = '编辑政策'
  formData.value = { ...row }
  formRef.value?.clearValidate()
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    formLoading.value = true
    try {
      if (formData.value.id) {
        await updateCompliancePolicy(formData.value.id, formData.value)
        ElMessage.success('更新成功')
      } else {
        await createCompliancePolicy(formData.value)
        ElMessage.success('添加成功')
      }
      dialogVisible.value = false
      loadPolicies()
    } catch (error) {
      ElMessage.error(formData.value.id ? '更新失败' : '添加失败')
      console.error('Error saving compliance policy:', error)
    } finally {
      formLoading.value = false
    }
  })
}

const handleDelete = async (row: CompliancePolicy) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除政策 "${row.title}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await deleteCompliancePolicy(row.id)
    ElMessage.success('删除成功')
    loadPolicies()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting compliance policy:', error)
    }
  }
}

const handlePublish = async (row: CompliancePolicy) => {
  try {
    await ElMessageBox.confirm(
      `确定要发布政策 "${row.title}" 吗？发布后将无法直接修改。`,
      '发布确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await publishPolicy(row.id)
    ElMessage.success('发布成功')
    row.status = 'published'
    row.publishedAt = new Date().toISOString()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发布失败')
      console.error('Error publishing policy:', error)
    }
  }
}

const handleViewConsents = async (row: CompliancePolicy) => {
  selectedPolicy.value = row
  consentDialogVisible.value = true
  
  try {
    const res = await getPolicyConsents(row.id, {
      page: 1,
      size: 50
    })
    
    if (res.code === 200 && res.data) {
      consentRecords.value = Array.isArray(res.data) ? res.data : []
    }
  } catch (error) {
    ElMessage.error('加载同意记录失败')
    console.error('Error loading consent records:', error)
  }
}

const getTypeLabel = (type: string) => {
  return typeOptions.find(opt => opt.value === type)?.label || type
}

const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已归档'
  }
  return statusMap[status] || status
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    draft: 'info',
    published: 'success',
    archived: 'warning'
  }
  return typeMap[status] || 'info'
}

const formatDateTime = (dateStr?: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}
</script>

<template>
  <div class="compliance-policy-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>合规运营</el-breadcrumb-item>
      <el-breadcrumb-item>合规政策</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键字">
          <el-input
            v-model="searchForm.keyword"
            placeholder="政策标题或类型"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="政策类型">
          <el-select
            v-model="searchForm.type"
            placeholder="请选择"
            clearable
            style="width: 180px"
          >
            <el-option
              v-for="opt in typeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="opt in statusOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            搜索
          </el-button>
          <el-button :icon="Refresh" @click="handleReset">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">合规政策管理</span>
          <el-button type="primary" :icon="Plus" @click="handleAdd">
            添加政策
          </el-button>
        </div>
      </template>

      <div class="batch-actions" v-if="selectedRows.length > 0">
        <span class="selected-info">已选择 {{ selectedRows.length }} 项</span>
      </div>

      <el-table
        :data="paginatedList"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="政策标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="140">
          <template #default="{ row }">
            <el-tag size="small">{{ getTypeLabel(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="version" label="版本" width="100" />
        <el-table-column prop="effectiveDate" label="生效日期" width="120">
          <template #default="{ row }">
            {{ row.effectiveDate }}
          </template>
        </el-table-column>
        <el-table-column prop="publishedAt" label="发布时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.publishedAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="320" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'draft'"
              type="success"
              size="small"
              @click="handlePublish(row)"
            >
              发布
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="Document"
              @click="handleViewConsents(row)"
            >
              同意记录
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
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
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="政策标题" prop="title">
          <el-input
            v-model="formData.title"
            placeholder="请输入政策标题"
            maxlength="255"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="政策类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择政策类型" style="width: 100%">
            <el-option
              v-for="opt in typeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="版本号" prop="version">
          <el-input
            v-model="formData.version"
            placeholder="请输入版本号 (例：1.0.0)"
            maxlength="50"
          />
        </el-form-item>
        <el-form-item label="生效日期" prop="effectiveDate">
          <el-date-picker
            v-model="formData.effectiveDate"
            type="date"
            placeholder="选择生效日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="政策内容" prop="content">
          <el-input
            v-model="formData.content"
            type="textarea"
            :rows="15"
            placeholder="请输入政策内容（支持 HTML 格式）"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="draft">草稿</el-radio>
            <el-radio label="published">已发布</el-radio>
            <el-radio label="archived">已归档</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="formLoading" @click="handleSubmit">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="consentDialogVisible"
      title="政策同意记录"
      width="900px"
    >
      <div v-if="selectedPolicy" class="policy-info">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="政策标题">{{ selectedPolicy.title }}</el-descriptions-item>
          <el-descriptions-item label="政策类型">{{ getTypeLabel(selectedPolicy.type) }}</el-descriptions-item>
          <el-descriptions-item label="版本号">{{ selectedPolicy.version }}</el-descriptions-item>
          <el-descriptions-item label="生效日期">{{ selectedPolicy.effectiveDate }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <el-table :data="consentRecords" stripe style="margin-top: 20px">
        <el-table-column prop="userId" label="用户 ID" width="100" />
        <el-table-column prop="policyVersion" label="政策版本" width="100" />
        <el-table-column label="同意" width="80">
          <template #default="{ row }">
            <el-tag :type="row.agreed ? 'success' : 'danger'" size="small">
              {{ row.agreed ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="ip" label="IP 地址" width="150" />
        <el-table-column prop="createdAt" label="同意时间" width="180" />
      </el-table>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="consentDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.compliance-policy-page {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.batch-actions {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  gap: 12px;
}

.selected-info {
  color: #909399;
  font-size: 14px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.policy-info {
  margin-bottom: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
