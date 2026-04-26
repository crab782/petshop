<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, View, Edit, Delete, Refresh } from '@element-plus/icons-vue'
import type { Document, DocumentQuery, DocumentListResponse } from '@/api/oa'
import { getDocuments, deleteDocument, publishDocument } from '@/api/oa'

const router = useRouter()

// 加载状态
const loading = ref(false)

// 公文列表数据
const documentList = ref<Document[]>([])
const total = ref(0)

// 查询参数
const queryParams = reactive<DocumentQuery>({
  page: 1,
  pageSize: 10,
  type: undefined,
  status: undefined,
  keyword: undefined
})

// 公文类型选项
const typeOptions = [
  { value: 'notice', label: '通知' },
  { value: 'announcement', label: '公告' },
  { value: 'policy', label: '政策' },
  { value: 'report', label: '报告' },
  { value: 'other', label: '其他' }
]

// 状态选项
const statusOptions = [
  { value: 'draft', label: '草稿', type: 'info' },
  { value: 'published', label: '已发布', type: 'success' },
  { value: 'archived', label: '已归档', type: 'warning' }
]

// 获取公文列表
const getDocumentList = async () => {
  loading.value = true
  try {
    const res = await getDocuments(queryParams)
    documentList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取公文列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 重置查询
const resetQuery = () => {
  queryParams.page = 1
  queryParams.type = undefined
  queryParams.status = undefined
  queryParams.keyword = undefined
  getDocumentList()
}

// 分页变化
const handlePageChange = (page: number) => {
  queryParams.page = page
  getDocumentList()
}

// 每页条数变化
const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getDocumentList()
}

// 查看详情
const viewDetail = (row: Document) => {
  router.push(`/merchant/oa/documents/detail?id=${row.id}`)
}

// 编辑公文
const handleEdit = (row: Document) => {
  router.push(`/merchant/oa/documents/create?id=${row.id}`)
}

// 删除公文
const handleDelete = async (row: Document) => {
  try {
    await ElMessageBox.confirm('确定要删除该公文吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteDocument(row.id)
    ElMessage.success('删除成功')
    getDocumentList()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除公文失败:', error)
    }
  }
}

// 发布公文
const handlePublish = async (row: Document) => {
  try {
    await ElMessageBox.confirm('确定要发布该公文吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await publishDocument(row.id)
    ElMessage.success('发布成功')
    getDocumentList()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('发布公文失败:', error)
    }
  }
}

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  getDocumentList()
})
</script>

<template>
  <div class="oa-documents">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <h2>公文管理</h2>
          <el-button type="primary" :icon="Plus" @click="$router.push('/merchant/oa/documents/create')">
            发布公文
          </el-button>
        </div>
      </template>

      <!-- 筛选条件 -->
      <el-form :model="queryParams" inline>
        <el-form-item label="公文类型">
          <el-select v-model="queryParams.type" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="option in typeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 120px">
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="queryParams.keyword"
            placeholder="搜索公文标题"
            style="width: 200px"
            clearable
            @keyup.enter="getDocumentList"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="getDocumentList">
            查询
          </el-button>
          <el-button :icon="Refresh" @click="resetQuery">
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 公文列表表格 -->
      <el-table :data="documentList" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <span>{{ typeOptions.find(opt => opt.value === row.type)?.label || row.type }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusOptions.find(opt => opt.value === row.status)?.type">
              {{ statusOptions.find(opt => opt.value === row.status)?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="publisherName" label="发布人" width="120" />
        <el-table-column prop="readCount" label="阅读数" width="80" />
        <el-table-column prop="publishedAt" label="发布时间" width="160">
          <template #default="{ row }">
            {{ row.publishedAt ? formatDate(row.publishedAt) : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="viewDetail(row)">
              查看
            </el-button>
            <el-button 
              link 
              type="primary" 
              :icon="Edit" 
              @click="handleEdit(row)"
              v-if="row.status === 'draft'"
            >
              编辑
            </el-button>
            <el-button 
              link 
              type="success" 
              @click="handlePublish(row)"
              v-if="row.status === 'draft'"
            >
              发布
            </el-button>
            <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handlePageSizeChange"
        @current-change="handlePageChange"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>
  </div>
</template>

<style scoped>
.oa-documents {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}
</style>
