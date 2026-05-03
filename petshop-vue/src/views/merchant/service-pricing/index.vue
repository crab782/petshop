<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Save, ArrowLeft, Plus, Trash2, Clock, AlertCircle } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { getServiceById, updateServicePricing, updateServiceBookingRules, type MerchantService, type TimePeriodPrice, type BookingRules } from '@/api/merchant'

const route = useRoute()
const router = useRouter()

const serviceId = ref<number>(Number(route.query.id))
const loading = ref(false)
const saving = ref(false)

const service = ref<MerchantService | null>(null)

const pricingForm = ref({
  basePrice: 0,
  memberPrice: 0,
  timePeriodPrices: [] as TimePeriodPrice[]
})

const bookingRulesForm = ref({
  advanceBookingHours: 24,
  cancellationPolicy: 'free' as 'free' | 'partial' | 'non_refundable',
  cancellationFeeRate: 0,
  bookingRules: {
    minAdvanceHours: 2,
    maxAdvanceDays: 30,
    allowSameDayBooking: false,
    restDays: [] as number[]
  } as BookingRules
})

const timePeriodDialogVisible = ref(false)
const currentTimePeriod = ref<TimePeriodPrice>({
  period: 'weekday',
  startTime: '00:00',
  endTime: '23:59',
  priceMultiplier: 1
})

const cancellationPolicyOptions = [
  { value: 'free', label: '免费取消' },
  { value: 'partial', label: '部分扣款' },
  { value: 'non_refundable', label: '不可取消' }
]

const weekDayOptions = [
  { value: 0, label: '周日' },
  { value: 1, label: '周一' },
  { value: 2, label: '周二' },
  { value: 3, label: '周三' },
  { value: 4, label: '周四' },
  { value: 5, label: '周五' },
  { value: 6, label: '周六' }
]

const periodOptions = [
  { value: 'weekday', label: '工作日' },
  { value: 'weekend', label: '周末' },
  { value: 'holiday', label: '节假日' }
]

const fetchServiceDetail = async () => {
  if (!serviceId.value) {
    toast.error('服务 ID 不能为空')
    return
  }
  
  loading.value = true
  try {
    const data = await getServiceById(serviceId.value)
    service.value = data
    
    pricingForm.value.basePrice = data.basePrice || data.price || 0
    pricingForm.value.memberPrice = data.memberPrice || data.price || 0
    
    if (data.timePeriodPrices) {
      try {
        pricingForm.value.timePeriodPrices = JSON.parse(data.timePeriodPrices)
      } catch (e) {
        console.error('解析时段价格失败:', e)
      }
    }
    
    if (data.advanceBookingHours !== undefined) {
      bookingRulesForm.value.advanceBookingHours = data.advanceBookingHours
    }
    if (data.cancellationPolicy) {
      bookingRulesForm.value.cancellationPolicy = data.cancellationPolicy as any
    }
    if (data.cancellationFeeRate !== undefined) {
      bookingRulesForm.value.cancellationFeeRate = data.cancellationFeeRate
    }
    if (data.bookingRules) {
      try {
        const rules = JSON.parse(data.bookingRules)
        bookingRulesForm.value.bookingRules = { ...bookingRulesForm.value.bookingRules, ...rules }
      } catch (e) {
        console.error('解析预约规则失败:', e)
      }
    }
  } catch (error) {
    toast.error('获取服务详情失败')
    console.error('获取服务详情失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAddTimePeriod = () => {
  currentTimePeriod.value = {
    period: 'weekday',
    startTime: '00:00',
    endTime: '23:59',
    priceMultiplier: 1
  }
  timePeriodDialogVisible.value = true
}

const handleEditTimePeriod = (row: TimePeriodPrice) => {
  currentTimePeriod.value = { ...row }
  timePeriodDialogVisible.value = true
}

const handleDeleteTimePeriod = (index: number) => {
  pricingForm.value.timePeriodPrices.splice(index, 1)
}

const handleSaveTimePeriod = () => {
  const index = pricingForm.value.timePeriodPrices.findIndex(
    p => p.period === currentTimePeriod.value.period && 
         p.startTime === currentTimePeriod.value.startTime
  )
  
  if (index >= 0) {
    pricingForm.value.timePeriodPrices[index] = currentTimePeriod.value
  } else {
    pricingForm.value.timePeriodPrices.push(currentTimePeriod.value)
  }
  
  timePeriodDialogVisible.value = false
}

const handleSavePricing = async () => {
  if (!serviceId.value) return
  
  saving.value = true
  try {
    await updateServicePricing(serviceId.value, {
      basePrice: pricingForm.value.basePrice,
      memberPrice: pricingForm.value.memberPrice,
      timePeriodPrices: pricingForm.value.timePeriodPrices
    })
    toast.success('定价策略保存成功')
  } catch (error) {
    toast.error('保存定价策略失败')
    console.error('保存定价策略失败:', error)
  } finally {
    saving.value = false
  }
}

const handleSaveBookingRules = async () => {
  if (!serviceId.value) return
  
  saving.value = true
  try {
    await updateServiceBookingRules(serviceId.value, {
      advanceBookingHours: bookingRulesForm.value.advanceBookingHours,
      cancellationPolicy: bookingRulesForm.value.cancellationPolicy,
      cancellationFeeRate: bookingRulesForm.value.cancellationFeeRate,
      bookingRules: bookingRulesForm.value.bookingRules
    })
    toast.success('预约规则保存成功')
  } catch (error) {
    toast.error('保存预约规则失败')
    console.error('保存预约规则失败:', error)
  } finally {
    saving.value = false
  }
}

const handleBack = () => {
  router.back()
}

const getPeriodTypeLabel = (period: string) => {
  const map: Record<string, string> = {
    weekday: '工作日',
    weekend: '周末',
    holiday: '节假日'
  }
  return map[period] || period
}

const getPeriodTypeClass = (period: string) => {
  const map: Record<string, string> = {
    weekday: 'bg-gray-100 text-gray-700',
    weekend: 'bg-yellow-100 text-yellow-700',
    holiday: 'bg-red-100 text-red-700'
  }
  return map[period] || 'bg-gray-100 text-gray-700'
}

onMounted(() => {
  fetchServiceDetail()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4">
            <Button variant="ghost" size="sm" @click="handleBack">
              <ArrowLeft class="w-4 h-4 mr-2" />
              返回
            </Button>
            <div>
              <CardTitle class="text-xl">服务定价与预约规则</CardTitle>
              <CardDescription v-if="service">服务：{{ service.name }}</CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent v-if="loading" class="min-h-[400px] flex items-center justify-center">
        <div class="text-center">加载中...</div>
      </CardContent>
      <CardContent v-else-if="service" class="space-y-8">
        <div class="space-y-4">
          <h3 class="text-lg font-semibold">服务信息</h3>
          <div class="grid grid-cols-3 gap-4 p-4 border rounded-lg">
            <div>
              <div class="text-sm text-gray-500">服务名称</div>
              <div class="font-medium">{{ service.name }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">服务类型</div>
              <div class="font-medium">{{ service.serviceType || '-' }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">基础价格</div>
              <div class="font-medium">¥{{ (service.price || 0).toFixed(2) }}</div>
            </div>
          </div>
        </div>

        <Separator />

        <div class="space-y-4">
          <h3 class="text-lg font-semibold">定价策略</h3>
          <div class="space-y-4">
            <div class="space-y-2">
              <Label>基础价格</Label>
              <div class="flex items-center gap-2">
                <Input type="number" v-model.number="pricingForm.basePrice" min="0" step="1" class="w-[200px]" />
                <span class="text-sm text-gray-500">服务的标准价格</span>
              </div>
            </div>
            
            <div class="space-y-2">
              <Label>会员价格</Label>
              <div class="flex items-center gap-2">
                <Input type="number" v-model.number="pricingForm.memberPrice" min="0" step="1" class="w-[200px]" />
                <span class="text-sm text-gray-500">会员专享价格，建议低于基础价格</span>
              </div>
            </div>

            <div class="space-y-2">
              <Label>时段价格</Label>
              <div class="space-y-2">
                <Button size="sm" @click="handleAddTimePeriod">
                  <Plus class="w-4 h-4 mr-2" />
                  添加时段
                </Button>
                <div class="border rounded-lg overflow-hidden mt-2">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead class="w-28">时段类型</TableHead>
                        <TableHead class="w-24">开始时间</TableHead>
                        <TableHead class="w-24">结束时间</TableHead>
                        <TableHead class="w-24">价格倍数</TableHead>
                        <TableHead>说明</TableHead>
                        <TableHead class="w-32">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow v-for="(row, index) in pricingForm.timePeriodPrices" :key="index">
                        <TableCell>
                          <span :class="['px-2 py-1 rounded text-xs font-medium', getPeriodTypeClass(row.period)]">
                            {{ getPeriodTypeLabel(row.period) }}
                          </span>
                        </TableCell>
                        <TableCell>{{ row.startTime }}</TableCell>
                        <TableCell>{{ row.endTime }}</TableCell>
                        <TableCell>{{ row.priceMultiplier }}x</TableCell>
                        <TableCell>{{ row.description }}</TableCell>
                        <TableCell>
                          <div class="flex items-center gap-2">
                            <Button variant="ghost" size="sm" @click="handleEditTimePeriod(row)">编辑</Button>
                            <Button variant="ghost" size="sm" class="text-red-600" @click="handleDeleteTimePeriod(index)">
                              <Trash2 class="w-4 h-4 mr-1" />
                              删除
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                      <TableRow v-if="pricingForm.timePeriodPrices.length === 0">
                        <TableCell colspan="6" class="text-center py-8 text-gray-500">暂无时段价格</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <Button :disabled="saving" @click="handleSavePricing">
                <Save class="w-4 h-4 mr-2" />
                {{ saving ? '保存中...' : '保存定价策略' }}
              </Button>
            </div>
          </div>
        </div>

        <Separator />

        <div class="space-y-4">
          <h3 class="text-lg font-semibold">预约规则</h3>
          <div class="space-y-4">
            <div class="space-y-2">
              <Label>提前预约时间 (小时)</Label>
              <div class="flex items-center gap-2">
                <Input type="number" v-model.number="bookingRulesForm.advanceBookingHours" min="0" max="720" class="w-[200px]" />
                <span class="text-sm text-gray-500">用户需提前多久预约</span>
              </div>
            </div>

            <div class="space-y-2">
              <Label>取消政策</Label>
              <Select v-model="bookingRulesForm.cancellationPolicy">
                <SelectTrigger class="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="option in cancellationPolicyOptions" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div v-if="bookingRulesForm.cancellationPolicy === 'partial'" class="space-y-2">
              <Label>取消费率</Label>
              <div class="flex items-center gap-2">
                <Input type="number" v-model.number="bookingRulesForm.cancellationFeeRate" min="0" max="1" step="0.1" class="w-[200px]" />
                <span class="text-sm text-gray-500">取消时收取的费用比例（0-1）</span>
              </div>
            </div>

            <div class="space-y-2">
              <Label>最小提前预约 (小时)</Label>
              <Input type="number" v-model.number="bookingRulesForm.bookingRules.minAdvanceHours" min="0" max="168" class="w-[200px]" />
            </div>

            <div class="space-y-2">
              <Label>最大提前预约 (天)</Label>
              <Input type="number" v-model.number="bookingRulesForm.bookingRules.maxAdvanceDays" min="1" max="365" class="w-[200px]" />
            </div>

            <div class="flex items-center justify-between space-y-0">
              <Label>允许当天预约</Label>
              <Switch v-model="bookingRulesForm.bookingRules.allowSameDayBooking" />
            </div>

            <div class="space-y-2">
              <Label>休息日</Label>
              <div class="flex flex-wrap gap-2">
                <label v-for="day in weekDayOptions" :key="day.value" class="flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer hover:bg-gray-50">
                  <input type="checkbox" :value="day.value" v-model="bookingRulesForm.bookingRules.restDays" class="rounded" />
                  {{ day.label }}
                </label>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <Button :disabled="saving" @click="handleSaveBookingRules">
                <Save class="w-4 h-4 mr-2" />
                {{ saving ? '保存中...' : '保存预约规则' }}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="timePeriodDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>时段价格</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>时段类型</Label>
            <Select v-model="currentTimePeriod.period">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in periodOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>开始时间</Label>
            <Input v-model="currentTimePeriod.startTime" type="time" />
          </div>
          <div class="space-y-2">
            <Label>结束时间</Label>
            <Input v-model="currentTimePeriod.endTime" type="time" />
          </div>
          <div class="space-y-2">
            <Label>价格倍数</Label>
            <Input type="number" v-model.number="currentTimePeriod.priceMultiplier" min="0" max="10" step="0.1" />
          </div>
          <div class="space-y-2">
            <Label>说明</Label>
            <Input v-model="currentTimePeriod.description" placeholder="例如：周末高峰时段" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="timePeriodDialogVisible = false">取消</Button>
          <Button @click="handleSaveTimePeriod">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
