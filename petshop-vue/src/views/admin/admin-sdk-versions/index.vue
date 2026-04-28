<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>SDK 版本管理</span>
          <el-button type="primary" @click="handleCreate">
            <el-icon><Plus /></el-icon>
            发布新版本
          </el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="语言">
          <el-select v-model="searchForm.language" placeholder="请选择语言" clearable>
            <el-option label="JavaScript/TypeScript" value="javascript" />
            <el-option label="Python" value="python" />
            <el-option label="Java" value="java" />
            <el-option label="Go" value="go" />
            <el-option label="PHP" value="php" />
            <el-option label="C#" value="csharp" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="已发布" value="published" />
            <el-option label="已废弃" value="deprecated" />
            <el-option label="最新版本" value="latest" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshLeft /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="language" label="语言" width="150" />
        <el-table-column prop="version" label="版本号" width="120" />
        <el-table-column prop="description" label="描述" min-width="250" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isLatest" label="最新" width="80">
          <template #default="{ row }">
            <el-tag v-if="row.isLatest" type="success">是</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="publishedAt" label="发布时间" width="180" />
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="success" @click="handleMarkLatest(row)" v-if="!row.isLatest">设为最新</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="fetchData"
        @size-change="fetchData"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, RotateCcw, Plus } from 'lucide-vue-next'
import { getSdkVersions, markSdkAsLatest, type SdkVersion } from '@/api/open-api/sdk'

const router = useRouter()

const loading = ref(false)
const tableData = ref<SdkVersion[]>([])

const searchForm = reactive({
  language: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const data = await getSdkVersions(params)
    tableData.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取 SDK 版本列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.language = ''
  searchForm.status = ''
  pagination.page = 1
  fetchData()
}

const handleCreate = () => {
  router.push('/admin/sdk-versions/edit?action=create')
}

const handleEdit = (row: SdkVersion) => {
  router.push(`/admin/sdk-versions/edit?action=edit&id=${row.id}`)
}

const handleMarkLatest = async (row: SdkVersion) => {
  try {
    await ElMessageBox.confirm('确定要将此版本设为最新版本吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await markSdkAsLatest(row.id)
    ElMessage.success('设置成功')
    fetchData()
  } catch {
  }
}

const handleDelete = async (row: SdkVersion) => {
  try {
    await ElMessageBox.confirm('确定要删除该 SDK 版本吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('删除成功')
    fetchData()
  } catch {
  }
}

const getStatusType = (status: string) => {
  const types: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    published: 'success',
    deprecated: 'warning',
    latest: 'primary'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    published: '已发布',
    deprecated: '已废弃',
    latest: '最新版本'
  }
  return texts[status] || status
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}
</style>
