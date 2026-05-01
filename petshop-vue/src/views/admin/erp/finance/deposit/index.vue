<template>
  <div class="deposit-container p-5">
    <Card>
      <CardHeader class="pb-6">
        <CardTitle class="text-xl font-bold">保证金管理</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">保证金总额</CardTitle>
              <div class="text-2xl font-bold text-red-500">
                ¥{{ statistics.totalAmount.toFixed(2) }}
                <Wallet class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">待退还金额</CardTitle>
              <div class="text-2xl font-bold text-yellow-600">
                ¥{{ statistics.refundAmount.toFixed(2) }}
                <Clock class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">已扣除金额</CardTitle>
              <div class="text-2xl font-bold text-red-600">
                ¥{{ statistics.deductAmount.toFixed(2) }}
                <Coins class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">缴纳商家数</CardTitle>
              <div class="text-2xl font-bold">
                {{ statistics.merchantCount }}
                <Store class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
        </div>

        <div class="flex flex-wrap items-end gap-4 mb-6">
          <div class="flex flex-col gap-1">
            <label class="text-sm font-medium">商家名称</label>
            <Input v-model="searchForm.merchantName" placeholder="请输入商家名称" class="w-[200px]" />
          </div>
          <div class="flex flex-col gap-1">
            <label class="text-sm font-medium">状态</label>
            <Select v-model="searchForm.status" placeholder="请选择状态" class="w-[150px]">
              <SelectTrigger>
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">正常</SelectItem>
                <SelectItem value="pending_refund">待退还</SelectItem>
                <SelectItem value="refunded">已退还</SelectItem>
                <SelectItem value="deducted">已扣除</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button variant="default" @click="handleSearch">
              <Search class="mr-2 h-4 w-4" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="mr-2 h-4 w-4" />
              重置
            </Button>
          </div>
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
                  <th class="px-4 py-3 text-left font-medium">商家名称</th>
                  <th class="px-4 py-3 text-right font-medium">保证金金额</th>
                  <th class="px-4 py-3 text-left font-medium">缴纳日期</th>
                  <th class="px-4 py-3 text-center font-medium">状态</th>
                  <th class="px-4 py-3 text-left font-medium">备注</th>
                  <th class="px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in tableData" :key="row.id" class="border-t hover:bg-muted/50">
                  <td class="px-4 py-3">{{ row.merchantName }}</td>
                  <td class="px-4 py-3 text-right text-red-500">¥{{ row.depositAmount.toFixed(2) }}</td>
                  <td class="px-4 py-3">{{ row.payDate }}</td>
                  <td class="px-4 py-3 text-center">
                    <Badge v-if="row.status === 'normal'" variant="success">正常</Badge>
                    <Badge v-else-if="row.status === 'pending_refund'" variant="warning">待退还</Badge>
                    <Badge v-else-if="row.status === 'refunded'" variant="outline">已退还</Badge>
                    <Badge v-else variant="destructive">已扣除</Badge>
                  </td>
                  <td class="px-4 py-3">{{ row.remark || '-' }}</td>
                  <td class="px-4 py-3 text-right">
                    <div class="flex justify-end gap-2">
                      <Button variant="outline" size="sm" @click="handleViewDetail(row)">详情</Button>
                      <Button v-if="row.status === 'normal'" variant="outline" size="sm" @click="handleDeduct(row)">扣除</Button>
                      <Button v-if="row.status === 'pending_refund' || row.status === 'normal'" variant="default" size="sm" @click="handleRefund(row)">退还</Button>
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
          <DialogTitle>保证金详情</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">商家名称</label>
              <p class="text-sm">{{ currentDeposit.merchantName }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">保证金金额</label>
              <p class="text-sm text-red-500">¥{{ currentDeposit.depositAmount.toFixed(2) }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">缴纳日期</label>
              <p class="text-sm">{{ currentDeposit.payDate }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">状态</label>
              <Badge v-if="currentDeposit.status === 'normal'" variant="success">正常</Badge>
              <Badge v-else-if="currentDeposit.status === 'refunded'" variant="outline">已退还</Badge>
              <Badge v-else variant="destructive">已扣除</Badge>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm font-medium text-muted-foreground">备注</label>
              <p class="text-sm">{{ currentDeposit.remark || '-' }}</p>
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
import { Wallet, Clock, Coins, Store, Search, RefreshCw, FileX } from 'lucide-vue-next'
import { getDepositManagementList } from '@/api/erp/deposit-management'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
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

const statistics = ref({ totalAmount: 0, refundAmount: 0, deductAmount: 0, merchantCount: 0 })
const searchForm = reactive({ merchantName: '', status: '' })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentDeposit = ref({ merchantName: '', depositAmount: 0, payDate: '', status: '', remark: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getDepositManagementList({ page: pagination.page, size: pagination.size, ...searchForm })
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
const handleReset = () => { searchForm.merchantName = ''; searchForm.status = ''; handleSearch() }
const handlePageChange = (page: number) => { pagination.page = page; fetchData() }
const handleViewDetail = (row: any) => { currentDeposit.value = { ...row }; dialogVisible.value = true }
const handleDeduct = (row: any) => { toast.info('扣除功能待实现') }
const handleRefund = (row: any) => { toast.info('退还功能待实现') }

onMounted(() => { fetchData() })
</script>

<style scoped>
.deposit-container {
  padding: 20px;
}
</style>
