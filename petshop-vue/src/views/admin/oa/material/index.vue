<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, View, Edit, Delete, Download, Star, More } from '@element-plus/icons-vue'
import {
  getMaterialList,
  getCategoryTree,
  type Material,
  type MaterialCategory,
  type MaterialQuery
} from '@/api/admin/oa/material'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const categoryTree = ref<MaterialCategory[]>([])
const selectedCategoryId = ref<number | null>(null)
const expandedKeys = ref<number[]>([])

const searchForm = ref<MaterialQuery>({
  page: 1,
  pageSize: 10,
  keyword: '',
  type: '',
  permission: '',
  status: 'active'
})

const tableData = ref<Material[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const materialTypes = [
  { label: '全部', value: '' },
  { label: '文档', value: 'document' },
  { label: '图片', value: 'image' },
  { label: '视频', value: 'video' },
  { label: '音频', value: 'audio' },
  { label: '压缩包', value: 'archive' },
  { label: '其他', value: 'other' }
]

const permissionTypes = [
  { label: '全部', value: '' },
  { label: '公开', value: 'public' },
  { label: '内部', value: 'internal' },
  { label: '私有', value: 'private' },
  { label: '部门', value: 'department' }
]

const statusOptions = [
  { label: '全部', value: '' },
  { label: '启用', value: 'active' },
  { label: '已归档', value: 'archived' },
  { label: '已禁用', value: 'disabled' }
]

const typeTagType = (type: string) => {
  const map: Record<string, string> = {
    document: 'primary',
    image: 'success',
    video: 'warning',
    audio: 'danger',
    archive: 'info',
    other: 'gray'
  }
  return map[type] || 'info'
}

const permissionTagType = (permission: string) => {
  const map: Record<string, string> = {
    public: 'success',
    internal: 'warning',
    private: 'danger',
    department: 'info'
  }
  return map[permission] || 'info'
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const loadCategoryTree = async () => {
  try {
    const res = await getCategoryTree()
    categoryTree.value = res.data?.list || []
    expandedKeys.value = categoryTree.value.map(c => c.id)
  } catch (error) {
    console.error('加载分类树失败:', error)
  }
}

const loadTableData = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm.value,
      categoryId: selectedCategoryId.value || undefined,
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    const res = await getMaterialList(params)
    tableData.value = res.data?.data || []
    pagination.value.total = res.data?.total || 0
  } catch (error) {
    console.error('加载素材列表失败:', error)
    ElMessage.error('加载素材列表失败')
  } finally {
    loading.value = false
  }
}

const handleCategorySelect = (data: MaterialCategory) => {
  selectedCategoryId.value = data.id
  pagination.value.current = 1
  loadTableData()
}

const handleCategoryClear = () => {
  selectedCategoryId.value = null
  pagination.value.current = 1
  loadTableData()
}

const handleSearch = () => {
  pagination.value.current = 1
  loadTableData()
}

const handleReset = () => {
  searchForm.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    type: '',
    permission: '',
    status: 'active'
  }
  selectedCategoryId.value = null
  pagination.value.current = 1
  loadTableData()
}

const handleAdd = () => {
  router.push('/admin/oa/material/upload')
}

const handleView = (row: Material) => {
  router.push(`/admin/oa/material/detail/${row.id}`)
}

const handleEdit = (row: Material) => {
  router.push(`/admin/oa/material/edit/${row.id}`)
}

const handleDownload = async (row: Material) => {
  try {
    const res = await fetch(row.fileUrl, { mode: 'cors' })
    const blob = await res.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = row.fileName
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
    ElMessage.success('下载成功')
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载失败')
  }
}

const handleFavorite = async (row: Material) => {
  ElMessage.success(row.favoriteCount > 0 ? '已收藏' : '收藏成功')
}

const handleDelete = async (row: Material) => {
  try {
    await ElMessageBox.confirm('确定要删除该素材吗？', '提示', {
      type: 'warning'
    })
    ElMessage.success('删除成功')
    loadTableData()
  } catch {
    // 用户取消
  }
}

const handleBatchDelete = async () => {
  ElMessage.info('批量删除功能开发中')
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadTableData()
}

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadTableData()
}

onMounted(() => {
  loadCategoryTree()
  loadTableData()
})
</script>

<template>
  <div class="material-container">
    <el-row :gutter="20">
      <el-col :span="5">
        <el-card class="category-card">
          <template #header>
            <div class="card-header">
              <span>素材分类</span>
              <el-button
                type="primary"
                link
                @click="handleCategoryClear"
              >
                清除
              </el-button>
            </div>
          </template>
          <el-scrollbar height="calc(100vh - 220px)">
            <el-tree
              :data="categoryTree"
              :props="{
                children: 'children',
                label: 'name'
              }"
              :expand-on-click-node="false"
              :default-expanded-keys="expandedKeys"
              node-key="id"
              @node-click="handleCategorySelect"
            >
              <template #default="{ node, data }">
                <span class="tree-node">
                  <span class="node-icon">
                    <el-icon v-if="data.children && data.children.length">
                      <Folder />
                    </el-icon>
                    <el-icon v-else>
                      <FolderOpened />
                    </el-icon>
                  </span>
                  <span class="node-label">{{ node.label }}</span>
                  <span class="node-count">({{ data.materialCount || 0 }})</span>
                </span>
              </template>
            </el-tree>
          </el-scrollbar>
        </el-card>
      </el-col>

      <el-col :span="19">
        <el-card class="search-card">
          <el-form :model="searchForm" :inline="true" label-width="90px">
            <el-form-item label="关键词">
              <el-input
                v-model="searchForm.keyword"
                placeholder="请输入素材名称"
                clearable
                style="width: 180px"
              />
            </el-form-item>
            <el-form-item label="素材类型">
              <el-select
                v-model="searchForm.type"
                placeholder="请选择类型"
                clearable
                style="width: 120px"
              >
                <el-option
                  v-for="item in materialTypes"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="访问权限">
              <el-select
                v-model="searchForm.permission"
                placeholder="请选择权限"
                clearable
                style="width: 120px"
              >
                <el-option
                  v-for="item in permissionTypes"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="状态">
              <el-select
                v-model="searchForm.status"
                placeholder="请选择状态"
                clearable
                style="width: 120px"
              >
                <el-option
                  v-for="item in statusOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
              <el-button :icon="Search" @click="handleReset">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="table-card">
          <template #header>
            <div class="card-header">
              <span>素材列表</span>
              <div>
                <el-button
                  type="danger"
                  :icon="Delete"
                  :disabled="false"
                  @click="handleBatchDelete"
                >
                  批量删除
                </el-button>
                <el-button type="primary" :icon="Plus" @click="handleAdd">上传素材</el-button>
              </div>
            </div>
          </template>

          <el-table
            v-loading="loading"
            :data="tableData"
            border
            stripe
            @selection-change="(val: Material[]) => {}"
          >
            <el-table-column type="selection" width="50" />
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column label="素材信息" min-width="280">
              <template #default="{ row }">
                <div class="material-info">
                  <div class="material-icon">
                    <el-icon v-if="row.type === 'image'" :size="32"><Picture /></el-icon>
                    <el-icon v-else-if="row.type === 'video'" :size="32"><VideoCamera /></el-icon>
                    <el-icon v-else-if="row.type === 'audio'" :size="32"><Headset /></el-icon>
                    <el-icon v-else-if="row.type === 'document'" :size="32"><Document /></el-icon>
                    <el-icon v-else :size="32"><Folder /></el-icon>
                  </div>
                  <div class="material-detail">
                    <div class="material-title">{{ row.title }}</div>
                    <div class="material-meta">
                      <span>{{ row.fileName }}</span>
                      <span class="divider">|</span>
                      <span>{{ formatFileSize(row.fileSize) }}</span>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="categoryName" label="分类" width="120" />
            <el-table-column prop="typeName" label="类型" width="80">
              <template #default="{ row }">
                <el-tag :type="typeTagType(row.type)" size="small">
                  {{ row.typeName }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="permissionName" label="权限" width="80">
              <template #default="{ row }">
                <el-tag :type="permissionTagType(row.permission)" size="small">
                  {{ row.permissionName }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="downloadCount" label="下载" width="70" align="center" />
            <el-table-column prop="viewCount" label="预览" width="70" align="center" />
            <el-table-column prop="uploaderName" label="上传人" width="100" />
            <el-table-column prop="updatedAt" label="更新时间" width="160">
              <template #default="{ row }">
                {{ row.updatedAt?.replace('T', ' ').substring(0, 16) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  :icon="View"
                  size="small"
                  text
                  @click="handleView(row)"
                >
                  查看
                </el-button>
                <el-button
                  type="primary"
                  :icon="Download"
                  size="small"
                  text
                  @click="handleDownload(row)"
                >
                  下载
                </el-button>
                <el-button
                  :type="row.favoriteCount > 0 ? 'warning' : 'default'"
                  :icon="Star"
                  size="small"
                  text
                  @click="handleFavorite(row)"
                >
                  {{ row.favoriteCount > 0 ? '已收藏' : '收藏' }}
                </el-button>
                <el-dropdown trigger="click">
                  <el-button :icon="More" size="small" text />
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="handleEdit(row)">
                        <el-icon><Edit /></el-icon>
                        编辑
                      </el-dropdown-item>
                      <el-dropdown-item divided @click="handleDelete(row)">
                        <el-icon><Delete /></el-icon>
                        删除
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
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
              @size-change="handleSizeChange"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.material-container {
  padding: 20px;
}

.category-card {
  height: calc(100vh - 140px);
}

.category-card :deep(.el-card__body) {
  padding: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tree-node {
  display: flex;
  align-items: center;
  width: 100%;
}

.node-icon {
  margin-right: 8px;
  color: #409eff;
}

.node-label {
  flex: 1;
}

.node-count {
  color: #909399;
  font-size: 12px;
  margin-left: 8px;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.material-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.material-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border-radius: 4px;
}

.material-detail {
  flex: 1;
  min-width: 0;
}

.material-title {
  font-weight: 500;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.material-meta {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.divider {
  margin: 0 4px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
