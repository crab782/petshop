<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Eye, CheckCircle, XCircle, User } from 'lucide-vue-next'
import { useAsync, usePagination } from '@/composables'
import {
  getStaffList,
  deleteStaff,
  batchDeleteStaff,
  updateStaffStatus,
  type Staff,
  type StaffListParams
} from '@/api/merchant'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

const router = useRouter()

const statusOptions = [
  { label: '全部', value: '' },
  { label: '在职', value: 'active' },
  { label: '休息', value: 'rest' },
  { label: '离职', value: 'resigned' }
]

const searchParams = ref<Partial<StaffListParams>>({
  name: '',
  status: '',
  keyword: ''
})

const {
  loading,
  data: staffList,
  total,
  page,
  size,
  loadData,
  setPage
} = usePagination<StaffListParams, Staff>({
  fetchData: async (params) => {
    const mergedParams: StaffListParams = {
      page: params.page,
      size: params.size,
      ...searchParams.value
    }
    const response = await getStaffList(mergedParams)
    return {
      list: response.list || [],
      total: response.total || 0
    }
  },
  pageSize: 10,
  immediate: true
})

const selectedIds = ref<number[]>([])
const deleteDialogVisible = ref(false)
const deleteType = ref<'single' | 'batch'>('single')
const currentStaff = ref<Staff | null>(null)

const handleSearch = () => {
  setPage(1)
  loadData()
}

const handleReset = () => {
  searchParams.value = {
    name: '',
    status: '',
    keyword: ''
  }
  setPage(1)
  loadData()
}

const handleToggleStatus = async (staff: Staff) => {
  const newStatus = staff.status === 'active' ? 'rest' : 'active'
  try {
    await updateStaffStatus(staff.id, { status: newStatus })
    toast.success('状态切换成功')
    loadData()
  } catch (error) {
    toast.error('状态切换失败')
  }
}

const openDeleteDialog = (staff: Staff) => {
  currentStaff.value = staff
  deleteType.value = 'single'
  deleteDialogVisible.value = true
}

const handleDelete = async () => {
  if (deleteType.value === 'single' && currentStaff.value) {
    try {
      await deleteStaff(currentStaff.value.id)
      toast.success('删除成功')
      deleteDialogVisible.value = false
      loadData()
    } catch (error) {
      toast.error('删除失败')
    }
  }
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请选择要删除的员工')
    return
  }

  try {
    await batchDeleteStaff(selectedIds.value)
    toast.success('批量删除成功')
    selectedIds.value = []
    deleteDialogVisible.value = false
    loadData()
  } catch (error) {
    toast.error('批量删除失败')
  }
}

const handleSelectAll = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.checked) {
    selectedIds.value = staffList.value.map(item => item.id)
  } else {
    selectedIds.value = []
  }
}

const handleSelectRow = (id: number) => {
  const index = selectedIds.value.indexOf(id)
  if (index === -1) {
    selectedIds.value.push(id)
  } else {
    selectedIds.value.splice(index, 1)
  }
}

const handleAddStaff = () => {
  router.push('/merchant/staff/edit')
}

const handleEditStaff = (id: number) => {
  router.push(`/merchant/staff/edit?id=${id}`)
}

const handleViewStaff = (id: number) => {
  router.push(`/merchant/staff/${id}`)
}

const getStatusType = (status: string): 'default' | 'success' | 'secondary' | 'warning' | 'destructive' => {
  const statusMap: Record<string, 'default' | 'success' | 'secondary' | 'warning' | 'destructive'> = {
    active: 'success',
    rest: 'warning',
    resigned: 'secondary'
  }
  return statusMap[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    active: '在职',
    rest: '休息',
    resigned: '离职'
  }
  return statusMap[status] || status
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="staff-page">
    <div class="page-header">
      <h2 class="page-title">员工管理</h2>
      <div class="header-actions">
        <Button variant="default" @click="handleAddStaff">
          <Plus class="w-4 h-4 mr-1" />
          添加员工
        </Button>
      </div>
    </div>

    <div class="filter-section mb-4 p-4 rounded-lg border bg-gray-50/50">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="text-sm font-medium mb-1 block">员工状态</label>
          <select
            v-model="searchParams.status"
            class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>

        <div>
          <label class="text-sm font-medium mb-1 block">关键词</label>
          <Input
            v-model="searchParams.keyword"
            placeholder="搜索员工姓名/职位/技能"
            @keyup.enter="handleSearch"
          />
        </div>
      </div>

      <div class="mt-4 flex gap-2">
        <Button variant="default" @click="handleSearch">
          搜索
        </Button>
        <Button variant="outline" @click="handleReset">
          重置
        </Button>
      </div>
    </div>

    <div v-if="selectedIds.length > 0" class="mb-4 p-3 rounded-lg border bg-blue-50">
      <span class="text-sm">已选择 {{ selectedIds.length }} 项</span>
      <Button variant="destructive" size="sm" class="ml-3" @click="deleteDialogVisible = true">
        批量删除
      </Button>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else class="rounded-md border">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b bg-gray-50/50">
              <th class="h-10 w-10 px-4">
                <input
                  type="checkbox"
                  class="h-4 w-4 rounded border-gray-300"
                  :checked="staffList.length > 0 && selectedIds.length === staffList.length"
                  @change="handleSelectAll"
                />
              </th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">员工</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">职位</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">技能</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">状态</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">入职日期</th>
              <th class="h-10 px-4 text-right font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="staffList.length === 0">
              <td colspan="7" class="h-24 text-center text-gray-500">
                暂无员工数据
              </td>
            </tr>
            <tr v-for="staff in staffList" :key="staff.id" class="border-b transition-colors hover:bg-gray-50/30">
              <td class="px-4 py-3">
                <input
                  type="checkbox"
                  class="h-4 w-4 rounded border-gray-300"
                  :checked="selectedIds.includes(staff.id)"
                  @change="handleSelectRow(staff.id)"
                />
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <User class="w-5 h-5 text-gray-400" />
                  </div>
                  <div>
                    <p class="font-medium">{{ staff.name }}</p>
                    <p class="text-xs text-gray-500">{{ staff.phone }}</p>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">{{ staff.position }}</td>
              <td class="px-4 py-3">
                <div class="flex flex-wrap gap-1">
                  <Badge v-for="(skill, index) in (staff.skills || []).slice(0, 2)" :key="index" variant="outline" class="text-xs">
                    {{ skill }}
                  </Badge>
                  <span v-if="(staff.skills || []).length > 2" class="text-xs text-gray-500">
                    +{{ staff.skills.length - 2 }}
                  </span>
                </div>
              </td>
              <td class="px-4 py-3">
                <Badge :variant="getStatusType(staff.status)">
                  {{ getStatusText(staff.status) }}
                </Badge>
              </td>
              <td class="px-4 py-3">{{ formatDate(staff.createdAt) }}</td>
              <td class="px-4 py-3 text-right">
                <div class="flex gap-1 justify-end">
                  <Button variant="ghost" size="sm" @click="handleToggleStatus(staff)">
                    <CheckCircle v-if="staff.status === 'rest'" class="w-4 h-4" />
                    <XCircle v-else class="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" @click="handleViewStaff(staff.id)">
                    <Eye class="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" @click="handleEditStaff(staff.id)">
                    <Pencil class="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" @click="openDeleteDialog(staff)">
                    <Trash2 class="w-4 h-4" />
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between px-4 py-3 border-t">
        <span class="text-sm text-gray-500">
          共 {{ total }} 条数据，每页 {{ size }} 条
        </span>
        <div class="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            :disabled="page === 1"
            @click="setPage(page - 1)"
          >
            上一页
          </Button>
          <Button
            variant="outline"
            size="sm"
            :disabled="page * size >= total"
            @click="setPage(page + 1)"
          >
            下一页
          </Button>
        </div>
      </div>
    </div>

    <AlertDialog v-model:open="deleteDialogVisible">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认删除</AlertDialogTitle>
          <AlertDialogDescription>
            <template v-if="deleteType === 'single'">
              确定要删除员工 "{{ currentStaff?.name }}" 吗？此操作不可恢复。
            </template>
            <template v-else>
              确定要删除选中的 {{ selectedIds.length }} 个员工吗？此操作不可恢复。
            </template>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="deleteDialogVisible = false">取消</AlertDialogCancel>
          <AlertDialogAction
            class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            @click="deleteType === 'single' ? handleDelete() : handleBatchDelete()"
          >
            确定
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<style scoped>
.staff-page {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}
</style>
