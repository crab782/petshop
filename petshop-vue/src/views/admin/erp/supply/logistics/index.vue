<template>
  <div class="p-5">
    <Card>
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-semibold">物流管理</span>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            添加物流商
          </Button>
        </div>
      </template>

      <div class="grid grid-cols-4 gap-5 mb-4">
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <Truck class="w-4 h-4" />
            <span class="text-sm">合作物流商数</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.total }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <ShoppingBag class="w-4 h-4" />
            <span class="text-sm">本月发货数</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.shipments }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <CheckCircle class="w-4 h-4" />
            <span class="text-sm">准时送达率</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.onTimeRate }}%</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <Timer class="w-4 h-4" />
            <span class="text-sm">平均配送时长</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.avgDays }}天</div>
        </div>
      </div>

      <div class="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">物流商名称</label>
          <Input v-model="searchForm.name" placeholder="请输入物流商名称" class="w-48" />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">状态</label>
          <Select v-model="searchForm.status">
            <SelectTrigger class="w-36">
              <SelectValue placeholder="请选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">启用</SelectItem>
              <SelectItem value="inactive">停用</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">服务类型</label>
          <Select v-model="searchForm.serviceType">
            <SelectTrigger class="w-36">
              <SelectValue placeholder="请选择服务类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="express">普通快递</SelectItem>
              <SelectItem value="cold_chain">冷链物流</SelectItem>
              <SelectItem value="local">同城配送</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex gap-2">
          <Button @click="handleSearch">
            <Search class="w-4 h-4 mr-2" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr class="bg-muted/50">
              <th class="px-4 py-3 text-left text-sm font-medium border-b">物流商名称</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">物流编码</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">服务类型</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">联系人</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">联系电话</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">服务评分</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">状态</th>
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
              <td class="px-4 py-3 text-sm border-b">{{ row.name }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.code }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <Badge v-if="row.serviceType === 'express'" variant="default">普通快递</Badge>
                <Badge v-else-if="row.serviceType === 'cold_chain'" variant="default" class="bg-green-500">冷链物流</Badge>
                <Badge v-else-if="row.serviceType === 'local'" variant="secondary">同城配送</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">{{ row.contactPerson }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.contactPhone }}</td>
              <td class="px-4 py-3 text-sm text-center border-b">
                <div class="flex items-center justify-center gap-1">
                  <Star v-for="i in 5" :key="i" class="w-4 h-4" :class="i <= row.deliveryScore ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'" />
                </div>
              </td>
              <td class="px-4 py-3 text-sm text-center border-b">
                <Badge v-if="row.status === 'active'" variant="default" class="bg-green-500">启用</Badge>
                <Badge v-else variant="outline">停用</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">
                <div class="flex gap-2">
                  <Button variant="ghost" size="sm" @click="handleViewDetail(row)">详情</Button>
                  <Button variant="ghost" size="sm" @click="handleEdit(row)">编辑</Button>
                  <Button v-if="row.status === 'active'" variant="ghost" size="sm" class="text-yellow-600 hover:text-yellow-700" @click="handleToggleStatus(row)">停用</Button>
                  <Button v-else variant="ghost" size="sm" class="text-green-600 hover:text-green-700" @click="handleToggleStatus(row)">启用</Button>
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
          <DialogTitle>物流商详情</DialogTitle>
        </DialogHeader>
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">物流商名称</label>
            <p class="text-sm font-medium">{{ currentLogistics.name }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">物流编码</label>
            <p class="text-sm font-medium">{{ currentLogistics.code }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">服务类型</label>
            <p>
              <Badge v-if="currentLogistics.serviceType === 'express'" variant="default">普通快递</Badge>
              <Badge v-else-if="currentLogistics.serviceType === 'cold_chain'" variant="default" class="bg-green-500">冷链物流</Badge>
              <Badge v-else-if="currentLogistics.serviceType === 'local'" variant="secondary">同城配送</Badge>
            </p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">状态</label>
            <p>
              <Badge v-if="currentLogistics.status === 'active'" variant="default" class="bg-green-500">启用</Badge>
              <Badge v-else variant="outline">停用</Badge>
            </p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">联系人</label>
            <p class="text-sm font-medium">{{ currentLogistics.contactPerson }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">联系电话</label>
            <p class="text-sm font-medium">{{ currentLogistics.contactPhone }}</p>
          </div>
          <div class="space-y-1 col-span-2">
            <label class="text-sm text-muted-foreground">服务评分</label>
            <div class="flex items-center gap-1">
              <Star v-for="i in 5" :key="i" class="w-4 h-4" :class="i <= currentLogistics.deliveryScore ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'" />
            </div>
          </div>
          <div class="space-y-1 col-span-2">
            <label class="text-sm text-muted-foreground">公司地址</label>
            <p class="text-sm font-medium">{{ currentLogistics.address || '-' }}</p>
          </div>
          <div class="space-y-1 col-span-2">
            <label class="text-sm text-muted-foreground">备注</label>
            <p class="text-sm font-medium">{{ currentLogistics.remark || '-' }}</p>
          </div>
        </div>

        <div v-if="currentLogistics.tracks && currentLogistics.tracks.length > 0" class="mt-4 pt-4 border-t">
          <h4 class="text-sm font-medium mb-3">物流跟踪记录</h4>
          <div class="space-y-3">
            <div v-for="(track, index) in currentLogistics.tracks" :key="index" class="flex gap-3">
              <div class="flex flex-col items-center">
                <div class="w-2 h-2 rounded-full bg-primary"></div>
                <div v-if="index < currentLogistics.tracks.length - 1" class="w-0.5 h-full bg-border"></div>
              </div>
              <div class="pb-4">
                <p class="text-xs text-muted-foreground">{{ track.time }}</p>
                <p class="text-sm">{{ track.content }}</p>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="editDialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ isEdit ? '编辑物流商' : '添加物流商' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">物流商名称 <span class="text-red-500">*</span></label>
            <Input v-model="editForm.name" placeholder="请输入物流商名称" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">物流编码 <span class="text-red-500">*</span></label>
            <Input v-model="editForm.code" placeholder="请输入物流编码" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">服务类型 <span class="text-red-500">*</span></label>
            <Select v-model="editForm.serviceType">
              <SelectTrigger>
                <SelectValue placeholder="请选择服务类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="express">普通快递</SelectItem>
                <SelectItem value="cold_chain">冷链物流</SelectItem>
                <SelectItem value="local">同城配送</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">联系人</label>
            <Input v-model="editForm.contactPerson" placeholder="请输入联系人" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">联系电话</label>
            <Input v-model="editForm.contactPhone" placeholder="请输入联系电话" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">公司地址</label>
            <textarea v-model="editForm.address" rows="2" placeholder="请输入公司地址" class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">备注</label>
            <textarea v-model="editForm.remark" rows="3" placeholder="请输入备注" class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="editDialogVisible = false">取消</Button>
          <Button @click="submitEdit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Truck, ShoppingBag, CheckCircle, Timer, Search, RefreshCw, Plus, Star } from 'lucide-vue-next'
import { getLogisticsProviderList, updateLogisticsProvider } from '@/api/erp/logistics'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

const statistics = ref({
  total: 0,
  shipments: 0,
  onTimeRate: 96.8,
  avgDays: 2.5
})

const searchForm = reactive({
  name: '',
  status: '',
  serviceType: ''
})

const tableData = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const dialogVisible = ref(false)
const editDialogVisible = ref(false)
const isEdit = ref(false)
const currentLogistics = ref({
  name: '',
  code: '',
  serviceType: '',
  status: '',
  contactPerson: '',
  contactPhone: '',
  deliveryScore: 0,
  address: '',
  remark: '',
  tracks: []
})

const editForm = reactive({
  id: null,
  name: '',
  code: '',
  serviceType: '',
  contactPerson: '',
  contactPhone: '',
  address: '',
  remark: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getLogisticsProviderList(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.total = res.data.total
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.status = ''
  searchForm.serviceType = ''
  handleSearch()
}

const handleViewDetail = (row: any) => {
  currentLogistics.value = { ...row }
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  isEdit.value = true
  editForm.id = row.id
  editForm.name = row.name
  editForm.code = row.code
  editForm.serviceType = row.serviceType
  editForm.contactPerson = row.contactPerson
  editForm.contactPhone = row.contactPhone
  editForm.address = row.address
  editForm.remark = row.remark
  editDialogVisible.value = true
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(editForm, {
    id: null,
    name: '',
    code: '',
    serviceType: '',
    contactPerson: '',
    contactPhone: '',
    address: '',
    remark: ''
  })
  editDialogVisible.value = true
}

const submitEdit = async () => {
  try {
    const res = await updateLogisticsProvider(editForm)
    if (res.code === 0) {
      toast.success(isEdit.value ? '更新成功' : '添加成功')
      editDialogVisible.value = false
      fetchData()
    }
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const handleToggleStatus = async (row: any) => {
  try {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    const res = await updateLogisticsProvider({
      ...row,
      status: newStatus
    })
    if (res.code === 0) {
      toast.success(newStatus === 'active' ? '启用成功' : '停用成功')
      fetchData()
    }
  } catch (error) {
    toast.error('操作失败')
  }
}

onMounted(() => {
  fetchData()
})
</script>
