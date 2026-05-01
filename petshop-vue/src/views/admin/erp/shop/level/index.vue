<script setup lang="ts">
defineOptions({
  name: 'ShopLevel'
})

import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { getShopLevelList, getShopLevelStatistics, updateShopLevel, type ShopLevel } from '@/api/erp/shop-level'
import { Medal, Search, RotateCcw, RefreshCw, Star, Gem, Trophy, Layers, Store } from 'lucide-vue-next'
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
const levels = ref<ShopLevel[]>([])
const statistics = ref<any>({})
const detailDialogVisible = ref(false)
const adjustDialogVisible = ref(false)
const benefitsDialogVisible = ref(false)
const selectedLevel = ref<ShopLevel | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ShopLevel[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 状态筛选
const statusFilter = ref('')

// 统计数据
const statsCards = ref([
  { title: '总等级数', value: 0, icon: Layers, iconColor: 'text-blue-500', bgColor: 'bg-blue-50' },
  { title: '普通店铺', value: 0, icon: Store, iconColor: 'text-gray-500', bgColor: 'bg-gray-50' },
  { title: '优质店铺', value: 0, icon: Star, iconColor: 'text-amber-500', bgColor: 'bg-amber-50' },
  { title: '金牌店铺', value: 0, icon: Trophy, iconColor: 'text-yellow-600', bgColor: 'bg-yellow-50' },
  { title: '钻石店铺', value: 0, icon: Gem, iconColor: 'text-cyan-600', bgColor: 'bg-cyan-50' }
])

const fetchLevelList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    const res = await getShopLevelList(params)
    levels.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取店铺等级列表失败')
  } finally {
    loading.value = false
  }
}

const fetchStatistics = async () => {
  try {
    const res = await getShopLevelStatistics()
    statistics.value = res.data || {}
    updateStatsCards()
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const updateStatsCards = () => {
  if (statistics.value) {
    statsCards.value[0].value = statistics.value.total || 0
    statsCards.value[1].value = statistics.value.normal || 0
    statsCards.value[2].value = statistics.value.quality || 0
    statsCards.value[3].value = statistics.value.gold || 0
    statsCards.value[4].value = statistics.value.diamond || 0
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchLevelList()
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  fetchLevelList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchLevelList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchLevelList()
}

const handleSelectionChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const rowId = target.value
  const row = levels.value.find(l => l.id.toString() === rowId)
  if (row && target.checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else if (row) {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleViewDetail = (row: ShopLevel) => {
  selectedLevel.value = row
  detailDialogVisible.value = true
}

const handleAdjustLevel = (row: ShopLevel) => {
  selectedLevel.value = row
  adjustDialogVisible.value = true
}

const handleViewBenefits = (row: ShopLevel) => {
  selectedLevel.value = row
  benefitsDialogVisible.value = true
}

const handleSaveAdjustment = async () => {
  if (!selectedLevel.value) return
  try {
    await updateShopLevel(selectedLevel.value.id, selectedLevel.value)
    toast.success('等级调整成功')
    adjustDialogVisible.value = false
    fetchLevelList()
    fetchStatistics()
  } catch {
    toast.error('操作失败')
  }
}

// 状态标签颜色
const getStatusVariant = (status: string): Badge['variant'] => {
  switch (status) {
    case 'enabled':
      return 'success'
    case 'disabled':
      return 'secondary'
    default:
      return 'secondary'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'enabled':
      return '启用'
    case 'disabled':
      return '禁用'
    default:
      return status
  }
}

// 等级徽章样式
const getLevelBadgeClass = (levelCode: string) => {
  switch (levelCode) {
    case 'normal':
      return 'bg-gray-100 text-gray-700'
    case 'quality':
      return 'bg-amber-100 text-amber-700'
    case 'gold':
      return 'bg-yellow-100 text-yellow-700'
    case 'diamond':
      return 'bg-cyan-100 text-cyan-700'
    default:
      return 'bg-gray-100 text-gray-700'
  }
}

// 等级文本
const getLevelText = (levelCode: string) => {
  switch (levelCode) {
    case 'normal':
      return '普通'
    case 'quality':
      return '优质'
    case 'gold':
      return '金牌'
    case 'diamond':
      return '钻石'
    default:
      return levelCode
  }
}

onMounted(() => {
  fetchLevelList()
  fetchStatistics()
})
</script>

<template>
  <div class="level-page p-6 space-y-6">
    <!-- 面包屑导航 -->
    <div class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>店铺管理</span>
      <span>/</span>
      <span class="text-foreground font-medium">店铺等级</span>
    </div>

    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
            placeholder="搜索等级名称"
            class="max-w-[300px]"
            @keyup.enter="handleSearch"
          />
          
          <Select v-model="statusFilter">
            <SelectTrigger class="max-w-[120px]">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="enabled">启用</SelectItem>
              <SelectItem value="disabled">禁用</SelectItem>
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
          <CardTitle>店铺等级列表</CardTitle>
          <Button @click="fetchLevelList" :loading="loading">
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
              <TableHead class="w-[80px]">等级 ID</TableHead>
              <TableHead>等级名称</TableHead>
              <TableHead class="w-[120px]">等级代码</TableHead>
              <TableHead class="w-[100px]">最低评分</TableHead>
              <TableHead class="w-[120px]">最低交易额</TableHead>
              <TableHead class="w-[100px]">最低订单数</TableHead>
              <TableHead class="w-[80px]">排序</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[220px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="level in levels" :key="level.id">
              <TableCell>
                <input
                  type="checkbox"
                  :value="level.id"
                  @change="handleSelectionChange"
                  class="h-4 w-4 rounded border-gray-300"
                />
              </TableCell>
              <TableCell class="font-mono text-sm">{{ level.id }}</TableCell>
              <TableCell>{{ level.levelName }}</TableCell>
              <TableCell>
                <span :class="['inline-block px-3 py-1 rounded-full text-xs font-medium', getLevelBadgeClass(level.levelCode)]">
                  {{ getLevelText(level.levelCode) }}
                </span>
              </TableCell>
              <TableCell>{{ level.minScore }}</TableCell>
              <TableCell>¥{{ level.minTransactionAmount }}</TableCell>
              <TableCell>{{ level.minOrderCount }}</TableCell>
              <TableCell>{{ level.sortOrder }}</TableCell>
              <TableCell>
                <Badge :variant="getStatusVariant(level.status)">
                  {{ getStatusText(level.status) }}
                </Badge>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Button variant="ghost" size="sm" @click="handleAdjustLevel(level)">
                    <Medal class="h-4 w-4 mr-1" />
                    调整等级
                  </Button>
                  <Button variant="ghost" size="sm" @click="handleViewBenefits(level)">
                    查看权益
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="!loading && levels.length === 0" class="flex items-center justify-center py-10">
          <p class="text-muted-foreground">暂无店铺等级记录</p>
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
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>等级详情</DialogTitle>
          <DialogDescription>查看店铺等级的详细信息</DialogDescription>
        </DialogHeader>
        <div v-if="selectedLevel" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <Label>等级 ID</Label>
              <div class="text-sm font-mono">{{ selectedLevel.id }}</div>
            </div>
            <div class="space-y-1">
              <Label>等级名称</Label>
              <div class="text-sm">{{ selectedLevel.levelName }}</div>
            </div>
            <div class="space-y-1">
              <Label>等级代码</Label>
              <div class="text-sm">{{ selectedLevel.levelCode }}</div>
            </div>
            <div class="space-y-1">
              <Label>最低评分</Label>
              <div class="text-sm">{{ selectedLevel.minScore }}</div>
            </div>
            <div class="space-y-1">
              <Label>最低交易额</Label>
              <div class="text-sm">¥{{ selectedLevel.minTransactionAmount }}</div>
            </div>
            <div class="space-y-1">
              <Label>最低订单数</Label>
              <div class="text-sm">{{ selectedLevel.minOrderCount }}</div>
            </div>
            <div class="space-y-1">
              <Label>状态</Label>
              <Badge :variant="getStatusVariant(selectedLevel.status)">
                {{ getStatusText(selectedLevel.status) }}
              </Badge>
            </div>
            <div class="space-y-1">
              <Label>排序</Label>
              <div class="text-sm">{{ selectedLevel.sortOrder }}</div>
            </div>
            <div class="col-span-2 space-y-1">
              <Label>描述</Label>
              <div class="text-sm">{{ selectedLevel.description || '-' }}</div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 调整等级对话框 -->
    <Dialog v-model:open="adjustDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>调整等级</DialogTitle>
          <DialogDescription>修改店铺等级的参数配置</DialogDescription>
        </DialogHeader>
        <div v-if="selectedLevel" class="space-y-4">
          <div class="space-y-2">
            <Label for="levelName">等级名称</Label>
            <Input id="levelName" v-model="selectedLevel.levelName" />
          </div>
          <div class="space-y-2">
            <Label for="minScore">最低评分</Label>
            <Input
              id="minScore"
              v-model.number="selectedLevel.minScore"
              type="number"
              min="0"
              max="100"
            />
          </div>
          <div class="space-y-2">
            <Label for="minTransactionAmount">最低交易额</Label>
            <Input
              id="minTransactionAmount"
              v-model.number="selectedLevel.minTransactionAmount"
              type="number"
              min="0"
            />
          </div>
          <div class="space-y-2">
            <Label for="minOrderCount">最低订单数</Label>
            <Input
              id="minOrderCount"
              v-model.number="selectedLevel.minOrderCount"
              type="number"
              min="0"
            />
          </div>
          <div class="space-y-2">
            <Label for="sortOrder">排序</Label>
            <Input
              id="sortOrder"
              v-model.number="selectedLevel.sortOrder"
              type="number"
              min="0"
            />
          </div>
          <div class="space-y-2">
            <Label for="status">状态</Label>
            <Select v-model="selectedLevel.status">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="enabled">启用</SelectItem>
                <SelectItem value="disabled">禁用</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label for="description">描述</Label>
            <textarea
              id="description"
              v-model="selectedLevel.description"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="adjustDialogVisible = false">取消</Button>
          <Button :loading="loading" @click="handleSaveAdjustment">
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 查看权益对话框 -->
    <Dialog v-model:open="benefitsDialogVisible">
      <DialogContent class="max-w-[700px]">
        <DialogHeader>
          <DialogTitle>等级权益</DialogTitle>
          <DialogDescription>查看该等级享有的权益和特权</DialogDescription>
        </DialogHeader>
        <div v-if="selectedLevel" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <Label>等级名称</Label>
              <div class="text-sm">{{ selectedLevel.levelName }}</div>
            </div>
            <div class="space-y-1">
              <Label>等级描述</Label>
              <div class="text-sm">{{ selectedLevel.description || '-' }}</div>
            </div>
          </div>

          <div class="space-y-2">
            <Label>平台权益</Label>
            <div class="flex flex-wrap gap-2">
              <Badge
                v-for="(benefit, index) in selectedLevel.benefits"
                :key="index"
                variant="success"
              >
                {{ benefit }}
              </Badge>
              <span v-if="!selectedLevel.benefits || selectedLevel.benefits.length === 0" class="text-sm text-muted-foreground">
                暂无权益
              </span>
            </div>
          </div>

          <div class="space-y-2">
            <Label>特权说明</Label>
            <div class="flex flex-wrap gap-2">
              <Badge
                v-for="(privilege, index) in selectedLevel.privileges"
                :key="index"
                variant="warning"
              >
                {{ privilege }}
              </Badge>
              <span v-if="!selectedLevel.privileges || selectedLevel.privileges.length === 0" class="text-sm text-muted-foreground">
                暂无特权
              </span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="benefitsDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.level-page {
  background-color: hsl(var(--background));
}
</style>
