<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { OperationProject } from '@/api/pms/operation-project'
import {
  getOperationProjects,
  deleteOperationProject,
  batchDeleteOperationProjects,
  updateOperationProjectStatus
} from '@/api/pms/operation-project'

const router = useRouter()

// 表格数据
const tableData = ref<OperationProject[]>([])
const loading = ref(false)
const total = ref(0)

// 搜索筛选参数
const searchForm = reactive({
  keyword: '',
  projectType: '',
  status: '',
  dateRange: [] as string[]
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10
})

// 批量选择
const selectedIds = ref<number[]>([])

// 项目类型映射
const projectTypeMap: Record<string, { text: string; type: 'success' | 'warning' | 'info' }> = {
  promotion: { text: '推广活动', type: 'success' },
  activity: { text: '营销活动', type: 'warning' },
  cooperation: { text: '合作项目', type: 'info' }
}

// 项目状态映射
const statusMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'danger' }> = {
  planning: { text: '策划中', type: 'primary' },
  ongoing: { text: '进行中', type: 'success' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'danger' }
}

// 获取项目列表
const fetchProjects = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }

    if (searchForm.keyword) {
      params.keyword = searchForm.keyword
    }
    if (searchForm.projectType) {
      params.projectType = searchForm.projectType
    }
    if (searchForm.status) {
      params.status = searchForm.status
    }
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }

    const response = await getOperationProjects(params)
    tableData.value = response.data || []
    total.value = response.data?.length || 0
  } catch (error) {
    ElMessage.error('获取项目列表失败')
    console.error('Error fetching projects:', error)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  fetchProjects()
}

// 重置搜索
const handleReset = () => {
  searchForm.keyword = ''
  searchForm.projectType = ''
  searchForm.status = ''
  searchForm.dateRange = []
  pagination.page = 1
  fetchProjects()
}

// 分页变化
const handlePageChange = (page: number) => {
  pagination.page = page
  fetchProjects()
}

// 每页条数变化
const handlePageSizeChange = (pageSize: number) => {
  pagination.pageSize = pageSize
  pagination.page = 1
  fetchProjects()
}

// 查看详情
const handleView = (row: OperationProject) => {
  router.push(`/admin/pms/project/monitor?id=${row.id}`)
}

// 编辑项目
const handleEdit = (row: OperationProject) => {
  router.push(`/admin/pms/project/edit?id=${row.id}`)
}

// 删除项目
const handleDelete = (row: OperationProject) => {
  ElMessageBox.confirm('确定要删除该项目吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteOperationProject(row.id)
      ElMessage.success('删除成功')
      fetchProjects()
    } catch (error) {
      ElMessage.error('删除失败')
      console.error('Error deleting project:', error)
    }
  })
}

// 批量删除
const handleBatchDelete = () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请选择要删除的项目')
    return
  }

  ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 个项目吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await batchDeleteOperationProjects(selectedIds.value)
      ElMessage.success('批量删除成功')
      selectedIds.value = []
      fetchProjects()
    } catch (error) {
      ElMessage.error('批量删除失败')
      console.error('Error batch deleting projects:', error)
    }
  })
}

// 更新项目状态
const handleStatusChange = async (row: OperationProject, status: string) => {
  try {
    await updateOperationProjectStatus(row.id, status as any)
    ElMessage.success('状态更新成功')
    fetchProjects()
  } catch (error) {
    ElMessage.error('状态更新失败')
    console.error('Error updating status:', error)
  }
}

// 创建项目
const handleCreate = () => {
  router.push('/admin/pms/project/edit')
}

// 表格选择变化
const handleSelectionChange = (selection: any[]) => {
  selectedIds.value = selection.map(item => item.id)
}

onMounted(() => {
  fetchProjects()
})
</script>

<template>
  <div class="project-list">
    <!-- 搜索筛选区 -->
    <el-card shadow="hover" class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键字">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入项目名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="项目类型">
          <el-select v-model="searchForm.projectType" placeholder="请选择" clearable style="width: 150px">
            <el-option label="推广活动" value="promotion" />
            <el-option label="营销活动" value="activity" />
            <el-option label="合作项目" value="cooperation" />
          </el-select>
        </el-form-item>
        <el-form-item label="项目状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 120px">
            <el-option label="策划中" value="planning" />
            <el-option label="进行中" value="ongoing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <i class="fa fa-search"></i> 查询
          </el-button>
          <el-button @click="handleReset">
            <i class="fa fa-redo"></i> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 操作按钮区 -->
    <el-card shadow="hover" class="toolbar-card">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-button type="primary" @click="handleCreate">
            <i class="fa fa-plus"></i> 新建项目
          </el-button>
          <el-button
            type="danger"
            :disabled="selectedIds.length === 0"
            @click="handleBatchDelete"
          >
            <i class="fa fa-trash"></i> 批量删除
          </el-button>
        </div>
        <div class="toolbar-right">
          <span class="selected-count" v-if="selectedIds.length > 0">
            已选择 {{ selectedIds.length }} 项
          </span>
        </div>
      </div>
    </el-card>

    <!-- 表格区 -->
    <el-card shadow="hover" class="table-card">
      <el-table
        :data="tableData"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="项目 ID" width="80" />
        <el-table-column prop="projectName" label="项目名称" min-width="180" />
        <el-table-column label="项目类型" width="120">
          <template #default="{ row }">
            <el-tag :type="projectTypeMap[row.projectType]?.type">
              {{ projectTypeMap[row.projectType]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="项目状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="budget" label="预算" width="100">
          <template #default="{ row }">
            <span v-if="row.budget">¥{{ row.budget.toLocaleString() }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="startDate" label="开始日期" width="120" />
        <el-table-column prop="endDate" label="结束日期" width="120" />
        <el-table-column prop="managerName" label="负责人" width="100" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <i class="fa fa-eye"></i> 查看
            </el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              <i class="fa fa-edit"></i> 编辑
            </el-button>
            <el-dropdown trigger="click">
              <el-button type="primary" link size="small">
                更多 <i class="fa fa-angle-down"></i>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-if="row.status !== 'completed'"
                    @click="handleStatusChange(row, 'completed')"
                  >
                    标记为已完成
                  </el-dropdown-item>
                  <el-dropdown-item
                    v-if="row.status !== 'cancelled'"
                    @click="handleStatusChange(row, 'cancelled')"
                  >
                    标记为已取消
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="handleDelete(row)">
                    <span class="text-danger">删除</span>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handlePageSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.project-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-card,
.toolbar-card,
.table-card {
  border-radius: 8px;
  overflow: hidden;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toolbar-left {
  display: flex;
  gap: 12px;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.selected-count {
  font-size: 14px;
  color: #666666;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.text-danger {
  color: #f56c6c;
}
</style>
