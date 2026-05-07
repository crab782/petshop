﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getPriceGuides,
  createPriceGuide,
  updatePriceGuide,
  deletePriceGuide,
  getPriceGuideStatistics,
  type PriceGuide,
  type PriceGuideRequest
} from '@/api/pms/service-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  RefreshCw,
  Plus,
  Edit,
  Trash2,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart3
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

const loading = ref(false)
const priceGuideList = ref<PriceGuide[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const categoryFilter = ref('')
const regionFilter = ref('')

const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)

const priceGuideForm = ref<PriceGuideRequest>({
  serviceName: '',
  category: '',
  region: '',
  minPrice: 0,
  maxPrice: 0,
  suggestedPrice: 0,
  unit: '次',
  description: '',
  status: 'active'
})

const statistics = ref({
  totalCount: 0,
  activeCount: 0,
  avgPrice: 0,
  priceRange: ''
})

const filteredList = computed(() => {
  let result = priceGuideList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (categoryFilter.value) {
    result = result.filter(item => item.category === categoryFilter.value)
  }

  if (regionFilter.value) {
    result = result.filter(item => item.region === regionFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.serviceName?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query)
    )
  }

  return result
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const handleSearch = () => {
  setPage(1)
  setTotal(filteredList.value.length)
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  categoryFilter.value = ''
  regionFilter.value = ''
  loadPriceGuides()
}

const handleAdd = () => {
  isEdit.value = false
  priceGuideForm.value = {
    serviceName: '',
    category: '',
    region: '',
    minPrice: 0,
    maxPrice: 0,
    suggestedPrice: 0,
    unit: '次',
    description: '',
    status: 'active'
  }
  dialogVisible.value = true
}

const handleEdit = (guide: PriceGuide) => {
  isEdit.value = true
  priceGuideForm.value = {
    serviceName: guide.serviceName,
    category: guide.category,
    region: guide.region,
    minPrice: guide.minPrice,
    maxPrice: guide.maxPrice,
    suggestedPrice: guide.suggestedPrice,
    unit: guide.unit,
    description: guide.description || '',
    status: guide.status
  }
  dialogVisible.value = true
}

const handleDelete = async (guide: PriceGuide) => {
  if (!confirm(`确定要删除价格指导 "${guide.serviceName}" 吗？`)) {
    return
  }

  try {
    const res = await deletePriceGuide(guide.id)
    if (res.code === 200) {
      toast.success('删除成功')
      loadPriceGuides()
    }
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting price guide:', error)
  }
}

const handleSubmit = async () => {
  if (!priceGuideForm.value.serviceName) {
    toast.warning('请输入服务名称')
    return
  }

  if (!priceGuideForm.value.category) {
    toast.warning('请选择服务类别')
    return
  }

  if (priceGuideForm.value.minPrice > priceGuideForm.value.maxPrice) {
    toast.warning('最低价格不能大于最高价格')
    return
  }

  submitting.value = true
  try {
    let res
    if (isEdit.value) {
      res = await updatePriceGuide(priceGuideForm.value)
    } else {
      res = await createPriceGuide(priceGuideForm.value)
    }

    if (res.code === 200) {
      toast.success(isEdit.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadPriceGuides()
    }
  } catch (error: any) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
    console.error('Error submitting price guide:', error)
  } finally {
    submitting.value = false
  }
}

const loadPriceGuides = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      category: categoryFilter.value || undefined,
      region: regionFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getPriceGuides(params)
    if (res.code === 200 && res.data) {
      priceGuideList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载价格指导失败')
    console.error('Error loading price guides:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getPriceGuideStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    active: 'default',
    inactive: 'secondary'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    active: '生效中',
    inactive: '已停用'
  }
  return texts[status] || status
}

const getCategoryText = (category: string) => {
  const texts: Record<string, string> = {
    grooming: '美容服务',
    boarding: '寄养服务',
    medical: '医疗服务',
    training: '训练服务',
    other: '其他服务'
  }
  return texts[category] || category
}

const getTrendIcon = (trend: string) => {
  const icons: Record<string, any> = {
    up: TrendingUp,
    down: TrendingDown,
    stable: Minus
  }
  return icons[trend] || Minus
}

const getTrendColor = (trend: string) => {
  const colors: Record<string, string> = {
    up: 'text-red-500',
    down: 'text-green-500',
    stable: 'text-gray-500'
  }
  return colors[trend] || 'text-gray-500'
}

onMounted(() => {
  loadPriceGuides()
})
</script>

<template>
  <div class="price-guide-management p-5">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
      <a href="#/pms/dashboard" class="hover:text-foreground">PMS 首页</a>
      <span>/</span>
      <span>服务项目管控</span>
      <span>/</span>
      <span class="text-foreground font-medium">价格指导管理</span>
    </nav>

    <div class="grid grid-cols-4 gap-4 mb-5">
      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
            <DollarSign :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">指导总数</div>
            <div class="text-2xl font-bold">{{ statistics.totalCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <BarChart3 :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">生效中</div>
            <div class="text-2xl font-bold text-green-500">{{ statistics.activeCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
            <TrendingUp :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">平均价格</div>
            <div class="text-2xl font-bold">¥{{ statistics.avgPrice }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
            <DollarSign :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">价格区间</div>
            <div class="text-lg font-bold">{{ statistics.priceRange }}</div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="search-card mb-5">
      <CardContent class="p-4">
        <div class="flex flex-wrap items-center gap-4">
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">关键词搜索</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="请输入服务名称或描述"
                class="w-64 pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">服务类别</Label>
            <Select v-model="categoryFilter">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="grooming">美容服务</SelectItem>
                <SelectItem value="boarding">寄养服务</SelectItem>
                <SelectItem value="medical">医疗服务</SelectItem>
                <SelectItem value="training">训练服务</SelectItem>
                <SelectItem value="other">其他服务</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">区域</Label>
            <Select v-model="regionFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="beijing">北京</SelectItem>
                <SelectItem value="shanghai">上海</SelectItem>
                <SelectItem value="guangzhou">广州</SelectItem>
                <SelectItem value="shenzhen">深圳</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">状态</Label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="active">生效中</SelectItem>
                <SelectItem value="inactive">已停用</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
            <Button @click="handleAdd">
              <Plus class="h-4 w-4 mr-2" />
              新增指导
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="table-card">
      <CardContent class="p-0">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-muted/50 border-b">
              <tr>
                <th class="px-4 py-3 text-left font-medium">ID</th>
                <th class="px-4 py-3 text-left font-medium">服务名称</th>
                <th class="px-4 py-3 text-left font-medium">服务类别</th>
                <th class="px-4 py-3 text-left font-medium">区域</th>
                <th class="px-4 py-3 text-left font-medium">价格区间</th>
                <th class="px-4 py-3 text-left font-medium">建议价格</th>
                <th class="px-4 py-3 text-left font-medium">计价单位</th>
                <th class="px-4 py-3 text-left font-medium">状态</th>
                <th class="px-4 py-3 text-left font-medium">更新时间</th>
                <th class="px-4 py-3 text-left font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="10" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="paginatedList.length === 0">
                <td colspan="10" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-else v-for="item in paginatedList" :key="item.id" class="border-b hover:bg-muted/30 transition-colors">
                <td class="px-4 py-3">{{ item.id }}</td>
                <td class="px-4 py-3 font-medium">{{ item.serviceName }}</td>
                <td class="px-4 py-3">
                  <Badge variant="outline">{{ getCategoryText(item.category) }}</Badge>
                </td>
                <td class="px-4 py-3">{{ item.region }}</td>
                <td class="px-4 py-3">
                  <span class="text-green-600">¥{{ item.minPrice }}</span>
                  <span class="mx-1">-</span>
                  <span class="text-red-500">¥{{ item.maxPrice }}</span>
                </td>
                <td class="px-4 py-3">
                  <span class="font-bold text-primary">¥{{ item.suggestedPrice }}</span>
                </td>
                <td class="px-4 py-3">{{ item.unit }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadgeVariant(item.status)">
                    {{ getStatusText(item.status) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">{{ item.updatedAt }}</td>
                <td class="px-4 py-3">
                  <div class="flex gap-2">
                    <Button size="sm" variant="outline" @click="handleEdit(item)">
                      <Edit class="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button size="sm" variant="destructive" @click="handleDelete(item)">
                      <Trash2 class="h-4 w-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between px-4 py-3 border-t">
          <div class="text-sm text-muted-foreground">
            共 {{ total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Select :model-value="String(pageSize)" @update:model-value="(v: string) => setPageSize(Number(v))">
              <SelectTrigger class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <span class="text-sm text-muted-foreground">条/页</span>
            <div class="flex gap-1">
              <Button 
                size="sm" 
                variant="outline" 
                :disabled="page <= 1"
                @click="setPage(page - 1)"
              >
                上一页
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                :disabled="page >= Math.ceil(total / pageSize)"
                @click="setPage(page + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ isEdit ? '编辑价格指导' : '新增价格指导' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>服务名称 <span class="text-red-500">*</span></Label>
            <Input
              v-model="priceGuideForm.serviceName"
              placeholder="请输入服务名称"
            />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>服务类别 <span class="text-red-500">*</span></Label>
              <Select v-model="priceGuideForm.category">
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="grooming">美容服务</SelectItem>
                  <SelectItem value="boarding">寄养服务</SelectItem>
                  <SelectItem value="medical">医疗服务</SelectItem>
                  <SelectItem value="training">训练服务</SelectItem>
                  <SelectItem value="other">其他服务</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="space-y-2">
              <Label>区域</Label>
              <Select v-model="priceGuideForm.region">
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beijing">北京</SelectItem>
                  <SelectItem value="shanghai">上海</SelectItem>
                  <SelectItem value="guangzhou">广州</SelectItem>
                  <SelectItem value="shenzhen">深圳</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-4">
            <div class="space-y-2">
              <Label>最低价格</Label>
              <div class="flex items-center gap-1">
                <span class="text-muted-foreground">¥</span>
                <Input
                  v-model.number="priceGuideForm.minPrice"
                  type="number"
                  :min="0"
                />
              </div>
            </div>

            <div class="space-y-2">
              <Label>最高价格</Label>
              <div class="flex items-center gap-1">
                <span class="text-muted-foreground">¥</span>
                <Input
                  v-model.number="priceGuideForm.maxPrice"
                  type="number"
                  :min="0"
                />
              </div>
            </div>

            <div class="space-y-2">
              <Label>建议价格</Label>
              <div class="flex items-center gap-1">
                <span class="text-muted-foreground">¥</span>
                <Input
                  v-model.number="priceGuideForm.suggestedPrice"
                  type="number"
                  :min="0"
                />
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>计价单位</Label>
              <Select v-model="priceGuideForm.unit">
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="次">次</SelectItem>
                  <SelectItem value="小时">小时</SelectItem>
                  <SelectItem value="天">天</SelectItem>
                  <SelectItem value="只">只</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="space-y-2">
              <Label>状态</Label>
              <Select v-model="priceGuideForm.status">
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">生效中</SelectItem>
                  <SelectItem value="inactive">已停用</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="space-y-2">
            <Label>描述说明</Label>
            <Textarea
              v-model="priceGuideForm.description"
              :rows="3"
              placeholder="请输入描述说明"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button :loading="submitting" @click="handleSubmit">
            {{ isEdit ? '更新' : '创建' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
