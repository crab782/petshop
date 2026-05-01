<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, RefreshCcw, Trash2, Eye, Edit2, Plus, FolderOpen, CheckCircle2, X } from 'lucide-vue-next'
import type { OperationProject } from '@/api/pms/operation-project'
import {
  getOperationProjects,
  deleteOperationProject,
  batchDeleteOperationProjects,
  updateOperationProjectStatus
} from '@/api/pms/operation-project'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Label from '@/components/ui/label/Label.vue'
import { cn } from '@/lib/utils'

const router = useRouter()

const tableData = ref<OperationProject[]>([])
const loading = ref(false)
const total = ref(0)

const searchForm = reactive({
  keyword: '',
  projectType: '',
  status: '',
  dateRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 10
})

const selectedIds = ref<number[]>([])

const projectTypeMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'outline' }> = {
  promotion: { text: '推广活动', variant: 'default' },
  activity: { text: '营销活动', variant: 'secondary' },
  cooperation: { text: '合作项目', variant: 'outline' }
}

const statusMap: Record<string, { text: string; variant: 'default' | 'success' | 'warning' | 'destructive' }> = {
  planning: { text: '策划中', variant: 'default' },
  ongoing: { text: '进行中', variant: 'success' },
  completed: { text: '已完成', variant: 'success' },
  cancelled: { text: '已取消', variant: 'destructive' }
}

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
    toast.error('获取项目列表失败')
    console.error('Error fetching projects:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchProjects()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.projectType = ''
  searchForm.status = ''
  searchForm.dateRange = []
  pagination.page = 1
  fetchProjects()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchProjects()
}

const handlePageSizeChange = (pageSize: number) => {
  pagination.pageSize = pageSize
  pagination.page = 1
  fetchProjects()
}

const handleView = (row: OperationProject) => {
  router.push(`/admin/pms/project/monitor?id=${row.id}`)
}

const handleEdit = (row: OperationProject) => {
  router.push(`/admin/pms/project/edit?id=${row.id}`)
}

const handleDelete = (row: OperationProject) => {
  if (!confirm('确定要删除该项目吗？')) {
    return
  }
  
  deleteOperationProject(row.id).then(() => {
    toast.success('删除成功')
    fetchProjects()
  }).catch((error) => {
    toast.error('删除失败')
    console.error('Error deleting project:', error)
  })
}

const handleBatchDelete = () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请选择要删除的项目')
    return
  }

  if (!confirm(`确定要删除选中的 ${selectedIds.value.length} 个项目吗？`)) {
    return
  }

  batchDeleteOperationProjects(selectedIds.value).then(() => {
    toast.success('批量删除成功')
    selectedIds.value = []
    fetchProjects()
  }).catch((error) => {
    toast.error('批量删除失败')
    console.error('Error batch deleting projects:', error)
  })
}

const handleStatusChange = async (row: OperationProject, status: string) => {
  try {
    await updateOperationProjectStatus(row.id, status as any)
    toast.success('状态更新成功')
    fetchProjects()
  } catch (error) {
    toast.error('状态更新失败')
    console.error('Error updating status:', error)
  }
}

const handleCreate = () => {
  router.push('/admin/pms/project/edit')
}

const handleSelectionChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const rowId = target.value
  const row = tableData.value.find(item => item.id.toString() === rowId)
  if (row && target.checked) {
    if (!selectedIds.value.find(id => id === row.id)) {
      selectedIds.value.push(row.id)
    }
  } else if (row) {
    selectedIds.value = selectedIds.value.filter(id => id !== row.id)
  }
}

onMounted(() => {
  fetchProjects()
})
</script>

<template>
  <div class="project-list">
    <Card class="search-card">
      <CardContent class="pt-6">
        <div class="search-form">
          <div class="form-item">
            <Label>关键字</Label>
            <Input
              v-model="searchForm.keyword"
              placeholder="请输入项目名称"
              class="w-[200px]"
            />
          </div>
          <div class="form-item">
            <Label>项目类型</Label>
            <Select v-model="searchForm.projectType">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="promotion">推广活动</SelectItem>
                <SelectItem value="activity">营销活动</SelectItem>
                <SelectItem value="cooperation">合作项目</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="form-item">
            <Label>项目状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="planning">策划中</SelectItem>
                <SelectItem value="ongoing">进行中</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="form-item">
            <Label>时间范围</Label>
            <Input
              v-model="searchForm.dateRange[0]"
              type="date"
              class="w-[120px]"
            />
          </div>
          <div class="form-item">
            <Label>至</Label>
            <Input
              v-model="searchForm.dateRange[1]"
              type="date"
              class="w-[120px]"
            />
          </div>
          <div class="form-actions">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-1" />
              查询
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCcw class="w-4 h-4 mr-1" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="toolbar-card">
      <CardContent class="pt-6">
        <div class="toolbar">
          <div class="toolbar-left">
            <Button @click="handleCreate">
              <Plus class="w-4 h-4 mr-1" />
              新建项目
            </Button>
            <Button
              variant="destructive"
              :disabled="selectedIds.length === 0"
              @click="handleBatchDelete"
            >
              <Trash2 class="w-4 h-4 mr-1" />
              批量删除
            </Button>
          </div>
          <div class="toolbar-right">
            <span v-if="selectedIds.length > 0" class="selected-count">
              已选择 {{ selectedIds.length }} 项
            </span>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="table-card">
      <CardContent class="p-0">
        <div class="table-wrapper">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-[50px]"></TableHead>
                <TableHead class="w-[80px]">项目 ID</TableHead>
                <TableHead>项目名称</TableHead>
                <TableHead class="w-[120px]">项目类型</TableHead>
                <TableHead class="w-[100px]">项目状态</TableHead>
                <TableHead class="w-[100px]">预算</TableHead>
                <TableHead class="w-[120px]">开始日期</TableHead>
                <TableHead class="w-[120px]">结束日期</TableHead>
                <TableHead class="w-[100px]">负责人</TableHead>
                <TableHead class="w-[280px] text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow
                v-for="row in tableData"
                :key="row.id"
              >
                <TableCell>
                  <input
                    type="checkbox"
                    :value="row.id"
                    @change="handleSelectionChange"
                    class="w-4 h-4 rounded border-gray-300"
                  />
                </TableCell>
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.projectName }}</TableCell>
                <TableCell>
                  <Badge :variant="projectTypeMap[row.projectType]?.variant">
                    {{ projectTypeMap[row.projectType]?.text }}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge :variant="statusMap[row.status]?.variant">
                    {{ statusMap[row.status]?.text }}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span v-if="row.budget">¥{{ row.budget.toLocaleString() }}</span>
                  <span v-else>-</span>
                </TableCell>
                <TableCell>{{ row.startDate }}</TableCell>
                <TableCell>{{ row.endDate }}</TableCell>
                <TableCell>{{ row.managerName }}</TableCell>
                <TableCell class="text-right">
                  <div class="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      @click="handleView(row)"
                    >
                      <Eye class="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      @click="handleEdit(row)"
                    >
                      <Edit2 class="w-4 h-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger as-child>
                        <Button variant="ghost" size="sm">
                          更多
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          v-if="row.status !== 'completed'"
                          @click="handleStatusChange(row, 'completed')"
                        >
                          <CheckCircle2 class="w-4 h-4 mr-2" />
                          标记为已完成
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          v-if="row.status !== 'cancelled'"
                          @click="handleStatusChange(row, 'cancelled')"
                        >
                          <X class="w-4 h-4 mr-2" />
                          标记为已取消
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          class="text-red-600"
                          @click="handleDelete(row)"
                        >
                          <Trash2 class="w-4 h-4 mr-2" />
                          删除
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div class="pagination-container">
          <div class="pagination-info">
            共 {{ total }} 条
          </div>
          <div class="pagination-controls">
            <Select v-model="pagination.pageSize" @update:model-value="handlePageSizeChange">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <div class="page-numbers">
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.page === 1"
                @click="handlePageChange(pagination.page - 1)"
              >
                上一页
              </Button>
              <span class="page-number">{{ pagination.page }}</span>
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.page * pagination.pageSize >= total"
                @click="handlePageChange(pagination.page + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.project-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
}

.search-card,
.toolbar-card,
.table-card {
  border-radius: 8px;
  overflow: hidden;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-end;

  .form-item {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .form-actions {
    display: flex;
    gap: 8px;
    padding-bottom: 2px;
  }
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .toolbar-left {
    display: flex;
    gap: 12px;
  }

  .toolbar-right {
    display: flex;
    align-items: center;
    gap: 12px;

    .selected-count {
      font-size: 14px;
      color: #666666;
    }
  }
}

.table-card {
  .table-wrapper {
    max-height: 500px;
    overflow-y: auto;
  }

  .pagination-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    border-top: 1px solid #e5e7eb;

    .pagination-info {
      font-size: 14px;
      color: #6b7280;
    }

    .pagination-controls {
      display: flex;
      align-items: center;
      gap: 16px;

      .page-numbers {
        display: flex;
        align-items: center;
        gap: 8px;

        .page-number {
          font-size: 14px;
          color: #374151;
          min-width: 32px;
          text-align: center;
        }
      }
    }
  }
}
</style>
