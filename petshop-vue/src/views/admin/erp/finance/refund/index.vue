<template>
  <div class="refund-container p-5">
    <Card>
      <CardHeader class="pb-6">
        <CardTitle class="text-xl font-bold">退款管理</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">待审核退款</CardTitle>
              <div class="text-2xl font-bold text-yellow-600">
                {{ statistics.pendingCount }}
                <Clock class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">退款总金额</CardTitle>
              <div class="text-2xl font-bold text-red-500">
                ¥{{ statistics.totalAmount.toFixed(2) }}
                <Coins class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">本月退款数</CardTitle>
              <div class="text-2xl font-bold">
                {{ statistics.monthCount }}
                <FileText class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">退款成功率</CardTitle>
              <div class="text-2xl font-bold text-green-600">
                {{ statistics.successRate }}%
                <CheckCircle class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
        </div>

        <div v-if="loading" class="flex items-center justify-center py-12">
          <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span class="ml-3 text-muted-foreground">加载中...</span>
        </div>
        <div v-else-if="tableData.length === 0" class="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <FileX class="h-12 w-12 mb-3" />
          <p>暂无数据</p>
        </div>
        <div v-else class="space-y-4">
          <div class="relative overflow-x-auto rounded-md border">
            <table class="w-full text-sm">
              <thead class="bg-muted">
                <tr>
                  <th class="px-4 py-3 text-left font-medium">退款单号</th>
                  <th class="px-4 py-3 text-left font-medium">订单编号</th>
                  <th class="px-4 py-3 text-right font-medium">退款金额</th>
                  <th class="px-4 py-3 text-left font-medium">退款原因</th>
                  <th class="px-4 py-3 text-center font-medium">状态</th>
                  <th class="px-4 py-3 text-left font-medium">申请日期</th>
                  <th class="px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in tableData" :key="row.refundNo" class="border-t hover:bg-muted/50">
                  <td class="px-4 py-3">{{ row.refundNo }}</td>
                  <td class="px-4 py-3">{{ row.orderNo }}</td>
                  <td class="px-4 py-3 text-right text-red-500">¥{{ row.refundAmount.toFixed(2) }}</td>
                  <td class="px-4 py-3">{{ row.reason }}</td>
                  <td class="px-4 py-3 text-center">
                    <Badge v-if="row.status === 'pending'" variant="warning">待审核</Badge>
                    <Badge v-else-if="row.status === 'approved'" variant="success">已通过</Badge>
                    <Badge v-else variant="destructive">已拒绝</Badge>
                  </td>
                  <td class="px-4 py-3">{{ row.applyDate }}</td>
                  <td class="px-4 py-3 text-right">
                    <div class="flex justify-end gap-2">
                      <Button variant="outline" size="sm" @click="handleViewDetail(row)">详情</Button>
                      <Button v-if="row.status === 'pending'" variant="default" size="sm" @click="handleApprove(row)">通过</Button>
                      <Button v-if="row.status === 'pending'" variant="destructive" size="sm" @click="handleReject(row)">拒绝</Button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="flex items-center justify-between">
            <div class="text-sm text-muted-foreground">
              共 {{ pagination.total }} 条
            </div>
            <div class="flex gap-2">
              <Select v-model.number="pagination.size" class="w-[100px]">
                <SelectTrigger>
                  <SelectValue>{{ pagination.size }} 条/页</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem :value="10">10 条/页</SelectItem>
                  <SelectItem :value="20">20 条/页</SelectItem>
                  <SelectItem :value="50">50 条/页</SelectItem>
                  <SelectItem :value="100">100 条/页</SelectItem>
                </SelectContent>
              </Select>
              <div class="flex gap-1">
                <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="handlePageChange(pagination.page - 1)">
                  上一页
                </Button>
                <span class="flex items-center px-3 text-sm">第 {{ pagination.page }} 页</span>
                <Button variant="outline" size="sm" :disabled="pagination.page >= Math.ceil(pagination.total / pagination.size)" @click="handlePageChange(pagination.page + 1)">
                  下一页
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible" @update:open="dialogVisible = $event">
      <DialogContent class="max-w-[700px]">
        <DialogHeader>
          <DialogTitle>退款详情</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">退款单号</label>
              <p class="text-sm">{{ currentRefund.refundNo }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">订单编号</label>
              <p class="text-sm">{{ currentRefund.orderNo }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">退款金额</label>
              <p class="text-sm text-red-500">¥{{ currentRefund.refundAmount.toFixed(2) }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">状态</label>
              <Badge v-if="currentRefund.status === 'pending'" variant="warning">待审核</Badge>
              <Badge v-else-if="currentRefund.status === 'approved'" variant="success">已通过</Badge>
              <Badge v-else variant="destructive">已拒绝</Badge>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm font-medium text-muted-foreground">退款原因</label>
              <p class="text-sm">{{ currentRefund.reason }}</p>
            </div>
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
import { Clock, Coins, FileText, CheckCircle, FileX } from 'lucide-vue-next'
import { getRefundManagementList } from '@/api/erp/refund-management'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'

const statistics = ref({ pendingCount: 0, totalAmount: 0, monthCount: 0, successRate: 0 })
const searchForm = reactive({ orderNo: '', status: '', dateRange: [] })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentRefund = ref({ refundNo: '', orderNo: '', refundAmount: 0, reason: '', status: '', applyDate: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getRefundManagementList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { pagination.page = 1; fetchData() }
const handleReset = () => { searchForm.orderNo = ''; searchForm.status = ''; searchForm.dateRange = []; handleSearch() }
const handlePageChange = (page: number) => { pagination.page = page; fetchData() }
const handleViewDetail = (row: any) => { currentRefund.value = { ...row }; dialogVisible.value = true }
const handleApprove = (row: any) => { toast.info('通过功能待实现') }
const handleReject = (row: any) => { toast.info('拒绝功能待实现') }

onMounted(() => { fetchData() })
</script>

<style scoped>
.refund-container {
  padding: 20px;
}
</style>
