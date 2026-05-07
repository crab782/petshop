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
  DialogFooter
} from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Search, RefreshCw, Copy } from 'lucide-vue-next'
import { getCoupons, type Coupon } from '@/api/crm'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'

const router = useRouter()
const route = useRoute()

const couponId = ref(Number(route.query.id) || 0)

const couponList = ref<Coupon[]>([])
const loading = ref(false)
const couponDetail = ref<Coupon | null>(null)
const dialogOpen = ref(false)
const submitting = ref(false)

const form = ref({
  name: '',
  type: 'reduction' as 'discount' | 'reduction' | 'shipping',
  value: 10,
  minPurchase: 50,
  totalQuantity: 1000,
  startTime: '',
  endTime: ''
})

const typeOptions = [
  { value: 'reduction', label: '满减券' },
  { value: 'discount', label: '折扣券' },
  { value: 'shipping', label: '运费券' }
]

const stats = ref({
  issuedQuantity: 0,
  usedQuantity: 0,
  remainQuantity: 0
})

const fetchCouponDetail = async () => {
  if (!couponId.value) {
    form.value = {
      name: '',
      type: 'reduction',
      value: 10,
      minPurchase: 50,
      totalQuantity: 1000,
      startTime: '',
      endTime: ''
    }
    return
  }

  try {
    const res = await getCoupons({
      page: 1,
      pageSize: 10
    })
    const found = res.data?.find(c => c.id === couponId.value)
    if (found) {
      couponDetail.value = found
      form.value = {
        name: found.name,
        type: found.type,
        value: found.value,
        minPurchase: found.minPurchase || 0,
        totalQuantity: found.totalQuantity || 0,
        startTime: found.startTime?.split('T')[0] || '',
        endTime: found.endTime?.split('T')[0] || ''
      }
      stats.value = {
        issuedQuantity: found.issuedQuantity || 0,
        usedQuantity: found.usedQuantity || 0,
        remainQuantity: (found.totalQuantity || 0) - (found.issuedQuantity || 0)
      }
    }
  } catch (error) {
    console.error('获取优惠券失败:', error)
    toast.error('获取优惠券信息失败')
  }
}

const handleAdd = async () => {
  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('优惠券创建成功')
    router.push('/merchant/crm/marketing/coupons')
  } catch (error) {
    toast.error('创建失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleUpdate = async () => {
  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('优惠券更新成功')
    router.push('/merchant/crm/marketing/coupons')
  } catch (error) {
    toast.error('更新失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleSubmit = () => {
  if (!form.value.name) {
    toast.warning('请填写优惠券名称')
    return
  }

  if (couponId.value) {
    handleUpdate()
  } else {
    handleAdd()
  }
}

const handleCopy = () => {
  if (couponDetail.value) {
    form.value = {
      ...couponDetail.value,
      name: `${couponDetail.value.name} (副本)`,
      startTime: '',
      endTime: ''
    }
    couponId.value = 0
    toast.info('已复制到新优惠券')
  }
}

const handlePreview = () => {
  dialogOpen.value = true
}

const handleBack = () => {
  router.push('/merchant/crm/marketing/coupons')
}

onMounted(() => {
  fetchCouponDetail()
})
</script>

<template>
  <div class="coupon-edit-page p-6">
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center gap-4">
        <Button variant="outline" @click="handleBack">返回</Button>
        <h1 class="text-xl font-semibold">{{ couponId ? '编辑优惠券' : '创建优惠券' }}</h1>
      </div>
      <div class="flex gap-2">
        <Button
          v-if="couponDetail"
          variant="outline"
          @click="handleCopy"
        >
          <Copy class="h-4 w-4 mr-1" />
          复制优惠券
        </Button>
        <Button variant="outline" @click="handlePreview">预览</Button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="space-y-6">
        <Card class="rounded-xl">
          <CardHeader>
            <CardTitle>基本信息</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div>
                <label class="text-sm font-medium mb-1 block">
                  优惠券名称 <span class="text-red-500">*</span>
                </label>
                <Input v-model="form.name" placeholder="请输入优惠券名称" />
              </div>
              <div>
                <label class="text-sm font-medium mb-1 block">
                  优惠券类型 <span class="text-red-500">*</span>
                </label>
                <select
                  v-model="form.type"
                  class="w-full px-3 py-2 border rounded-md"
                >
                  <option v-for="option in typeOptions" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </option>
                </select>
              </div>
              <div v-if="form.type === 'discount'">
                <label class="text-sm font-medium mb-1 block">折扣比例 <span class="text-red-500">*</span></label>
                <div class="flex items-center gap-2">
                  <input
                    v-model.number="form.value"
                    type="number"
                    min="0.1"
                    max="1"
                    step="0.1"
                    class="flex-1 px-3 py-2 border rounded-md"
                  />
                  <span class="text-sm text-gray-500">{{ (form.value * 10).toFixed(1) }}折</span>
                </div>
              </div>
              <div v-else>
                <label class="text-sm font-medium mb-1 block">面值 <span class="text-red-500">*</span></label>
                <div class="flex items-center gap-2">
                  <input
                    v-model.number="form.value"
                    type="number"
                    min="1"
                    max="1000"
                    step="1"
                    class="flex-1 px-3 py-2 border rounded-md"
                  />
                  <span class="text-sm text-gray-500">元</span>
                </div>
              </div>
              <div v-if="form.type !== 'shipping'">
                <label class="text-sm font-medium mb-1 block">使用门槛</label>
                <div class="flex items-center gap-2">
                  <input
                    v-model.number="form.minPurchase"
                    type="number"
                    min="0"
                    max="10000"
                    step="10"
                    class="flex-1 px-3 py-2 border rounded-md"
                  />
                  <span class="text-sm text-gray-500">元</span>
                </div>
                <div class="text-xs text-gray-400 mt-1">设为 0 表示无门槛</div>
              </div>
              <div>
                <label class="text-sm font-medium mb-1 block">发放数量 <span class="text-red-500">*</span></label>
                <div class="flex items-center gap-2">
                  <input
                    v-model.number="form.totalQuantity"
                    type="number"
                    min="1"
                    max="1000000"
                    step="100"
                    class="flex-1 px-3 py-2 border rounded-md"
                  />
                  <span class="text-sm text-gray-500">张</span>
                </div>
              </div>
              <div>
                <label class="text-sm font-medium mb-1 block">有效期</label>
                <div class="grid grid-cols-2 gap-2">
                  <input
                    v-model="form.startTime"
                    type="date"
                    class="px-3 py-2 border rounded-md"
                  />
                  <input
                    v-model="form.endTime"
                    type="date"
                    class="px-3 py-2 border rounded-md"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div class="flex gap-3">
          <Button @click="handleSubmit" :disabled="submitting">
            {{ submitting ? '保存中...' : '保存优惠券' }}
          </Button>
          <Button variant="outline" @click="handleBack">取消</Button>
        </div>
      </div>

      <Card class="rounded-xl lg:sticky lg:top-24 self-start">
        <CardHeader>
          <CardTitle>优惠券预览</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            class="p-4 rounded-lg"
            :class="form.type === 'discount' ? 'bg-gradient-to-r from-orange-400 to-orange-500' : 'bg-gradient-to-r from-red-400 to-red-500'"
          >
            <div class="flex">
              <div class="flex-shrink-0 w-24 text-center">
                <div class="text-white font-bold text-2xl">
                  <template v-if="form.type === 'discount'">
                    {{ (form.value * 10).toFixed(1) }}折
                  </template>
                  <template v-else-if="form.type === 'reduction'">
                    ¥{{ form.value }}
                  </template>
                  <template v-else>
                    免邮
                  </template>
                </div>
                <div class="text-white text-xs opacity-80 mt-1">
                  {{ typeOptions.find(o => o.value === form.type)?.label }}
                </div>
              </div>
              <div class="flex-1 pl-4 border-l border-white border-opacity-20">
                <h3 class="text-white font-bold">{{ form.name || '优惠券名称' }}</h3>
                <p class="text-white text-xs opacity-80 mt-2">
                  {{ form.minPurchase > 0 ? `满¥${form.minPurchase}可用` : '无门槛使用' }}
                </p>
                <p class="text-white text-xs opacity-60 mt-2">
                  有效期：{{ form.startTime || '开始日期' }} ~ {{ form.endTime || '结束日期' }}
                </p>
                <div class="flex justify-between items-center mt-2">
                  <span class="text-white text-xs opacity-60">共 {{ form.totalQuantity }} 张</span>
                </div>
              </div>
            </div>
          </div>

          <div v-if="couponDetail" class="mt-6 space-y-3">
            <h4 class="font-medium text-sm text-gray-600">使用统计</h4>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">已发放</span>
                <span>{{ stats.issuedQuantity }} 张</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">已使用</span>
                <span>{{ stats.usedQuantity }} 张</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">剩余</span>
                <span>{{ stats.remainQuantity }} 张</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div
                  class="h-2 rounded-full bg-blue-500"
                  :style="{ width: `${stats.issuedQuantity / form.totalQuantity * 100}%` }"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Dialog v-model:open="dialogOpen">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>优惠券预览</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <div
            class="p-4 rounded-lg mb-4"
            :class="form.type === 'discount' ? 'bg-gradient-to-r from-orange-400 to-orange-500' : 'bg-gradient-to-r from-red-400 to-red-500'"
          >
            <div class="text-white text-center">
              <div class="text-3xl font-bold mb-2">
                <template v-if="form.type === 'discount'">
                  {{ (form.value * 10).toFixed(1) }}折
                </template>
                <template v-else>
                  ¥{{ form.value }}
                </template>
              </div>
              <div class="text-lg font-bold">{{ form.name }}</div>
              <div class="text-sm opacity-80 mt-2">
                {{ form.minPurchase > 0 ? `满¥${form.minPurchase}可用` : '无门槛使用' }}
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button @click="dialogOpen = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
