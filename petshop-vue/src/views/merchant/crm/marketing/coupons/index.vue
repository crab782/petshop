﻿﻿<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Search, RefreshCw, Megaphone } from 'lucide-vue-next'
import {
  getCoupons,
  updateCoupon,
  deleteCoupon,
  type Coupon
} from '@/api/crm'
import { usePagination } from '@/composables/usePagination'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'

const router = useRouter()

const couponList = ref<Coupon[]>([])
const loading = ref(false)
const deleteDialogOpen = ref(false)
const couponToDelete = ref<Coupon | null>(null)

const searchForm = ref({
  keyword: '',
  type: '',
  status: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = usePagination(1, 10)

const fetchCoupons = async () => {
  loading.value = true
  try {
    const res = await getCoupons({
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchForm.value.keyword || undefined,
      type: searchForm.value.type || undefined,
      status: searchForm.value.status || undefined
    })
    couponList.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取优惠券列表失败:', error)
    toast.error('获取优惠券列表失败，请稍后重试')
    couponList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  setPage(1)
  fetchCoupons()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    type: '',
    status: ''
  }
  resetPagination()
  fetchCoupons()
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
  fetchCoupons()
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const handleAdd = () => {
  router.push('/merchant/crm/marketing/coupons/edit')
}

const handleEdit = (row: Coupon) => {
  router.push(`/merchant/crm/marketing/coupons/edit?id=${row.id}`)
}

const confirmDelete = (row: Coupon) => {
  couponToDelete.value = row
  deleteDialogOpen.value = true
}

const handleDelete = async () => {
  if (!couponToDelete.value) return
  try {
    await deleteCoupon(couponToDelete.value.id)
    toast.success('删除成功')
    deleteDialogOpen.value = false
    fetchCoupons()
  } catch (error: any) {
    console.error('删除失败:', error)
    toast.error('删除失败，请稍后重试')
  }
}

const handleIssue = (row: Coupon) => {
  toast.info('发放功能开发中')
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700',
    active: 'bg-green-100 text-green-700',
    ended: 'bg-orange-100 text-orange-700',
    disabled: 'bg-red-100 text-red-700'
  }
  return statusMap[status] || 'bg-gray-100 text-gray-700'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    draft: '草稿',
    active: '发放中',
    ended: '已结束',
    disabled: '已停用'
  }
  return textMap[status] || status
}

const getTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    discount: '折扣券',
    reduction: '满减券',
    shipping: '运费券'
  }
  return typeMap[type] || type
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return date.split('T')[0]
}

const formatCurrency = (value: number | undefined) => {
  if (value === undefined) return '-'
  return `¥${value.toFixed(2)}`
}

const getUsageRate = (row: Coupon) => {
  if (!row.totalQuantity || row.totalQuantity === 0) return 0
  return ((row.usedQuantity || 0) / row.totalQuantity) * 100
}

onMounted(() => {
  fetchCoupons()
})
</script>

<template>
  <div class="coupons-page p-6">
    <Card class="rounded-xl mb-4">
      <CardHeader class="flex flex-row items-center justify-between pb-2">
        <CardTitle class="text-xl">优惠券管理</CardTitle>
        <Button variant="default" @click="handleAdd">
          <Plus class="h-4 w-4 mr-1" />
          创建优惠券
        </Button>
      </CardHeader>
    </Card>

    <Card class="rounded-xl mb-4">
      <CardContent class="p-4">
        <div class="flex flex-wrap gap-3">
          <Input
            v-model="searchForm.keyword"
            placeholder="请输入优惠券名称"
            class="max-w-[180px]"
          />
          <select
            v-model="searchForm.type"
            class="px-3 py-2 border rounded-md text-sm max-w-[140px]"
          >
            <option value="">全部类型</option>
            <option value="discount">折扣券</option>
            <option value="reduction">满减券</option>
            <option value="shipping">运费券</option>
          </select>
          <select
            v-model="searchForm.status"
            class="px-3 py-2 border rounded-md text-sm max-w-[120px]"
          >
            <option value="">全部状态</option>
            <option value="draft">草稿</option>
            <option value="active">发放中</option>
            <option value="ended">已结束</option>
            <option value="disabled">已停用</option>
          </select>
          <Button variant="default" @click="handleSearch">
            <Search class="h-4 w-4 mr-1" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="h-4 w-4 mr-1" />
            重置
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card class="rounded-xl">
      <CardContent class="p-0">
        <div v-if="loading" class="flex justify-center py-12">
          <RefreshCw class="h-8 w-8 animate-spin text-blue-500" />
        </div>

        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="min-w-[180px]">优惠券名称</TableHead>
              <TableHead class="w-[100px]">类型</TableHead>
              <TableHead class="w-[120px]">面值/折扣</TableHead>
              <TableHead class="w-[120px]">使用门槛</TableHead>
              <TableHead class="w-[150px]">发放/使用</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[220px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in couponList" :key="row.id">
              <TableCell class="truncate max-w-[180px]" :title="row.name">{{ row.name }}</TableCell>
              <TableCell>
                <Badge variant="outline">{{ getTypeText(row.type) }}</Badge>
              </TableCell>
              <TableCell>
                <span v-if="row.type === 'discount'" class="text-red-600 font-semibold">
                  {{ (row.value * 10).toFixed(1) }}折
                </span>
                <span v-else class="text-green-600 font-semibold">
                  ¥{{ row.value.toFixed(2) }}
                </span>
              </TableCell>
              <TableCell>
                {{ row.minPurchase > 0 ? `满¥${row.minPurchase.toFixed(2)}` : '无门槛' }}
              </TableCell>
              <TableCell>
                <div class="space-y-1">
                  <div class="flex justify-between text-xs">
                    <span>已发 {{ row.issuedQuantity || 0 }}/{{ row.totalQuantity || 0 }}</span>
                    <span class="text-gray-400">已用 {{ row.usedQuantity || 0 }}</span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      class="h-1.5 rounded-full"
                      :class="getUsageRate(row) > 80 ? 'bg-green-500' : 'bg-blue-500'"
                      :style="{ width: `${getUsageRate(row)}%` }"
                    />
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge :class="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </Badge>
              </TableCell>
              <TableCell>
                <div class="flex gap-2">
                  <Button variant="link" size="sm" @click="handleEdit(row)">
                    <Pencil class="h-4 w-4 mr-1" />
                    编辑
                  </Button>
                  <Button
                    v-if="row.status === 'active'"
                    variant="link"
                    size="sm"
                    class="text-green-600"
                    @click="handleIssue(row)"
                  >
                    <Megaphone class="h-4 w-4 mr-1" />
                    发放
                  </Button>
                  <Button variant="link" size="sm" class="text-red-600" @click="confirmDelete(row)">
                    <Trash2 class="h-4 w-4 mr-1" />
                    删除
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="couponList.length === 0">
              <TableCell colspan="7" class="text-center py-12 text-gray-500">
                暂无优惠券数据
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="total > 0" class="flex justify-end items-center gap-2 p-4">
          <span class="text-sm text-gray-500">共 {{ total }} 条</span>
          <select
            v-model.number="pageSize"
            @change="handleSizeChange(Number(pageSize))"
            class="px-2 py-1 border rounded text-sm"
          >
            <option :value="10">10 条/页</option>
            <option :value="20">20 条/页</option>
            <option :value="50">50 条/页</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            :disabled="page <= 1"
            @click="handlePageChange(page - 1)"
          >
            上一页
          </Button>
          <span class="text-sm">第 {{ page }} 页</span>
          <Button
            variant="outline"
            size="sm"
            :disabled="page * pageSize >= total"
            @click="handlePageChange(page + 1)"
          >
            下一页
          </Button>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="deleteDialogOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>删除确认</DialogTitle>
          <DialogDescription>
            确定要删除优惠券“{{ couponToDelete?.name }}”吗？此操作不可撤销。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="deleteDialogOpen = false">取消</Button>
          <Button variant="destructive" @click="handleDelete">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
