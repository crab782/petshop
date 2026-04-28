<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>权限配置</span>
          <el-button type="primary" @click="handleCreate">
            <el-icon><Plus /></el-icon>
            新建权限
          </el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="权限名称">
          <el-input v-model="searchForm.name" placeholder="请输入权限名称" clearable />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="请选择分类" clearable>
            <el-option label="用户管理" value="user" />
            <el-option label="订单管理" value="order" />
            <el-option label="商品管理" value="product" />
            <el-option label="服务管理" value="service" />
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

      <el-table :data="tableData" v-loading="loading" row-key="id" style="width: 100%">
        <el-table-column prop="name" label="权限名称" min-width="180" />
        <el-table-column prop="code" label="权限代码" min-width="200" />
        <el-table-column prop="description" label="描述" min-width="250" show-overflow-tooltip />
        <el-table-column prop="path" label="API 路径" min-width="200" />
        <el-table-column prop="method" label="请求方法" width="100">
          <template #default="{ row }">
            <el-tag :type="getMethodType(row.method)">{{ row.method }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, RotateCcw, Plus } from 'lucide-vue-next'
import { getPermissions, type Permission } from '@/api/open-api/permission'

const router = useRouter()

const loading = ref(false)
const tableData = ref<Permission[]>([])

const searchForm = reactive({
  name: '',
  category: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (searchForm.category) {
      params.category = searchForm.category
    }
    const data = await getPermissions(params)
    tableData.value = data || []
  } catch (error) {
    ElMessage.error('获取权限列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchData()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.category = ''
  fetchData()
}

const handleCreate = () => {
  router.push('/admin/api-permissions/edit?action=create')
}

const handleEdit = (row: Permission) => {
  router.push(`/admin/api-permissions/edit?action=edit&id=${row.id}`)
}

const handleDelete = async (row: Permission) => {
  try {
    await ElMessageBox.confirm('确定要删除该权限吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('删除成功')
    fetchData()
  } catch {
  }
}

const getMethodType = (method: string) => {
  const types: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    GET: 'success',
    POST: 'primary',
    PUT: 'warning',
    DELETE: 'danger',
    PATCH: 'info'
  }
  return types[method] || 'info'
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
