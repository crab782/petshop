<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getMaterialList,
  deleteMaterial,
  batchDeleteMaterials,
  batchArchiveMaterials,
  getCategoryTree,
  downloadMaterial
} from '@/api/admin/oa/material'
import type { Material, MaterialCategory } from '@/api/admin/oa/material'
import {
  Search,
  Refresh,
  Download,
  View,
  Delete,
  Edit,
  Upload,
  Folder
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const materialList = ref<Material[]>([])
const categoryList = ref<MaterialCategory[]>([])
const searchQuery = ref('')
const selectedMaterials = ref<Material[]>([])

const filters = ref({
  categoryId: undefined as number | undefined,
  type: undefined as string | undefined,
  permission: undefined as string | undefined,
  status: undefined as string | undefined,
  startDate: undefined as string | undefined,
  endDate: undefined as string | undefined
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const typeOptions = [
  { value: 'document', label: '文档' },
  { value: 'image', label: '图片' },
  { value: 'video', label: '视频' },
  { value: 'audio', label: '音频' },
  { value: 'archive', label: '压缩包' },
  { value: 'other', label: '其他' }
]

const permissionOptions = [
  { value: 'public', label: '公开' },
  { value: 'internal', label: '内部' },
  { value: 'private', label: '私密' },
  { value: 'department', label: '指定部门' }
]

const statusOptions = [
  { value: 'active', label: '启用' },
  { value: 'archived', label: '归档' },
  { value: 'disabled', label: '禁用' }
]

const loadCategories = async () => {
  try {
    const response = await getCategoryTree()
    categoryList.value = response.list
  } catch (error) {
    console.error('加载分类失败:', error)
  }
}

const loadMaterials = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchQuery.value || undefined,
      categoryId: filters.value.categoryId,
      type: filters.value.type,
      permission: filters.value.permission,
      status: filters.value.status,
      startDate: filters.value.startDate,
      endDate: filters.value.endDate
    }

    const response = await getMaterialList(params)
    materialList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    ElMessage.error('加载资料列表失败')
    console.error('Error loading materials:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadMaterials()
}

const handleReset = () => {
  searchQuery.value = ''
  filters.value = {
    categoryId: undefined,
    type: undefined,
    permission: undefined,
    status: undefined,
    startDate: undefined,
    endDate: undefined
  }
  pagination.value.current = 1
  loadMaterials()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadMaterials()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadMaterials()
}

const handleSelectionChange = (selection: Material[]) => {
  selectedMaterials.value = selection
}

const handleDelete = async (material: Material) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除资料 "${material.title}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteMaterial(material.id)
    ElMessage.success('删除成功')
    loadMaterials()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting material:', error)
    }
  }
}

const handleBatchDelete = async () => {
  if (selectedMaterials.value.length === 0) {
    ElMessage.warning('请先选择要删除的资料')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedMaterials.value.length} 个资料吗？此操作不可恢复！`,
      '批量删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    const ids = selectedMaterials.value.map(m => m.id)
    await batchDeleteMaterials(ids)
    ElMessage.success('批量删除成功')
    loadMaterials()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败')
      console.error('Error batch deleting materials:', error)
    }
  }
}

const handleBatchArchive = async () => {
  if (selectedMaterials.value.length === 0) {
    ElMessage.warning('请先选择要归档的资料')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确定要归档选中的 ${selectedMaterials.value.length} 个资料吗？`,
      '批量归档',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    const ids = selectedMaterials.value.map(m => m.id)
    await batchArchiveMaterials(ids)
    ElMessage.success('批量归档成功')
    loadMaterials()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量归档失败')
      console.error('Error batch archiving materials:', error)
    }
  }
}

const handleDownload = async (material: Material) => {
  try {
    const blob = await downloadMaterial(material.id)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = material.fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('下载成功')
  } catch (error) {
    ElMessage.error('下载失败')
    console.error('Error downloading material:', error)
  }
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const getPermissionLabel = (permission: string) => {
  const option = permissionOptions.find(opt => opt.value === permission)
  return option?.label || permission
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    active: 'success',
    archived: 'warning',
    disabled: 'danger'
  }
  return typeMap[status] || 'info'
}

onMounted(() => {
  loadCategories()
  loadMaterials()
})
</script>

<template>
  <div class="material-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>资料管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词">
          <el-input
            v-model="searchQuery"
            placeholder="请输入资料标题"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="资料分类">
          <el-tree-select
            v-model="filters.categoryId"
            :data="categoryList"
            placeholder="选择分类"
            clearable
            style="width: 200px"
            :props="{ value: 'id', label: 'name', children: 'children' }"
          />
        </el-form-item>

        <el-form-item label="资料类型">
          <el-select
            v-model="filters.type"
            placeholder="选择类型"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="option in typeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="权限">
          <el-select
            v-model="filters.permission"
            placeholder="选择权限"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="option in permissionOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="filters.status"
            placeholder="选择状态"
            clearable
            style="width: 100px"
          >
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="上传日期">
          <el-date-picker
            v-model="filters.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 140px"
          />
        </el-form-item>

        <el-form-item label="至">
          <el-date-picker
            v-model="filters.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 140px"
          />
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
      <div class="toolbar">
        <div class="batch-actions">
          <span class="selected-info">已选择 {{ selectedMaterials.length }} 项</span>
          <el-button
            type="warning"
            size="small"
            :disabled="selectedMaterials.length === 0"
            @click="handleBatchArchive"
          >
            批量归档
          </el-button>
          <el-button
            type="danger"
            size="small"
            :disabled="selectedMaterials.length === 0"
            @click="handleBatchDelete"
          >
            批量删除
          </el-button>
        </div>
        <el-button
          type="primary"
          :icon="Upload"
          @click="router.push({ path: '/admin/oa/material/upload' })"
        >
          上传资料
        </el-button>
      </div>

      <el-table
        :data="materialList"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="title" label="资料标题" min-width="200">
          <template #default="{ row }">
            <div class="material-title">
              <el-icon :size="18" color="#409EFF"><Folder /></el-icon>
              <span>{{ row.title }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="categoryName" label="分类" width="120" />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag size="small" type="info">
              {{ getTypeLabel(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="fileSize" label="文件大小" width="100">
          <template #default="{ row }">
            {{ formatFileSize(row.fileSize) }}
          </template>
        </el-table-column>
        <el-table-column prop="permission" label="权限" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="row.permission === 'public' ? 'success' : 'warning'">
              {{ getPermissionLabel(row.permission) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="getStatusLabel(row.status) as any">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="downloadCount" label="下载量" width="80" />
        <el-table-column prop="viewCount" label="浏览量" width="80" />
        <el-table-column prop="uploaderName" label="上传人" width="100" />
        <el-table-column prop="createdAt" label="上传时间" width="160" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="Download"
              @click="handleDownload(row)"
            >
              下载
            </el-button>
            <el-button
              type="info"
              size="small"
              :icon="View"
              @click="router.push({ path: `/admin/oa/material/detail/${row.id}` })"
            >
              详情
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
  </div>
</template>

<style scoped>
.material-management {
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

.toolbar {
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.batch-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.selected-info {
  color: #909399;
  font-size: 14px;
  margin-right: 8px;
}

.material-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
