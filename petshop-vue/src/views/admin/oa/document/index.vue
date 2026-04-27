<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { Search, Plus, Edit, Delete, View, Download, Refresh, Clock, Check } from '@element-plus/icons-vue'
import { getDocuments, deleteDocument, publishDocument, archiveDocument, withdrawDocument } from '@/api/admin/oa/document'

interface Document {
  id: number
  title: string
  docNumber: string
  type: 'notice' | 'announcement' | 'regulation' | 'plan'
  department: string
  author: string
  status: 'draft' | 'published' | 'archived'
  publishDate: string
  readCount: number
  unreadCount: number
  createdAt: string
  updatedAt: string
}

const router = useRouter()

const loading = ref(false)
const searchForm = ref({
  title: '',
  type: '',
  status: '',
  dateRange: [] as string[]
})

const tableData = ref<Document[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<Document[]>([])

const docTypes = [
  { label: '通知', value: 'notice' },
  { label: '公告', value: 'announcement' },
  { label: '制度', value: 'regulation' },
  { label: '计划', value: 'plan' }
]

const statusMap: Record<string, { type: string; text: string }> = {
  draft: { type: 'info', text: '草稿' },
  published: { type: 'success', text: '已发布' },
  archived: { type: 'gray', text: '已归档' }
}

const loadTableData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      title: searchForm.value.title,
      type: searchForm.value.type,
      status: searchForm.value.status,
      startDate: searchForm.value.dateRange?.[0] || '',
      endDate: searchForm.value.dateRange?.[1] || ''
    }
    const res = await getDocuments(params)
    tableData.value = res.data?.list || []
    pagination.value.total = res.data?.total || 0
  } catch (error) {
    ElMessage.error('加载公文列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadTableData()
}

const handleReset = () => {
  searchForm.value = {
    title: '',
    type: '',
    status: '',
    dateRange: []
  }
  pagination.value.current = 1
  loadTableData()
}

const handleAdd = () => {
  router.push('/admin/oa/document/edit')
}

const handleEdit = (row: Document) => {
  router.push(`/admin/oa/document/edit/${row.id}`)
}

const handleView = (row: Document) => {
  router.push(`/admin/oa/document/detail/${row.id}`)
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
    loadTableData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handlePublish = async (row: Document) => {
  try {
    await ElMessageBox.confirm(
      `确定要发布公文 "${row.title}" 吗？发布后将通知相关人员阅读。`,
      '发布确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    )
    await publishDocument(row.id)
    ElMessage.success('发布成功')
    loadTableData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发布失败')
    }
  }
}

const handleArchive = async (row: Document) => {
  try {
    await ElMessageBox.confirm(
      `确定要归档公文 "${row.title}" 吗？归档后将不在列表中显示。`,
      '归档确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await archiveDocument(row.id)
    ElMessage.success('归档成功')
    loadTableData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('归档失败')
    }
  }
}

const handleWithdraw = async (row: Document) => {
  try {
    await ElMessageBox.confirm(
      `确定要撤回公文 "${row.title}" 吗？撤回后将变为草稿状态。`,
      '撤回确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await withdrawDocument(row.id)
    ElMessage.success('撤回成功')
    loadTableData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('撤回失败')
    }
  }
}

const handleSelectionChange = (selection: Document[]) => {
  selectedRows.value = selection
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadTableData()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadTableData()
}

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="document-container">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa' }">OA 管理</el-breadcrumb-item>
      <el-breadcrumb-item>公文管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="标题">
          <el-input
            v-model="searchForm.title"
            placeholder="请输入标题"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable style="width: 140px">
            <el-option v-for="item in docTypes" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>
        <el-form-item label="发布日期">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <span class="title">公文列表</span>
            <el-button type="primary" :icon="Plus" @click="handleAdd">新建公文</el-button>
          </div>
          <div class="header-right" v-if="selectedRows.length > 0">
            <span class="selected-count">已选择 {{ selectedRows.length }} 项</span>
          </div>
        </div>
      </template>

      <el-table v-loading="loading" :data="tableData" border stripe @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="标题" min-width="250" show-overflow-tooltip />
        <el-table-column prop="docNumber" label="文号" width="150" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.type === 'notice' ? 'primary' : row.type === 'announcement' ? 'success' : row.type === 'regulation' ? 'warning' : 'info'">
              {{ docTypes.find(t => t.value === row.type)?.label || row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="department" label="部门" width="120" />
        <el-table-column prop="author" label="作者" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="阅读统计" width="120">
          <template #default="{ row }">
            <div class="read-stat">
              <span class="read-count" title="已读">
                <el-icon><Check /></el-icon> {{ row.readCount }}
              </span>
              <span class="unread-count" title="未读">
                <el-icon><Clock /></el-icon> {{ row.unreadCount }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="publishDate" label="发布日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.publishDate) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" :icon="View" size="small" text @click="handleView(row)">查看</el-button>
            <el-button type="primary" :icon="Edit" size="small" text @click="handleEdit(row)">编辑</el-button>
            <el-button v-if="row.status === 'draft'" type="success" size="small" text @click="handlePublish(row)">发布</el-button>
            <el-button v-else-if="row.status === 'published'" type="warning" size="small" text @click="handleWithdraw(row)">撤回</el-button>
            <el-button v-if="row.status === 'published'" type="info" size="small" text @click="handleArchive(row)">归档</el-button>
            <el-button type="danger" :icon="Delete" size="small" text @click="handleDelete(row)">删除</el-button>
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
.document-container {
  padding: 0;
}

.search-card {
  margin-top: 20px;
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
  align-items: center;
  gap: 16px;
}

.title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.header-right .selected-count {
  color: #409eff;
  font-size: 14px;
}

.read-stat {
  display: flex;
  gap: 12px;
  font-size: 13px;
}

.read-count {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #67c23a;
}

.unread-count {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #909399;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
