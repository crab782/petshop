﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, RefreshCw, User, Edit, Eye, TrendingUp, Calendar, ShoppingBag, Star, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from 'lucide-vue-next'
import {
  getMembers,
  updateMember,
  getMemberLevels,
  type Member,
  type MemberLevel,
  type MemberListParams
} from '@/api/crm'
import { usePagination } from '@/composables/usePagination'
import dayjs from 'dayjs'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import Label from '@/components/ui/label/Label.vue'

const router = useRouter()

const members = ref<Member[]>([])
const loading = ref(false)
const levels = ref<MemberLevel[]>([])
const dialogVisible = ref(false)
const currentMember = ref<Member | null>(null)
const submitting = ref(false)

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const queryParams = ref<MemberListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  levelId: undefined,
  status: ''
})

const formData = ref<Partial<Member>>({
  levelId: undefined,
  remark: '',
  status: 'active'
})

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const levelMap = computed(() => {
  const map: Record<number, MemberLevel> = {}
  levels.value.forEach(level => {
    map[level.id] = level
  })
  return map
})

const statusMap: Record<string, { text: string; class: string }> = {
  active: { text: '活跃', class: 'bg-green-100 text-green-800' },
  inactive: { text: '不活跃', class: 'bg-yellow-100 text-yellow-800' },
  frozen: { text: '冻结', class: 'bg-red-100 text-red-800' }
}

const fetchLevels = async () => {
  try {
    const res = await getMemberLevels()
    levels.value = res || []
  } catch (error) {
    console.error('获取会员等级失败:', error)
  }
}

const fetchMembers = async () => {
  loading.value = true
  try {
    const res = await getMembers(queryParams.value)
    members.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取会员列表失败:', error)
    toast.error('获取会员列表失败，请稍后重试')
    members.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.value.page = 1
  setPage(1)
  fetchMembers()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    levelId: undefined,
    status: ''
  }
  setPage(1)
  fetchMembers()
}

const handlePageChange = (newPage: number) => {
  queryParams.value.page = newPage
  setPage(newPage)
  fetchMembers()
}

const handleSizeChange = (newSize: number) => {
  queryParams.value.pageSize = newSize
  setPageSize(newSize)
  queryParams.value.page = 1
  setPage(1)
  fetchMembers()
}

const handleEdit = (member: Member) => {
  currentMember.value = member
  formData.value = {
    levelId: member.levelId,
    remark: member.remark,
    status: member.status
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!currentMember.value) return
  
  try {
    submitting.value = true
    await updateMember(currentMember.value.id, formData.value)
    toast.success('更新成功')
    dialogVisible.value = false
    fetchMembers()
  } catch (error: any) {
    console.error('更新失败:', error)
    toast.error('更新失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleViewDetail = (member: Member) => {
  router.push(`/merchant/crm/members/detail/${member.id}`)
}

const handleViewPoints = (member: Member) => {
  router.push(`/merchant/crm/points?memberId=${member.id}`)
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD')
}

const getLevelColor = (levelName?: string): string => {
  if (!levelName) return 'bg-gray-100 text-gray-800'
  const colors: Record<string, string> = {
    '普通会员': 'bg-gray-100 text-gray-800',
    '白银会员': 'bg-gray-200 text-gray-800',
    '黄金会员': 'bg-yellow-100 text-yellow-800',
    '铂金会员': 'bg-blue-100 text-blue-800',
    '钻石会员': 'bg-green-100 text-green-800'
  }
  return colors[levelName] || 'bg-gray-100 text-gray-800'
}

onMounted(() => {
  fetchLevels()
  fetchMembers()
})
</script>

<template>
  <div class="crm-members p-6">
    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-lg font-semibold text-gray-900">会员管理</h2>
          <Button variant="outline" @click="fetchMembers">
            <RefreshCw class="h-4 w-4 mr-1" />
            刷新
          </Button>
        </div>

        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">搜索会员</label>
            <Input
              v-model="queryParams.keyword"
              placeholder="搜索会员名称/手机号"
              class="w-[240px]"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">会员等级</label>
            <Select v-model="queryParams.levelId">
              <SelectTrigger class="w-[180px]">
                <SelectValue placeholder="选择会员等级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="level in levels"
                  :key="level.id"
                  :value="level.id"
                >
                  {{ level.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">状态</label>
            <Select v-model="queryParams.status">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">活跃</SelectItem>
                <SelectItem value="inactive">不活跃</SelectItem>
                <SelectItem value="frozen">冻结</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button class="bg-primary" @click="handleSearch">
              <Search class="h-4 w-4 mr-1" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="members.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无会员数据</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">会员 ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">会员信息</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">会员等级</th>
                <th class="py-3 px-4 text-right text-sm font-medium text-gray-600">积分</th>
                <th class="py-3 px-4 text-right text-sm font-medium text-gray-600">总积分</th>
                <th class="py-3 px-4 text-right text-sm font-medium text-gray-600">消费金额</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-600">订单数</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">最后消费</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in members" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.id }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                      <User class="w-5 h-5" />
                    </div>
                    <div>
                      <div class="font-medium text-gray-900">{{ row.username }}</div>
                      <div class="text-xs text-gray-500">{{ row.phone }}</div>
                    </div>
                  </div>
                </td>
                <td class="py-3 px-4">
                  <Badge :class="getLevelColor(row.levelName)">
                    {{ row.levelName || '普通会员' }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-right">
                  <span class="font-medium text-yellow-600">{{ row.points }}</span>
                </td>
                <td class="py-3 px-4 text-right">
                  <span class="font-medium text-yellow-600">{{ row.totalPoints }}</span>
                </td>
                <td class="py-3 px-4 text-right">
                  <span class="text-red-600 font-medium">¥{{ row.consumedAmount?.toFixed(2) }}</span>
                </td>
                <td class="py-3 px-4 text-center text-sm text-gray-700">{{ row.orderCount }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">
                  {{ row.lastOrderTime ? formatDate(row.lastOrderTime) : '-' }}
                </td>
                <td class="py-3 px-4">
                  <Badge :class="statusMap[row.status]?.class">
                    {{ statusMap[row.status]?.text }}
                  </Badge>
                </td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleViewDetail(row)">
                      <Eye class="h-4 w-4 mr-1" />
                      详情
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleEdit(row)">
                      <Edit class="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-green-600" @click="handleViewPoints(row)">
                      <TrendingUp class="h-4 w-4 mr-1" />
                      积分
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="total > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>共 {{ total }} 条</span>
            <span>每页</span>
            <Select :model-value="pageSize.toString()" @update:model-value="(v) => handleSizeChange(Number(v))">
              <SelectTrigger class="w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="page === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="page === 1"
              @click="handlePageChange(page - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">
              {{ page }} / {{ totalPages }}
            </span>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="page === totalPages"
              @click="handlePageChange(page + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="page === totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>编辑会员</DialogTitle>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>会员等级</Label>
            <Select v-model="formData.levelId">
              <SelectTrigger>
                <SelectValue placeholder="请选择会员等级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="level in levels"
                  :key="level.id"
                  :value="level.id"
                >
                  {{ level.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>会员状态</Label>
            <Select v-model="formData.status">
              <SelectTrigger>
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">活跃</SelectItem>
                <SelectItem value="inactive">不活跃</SelectItem>
                <SelectItem value="frozen">冻结</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>备注</Label>
            <textarea
              v-model="formData.remark"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入备注"
              maxlength="500"
              rows="3"
            />
            <p class="text-xs text-gray-500 text-right">{{ (formData.remark || '').length }}/500</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button class="bg-primary" @click="handleSubmit" :disabled="submitting">
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.crm-members {
  padding: 0;
}
</style>
