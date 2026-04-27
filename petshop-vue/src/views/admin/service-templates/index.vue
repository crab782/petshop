<template>
  <div class="service-templates-container">
    <el-card class="search-card">
      <div class="search-form">
        <el-input
          v-model="searchForm.keyword"
          placeholder="搜索模板名称或描述"
          clearable
          style="width: 300px"
          @clear="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>

        <el-select
          v-model="searchForm.category"
          placeholder="选择类目"
          clearable
          style="width: 200px"
          @change="handleSearch"
        >
          <el-option label="宠物美容" value="grooming" />
          <el-option label="宠物医疗" value="medical" />
          <el-option label="宠物训练" value="training" />
          <el-option label="宠物寄养" value="boarding" />
          <el-option label="宠物摄影" value="photography" />
          <el-option label="其他" value="other" />
        </el-select>

        <el-select
          v-model="searchForm.status"
          placeholder="选择状态"
          clearable
          style="width: 150px"
          @change="handleSearch"
        >
          <el-option label="启用" value="enabled" />
          <el-option label="禁用" value="disabled" />
        </el-select>

        <el-button type="primary" @click="handleSearch">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>

        <el-button @click="handleReset">
          <el-icon><Refresh /></el-icon>
          重置
        </el-button>
      </div>
    </el-card>

    <el-card class="toolbar-card">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-button type="primary" @click="handleCreate">
            <el-icon><Plus /></el-icon>
            新建模板
          </el-button>
          <el-button @click="handleBatchImport">
            <el-icon><Upload /></el-icon>
            批量导入
          </el-button>
          <el-button @click="handleBatchExport">
            <el-icon><Download /></el-icon>
            批量导出
          </el-button>
          <el-button
            type="danger"
            :disabled="selectedTemplates.length === 0"
            @click="handleBatchDelete"
          >
            <el-icon><Delete /></el-icon>
            批量删除
          </el-button>
        </div>
        <div class="toolbar-right">
          <span class="selected-count">已选择 {{ selectedTemplates.length }} 项</span>
        </div>
      </div>
    </el-card>

    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="templateList"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="name" label="模板名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="description" label="描述" min-width="250" show-overflow-tooltip />
        <el-table-column prop="category" label="类目" width="120">
          <template #default="{ row }">
            <el-tag :type="getCategoryTagType(row.category)">
              {{ getCategoryLabel(row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="serviceItemCount" label="服务项数量" width="100" align="center" />
        <el-table-column prop="usageCount" label="使用次数" width="100" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'enabled' ? 'success' : 'info'">
              {{ row.status === 'enabled' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" align="center">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button link type="primary" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button link type="primary" @click="handleCopy(row)">
              复制
            </el-button>
            <el-button link @click="handleToggleStatus(row)">
              {{ row.status === 'enabled' ? '禁用' : '启用' }}
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <div class="dialog-content">
        <p>{{ dialogContent }}</p>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleDialogConfirm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Upload, Download, Delete } from '@element-plus/icons-vue'
import {
  getServiceTemplates,
  deleteServiceTemplate,
  toggleServiceTemplate,
  copyServiceTemplate
} from '@/api/serviceTemplate'

interface ServiceTemplate {
  id: number | string
  name: string
  description: string
  category: string
  serviceItemCount: number
  usageCount: number
  status: 'enabled' | 'disabled'
  createdAt: string
}

interface SearchForm {
  keyword: string
  category: string
  status: string
}

interface Pagination {
  page: number
  pageSize: number
  total: number
}

const loading = ref(false)
const templateList = ref<ServiceTemplate[]>([])
const selectedTemplates = ref<ServiceTemplate[]>([])

const searchForm = reactive<SearchForm>({
  keyword: '',
  category: '',
  status: ''
})

const pagination = reactive<Pagination>({
  page: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const dialogTitle = ref('')
const dialogContent = ref('')
const dialogCallback = ref<(() => void) | null>(null)

const categoryMap: Record<string, { label: string; type: string }> = {
  grooming: { label: '宠物美容', type: 'primary' },
  medical: { label: '宠物医疗', type: 'danger' },
  training: { label: '宠物训练', type: 'warning' },
  boarding: { label: '宠物寄养', type: 'info' },
  photography: { label: '宠物摄影', type: 'success' },
  other: { label: '其他', type: 'info' }
}

const getCategoryLabel = (category: string): string => {
  return categoryMap[category]?.label || category
}

const getCategoryTagType = (category: string): string => {
  return categoryMap[category]?.type || 'info'
}

const formatDate = (dateString: string): string => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const fetchTemplates = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    const res = await getServiceTemplates(params)
    templateList.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (error) {
    ElMessage.error('获取模板列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchTemplates()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.category = ''
  searchForm.status = ''
  pagination.page = 1
  fetchTemplates()
}

const handleCreate = () => {
  window.location.href = '/admin/service-templates/edit'
}

const handleEdit = (row: ServiceTemplate) => {
  window.location.href = `/admin/service-templates/edit?id=${row.id}`
}

const handleViewDetail = (row: ServiceTemplate) => {
  window.location.href = `/admin/service-templates/detail?id=${row.id}`
}

const handleCopy = async (row: ServiceTemplate) => {
  try {
    await copyServiceTemplate(row.id)
    ElMessage.success('复制成功')
    fetchTemplates()
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

const handleToggleStatus = async (row: ServiceTemplate) => {
  const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
  const action = newStatus === 'enabled' ? '启用' : '禁用'
  
  try {
    await ElMessageBox.confirm(`确定要${action}该模板吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await toggleServiceTemplate(row.id, { status: newStatus })
    ElMessage.success(`${action}成功`)
    fetchTemplates()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
    }
  }
}

const handleDelete = async (row: ServiceTemplate) => {
  try {
    await ElMessageBox.confirm('确定要删除该模板吗？此操作不可恢复！', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteServiceTemplate(row.id)
    ElMessage.success('删除成功')
    fetchTemplates()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleSelectionChange = (selection: ServiceTemplate[]) => {
  selectedTemplates.value = selection
}

const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedTemplates.value.length} 个模板吗？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const deletePromises = selectedTemplates.value.map(template => 
      deleteServiceTemplate(template.id)
    )
    
    await Promise.all(deletePromises)
    ElMessage.success('批量删除成功')
    selectedTemplates.value = []
    fetchTemplates()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败')
    }
  }
}

const handleBatchImport = () => {
  dialogTitle.value = '批量导入'
  dialogContent.value = '批量导入功能开发中...'
  dialogCallback.value = null
  dialogVisible.value = true
}

const handleBatchExport = () => {
  dialogTitle.value = '批量导出'
  dialogContent.value = '批量导出功能开发中...'
  dialogCallback.value = null
  dialogVisible.value = true
}

const handleDialogConfirm = () => {
  if (dialogCallback.value) {
    dialogCallback.value()
  }
  dialogVisible.value = false
}

const handleDialogClose = () => {
  dialogCallback.value = null
}

const handleSizeChange = () => {
  fetchTemplates()
}

const handlePageChange = () => {
  fetchTemplates()
}

onMounted(() => {
  fetchTemplates()
})
</script>

<style scoped lang="scss">
.service-templates-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
  
  .search-form {
    display: flex;
    gap: 15px;
    align-items: center;
    flex-wrap: wrap;
  }
}

.toolbar-card {
  margin-bottom: 20px;
  
  .toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .toolbar-left {
      display: flex;
      gap: 10px;
    }
    
    .toolbar-right {
      .selected-count {
        color: var(--el-color-primary);
        font-weight: 500;
      }
    }
  }
}

.table-card {
  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

.dialog-content {
  padding: 20px 0;
}
</style>
