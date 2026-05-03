<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Save } from 'lucide-vue-next'
import {
  getPricingSettings,
  updatePricingSettings,
  getServicePricingList,
  createServicePricing,
  updateServicePricing,
  deleteServicePricing,
  type PricingSettings,
  type ServicePricing
} from '@/api/merchant'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import Tabs from '@/components/ui/tabs/Tabs.vue'
import TabsContent from '@/components/ui/tabs/TabsContent.vue'
import TabsList from '@/components/ui/tabs/TabsList.vue'
import TabsTrigger from '@/components/ui/tabs/TabsTrigger.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import Label from '@/components/ui/label/Label.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

const activeTab = ref('general')
const saving = ref(false)
const loading = ref(false)

const defaultPricingSettings: PricingSettings = {
  defaultPricingType: 'fixed',
  enableDynamicPricing: false,
  peakHoursMultiplier: 1.2,
  offPeakDiscount: 0.8,
  weekendMultiplier: 1.3,
  holidayMultiplier: 1.5,
  memberDiscount: 0.9,
  newCustomerDiscount: 0.85,
  minServicePrice: 10,
  maxServicePrice: 10000,
  priceRounding: 'nearest'
}

const pricingSettings = ref<PricingSettings>({ ...defaultPricingSettings })

const servicePricingList = ref<ServicePricing[]>([])
const pricingDialogVisible = ref(false)
const pricingDialogTitle = ref('新增服务定价')
const servicePricingForm = reactive({
  id: null as number | null,
  serviceName: '',
  basePrice: 0,
  smallDogPrice: 0,
  mediumDogPrice: 0,
  largeDogPrice: 0,
  catPrice: 0,
  duration: 60,
  description: '',
  isActive: true
})

const pricingTypeOptions = [
  { value: 'fixed', label: '固定定价' },
  { value: 'dynamic', label: '动态定价' },
  { value: 'tiered', label: '阶梯定价' }
]

const priceRoundingOptions = [
  { value: 'nearest', label: '四舍五入' },
  { value: 'up', label: '向上取整' },
  { value: 'down', label: '向下取整' },
  { value: 'none', label: '不取整' }
]

const fetchPricingSettings = async () => {
  loading.value = true
  try {
    const res = await getPricingSettings()
    if (res) {
      pricingSettings.value = { ...defaultPricingSettings, ...res }
    }
  } catch (error) {
    toast.error('获取定价设置失败')
  } finally {
    loading.value = false
  }
}

const fetchServicePricingList = async () => {
  loading.value = true
  try {
    const res = await getServicePricingList()
    servicePricingList.value = res.data || []
  } catch (error) {
    toast.error('获取服务定价列表失败')
  } finally {
    loading.value = false
  }
}

const handleSaveSettings = async () => {
  saving.value = true
  try {
    await updatePricingSettings(pricingSettings.value)
    toast.success('保存成功')
  } catch (error) {
    toast.error('保存失败，请稍后重试')
  } finally {
    saving.value = false
  }
}

const handleCreatePricing = () => {
  pricingDialogTitle.value = '新增服务定价'
  Object.assign(servicePricingForm, {
    id: null,
    serviceName: '',
    basePrice: 0,
    smallDogPrice: 0,
    mediumDogPrice: 0,
    largeDogPrice: 0,
    catPrice: 0,
    duration: 60,
    description: '',
    isActive: true
  })
  pricingDialogVisible.value = true
}

const handleEditPricing = (row: ServicePricing) => {
  pricingDialogTitle.value = '编辑服务定价'
  Object.assign(servicePricingForm, {
    id: row.id,
    serviceName: row.serviceName,
    basePrice: row.basePrice,
    smallDogPrice: row.smallDogPrice || 0,
    mediumDogPrice: row.mediumDogPrice || 0,
    largeDogPrice: row.largeDogPrice || 0,
    catPrice: row.catPrice || 0,
    duration: row.duration || 60,
    description: row.description || '',
    isActive: row.isActive
  })
  pricingDialogVisible.value = true
}

const handleDeletePricing = async (row: ServicePricing) => {
  if (!confirm('确定要删除该服务定价吗？')) return
  
  try {
    await deleteServicePricing(row.id)
    toast.success('删除成功')
    fetchServicePricingList()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleSubmitPricing = async () => {
  if (!servicePricingForm.serviceName || servicePricingForm.basePrice <= 0) {
    toast.warning('请填写完整信息')
    return
  }

  try {
    if (servicePricingForm.id) {
      await updateServicePricing(servicePricingForm.id, servicePricingForm)
      toast.success('更新成功')
    } else {
      await createServicePricing(servicePricingForm)
      toast.success('创建成功')
    }
    pricingDialogVisible.value = false
    fetchServicePricingList()
  } catch (error) {
    toast.error(servicePricingForm.id ? '更新失败' : '创建失败')
  }
}

onMounted(() => {
  fetchPricingSettings()
  fetchServicePricingList()
})
</script>

<template>
  <div class="pricing-settings p-6 space-y-6">
    <div class="page-header">
      <h2 class="text-2xl font-semibold">定价设置</h2>
    </div>

    <Card>
      <div v-if="loading" class="flex items-center justify-center py-12">
        <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
      <Tabs v-else v-model="activeTab" class="w-full">
        <TabsList class="grid w-full grid-cols-2">
          <TabsTrigger value="general">通用定价设置</TabsTrigger>
          <TabsTrigger value="service">服务定价管理</TabsTrigger>
        </TabsList>

        <TabsContent value="general" class="p-6 space-y-6">
          <div class="grid gap-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">默认定价类型</Label>
              <div class="flex items-center gap-2">
                <Select v-model="pricingSettings.defaultPricingType">
                  <SelectTrigger class="w-[200px]">
                    <SelectValue placeholder="选择定价类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="opt in pricingTypeOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">启用动态定价</Label>
              <div class="flex items-center gap-2">
                <Switch v-model:checked="pricingSettings.enableDynamicPricing" />
                <span class="text-sm text-muted-foreground">根据时段自动调整价格</span>
              </div>
            </div>

            <div class="border-t my-4"></div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">高峰时段加价倍数</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="pricingSettings.peakHoursMultiplier"
                  type="number"
                  min="1"
                  max="3"
                  step="0.1"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">例如：1.2 表示加价 20%</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">低谷时段折扣</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="pricingSettings.offPeakDiscount"
                  type="number"
                  min="0.5"
                  max="1"
                  step="0.05"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">例如：0.8 表示打 8 折</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">周末加价倍数</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="pricingSettings.weekendMultiplier"
                  type="number"
                  min="1"
                  max="3"
                  step="0.1"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">周末服务价格倍数</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">节假日加价倍数</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="pricingSettings.holidayMultiplier"
                  type="number"
                  min="1"
                  max="3"
                  step="0.1"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">节假日服务价格倍数</span>
              </div>
            </div>

            <div class="border-t my-4"></div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">会员折扣</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="pricingSettings.memberDiscount"
                  type="number"
                  min="0.5"
                  max="1"
                  step="0.05"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">会员享受的折扣比例</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">新客折扣</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="pricingSettings.newCustomerDiscount"
                  type="number"
                  min="0.5"
                  max="1"
                  step="0.05"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">新客户首次消费折扣</span>
              </div>
            </div>

            <div class="border-t my-4"></div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">最低服务价格</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="pricingSettings.minServicePrice"
                  type="number"
                  min="0"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">元，服务最低价格限制</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">最高服务价格</Label>
              <div class="flex items-center gap-2">
                <Input
                  v-model.number="pricingSettings.maxServicePrice"
                  type="number"
                  min="0"
                  class="w-[200px]"
                />
                <span class="text-sm text-muted-foreground">元，服务最高价格限制</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <Label class="text-right">价格取整方式</Label>
              <div class="flex items-center gap-2">
                <Select v-model="pricingSettings.priceRounding">
                  <SelectTrigger class="w-[200px]">
                    <SelectValue placeholder="选择取整方式" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="opt in priceRoundingOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div class="flex justify-end pt-4">
              <Button :disabled="saving" @click="handleSaveSettings">
                <Save class="mr-1 h-4 w-4" /> 保存设置
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="service" class="p-6 space-y-6">
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-semibold">服务定价列表</h3>
            <Button @click="handleCreatePricing">
              <Plus class="mr-1 h-4 w-4" /> 新增定价
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-[60px]">ID</TableHead>
                <TableHead>服务名称</TableHead>
                <TableHead class="w-[100px]">基础价格</TableHead>
                <TableHead class="w-[100px]">小型犬</TableHead>
                <TableHead class="w-[100px]">中型犬</TableHead>
                <TableHead class="w-[100px]">大型犬</TableHead>
                <TableHead class="w-[100px]">猫咪</TableHead>
                <TableHead class="w-[80px]">时长</TableHead>
                <TableHead class="w-[80px]">状态</TableHead>
                <TableHead class="w-[120px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in servicePricingList" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.serviceName }}</TableCell>
                <TableCell>¥{{ row.basePrice }}</TableCell>
                <TableCell>¥{{ row.smallDogPrice || '-' }}</TableCell>
                <TableCell>¥{{ row.mediumDogPrice || '-' }}</TableCell>
                <TableCell>¥{{ row.largeDogPrice || '-' }}</TableCell>
                <TableCell>¥{{ row.catPrice || '-' }}</TableCell>
                <TableCell>{{ row.duration }}分钟</TableCell>
                <TableCell>
                  <Badge :variant="row.isActive ? 'success' : 'secondary'">
                    {{ row.isActive ? '启用' : '禁用' }}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div class="flex gap-1">
                    <Button variant="ghost" size="icon" @click="handleEditPricing(row)">
                      <Edit class="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" class="text-red-600" @click="handleDeletePricing(row)">
                      <Trash2 class="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-if="servicePricingList.length === 0">
                <TableCell colspan="10" class="text-center py-8 text-muted-foreground">
                  暂无数据
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>
    </Card>

    <Dialog v-model:open="pricingDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{{ pricingDialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="grid gap-4 py-4">
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">服务名称</Label>
            <Input v-model="servicePricingForm.serviceName" class="col-span-3" placeholder="请输入服务名称" />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">基础价格</Label>
            <Input
              v-model.number="servicePricingForm.basePrice"
              type="number"
              min="0"
              class="col-span-3"
              placeholder="请输入基础价格"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">小型犬价格</Label>
            <Input
              v-model.number="servicePricingForm.smallDogPrice"
              type="number"
              min="0"
              class="col-span-3"
              placeholder="0 表示不区分"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">中型犬价格</Label>
            <Input
              v-model.number="servicePricingForm.mediumDogPrice"
              type="number"
              min="0"
              class="col-span-3"
              placeholder="0 表示不区分"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">大型犬价格</Label>
            <Input
              v-model.number="servicePricingForm.largeDogPrice"
              type="number"
              min="0"
              class="col-span-3"
              placeholder="0 表示不区分"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">猫咪价格</Label>
            <Input
              v-model.number="servicePricingForm.catPrice"
              type="number"
              min="0"
              class="col-span-3"
              placeholder="0 表示不区分"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">服务时长</Label>
            <div class="col-span-3 flex items-center gap-2">
              <Input
                v-model.number="servicePricingForm.duration"
                type="number"
                min="5"
                step="5"
                class="w-[150px]"
              />
              <span class="text-sm text-muted-foreground">分钟</span>
            </div>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">服务描述</Label>
            <textarea
              v-model="servicePricingForm.description"
              class="col-span-3 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入服务描述"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">启用状态</Label>
            <div class="col-span-3 flex items-center gap-2">
              <Switch v-model:checked="servicePricingForm.isActive" />
              <span class="text-sm text-muted-foreground">{{ servicePricingForm.isActive ? '已启用' : '已禁用' }}</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="pricingDialogVisible = false">取消</Button>
          <Button @click="handleSubmitPricing">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
