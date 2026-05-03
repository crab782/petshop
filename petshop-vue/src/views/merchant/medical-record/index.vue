<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit, Trash2, Search, RotateCcw, Eye } from 'lucide-vue-next'
import { toast } from 'sonner'
import { getMerchantMedicalRecords, deleteMerchantMedicalRecord, type MedicalRecord } from '@/api/merchant-medical'
import { usePagination } from '@/composables/usePagination'
import { useSearch } from '@/composables/useSearch'

const router = useRouter()

const medicalRecords = ref<MedicalRecord[]>([])
const loading = ref(false)

const { keyword, debouncedKeyword, filters, setKeyword, setFilter, clearFilters } = useSearch(300)

const dateRange = ref<{ start: string, end: string } | null>(null)

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const filteredRecords = computed(() => {
  let result = [...medicalRecords.value]

  if (debouncedKeyword.value) {
    const searchLower = debouncedKeyword.value.toLowerCase()
    result = result.filter(r => 
      r.petName.toLowerCase().includes(searchLower) ||
      r.diagnosis.toLowerCase().includes(searchLower) ||
      (r.id.toString().includes(searchLower))
    )
  }

  if (dateRange.value && dateRange.value.start && dateRange.value.end) {
    const startDate = new Date(dateRange.value.start)
    const endDate = new Date(dateRange.value.end)
    result = result.filter(r => {
      const recordDate = new Date(r.visitDate)
      return recordDate >= startDate && recordDate <= endDate
    })
  }

  if (filters.value.petId && filters.value.petId !== 'all') {
    result = result.filter(r => r.petId === Number(filters.value.petId))
  }

  if (filters.value.departmentId && filters.value.departmentId !== 'all') {
    result = result.filter(r => r.departmentId === Number(filters.value.departmentId))
  }

  if (filters.value.status && filters.value.status !== 'all') {
    result = result.filter(r => r.status === filters.value.status)
  }

  return result
})

const paginatedRecords = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredRecords.value.slice(start, end)
})

watch(filteredRecords, (newVal) => {
  setTotal(newVal.length)
})

const fetchMedicalRecords = async () => {
  loading.value = true
  try {
    const res = await getMerchantMedicalRecords()
    medicalRecords.value = res || []
    setTotal(medicalRecords.value.length)
  } catch (error) {
    toast.error('获取病历列表失败')
    console.error('获取病历列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  router.push('/merchant/medical-record/edit')
}

const handleEdit = (row: MedicalRecord) => {
  router.push(`/merchant/medical-record/edit?id=${row.id}`)
}

const handleViewDetail = (row: MedicalRecord) => {
  router.push(`/merchant/medical-record/detail?id=${row.id}`)
}

const handleDelete = async (row: MedicalRecord) => {
  if (!confirm(`确定要删除病历"${row.petName} - ${row.diagnosis}"吗？`)) {
    return
  }
  try {
    await deleteMerchantMedicalRecord(row.id)
    toast.success('删除成功')
    fetchMedicalRecords()
  } catch (error: any) {
    toast.error('删除失败')
    console.error('删除失败:', error)
  }
}

const handleSearch = () => {
  setPage(1)
}

const handleReset = () => {
  setKeyword('')
  dateRange.value = null
  clearFilters()
  setPage(1)
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    'completed': 'default',
    'pending': 'secondary',
    'cancelled': 'destructive'
  }
  return variantMap[status] || 'outline'
}

const getStatusText = (status: string) => {
  const statusTextMap: Record<string, string> = {
    'completed': '已完成',
    'pending': '待处理',
    'cancelled': '已取消'
  }
  return statusTextMap[status] || status
}

onMounted(() => {
  fetchMedicalRecords()
})
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-semibold">病历管理</h2>
      <Button @click="handleAdd">
        <Plus class="w-4 h-4 mr-2" />
        新建病历
      </Button>
    </div>

    <div class="bg-gray-50 p-4 rounded-lg mb-4">
      <div class="flex flex-wrap gap-4 items-end">
        <div>
          <label class="block text-sm font-medium mb-1">关键字</label>
          <input 
            v-model="keyword" 
            type="text"
            placeholder="请输入病历编号、宠物名称或诊断"
            class="w-[200px] px-3 py-2 border rounded-md"
          />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">就诊日期</label>
          <div class="flex gap-2">
            <input 
              v-model="dateRange!.start" 
              type="date"
              class="px-3 py-2 border rounded-md"
              placeholder="开始日期"
            />
            <span class="self-center">至</span>
            <input 
              v-model="dateRange!.end" 
              type="date"
              class="px-3 py-2 border rounded-md"
              placeholder="结束日期"
            />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">状态</label>
          <select 
            :value="filters.status || 'all'" 
            class="w-[120px] px-3 py-2 border rounded-md"
            @change="setFilter('status', ($event.target as HTMLSelectElement).value)"
          >
            <option value="all">全部</option>
            <option value="pending">待处理</option>
            <option value="completed">已完成</option>
            <option value="cancelled">已取消</option>
          </select>
        </div>
        <div class="flex gap-2">
          <Button @click="handleSearch">
            <Search class="w-4 h-4 mr-2" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RotateCcw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow overflow-hidden">
      <div v-if="loading" class="flex justify-center items-center p-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
      <table v-else class="w-full">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="px-4 py-3 text-left text-sm font-medium">病历编号</th>
            <th class="px-4 py-3 text-left text-sm font-medium">宠物名称</th>
            <th class="px-4 py-3 text-left text-sm font-medium">就诊日期</th>
            <th class="px-4 py-3 text-left text-sm font-medium">科室</th>
            <th class="px-4 py-3 text-left text-sm font-medium">诊断结果</th>
            <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
            <th class="px-4 py-3 text-left text-sm font-medium">附件</th>
            <th class="px-4 py-3 text-left text-sm font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in paginatedRecords" :key="row.id" class="border-b hover:bg-gray-50">
            <td class="px-4 py-3 text-sm">{{ row.id }}</td>
            <td class="px-4 py-3 text-sm">{{ row.petName }}</td>
            <td class="px-4 py-3 text-sm">{{ formatDate(row.visitDate) }}</td>
            <td class="px-4 py-3 text-sm">{{ row.departmentName }}</td>
            <td class="px-4 py-3 text-sm max-w-[200px] truncate" :title="row.diagnosis">{{ row.diagnosis }}</td>
            <td class="px-4 py-3">
              <Badge :variant="getStatusBadgeVariant(row.status)">
                {{ getStatusText(row.status) }}
              </Badge>
            </td>
            <td class="px-4 py-3 text-sm">
              <span v-if="row.attachments && row.attachments.length > 0">
                {{ row.attachments.length }}
              </span>
              <span v-else>-</span>
            </td>
            <td class="px-4 py-3">
              <div class="flex gap-2">
                <Button variant="link" size="sm" @click="handleViewDetail(row)">
                  <Eye class="w-4 h-4 mr-1" />
                  详情
                </Button>
                <Button variant="link" size="sm" @click="handleEdit(row)">
                  <Edit class="w-4 h-4 mr-1" />
                  编辑
                </Button>
                <Button variant="link" size="sm" class="text-red-500" @click="handleDelete(row)">
                  <Trash2 class="w-4 h-4 mr-1" />
                  删除
                </Button>
              </div>
            </td>
          </tr>
          <tr v-if="paginatedRecords.length === 0">
            <td colspan="8" class="px-4 py-8 text-center text-gray-500">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex justify-end items-center gap-4 mt-4">
      <span class="text-sm text-gray-600">共 {{ total }} 条</span>
      <select 
        :value="pageSize" 
        class="px-2 py-1 border rounded-md"
        @change="handleSizeChange(Number(($event.target as HTMLSelectElement).value))"
      >
        <option :value="10">10条/页</option>
        <option :value="20">20条/页</option>
        <option :value="50">50条/页</option>
      </select>
      <div class="flex gap-1">
        <Button 
          variant="outline" 
          size="sm" 
          :disabled="page === 1"
          @click="handlePageChange(page - 1)"
        >
          上一页
        </Button>
        <span class="px-3 py-1 text-sm">第 {{ page }} 页</span>
        <Button 
          variant="outline" 
          size="sm"
          :disabled="page * pageSize >= total"
          @click="handlePageChange(page + 1)"
        >
          下一页
        </Button>
      </div>
    </div>
  </div>
</template>
