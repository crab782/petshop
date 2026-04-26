<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getDocumentList,
  deleteDocument,
  publishDocument,
  withdrawDocument,
  archiveDocument,
  batchPublish,
  batchDelete,
  batchArchive,
  type Document,
  type DocumentQuery
} from '@/api/admin/oa'
import { Plus, Edit, Delete, Search, Refresh, View } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const documentList = ref<Document[]>([])
const searchQuery = ref('')
const typeFilter = ref('')
const statusFilter = ref('')
const selectedRows = ref<Document[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const typeMap: Record<string, { label: string; type: string }> = {
  notice: { label: '通知', type: 'primary' },
  announcement: { label: '公告', type: 'success' },
  policy: { label: '制度', type: 'warning' },
  report: { label: '报告', type: 'info' },
  circular: { label: '通报', type: '' },
  decision: { label: '决定', type: 'danger' },
  other: { label: '其他', type: 'info' }
}

const statusMap: Record<string, { label: string; type: string }> = {
  draft: { label: '草稿', type: 'info' },
  pending: { label: '待发布', type: 'warning' },
  published: { label: '已发布', type: 'success' },
  archived: { label: '已归档', type: '' },
  withdrawn: { label: '已撤回', type: 'danger' }
}

const secretLevelMap: Record<string, { label: string; type: string }> = {
  public: { label: '公开', type: '' },
  internal: { label: '内部', type: 'info' },
  confidential: { label: '机密', type: 'warning' },
  secret: { label: '秘密', type: 'danger' },
  top_secret: { label: '绝密', type: 'danger' }
}

const priorityMap: Record<string, { label: string; type: string }> = {
  normal: { label: '普通', type: '' },
  urgent: { label: '紧急', type: 'warning' },
  very_urgent: { label: '特急', type: 'danger' }
}

const filteredDocuments = computed(() => {
  let result = documentList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.title.toLowerCase().includes(query)
    )
  }

  if (typeFilter.value) {
    result = result.filter(item => item.type === typeFilter.value)
  }

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  return result
})

const paginatedDocuments = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredDocuments.value.slice(start, end)
})

const loadDocuments = async () => {
  loading.value = true
  try {
    const params: DocumentQuery = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (typeFilter.value) params.type = typeFilter.value
    if (statusFilter.value) params.status = statusFilter.value

    const response = await getDocumentList(params)
    documentList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    ElMessage.error('加载公文列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadDocuments()
}

const handleReset = () => {
  searchQuery.value = ''
  typeFilter.value = ''
  statusFilter.value = ''
  pagination.value.current = 1
  loadDocuments()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadDocuments()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadDocuments()
}

const handleSelectionChange = (rows: Document[]) => {
  selectedRows.value = rows
}

const handleCreate = () => {
  router.push('/admin/document/create')
}

const handleEdit = (row: Document) => {
  router.push({ path: '/admin/document/create', query: { id: row.id } })
}

const handleViewDetail = (row: Document) => {
  router.push({ path: '/admin/document/detail', query: { id: row.id } })
}

const handleDelete = async (row: Document) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除公文 "${row.title}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await deleteDocument(row.id)
    ElMessage.success('删除成功')
    loadDocuments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handlePublish = async (row: Document) => {
  try {
    await ElMessageBox.confirm(
      `确定要发布公文 "${row.title}" 吗？`,
      '发布确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    )

    await publishDocument(row.id)
    ElMessage.success('发布成功')
    loadDocuments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发布失败')
    }
  }
}

const handleWithdraw = async (row: Document) => {
  try {
    const { value } = await ElMessageBox.prompt(
      '请输入撤回原因',
      '撤回确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /.+/,
        inputErrorMessage: '请输入撤回原因'
      }
    )

    await withdrawDocument(row.id, value)
    ElMessage.success('撤回成功')
    loadDocuments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('撤回失败')
    }
  }
}

const handleArchive = async (row: Document) => {
  try {
    await ElMessageBox.confirm(
      `确定要归档公文 "${row.title}" 吗？`,
      '归档确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await archiveDocument(row.id)
    ElMessage.success('归档成功')
    loadDocuments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('归档失败')
    }
  }
}

const handleBatchPublish = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要发布的公文')
    return
  }

  const drafts = selectedRows.value.filter(row => row.status === 'draft' || row.status === 'pending')
  if (drafts.length === 0) {
    ElMessage.info('所选公文都已发布')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要发布选中的 ${drafts.length} 篇公文吗？`,
      '批量发布确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    )

    const ids = drafts.map(d => d.id)
    await batchPublish(ids)
    ElMessage.success(`成功发布 ${drafts.length} 篇公文`)
    selectedRows.value = []
    loadDocuments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量发布失败')
    }
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要删除的公文')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedRows.value.length} 篇公文吗？此操作不可恢复！`,
      '批量删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const ids = selectedRows.value.map(d => d.id)
    await batchDelete(ids)
    ElMessage.success(`成功删除 ${selectedRows.value.length} 篇公文`)
    selectedRows.value = []
    loadDocuments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败')
    }
  }
}

const handleBatchArchive = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要归档的公文')
    return
  }

  const published = selectedRows.value.filter(row => row.status === 'published')
  if (published.length === 0) {
    ElMessage.info('所选公文都已归档或不是已发布状态')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要归档选中的 ${published.length} 篇公文吗？`,
      '批量归档确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const ids = published.map(d => d.id)
    await batchArchive(ids)
    ElMessage.success(`成功归档 ${published.length} 篇公文`)
    selectedRows.value = []
    loadDocuments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量归档失败')
    }
  }
}

const getContentSummary = (content: string, maxLength = 50) => {
  if (content.length <= maxLength) return content
  return content.substring(0, maxLength) + '...'
}

onMounted(() => {
  loadDocuments()
})
</script>

<template>
  <div class="document-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>公文管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入公文标题"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="公文类型">
          <el-select
            v-model="typeFilter"
            placeholder="全部类型"
            clearable
            style="width: 150px"
          >
            <el-option label="全部类型" value="" />
            <el-option label="通知" value="notice" />
            <el-option label="公告" value="announcement" />
            <el-option label="制度" value="policy" />
            <el-option label="报告" value="report" />
            <el-option label="通报" value="circular" />
            <el-option label="决定" value="decision" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="statusFilter"
            placeholder="全部状态"
            clearable
            style="width: 120px"
          >
            <el-option label="全部状态" value="" />
            <el-option label="草稿" value="draft" />
            <el-option label="待发布" value="pending" />
            <el-option label="已发布" value="published" />
            <el-option label="已归档" value="archived" />
            <el-option label="已撤回" value="withdrawn" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-button
              type="primary"
              @click="handleCreate"
              :disabled="selectedRows.length > 0"
            >
              <el-icon><Plus /></el-icon> 创建公文
            </el-button>
            <el-button
              type="success"
              @click="handleBatchPublish"
              :disabled="selectedRows.length === 0"
            >
              批量发布
            </el-button>
            <el-button
              type="warning"
              @click="handleBatchArchive"
              :disabled="selectedRows.length === 0"
            >
              批量归档
            </el-button>
            <el-button
              type="danger"
              @click="handleBatchDelete"
              :disabled="selectedRows.length === 0"
            >
              批量删除
            </el-button>
          </div>
          <div class="header-right" v-if="selectedRows.length > 0">
            <span class="selected-count">已选择 {{ selectedRows.length }} 项</span>
          </div>
        </div>
      </template>

      <el-table
        :data="paginatedDocuments"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="公文 ID" width="80" />
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column label="内容摘要" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            {{ getContentSummary(row.content) }}
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="typeMap[row.type]?.type || 'info'" size="small">
              {{ typeMap[row.type]?.label || row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag
              :type="statusMap[row.status]?.type || 'info'"
              size="small"
            >
              {{ statusMap[row.status]?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="密级" width="80">
          <template #default="{ row }">
            <el-tag :type="secretLevelMap[row.secretLevel]?.type || 'info'" size="small">
              {{ secretLevelMap[row.secretLevel]?.label || row.secretLevel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="紧急程度" width="80">
          <template #default="{ row }">
            <el-tag :type="priorityMap[row.priority]?.type || 'info'" size="small">
              {{ priorityMap[row.priority]?.label || row.priority }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="readCount" label="阅读人数" width="80" />
        <el-table-column prop="publishedAt" label="发布时间" width="180" />
        <el-table-column label="操作" width="380" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleViewDetail(row)"
            >
              <el-icon><View /></el-icon> 详情
            </el-button>
            <el-button
              v-if="row.status === 'draft' || row.status === 'pending'"
              type="success"
              size="small"
              @click="handlePublish(row)"
            >
              发布
            </el-button>
            <el-button
              v-if="row.status === 'published'"
              type="warning"
              size="small"
              @click="handleWithdraw(row)"
            >
              撤回
            </el-button>
            <el-button
              v-if="row.status === 'published'"
              type="info"
              size="small"
              @click="handleArchive(row)"
            >
              归档
            </el-button>
            <el-button
              v-if="row.status === 'draft'"
              type="primary"
              size="small"
              @click="handleEdit(row)"
            >
              <el-icon><Edit /></el-icon> 编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="handleDelete(row)"
            >
              <el-icon><Delete /></el-icon> 删除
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
  </div>
</template>

<style scoped>
.document-management {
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

.header-left {
  display: flex;
  gap: 10px;
}

.header-right {
  display: flex;
  align-items: center;
}

.selected-count {
  color: #409eff;
  font-size: 14px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
