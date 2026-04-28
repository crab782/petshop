<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>我的应用</span>
          <el-button type="primary" @click="handleCreate">
            <el-icon><Plus /></el-icon>
            创建应用
          </el-button>
        </div>
      </template>

      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :lg="8" v-for="app in applications" :key="app.id" style="margin-bottom: 20px">
          <el-card shadow="hover" class="app-card">
            <div class="app-header">
              <el-image v-if="app.icon" :src="app.icon" class="app-icon" />
              <div class="app-info">
                <h3>{{ app.name }}</h3>
                <el-tag :type="getStatusType(app.status)" size="small">
                  {{ getStatusText(app.status) }}
                </el-tag>
              </div>
            </div>
            <p class="app-description">{{ app.description }}</p>
            <div class="app-stats">
              <div class="stat-item">
                <span class="label">分类</span>
                <span class="value">{{ app.category }}</span>
              </div>
              <div class="stat-item">
                <span class="label">创建时间</span>
                <span class="value">{{ formatDate(app.createdAt) }}</span>
              </div>
            </div>
            <div class="app-actions">
              <el-button link type="primary" @click="handleView(app)">详情</el-button>
              <el-button link type="primary" @click="handleEdit(app)">编辑</el-button>
              <el-button link type="danger" @click="handleDelete(app)">删除</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-empty v-if="applications.length === 0" description="暂无应用，请点击右上角创建应用" />

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[6, 12, 24]"
        layout="total, sizes, prev, pager, next"
        @current-change="fetchData"
        @size-change="fetchData"
        style="margin-top: 20px; justify-content: center"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Plus } from 'lucide-vue-next'
import { getMyApplications, deleteApplication, type Application } from '@/api/open-api/application'

const router = useRouter()

const applications = ref<Application[]>([])

const pagination = reactive({
  page: 1,
  size: 6,
  total: 0
})

const fetchData = async () => {
  try {
    const params = {
      page: pagination.page,
      size: pagination.size
    }
    const data = await getMyApplications(params)
    applications.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取应用列表失败')
  }
}

const handleCreate = () => {
  router.push('/developer/applications/create')
}

const handleView = (row: Application) => {
  router.push(`/developer/applications/detail?id=${row.id}`)
}

const handleEdit = (row: Application) => {
  router.push(`/developer/applications/create?id=${row.id}`)
}

const handleDelete = async (row: Application) => {
  try {
    await ElMessageBox.confirm('确定要删除该应用吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteApplication(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch {
  }
}

const getStatusType = (status: string) => {
  const types: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '审核中',
    approved: '已上线',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN')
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

.app-card {
  height: 100%;
}

.app-header {
  display: flex;
  align-items: flex-start;
  margin-bottom: 15px;
}

.app-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  margin-right: 15px;
}

.app-info {
  flex: 1;
}

.app-info h3 {
  margin: 0 0 10px 0;
  font-size: 18px;
}

.app-description {
  color: #666;
  font-size: 14px;
  margin-bottom: 15px;
  line-height: 1.5;
  height: 42px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.app-stats {
  display: flex;
  justify-content: space-around;
  padding: 15px 0;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
  margin-bottom: 15px;
}

.stat-item {
  text-align: center;
}

.stat-item .label {
  display: block;
  color: #999;
  font-size: 12px;
  margin-bottom: 5px;
}

.stat-item .value {
  display: block;
  color: #333;
  font-size: 14px;
}

.app-actions {
  display: flex;
  justify-content: space-around;
}
</style>
