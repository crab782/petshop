<script setup lang="ts">
defineOptions({
  name: 'ShopViolation'
})

import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { getShopViolationList, handleShopViolation, type ShopViolation } from '@/api/erp/shop-violation'
import { TriangleAlert, Eye, Edit, Search, RotateCcw, RefreshCw, AlertCircle, AlertTriangle, AlertOctagon, Info } from 'lucide-vue-next'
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
import { cn } from '@/lib/utils'

const loading = ref(false)
const violations = ref<ShopViolation[]>([])
const detailDialogVisible = ref(false)
const handleDialogVisible = ref(false)
const appealDialogVisible = ref(false)
const selectedViolation = ref<ShopViolation | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ShopViolation[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 违规类型筛选
const violationTypeFilter = ref('')

// 违规等级筛选
const violationLevelFilter = ref('')

// 状态筛选
const statusFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

// 处理表单
const handleForm = ref({
  penaltyType: '',
  penaltyAmount: undefined as number | undefined,
  penaltyPoints: 0,
  remark: ''
})

// 统计数据
const statsCards = ref([
  { title: '总违规数', value: 0, icon: AlertTriangle, iconColor: 'text-red-500', bgColor: 'bg-red-50' },
  { title: '轻微违规', value: 0, icon: Info, iconColor: 'text-blue-500', bgColor: 'bg-blue-50' },
  { title: '一般违规', value: 0, icon: AlertCircle, iconColor: 'text-amber-500', bgColor: 'bg-amber-50' },
  { title: '严重违规', value: 0, icon: AlertOctagon, iconColor: 'text-red-600', bgColor: 'bg-red-50' }
])

const fetchViolationList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (violationTypeFilter.value) {
      params.violationType = violationTypeFilter.value
    }
    
    if (violationLevelFilter.value) {
      params.violationLevel = violationLevelFilter.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getShopViolationList(params)
    violations.value = res.data || []
    total.value = res.total || 0
    
    updateStatsCards()
  } catch {
    toast.error('获取店铺违规列表失败')
  } finally {
    loading.value = false
  }
}

const updateStatsCards = () => {
  const total = violations.value.length
  const minor = violations.value.filter(v => v.violationLevel === 'minor').length
  const moderate = violations.value.filter(v => v.violationLevel === 'moderate').length
  const serious = violations.value.filter(v => v.violationLevel === 'serious' || v.violationLevel === 'critical').length
  
  statsCards.value[0].value = total
  statsCards.value[1].value = minor
  statsCards.value[2].value = moderate
  statsCards.value[3].value = serious
}

const handleSearch = () => {
  currentPage.value = 1
  fetchViolationList()
}

const handleReset = () => {
  searchKeyword.value = ''
  violationTypeFilter.value = ''
  violationLevelFilter.value = ''
  statusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchViolationList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchViolationList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchViolationList()
}

const handleSelectionChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const rowId = target.value
  const row = violations.value.find(v => v.id.toString() === rowId)
  if (row && target.checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else if (row) {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleViewDetail = (row: ShopViolation) => {
  selectedViolation.value = row
  detailDialogVisible.value = true
}

const handleViolation = (row: ShopViolation) => {
  selectedViolation.value = row
  handleForm.value = {
    penaltyType: '',
    penaltyAmount: undefined,
    penaltyPoints: 0,
    remark: ''
  }
  handleDialogVisible.value = true
}

const handleViewAppeal = (row: ShopViolation) => {
  selectedViolation.value = row
  appealDialogVisible.value = true
}

const handleSaveHandle = async () => {
  if (!selectedViolation.value) return
  
  if (!handleForm.value.penaltyType) {
    toast.warning('请选择处罚类型')
    return
  }
  
  try {
    await handleShopViolation(selectedViolation.value.id, handleForm.value)
    toast.success('处理成功')
    handleDialogVisible.value = false
    fetchViolationList()
  } catch {
    toast.error('操作失败')
  }
}

// 等级标签颜色
const getLevelVariant = (level: string): Badge['variant'] => {
  switch (level) {
    case 'minor':
      return 'secondary'
    case 'moderate':
      return 'warning'
    case 'serious':
      return 'destructive'
    case 'critical':
      return 'destructive'
    default:
      return 'secondary'
  }
}

// 等级文本转换
const getLevelText = (level: string) => {
  switch (level) {
    case 'minor':
      return '轻微'
    case 'moderate':
      return '一般'
    case 'serious':
      return '严重'
    case 'critical':
      return '危急'
    default:
      return level
  }
}

// 状态标签颜色
const getStatusVariant = (status: string): Badge['variant'] => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'processing':
      return 'default'
    case 'completed':
      return 'success'
    case 'appealed':
      return 'secondary'
    default:
      return 'secondary'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待处理'
    case 'processing':
      return '处理中'
    case 'completed':
      return '已完成'
    case 'appealed':
      return '已申诉'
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
  fetchViolationList()
})
</script>

<template>
  <div class="violation-page p-6 space-y-6">
    <!-- 面包屑导航 -->
    <div class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>店铺管理</span>
      <span>/</span>
      <span class="text-foreground font-medium">店铺违规</span>
    </div>

    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card v-for="(stat, index) in statsCards" :key="index">
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div :class="cn('w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0', stat.bgColor)">
              <component :is="stat.icon" :class="cn('h-7 w-7', stat.iconColor)" />
            </div>
            <div class="flex-1">
              <div class="text-2xl font-bold">{{ stat.value }}</div>
              <div class="text-sm text-muted-foreground">{{ stat.title }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- 搜索栏 -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-center gap-3">
          <Input
            v-model="searchKeyword"
            placeholder="搜索店铺名称或违规描述"
            class="max-w-[300px]"
            @keyup.enter="handleSearch"
          />
          
          <Select v-model="violationTypeFilter">
            <SelectTrigger class="max-w-[150px]">
              <SelectValue placeholder="违规类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="false_advertising">虚假宣传</SelectItem>
              <SelectItem value="counterfeit">售假</SelectItem>
              <SelectItem value="service_violation">服务违规</SelectItem>
              <SelectItem value="price_violation">价格违规</SelectItem>
              <SelectItem value="other">其他</SelectItem>
            </SelectContent>
          </Select>

          <Select v-model="violationLevelFilter">
            <SelectTrigger class="max-w-[120px]">
              <SelectValue placeholder="违规等级" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="minor">轻微</SelectItem>
              <SelectItem value="moderate">一般</SelectItem>
              <SelectItem value="serious">严重</SelectItem>
              <SelectItem value="critical">危急</SelectItem>
            </SelectContent>
          </Select>

          <Select v-model="statusFilter">
            <SelectTrigger class="max-w-[120px]">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">待处理</SelectItem>
              <SelectItem value="processing">处理中</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
              <SelectItem value="appealed">已申诉</SelectItem>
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
          <CardTitle>店铺违规列表</CardTitle>
          <Button @click="fetchViolationList" :loading="loading">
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
              <TableHead class="w-[80px]">违规 ID</TableHead>
              <TableHead>店铺名称</TableHead>
              <TableHead class="w-[120px]">违规类型</TableHead>
              <TableHead class="w-[100px]">等级</TableHead>
              <TableHead>违规描述</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[180px]">创建时间</TableHead>
              <TableHead class="w-[220px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="violation in violations" :key="violation.id">
              <TableCell>
                <input
                  type="checkbox"
                  :value="violation.id"
                  @change="handleSelectionChange"
                  class="h-4 w-4 rounded border-gray-300"
                />
              </TableCell>
              <TableCell class="font-mono text-sm">{{ violation.id }}</TableCell>
              <TableCell>{{ violation.shopName }}</TableCell>
              <TableCell>{{ violation.violationType }}</TableCell>
              <TableCell>
                <Badge :variant="getLevelVariant(violation.violationLevel)" size="sm">
                  {{ getLevelText(violation.violationLevel) }}
                </Badge>
              </TableCell>
              <TableCell class="max-w-[200px] truncate">{{ violation.violationDescription }}</TableCell>
              <TableCell>
                <Badge :variant="getStatusVariant(violation.status)">
                  {{ getStatusText(violation.status) }}
                </Badge>
              </TableCell>
              <TableCell>{{ formatDate(violation.createTime) }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Button variant="ghost" size="sm" @click="handleViewDetail(violation)">
                    <Eye class="h-4 w-4 mr-1" />
                    查看
                  </Button>
                  <Button
                    v-if="violation.status === 'pending' || violation.status === 'processing'"
                    variant="ghost"
                    size="sm"
                    @click="handleViolation(violation)"
                  >
                    <Edit class="h-4 w-4 mr-1" />
                    处理
                  </Button>
                  <Button
                    v-if="violation.status === 'appealed'"
                    variant="ghost"
                    size="sm"
                    @click="handleViewAppeal(violation)"
                  >
                    查看申诉
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="!loading && violations.length === 0" class="flex items-center justify-center py-10">
          <p class="text-muted-foreground">暂无店铺违规记录</p>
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
          <DialogTitle>违规详情</DialogTitle>
          <DialogDescription>查看店铺违规的详细信息</DialogDescription>
        </DialogHeader>
        <div v-if="selectedViolation" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <Label>违规 ID</Label>
              <div class="text-sm font-mono">{{ selectedViolation.id }}</div>
            </div>
            <div class="space-y-1">
              <Label>店铺名称</Label>
              <div class="text-sm">{{ selectedViolation.shopName }}</div>
            </div>
            <div class="space-y-1">
              <Label>违规类型</Label>
              <div class="text-sm">{{ selectedViolation.violationType }}</div>
            </div>
            <div class="space-y-1">
              <Label>违规等级</Label>
              <Badge :variant="getLevelVariant(selectedViolation.violationLevel)">
                {{ getLevelText(selectedViolation.violationLevel) }}
              </Badge>
            </div>
            <div class="space-y-1">
              <Label>处罚类型</Label>
              <div class="text-sm">{{ selectedViolation.penaltyType || '-' }}</div>
            </div>
            <div class="space-y-1">
              <Label>处罚金额</Label>
              <div class="text-sm">{{ selectedViolation.penaltyAmount ? `¥${selectedViolation.penaltyAmount}` : '-' }}</div>
            </div>
            <div class="space-y-1">
              <Label>扣分</Label>
              <div class="text-sm">{{ selectedViolation.penaltyPoints }}</div>
            </div>
            <div class="space-y-1">
              <Label>状态</Label>
              <Badge :variant="getStatusVariant(selectedViolation.status)">
                {{ getStatusText(selectedViolation.status) }}
              </Badge>
            </div>
            <div class="col-span-2 space-y-1">
              <Label>违规描述</Label>
              <div class="text-sm">{{ selectedViolation.violationDescription }}</div>
            </div>
            <div v-if="selectedViolation.handleTime" class="space-y-1">
              <Label>处理时间</Label>
              <div class="text-sm">{{ selectedViolation.handleTime }}</div>
            </div>
            <div v-if="selectedViolation.handlerName" class="space-y-1">
              <Label>处理人</Label>
              <div class="text-sm">{{ selectedViolation.handlerName }}</div>
            </div>
            <div v-if="selectedViolation.handleRemark" class="col-span-2 space-y-1">
              <Label>处理备注</Label>
              <div class="text-sm">{{ selectedViolation.handleRemark }}</div>
            </div>
            <div v-if="selectedViolation.appealReason" class="col-span-2 space-y-1">
              <Label>申诉原因</Label>
              <div class="text-sm">{{ selectedViolation.appealReason }}</div>
            </div>
            <div v-if="selectedViolation.appealTime" class="space-y-1">
              <Label>申诉时间</Label>
              <div class="text-sm">{{ selectedViolation.appealTime }}</div>
            </div>
            <div v-if="selectedViolation.appealResult" class="space-y-1">
              <Label>申诉结果</Label>
              <div class="text-sm">{{ selectedViolation.appealResult }}</div>
            </div>
          </div>

          <div v-if="selectedViolation.evidence && selectedViolation.evidence.length > 0" class="space-y-2">
            <Label>证据材料</Label>
            <div class="flex flex-wrap gap-2">
              <img
                v-for="(img, index) in selectedViolation.evidence"
                :key="index"
                :src="img"
                class="w-[150px] h-[150px] object-cover rounded-md cursor-pointer hover:opacity-80"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 处理违规对话框 -->
    <Dialog v-model:open="handleDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>处理违规</DialogTitle>
          <DialogDescription>对店铺违规进行处理</DialogDescription>
        </DialogHeader>
        <div v-if="selectedViolation" class="space-y-4">
          <div class="rounded-md bg-amber-50 border border-amber-200 p-4 space-y-2">
            <p class="text-sm"><strong>店铺：</strong>{{ selectedViolation.shopName }}</p>
            <p class="text-sm"><strong>违规类型：</strong>{{ selectedViolation.violationType }}</p>
            <p class="text-sm">
              <strong>违规等级：</strong>
              <Badge :variant="getLevelVariant(selectedViolation.violationLevel)" size="sm">
                {{ getLevelText(selectedViolation.violationLevel) }}
              </Badge>
            </p>
            <p class="text-sm"><strong>违规描述：</strong>{{ selectedViolation.violationDescription }}</p>
          </div>

          <div class="space-y-2">
            <Label for="penaltyType">处罚类型 <span class="text-destructive">*</span></Label>
            <Select v-model="handleForm.penaltyType">
              <SelectTrigger>
                <SelectValue placeholder="请选择处罚类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="warning">警告</SelectItem>
                <SelectItem value="fine">罚款</SelectItem>
                <SelectItem value="point_deduction">扣分</SelectItem>
                <SelectItem value="suspension">停业整顿</SelectItem>
                <SelectItem value="closure">关闭店铺</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label for="penaltyAmount">处罚金额</Label>
            <Input
              id="penaltyAmount"
              v-model.number="handleForm.penaltyAmount"
              type="number"
              min="0"
              step="0.01"
            />
          </div>
          <div class="space-y-2">
            <Label for="penaltyPoints">扣分 <span class="text-destructive">*</span></Label>
            <Input
              id="penaltyPoints"
              v-model.number="handleForm.penaltyPoints"
              type="number"
              min="0"
              max="100"
            />
          </div>
          <div class="space-y-2">
            <Label for="remark">处理备注</Label>
            <textarea
              id="remark"
              v-model="handleForm.remark"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="请输入处理备注"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="handleDialogVisible = false">取消</Button>
          <Button :loading="loading" @click="handleSaveHandle">
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 查看申诉对话框 -->
    <Dialog v-model:open="appealDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>查看申诉</DialogTitle>
          <DialogDescription>查看店铺的申诉信息</DialogDescription>
        </DialogHeader>
        <div v-if="selectedViolation" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <Label>店铺名称</Label>
              <div class="text-sm">{{ selectedViolation.shopName }}</div>
            </div>
            <div class="space-y-1">
              <Label>违规类型</Label>
              <div class="text-sm">{{ selectedViolation.violationType }}</div>
            </div>
            <div class="col-span-2 space-y-1">
              <Label>申诉原因</Label>
              <div class="text-sm">{{ selectedViolation.appealReason || '-' }}</div>
            </div>
            <div class="space-y-1">
              <Label>申诉时间</Label>
              <div class="text-sm">{{ selectedViolation.appealTime || '-' }}</div>
            </div>
            <div class="space-y-1">
              <Label>申诉结果</Label>
              <Badge :variant="selectedViolation.appealResult === 'approved' ? 'success' : 'destructive'">
                {{ selectedViolation.appealResult === 'approved' ? '申诉通过' : '申诉拒绝' }}
              </Badge>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="appealDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.violation-page {
  background-color: hsl(var(--background));
}
</style>
