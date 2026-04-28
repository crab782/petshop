<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>Webhook 订阅管理</span>
          <el-button type="primary" @click="handleCreate">
            <el-icon><Plus /></el-icon>
            创建订阅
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
        <el-table-column prop="applicationName" label="所属应用" min-width="150" />
        <el-table-column prop="eventTypes" label="订阅事件" min-width="250">
          <template #default="{ row }">
            <el-tag v-for="type in row.eventTypes" :key="type" size="small" style="margin-right: 5px">
              {{ type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="callbackUrl" label="回调 URL" min-width="300" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'">
              {{ row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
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
import { getWebhookSubscriptions, deleteWebhookSubscription, type WebhookSubscription } from '@/api/open-api/webhook'
import { getMyApplications, type Application } from '@/api/open-api/application'

const router = useRouter()

const loading = ref(false)
const tableData = ref<WebhookSubscription[]>([])
const applications = ref<Application[]>([])

const searchForm = reactive({
  applicationId: undefined as number | undefined,
  status: ''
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
    const data = await getWebhookSubscriptions(params)
    tableData.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取订阅列表失败')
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
  pagination.page = 1
  fetchData()
}

const handleCreate = () => {
  router.push('/developer/webhook-subscriptions/create')
}

const handleEdit = (row: WebhookSubscription) => {
  router.push(`/developer/webhook-subscriptions/create?id=${row.id}`)
}

const handleDelete = async (row: WebhookSubscription) => {
  try {
    await ElMessageBox.confirm('确定要删除该订阅吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteWebhookSubscription(row.id)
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
