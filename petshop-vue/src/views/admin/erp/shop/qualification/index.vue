<script setup lang="ts">
defineOptions({
  name: 'ShopQualification'
})

import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { getShopQualificationList, type ShopQualification } from '@/api/erp/shop-qualification'
import { Eye, Edit, Check, Search, RotateCcw, RefreshCw } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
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
import Label from '@/components/ui/label/Label.vue'

const loading = ref(false)
const qualifications = ref<ShopQualification[]>([])
const detailDialogVisible = ref(false)
const editDialogVisible = ref(false)
const selectedQualification = ref<ShopQualification | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ShopQualification[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 资质类型筛选
const qualificationTypeFilter = ref('')

// 状态筛选
const statusFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

const fetchQualificationList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (qualificationTypeFilter.value) {
      params.qualificationType = qualificationTypeFilter.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getShopQualificationList(params)
    qualifications.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取店铺资质列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchQualificationList()
}

const handleReset = () => {
  searchKeyword.value = ''
  qualificationTypeFilter.value = ''
  statusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchQualificationList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchQualificationList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchQualificationList()
}

const handleSelectionChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const rowId = target.value
  const row = qualifications.value.find(q => q.id.toString() === rowId)
  if (row && target.checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else if (row) {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleViewDetail = (row: ShopQualification) => {
  selectedQualification.value = row
  detailDialogVisible.value = true
}

const handleEdit = (row: ShopQualification) => {
  selectedQualification.value = row
  editDialogVisible.value = true
}

const handleAudit = (row: ShopQualification) => {
  toast.info('资质审核功能开发中')
  console.log('审核资质:', row)
}

// 状态标签颜色
const getStatusVariant = (status: string): Badge['variant'] => {
  switch (status) {
    case 'valid':
      return 'success'
    case 'expiring':
      return 'warning'
    case 'expired':
      return 'destructive'
    case 'invalid':
      return 'secondary'
    default:
      return 'secondary'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'valid':
      return '有效'
    case 'expiring':
      return '即将过期'
    case 'expired':
      return '已过期'
    case 'invalid':
      return '无效'
    default:
      return status
  }
}

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchQualificationList()
})
</script>

<template>
  <div class="qualification-page p-6 space-y-6">
    <!-- 面包屑导航 -->
    <div class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>店铺管理</span>
      <span>/</span>
      <span class="text-foreground font-medium">店铺资质</span>
    </div>

    <!-- 搜索栏 -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-center gap-3">
          <Input
            v-model="searchKeyword"
            placeholder="搜索店铺名称或资质名称"
            class="max-w-[300px]"
            @keyup.enter="handleSearch"
          />
          
          <Select v-model="qualificationTypeFilter">
            <SelectTrigger class="max-w-[150px]">
              <SelectValue placeholder="资质类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="business_license">营业执照</SelectItem>
              <SelectItem value="food_license">食品经营许可证</SelectItem>
              <SelectItem value="animal_health">动物防疫合格证</SelectItem>
              <SelectItem value="other">其他资质</SelectItem>
            </SelectContent>
          </Select>

          <Select v-model="statusFilter">
            <SelectTrigger class="max-w-[120px]">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="valid">有效</SelectItem>
              <SelectItem value="expiring">即将过期</SelectItem>
              <SelectItem value="expired">已过期</SelectItem>
              <SelectItem value="invalid">无效</SelectItem>
            </SelectContent>
          </Select>

          <div class="flex items-center gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RotateCcw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 表格 -->
    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>店铺资质列表</CardTitle>
          <Button @click="fetchQualificationList" :loading="loading">
            <RefreshCw class="h-4 w-4 mr-2" />
            刷新列表
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[50px]">选择</TableHead>
              <TableHead class="w-[80px]">资质 ID</TableHead>
              <TableHead>店铺名称</TableHead>
              <TableHead class="w-[140px]">资质类型</TableHead>
              <TableHead>资质名称</TableHead>
              <TableHead class="w-[150px]">资质编号</TableHead>
              <TableHead class="w-[120px]">有效期至</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[220px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="qual in qualifications" :key="qual.id">
              <TableCell>
                <input
                  type="checkbox"
                  :value="qual.id"
                  @change="handleSelectionChange"
                  class="h-4 w-4 rounded border-gray-300"
                />
              </TableCell>
              <TableCell class="font-mono text-sm">{{ qual.id }}</TableCell>
              <TableCell>{{ qual.shopName }}</TableCell>
              <TableCell>
                <Badge variant="outline" size="sm">
                  {{ qual.qualificationType }}
                </Badge>
              </TableCell>
              <TableCell>{{ qual.qualificationName }}</TableCell>
              <TableCell class="font-mono text-sm">{{ qual.qualificationNumber }}</TableCell>
              <TableCell>{{ formatDate(qual.expiryDate) }}</TableCell>
              <TableCell>
                <Badge :variant="getStatusVariant(qual.status)">
                  {{ getStatusText(qual.status) }}
                </Badge>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Button variant="ghost" size="sm" @click="handleViewDetail(qual)">
                    <Eye class="h-4 w-4 mr-1" />
                    查看
                  </Button>
                  <Button variant="ghost" size="sm" @click="handleEdit(qual)">
                    <Edit class="h-4 w-4 mr-1" />
                    编辑
                  </Button>
                  <Button variant="ghost" size="sm" @click="handleAudit(qual)">
                    <Check class="h-4 w-4 mr-1" />
                    审核
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="!loading && qualifications.length === 0" class="flex items-center justify-center py-10">
          <p class="text-muted-foreground">暂无店铺资质记录</p>
        </div>

        <!-- 分页 -->
        <div v-if="total > 0" class="flex items-center justify-end gap-2 mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ total }} 条
          </div>
          <Select v-model="pageSize" @update:model-value="handleSizeChange">
            <SelectTrigger class="w-[80px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              :disabled="currentPage === 1"
              @click="handlePageChange(currentPage - 1)"
            >
              上一页
            </Button>
            <span class="text-sm px-2">
              {{ currentPage }} / {{ Math.ceil(total / pageSize) }}
            </span>
            <Button
              variant="outline"
              size="sm"
              :disabled="currentPage >= Math.ceil(total / pageSize)"
              @click="handlePageChange(currentPage + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 详情对话框 -->
    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-[700px]">
        <DialogHeader>
          <DialogTitle>资质详情</DialogTitle>
          <DialogDescription>查看店铺资质的详细信息</DialogDescription>
        </DialogHeader>
        <div v-if="selectedQualification" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <Label>资质 ID</Label>
              <div class="text-sm font-mono">{{ selectedQualification.id }}</div>
            </div>
            <div class="space-y-1">
              <Label>店铺名称</Label>
              <div class="text-sm">{{ selectedQualification.shopName }}</div>
            </div>
            <div class="space-y-1">
              <Label>资质类型</Label>
              <div class="text-sm">{{ selectedQualification.qualificationType }}</div>
            </div>
            <div class="space-y-1">
              <Label>资质名称</Label>
              <div class="text-sm">{{ selectedQualification.qualificationName }}</div>
            </div>
            <div class="space-y-1">
              <Label>资质编号</Label>
              <div class="text-sm font-mono">{{ selectedQualification.qualificationNumber }}</div>
            </div>
            <div class="space-y-1">
              <Label>发证机关</Label>
              <div class="text-sm">{{ selectedQualification.issueAuthority || '-' }}</div>
            </div>
            <div class="space-y-1">
              <Label>发证日期</Label>
              <div class="text-sm">{{ formatDate(selectedQualification.issueDate) }}</div>
            </div>
            <div class="space-y-1">
              <Label>有效期至</Label>
              <div class="text-sm">{{ formatDate(selectedQualification.expiryDate) }}</div>
            </div>
            <div class="space-y-1">
              <Label>状态</Label>
              <Badge :variant="getStatusVariant(selectedQualification.status)">
                {{ getStatusText(selectedQualification.status) }}
              </Badge>
            </div>
            <div class="col-span-2 space-y-1">
              <Label>备注</Label>
              <div class="text-sm">{{ selectedQualification.remark || '-' }}</div>
            </div>
          </div>

          <div v-if="selectedQualification.qualificationImage" class="space-y-2">
            <Label>资质图片</Label>
            <img
              :src="selectedQualification.qualificationImage"
              class="max-w-full max-h-[400px] object-contain rounded-md"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 编辑对话框 -->
    <Dialog v-model:open="editDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>编辑资质</DialogTitle>
          <DialogDescription>修改店铺资质信息</DialogDescription>
        </DialogHeader>
        <div v-if="selectedQualification" class="space-y-4">
          <div class="space-y-2">
            <Label for="qualificationType">资质类型</Label>
            <Input id="qualificationType" v-model="selectedQualification.qualificationType" />
          </div>
          <div class="space-y-2">
            <Label for="qualificationName">资质名称</Label>
            <Input id="qualificationName" v-model="selectedQualification.qualificationName" />
          </div>
          <div class="space-y-2">
            <Label for="qualificationNumber">资质编号</Label>
            <Input id="qualificationNumber" v-model="selectedQualification.qualificationNumber" />
          </div>
          <div class="space-y-2">
            <Label for="issueAuthority">发证机关</Label>
            <Input id="issueAuthority" v-model="selectedQualification.issueAuthority" />
          </div>
          <div class="space-y-2">
            <Label for="issueDate">发证日期</Label>
            <Input
              id="issueDate"
              v-model="selectedQualification.issueDate"
              type="date"
            />
          </div>
          <div class="space-y-2">
            <Label for="expiryDate">有效期至</Label>
            <Input
              id="expiryDate"
              v-model="selectedQualification.expiryDate"
              type="date"
            />
          </div>
          <div class="space-y-2">
            <Label for="remark">备注</Label>
            <textarea
              id="remark"
              v-model="selectedQualification.remark"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="editDialogVisible = false">取消</Button>
          <Button @click="handleEdit(selectedQualification!)">
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.qualification-page {
  background-color: hsl(var(--background));
}
</style>
