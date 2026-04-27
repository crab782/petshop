<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Search, Plus, Edit, Delete } from '@element-plus/icons-vue'

interface MaterialCategory {
  id: number
  name: string
  code: string
  parentId: number | null
  level: number
  sortOrder: number
  description: string
}

const loading = ref(false)
const searchForm = ref({
  name: ''
})

const tableData = ref<MaterialCategory[]>([])

const loadTableData = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = [
      {
        id: 1,
        name: '公司制度',
        code: 'POLICY',
        parentId: null,
        level: 1,
        sortOrder: 1,
        description: '公司各项规章制度'
      },
      {
        id: 2,
        name: '培训资料',
        code: 'TRAINING',
        parentId: null,
        level: 1,
        sortOrder: 2,
        description: '各类培训学习资料'
      },
      {
        id: 3,
        name: '项目文档',
        code: 'PROJECT',
        parentId: null,
        level: 1,
        sortOrder: 3,
        description: '项目相关文档'
      },
      {
        id: 4,
        name: '合同模板',
        code: 'CONTRACT',
        parentId: null,
        level: 1,
        sortOrder: 4,
        description: '各类合同模板'
      },
      {
        id: 5,
        name: '财务报表',
        code: 'FINANCE',
        parentId: null,
        level: 1,
        sortOrder: 5,
        description: '财务报表和相关资料'
      }
    ]
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  loadTableData()
}

const handleReset = () => {
  searchForm.value = {
    name: ''
  }
  loadTableData()
}

const handleAdd = () => {
  console.log('添加分类')
}

const handleEdit = (row: MaterialCategory) => {
  console.log('编辑:', row)
}

const handleDelete = (row: MaterialCategory) => {
  console.log('删除:', row)
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="material-category-container">
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="分类名称">
          <el-input v-model="searchForm.name" placeholder="请输入分类名称" clearable />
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
          <span>资料分类列表</span>
          <el-button type="primary" :icon="Plus" @click="handleAdd">添加分类</el-button>
        </div>
      </template>

      <el-table v-loading="loading" :data="tableData" border stripe row-key="id">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="分类名称" min-width="150" />
        <el-table-column prop="code" label="分类代码" width="120" />
        <el-table-column prop="level" label="层级" width="80" />
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" :icon="Edit" size="small" text @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" :icon="Delete" size="small" text @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.material-category-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
