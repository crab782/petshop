<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Loader2 } from 'lucide-vue-next'
import {
  getOrderDetail,
  repay,
  type InstallmentOrderDetail
} from '@/api/finance/installment'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const route = useRoute()
const router = useRouter()

const orderId = ref<number>(0)
const order = ref<InstallmentOrderDetail | null>(null)
const loading = ref(false)
const repaying = ref(false)

const statusMap: Record<string, string> = {
  pending: '待审核',
  approved: '已批准',
  active: '还款中',
  completed: '已完成',
  rejected: '已拒绝',
  overdue: '已逾期',
  cancelled: '已取消'
}

const statusTagType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    active: 'bg-green-100 text-green-800',
    completed: 'bg-gray-100 text-gray-800',
    rejected: 'bg-red-100 text-red-800',
    overdue: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const repaymentStatusMap: Record<string, string> = {
  pending: '待还款',
  paid: '已还款',
  overdue: '已逾期'
}

const repaymentStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-green-100 text-green-800',
    overdue: 'bg-red-100 text-red-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

const loadOrderDetail = async () => {
  loading.value = true
  try {
    order.value = await getOrderDetail(orderId.value)
  } catch (error) {
    ElMessage.error('加载订单详情失败')
  } finally {
    loading.value = false
  }
}

const handleRepay = async (scheduleId: number) => {
  repaying.value = true
  try {
    await repay(orderId.value, { amount: 0, repaymentNo: scheduleId })
    ElMessage.success('还款成功')
    loadOrderDetail()
  } catch (error) {
    ElMessage.error('还款失败')
  } finally {
    repaying.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  orderId.value = parseInt(route.params.id as string)
  if (orderId.value) {
    loadOrderDetail()
  }
})
</script>

<template>
  <div class="installment-order-detail p-5">
    <div class="flex items-center gap-3 mb-5">
      <Button variant="ghost" size="icon" @click="goBack">
        <ArrowLeft class="w-5 h-5" />
      </Button>
      <h1 class="text-xl font-bold text-gray-800 m-0">分期订单详情</h1>
    </div>

    <div v-if="loading" class="flex justify-center py-8">
      <Loader2 class="w-8 h-8 animate-spin text-green-500" />
    </div>

    <template v-else-if="order">
      <Card class="mb-5">
        <CardHeader>
          <div class="flex justify-between items-center">
            <span class="font-medium">基本信息</span>
            <Badge :class="statusTagType(order.order.status)" class="text-xs">
              {{ statusMap[order.order.status] || order.order.status }}
            </Badge>
          </div>
        </CardHeader>
        <CardContent class="p-6">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">订单编号</span>
              <span class="flex-1 text-sm text-gray-800 font-medium">#{{ order.order.id }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">商品名称</span>
              <span class="flex-1 text-sm text-gray-800">商品订单</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">订单金额</span>
              <span class="flex-1 text-sm text-gray-800 font-medium">{{ formatMoney(order.order.totalAmount) }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">首付款</span>
              <span class="flex-1 text-sm text-gray-800">{{ formatMoney(order.order.downPayment) }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">贷款金额</span>
              <span class="flex-1 text-sm text-gray-800">{{ formatMoney(order.order.loanAmount) }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">分期期数</span>
              <span class="flex-1 text-sm text-gray-800">{{ order.order.periods }}期</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">月利率</span>
              <span class="flex-1 text-sm text-gray-800">{{ (order.order.interestRate * 100).toFixed(2) }}%</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">每期还款</span>
              <span class="flex-1 text-sm text-blue-500 font-bold">{{ formatMoney(order.order.monthlyPayment) }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">总利息</span>
              <span class="flex-1 text-sm text-gray-800">{{ formatMoney(order.order.totalInterest) }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">还款总额</span>
              <span class="flex-1 text-sm text-red-500 font-bold">{{ formatMoney(order.order.totalRepayment) }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">已还金额</span>
              <span class="flex-1 text-sm text-green-500 font-medium">{{ formatMoney(order.paidAmount || 0) }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">剩余金额</span>
              <span class="flex-1 text-sm text-orange-500 font-medium">{{ formatMoney(order.remainingAmount || 0) }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="w-[120px] text-sm text-gray-500">申请时间</span>
              <span class="flex-1 text-sm text-gray-800">{{ formatDate(order.order.createdAt) }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <span class="font-medium">还款计划</span>
        </CardHeader>
        <CardContent class="p-4">
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b border-gray-200 bg-gray-50">
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">期数</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">还款日期</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">还款金额</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">本金</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">利息</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="schedule in order.repayments" 
                  :key="schedule.id"
                  class="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td class="px-4 py-3">
                    <span class="text-sm text-gray-800">第 {{ schedule.repaymentNo }} 期</span>
                  </td>
                  <td class="px-4 py-3">
                    <span class="text-sm text-gray-600">{{ formatDate(schedule.dueDate) }}</span>
                  </td>
                  <td class="px-4 py-3">
                    <span class="text-sm font-medium text-gray-800">{{ formatMoney(schedule.repaymentAmount) }}</span>
                  </td>
                  <td class="px-4 py-3">
                    <span class="text-sm text-gray-600">{{ formatMoney(schedule.principal) }}</span>
                  </td>
                  <td class="px-4 py-3">
                    <span class="text-sm text-gray-600">{{ formatMoney(schedule.interest) }}</span>
                  </td>
                  <td class="px-4 py-3">
                    <Badge :class="repaymentStatusType(schedule.status)" class="text-xs">
                      {{ repaymentStatusMap[schedule.status] || schedule.status }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3">
                    <Button 
                      v-if="schedule.status === 'pending'" 
                      size="sm" 
                      :loading="repaying"
                      @click="handleRepay(schedule.repaymentNo)"
                    >
                      还款
                    </Button>
                    <span v-else class="text-sm text-gray-400">-</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </template>
  </div>
</template>
