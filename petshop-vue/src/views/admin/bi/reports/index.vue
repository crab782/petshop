<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Download,
  Star,
  Calendar,
  RefreshCw,
  FileText,
} from 'lucide-vue-next'
import type { Report } from '@/api/bi/reports'

interface ReportWithFavorite extends Report {
  isFavorite?: boolean
}
import {
  getReports,
  deleteReport,
  toggleReportStatus,
  generateReport,
} from '@/api/bi/reports'
import { useBiReportsStore } from '@/stores/bi/reports'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const router = useRouter()
const reportsStore = useBiReportsStore()

const reportList = ref<ReportWithFavorite[]>([])
const loading = ref(false)
const total = ref(0)
const searchForm = reactive({
  keyword: '',
  category: '',
  status: '',
  type: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
})

const categoryOptions = [
  { label: '营收报表', value: 'revenue' },
  { label: '订单报表', value: 'order' },
  { label: '用户报表', value: 'user' },
  { label: '商家报表', value: 'merchant' },
  { label: '商品报表', value: 'product' },
  { label: '服务报表', value: 'service' },
  { label: '综合报表', value: 'comprehensive' },
]

const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '已发布', value: 'published' },
  { label: '已归档', value: 'archived' },
]

const typeOptions = [
  { label: '日报', value: 'daily' },
  { label: '周报', value: 'weekly' },
  { label: '月报', value: 'monthly' },
  { label: '季报', value: 'quarterly' },
  { label: '年报', value: 'yearly' },
  { label: '自定义', value: 'custom' },
]

const fetchReports = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
    }
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.category) params.category = searchForm.category
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.type) params.type = searchForm.type
    if (searchForm.startDate) params.startDate = searchForm.startDate
    if (searchForm.endDate) params.endDate = searchForm.endDate

    const res = await getReports(params)
    reportList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    toast.error('获取报表列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchReports()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.category = ''
  searchForm.status = ''
  searchForm.type = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  pagination.page = 1
  fetchReports()
}

const handleView = (row: Report) => {
  router.push(`/admin/bi/reports/view?id=${row.id}`)
}

const handleEdit = (row: Report) => {
  router.push(`/admin/bi/reports/create?id=${row.id}`)
}

const handleCreate = () => {
  router.push('/admin/bi/reports/create')
}

const handleDelete = async (row: Report) => {
  if (!confirm('确定要删除该报表吗？')) return
  
  try {
    await deleteReport(row.id)
    toast.success('删除成功')
    fetchReports()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleStatus = async (row: Report) => {
  const newStatus = row.status === 'published' ? 'draft' : 'published'
  const statusText = newStatus === 'published' ? '发布' : '下架'
  
  if (!confirm(`确定要${statusText}该报表吗？`)) return
  
  try {
    await toggleReportStatus(row.id, newStatus)
    toast.success(`${statusText}成功`)
    fetchReports()
  } catch (error) {
    toast.error(`${statusText}失败`)
  }
}

const handleGenerate = async (row: Report) => {
  try {
    await generateReport(row.id, {
      format: 'pdf',
      includeCharts: true,
      includeRawData: true,
    })
    toast.success('报表生成任务已提交')
    fetchReports()
  } catch (error: any) {
    toast.error(error.response?.data?.message || '生成失败')
  }
}

const handleFavorite = async (row: ReportWithFavorite) => {
  try {
    const wasFavorite = row.isFavorite
    await reportsStore.toggleFavorite(row.id)
    row.isFavorite = !wasFavorite
    toast.success(row.isFavorite ? '已收藏' : '已取消收藏')
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleScheduled = (row: Report) => {
  router.push(`/admin/bi/reports/scheduled?reportId=${row.id}`)
}

const formatPeriod = (type: string) => {
  const map: Record<string, string> = {
    daily: '日报',
    weekly: '周报',
    monthly: '月报',
    quarterly: '季报',
    yearly: '年报',
    custom: '自定义',
  }
  return map[type] || type
}

const formatCategory = (category: string) => {
  const map: Record<string, string> = {
    revenue: '营收',
    order: '订单',
    user: '用户',
    merchant: '商家',
    product: '商品',
    service: '服务',
    comprehensive: '综合',
  }
  return map[category] || category
}

const getStatusBadgeClass = (status: string) => {
  const classes: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700',
    published: 'bg-green-100 text-green-700',
    archived: 'bg-yellow-100 text-yellow-700',
  }
  return classes[status] || 'bg-gray-100 text-gray-700'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已归档',
  }
  return map[status] || status
}

onMounted(() => {
  fetchReports()
})
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-900">报表中心</h2>
      <Button @click="handleCreate">
        <Plus class="w-4 h-4 mr-2" />
        创建报表
      </Button>
    </div>

    <Card class="mb-6">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-1">
            <label class="text-sm text-gray-500">关键字</label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input v-model="searchForm.keyword" placeholder="报表名称/描述" class="w-48 pl-9" @keyup.enter="handleSearch" />
            </div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">报表类别</label>
            <Select v-model="searchForm.category">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in categoryOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">报表类型</label>
            <Select v-model="searchForm.type">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">状态</label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2 items-end">
            <div class="space-y-1">
              <label class="text-sm text-gray-500">开始日期</label>
              <Input type="date" v-model="searchForm.startDate" class="w-36" />
            </div>
            <span class="text-gray-500 pb-2">至</span>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">结束日期</label>
              <Input type="date" v-model="searchForm.endDate" class="w-36" />
            </div>
          </div>
          <Button @click="handleSearch">
            <Search class="w-4 h-4 mr-2" />
            查询
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>报表列表</CardTitle>
          <span class="text-sm text-gray-500">共 {{ total }} 条</span>
        </div>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-16">ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500">报表名称</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-500 w-20">类别</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-500 w-20">周期</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-500 w-24">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500">描述</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-40">最后生成时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-40">创建时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-72">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in reportList" :key="index" class="border-b last:border-0 hover:bg-gray-50">
                <td class="py-3 px-4 text-sm text-gray-900">{{ row.id }}</td>
                <td class="py-3 px-4 text-sm text-gray-900 truncate max-w-[180px]">{{ row.name }}</td>
                <td class="py-3 px-4 text-center">
                  <Badge variant="outline">{{ formatCategory(row.category) }}</Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-900 text-center">{{ formatPeriod(row.type) }}</td>
                <td class="py-3 px-4 text-center">
                  <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium" :class="getStatusBadgeClass(row.status)">
                    {{ getStatusText(row.status) }}
                  </span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-500 truncate max-w-[200px]">{{ row.description }}</td>
                <td class="py-3 px-4 text-sm text-gray-500">{{ row.lastGeneratedAt }}</td>
                <td class="py-3 px-4 text-sm text-gray-500">{{ row.createdAt }}</td>
                <td class="py-3 px-4">
                  <div class="flex gap-1 flex-wrap">
                    <Button variant="ghost" size="sm" @click="handleView(row)">
                      <Eye class="w-4 h-4 mr-1" />
                      查看
                    </Button>
                    <Button variant="ghost" size="sm" @click="handleEdit(row)">
                      <Pencil class="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                    <Button variant="ghost" size="sm" :class="row.status === 'published' ? 'text-yellow-600' : 'text-green-600'" @click="handleToggleStatus(row)">
                      {{ row.status === 'published' ? '下架' : '发布' }}
                    </Button>
                    <Button variant="ghost" size="sm" @click="handleGenerate(row)">
                      <FileText class="w-4 h-4 mr-1" />
                      生成
                    </Button>
                    <Button variant="ghost" size="sm" class="text-green-600" @click="handleScheduled(row)">
                      <Calendar class="w-4 h-4 mr-1" />
                      定时
                    </Button>
                    <Button variant="ghost" size="sm" class="text-yellow-600" @click="handleFavorite(row)">
                      <Star class="w-4 h-4" :class="row.isFavorite ? 'fill-yellow-500 text-yellow-500' : ''" />
                    </Button>
                    <Button variant="ghost" size="sm" class="text-red-600" @click="handleDelete(row)">
                      <Trash2 class="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-between items-center mt-4">
          <span class="text-sm text-gray-500">共 {{ total }} 条</span>
          <div class="flex gap-2 items-center">
            <Select v-model="pagination.pageSize" @update:model-value="fetchReports">
              <SelectTrigger class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="10">10</SelectItem>
                <SelectItem :value="20">20</SelectItem>
                <SelectItem :value="50">50</SelectItem>
                <SelectItem :value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <span class="text-sm text-gray-500">条/页</span>
            <div class="flex gap-1">
              <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchReports()">上一页</Button>
              <Button variant="outline" size="sm" :disabled="pagination.page * pagination.pageSize >= total" @click="pagination.page++; fetchReports()">下一页</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
