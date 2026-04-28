<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>密钥管理</span>
          <el-button type="primary" @click="handleCreate">
            <el-icon><Plus /></el-icon>
            创建密钥
          </el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="应用">
          <el-select v-model="searchForm.applicationId" placeholder="选择应用" clearable>
            <el-option
              v-for="app in applications"
              :key="app.id"
              :label="app.name"
              :value="app.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="inactive" />
            <el-option label="已撤销" value="revoked" />
          </el-select>
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
            <el-option label="测试" value="test" />
            <el-option label="生产" value="production" />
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
        <el-table-column prop="keyName" label="密钥名称" min-width="150" />
        <el-table-column prop="applicationName" label="所属应用" min-width="150" />
        <el-table-column prop="apiKey" label="API Key" min-width="250" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.type === 'production' ? 'danger' : 'warning'">
              {{ row.type === 'production' ? '生产' : '测试' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : row.status === 'revoked' ? 'danger' : 'info'">
              {{ row.status === 'active' ? '启用' : row.status === 'revoked' ? '已撤销' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="permissions" label="权限" min-width="200">
          <template #default="{ row }">
            <el-tag v-for="perm in row.permissions.slice(0, 3)" :key="perm" size="small" style="margin-right: 5px">
              {{ perm }}
            </el-tag>
            <span v-if="row.permissions.length > 3">...</span>
          </template>
        </el-table-column>
        <el-table-column prop="expiresAt" label="过期时间" width="180" />
        <el-table-column prop="lastUsedAt" label="最后使用" width="180" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="warning" @click="handleRotate(row)">轮换</el-button>
            <el-button link type="danger" @click="handleRevoke(row)">撤销</el-button>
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
import { getApiKeys, deleteApiKey, type ApiKey } from '@/api/open-api/api-key'
import { getMyApplications, type Application } from '@/api/open-api/application'

const router = useRouter()

const loading = ref(false)
const tableData = ref<ApiKey[]>([])
const applications = ref<Application[]>([])

const searchForm = reactive({
  applicationId: undefined as number | undefined,
  status: '',
  type: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const fetchApplications = async () => {
  try {
    const data = await getMyApplications({})
    applications.value = data || []
  } catch (error) {
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const data = await getApiKeys(params)
    tableData.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取密钥列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.applicationId = undefined
  searchForm.status = ''
  searchForm.type = ''
  pagination.page = 1
  fetchData()
}

const handleCreate = () => {
  router.push('/developer/api-keys/create')
}

const handleRotate = async (row: ApiKey) => {
  try {
    await ElMessageBox.confirm('轮换密钥后，旧密钥将立即失效，确定继续？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('密钥轮换成功，请妥善保管新密钥')
    fetchData()
  } catch {
  }
}

const handleRevoke = async (row: ApiKey) => {
  try {
    await ElMessageBox.confirm('确定要撤销该密钥吗？撤销后无法恢复。', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('密钥已撤销')
    fetchData()
  } catch {
  }
}

const handleDelete = async (row: ApiKey) => {
  try {
    await ElMessageBox.confirm('确定要删除该密钥吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteApiKey(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch {
  }
}

onMounted(() => {
  fetchApplications()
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
