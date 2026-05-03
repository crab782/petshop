<template>
  <div class="p-5">
    <Card>
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-semibold">供应商管理</span>
        </div>
      </template>

      <div class="grid grid-cols-4 gap-5 mb-4">
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <Store class="w-4 h-4" />
            <span class="text-sm">总供应商数</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.total }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <CheckCircle class="w-4 h-4 text-green-500" />
            <span class="text-sm">活跃供应商</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.active }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <AlertTriangle class="w-4 h-4 text-yellow-500" />
            <span class="text-sm">不活跃供应商</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.inactive }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <XCircle class="w-4 h-4 text-red-500" />
            <span class="text-sm">黑名单供应商</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.blacklisted }}</div>
        </div>
      </div>

      <div class="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">供应商名称</label>
          <Input v-model="searchForm.name" placeholder="请输入供应商名称" class="w-48" />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">供应商类型</label>
          <Select v-model="searchForm.type">
            <SelectTrigger class="w-36">
              <SelectValue placeholder="请选择类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="product">商品供应商</SelectItem>
              <SelectItem value="service">服务供应商</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">状态</label>
          <Select v-model="searchForm.status">
            <SelectTrigger class="w-36">
              <SelectValue placeholder="请选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">待审核</SelectItem>
              <SelectItem value="active">活跃</SelectItem>
              <SelectItem value="inactive">不活跃</SelectItem>
              <SelectItem value="blacklisted">黑名单</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex gap-2">
          <Button @click="handleSearch">
            <Search class="w-4 h-4 mr-2" />
            搜索
          </Button>
          <Button variant="outline" @click="resetSearch">
            <RefreshCw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr class="bg-muted/50">
              <th class="px-4 py-3 text-left text-sm font-medium border-b">供应商名称</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">类型</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">等级</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">评分</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">联系人</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">联系电话</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">状态</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                <div class="flex items-center justify-center">
                  <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  加载中...
                </div>
              </td>
            </tr>
            <tr v-else-if="tableData.length === 0">
              <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">暂无数据</td>
            </tr>
            <tr v-else v-for="row in tableData" :key="row.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-4 py-3 text-sm border-b">{{ row.supplierName }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <Badge :variant="row.supplierType === 'product' ? 'default' : 'secondary'">
                  {{ row.supplierType === 'product' ? '商品' : '服务' }}
                </Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">
                <Badge :variant="getLevelVariant(row.level)">
                  {{ getLevelText(row.level) }}
                </Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">
                <div class="flex items-center gap-1">
                  <Star v-for="i in 5" :key="i" class="w-4 h-4" :class="i <= row.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'" />
                </div>
              </td>
              <td class="px-4 py-3 text-sm border-b">{{ row.contactPerson }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.contactPhone }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <Badge :variant="getStatusVariant(row.status)">
                  {{ getStatusText(row.status) }}
                </Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">
                <div class="flex gap-2">
                  <Button variant="ghost" size="sm" @click="handleView(row)">查看</Button>
                  <Button variant="ghost" size="sm" @click="handleEdit(row)">编辑</Button>
                  <Button v-if="row.status !== 'blacklisted'" variant="ghost" size="sm" class="text-red-600 hover:text-red-700" @click="handleBlacklist(row)">加入黑名单</Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between mt-4 pt-4 border-t">
        <div class="text-sm text-muted-foreground">
          共 {{ pagination.total }} 条记录
        </div>
        <div class="flex items-center gap-2">
          <select v-model="pagination.size" class="h-9 rounded-md border border-input bg-background px-3 text-sm" @change="fetchData">
            <option :value="10">10条/页</option>
            <option :value="20">20条/页</option>
            <option :value="50">50条/页</option>
            <option :value="100">100条/页</option>
          </select>
          <div class="flex gap-1">
            <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchData()">上一页</Button>
            <Button variant="outline" size="sm" :disabled="pagination.page * pagination.size >= pagination.total" @click="pagination.page++; fetchData()">下一页</Button>
          </div>
        </div>
      </div>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>供应商详情</DialogTitle>
        </DialogHeader>
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">供应商名称</label>
            <p class="text-sm font-medium">{{ currentSupplier.supplierName }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">供应商类型</label>
            <p class="text-sm font-medium">{{ currentSupplier.supplierType === 'product' ? '商品供应商' : '服务供应商' }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">联系人</label>
            <p class="text-sm font-medium">{{ currentSupplier.contactPerson }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">联系电话</label>
            <p class="text-sm font-medium">{{ currentSupplier.contactPhone }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">联系邮箱</label>
            <p class="text-sm font-medium">{{ currentSupplier.contactEmail }}</p>
          </div>
          <div class="space-y-1 col-span-2">
            <label class="text-sm text-muted-foreground">地址</label>
            <p class="text-sm font-medium">{{ currentSupplier.address }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">等级</label>
            <p>
              <Badge :variant="getLevelVariant(currentSupplier.level)">
                {{ getLevelText(currentSupplier.level) }}
              </Badge>
            </p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">评分</label>
            <div class="flex items-center gap-1">
              <Star v-for="i in 5" :key="i" class="w-4 h-4" :class="i <= currentSupplier.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'" />
            </div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">状态</label>
            <p>
              <Badge :variant="getStatusVariant(currentSupplier.status)">
                {{ getStatusText(currentSupplier.status) }}
              </Badge>
            </p>
          </div>
          <div class="space-y-1 col-span-2">
            <label class="text-sm text-muted-foreground">资质</label>
            <p class="text-sm font-medium">{{ currentSupplier.qualification || '暂无' }}</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Store, CheckCircle, AlertTriangle, XCircle, Search, RefreshCw, Star } from 'lucide-vue-next'
import { getSupplierList, updateSupplier, blacklistSupplier } from '@/api/erp/supplier'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

const statistics = ref({
  total: 0,
  active: 0,
  inactive: 0,
  blacklisted: 0
})

const searchForm = reactive({
  name: '',
  type: '',
  status: ''
})

const tableData = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const dialogVisible = ref(false)
const currentSupplier = ref<any>({})

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getSupplierList({
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    })
    tableData.value = res.data.list
    pagination.total = res.data.total
    
    statistics.value = res.data.statistics || {
      total: 0,
      active: 0,
      inactive: 0,
      blacklisted: 0
    }
  } catch (error) {
    toast.error('加载失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const resetSearch = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handleView = (row: any) => {
  currentSupplier.value = { ...row }
  dialogVisible.value = true
}

const handleEdit = async (row: any) => {
  toast.info('编辑功能开发中')
}

const handleBlacklist = async (row: any) => {
  try {
    if (!confirm('确定要将该供应商加入黑名单吗？')) return
    await blacklistSupplier(row.id)
    toast.success('操作成功')
    fetchData()
  } catch (error: any) {
    toast.error('操作失败')
  }
}

const getLevelVariant = (level: string) => {
  const variants: any = {
    normal: 'outline',
    quality: 'default',
    gold: 'secondary',
    diamond: 'destructive'
  }
  return variants[level] || 'outline'
}

const getLevelText = (level: string) => {
  const texts: any = {
    normal: '普通',
    quality: '优质',
    gold: '金牌',
    diamond: '钻石'
  }
  return texts[level] || level
}

const getStatusVariant = (status: string) => {
  const variants: any = {
    pending: 'secondary',
    active: 'default',
    inactive: 'outline',
    blacklisted: 'destructive'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: any = {
    pending: '待审核',
    active: '活跃',
    inactive: '不活跃',
    blacklisted: '黑名单'
  }
  return texts[status] || status
}

onMounted(() => {
  fetchData()
})
</script>
