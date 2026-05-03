<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Plus, Search } from 'lucide-vue-next'
import {
  getPromotionRules,
  createPromotionRule,
  updatePromotionRule,
  deletePromotionRule,
  togglePromotionRule,
  type PromotionRule
} from '@/api/admin/platformSetting'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'

defineOptions({
  name: 'PromotionRules'
})

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加优惠规则')

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const tableData = ref<PromotionRule[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<PromotionRule[]>([])
const formErrors = ref<Record<string, string>>({})

const formData = reactive<PromotionRule>({
  id: 0,
  name: '',
  description: '',
  type: 'full_reduction',
  condition: {
    minAmount: 0,
    minQuantity: undefined,
    firstOrderOnly: false,
    userLevelLimit: undefined
  },
  discount: {
    type: 'reduction',
    value: 0,
    maxDiscount: undefined,
    couponAmount: undefined
  },
  startTime: '',
  endTime: '',
  applicableCategories: [],
  applicableProducts: [],
  applicableServices: [],
  usageLimit: undefined,
  usedCount: 0,
  status: 'enabled'
})

const ruleTypeOptions = [
  { value: 'full_reduction', label: '满减' },
  { value: 'discount', label: '折扣' },
  { value: 'coupon', label: '优惠券' }
]

const discountTypeOptions = [
  { value: 'reduction', label: '减价' },
  { value: 'discount', label: '折扣' },
  { value: 'coupon', label: '优惠券' }
]

const categoryOptions = [
  { value: 1, label: '宠物美容' },
  { value: 2, label: '宠物医疗' },
  { value: 3, label: '宠物寄养' },
  { value: 4, label: '宠物训练' },
  { value: 5, label: '宠物用品' }
]

const loadTableData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      type: searchForm.type,
      status: searchForm.status
    }
    const data = await getPromotionRules(params)
    tableData.value = data
    pagination.total = data.length
  } catch {
    toast.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadTableData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  pagination.page = 1
  loadTableData()
}

const handleAdd = () => {
  dialogTitle.value = '添加优惠规则'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: PromotionRule) => {
  dialogTitle.value = '编辑优惠规则'
  Object.assign(formData, JSON.parse(JSON.stringify(row)))
  dialogVisible.value = true
}

const handleDelete = async (row: PromotionRule) => {
  try {
    if (confirm('确定要删除该优惠规则吗？')) {
      await deletePromotionRule(row.id)
      toast.success('删除成功')
      loadTableData()
    }
  } catch {
    toast.error('删除失败')
  }
}

const validateForm = () => {
  formErrors.value = {}
  if (!formData.name.trim()) {
    formErrors.value.name = '请输入规则名称'
  } else if (formData.name.length > 100) {
    formErrors.value.name = '规则名称不能超过 100 个字符'
  }
  if (!formData.type) {
    formErrors.value.type = '请选择优惠类型'
  }
  if (!formData.startTime) {
    formErrors.value.startTime = '请选择开始时间'
  }
  if (!formData.endTime) {
    formErrors.value.endTime = '请选择结束时间'
  }
  return Object.keys(formErrors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    if (formData.id) {
      await updatePromotionRule(formData.id, formData)
      toast.success('更新成功')
    } else {
      await createPromotionRule(formData)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    loadTableData()
  } catch {
    toast.error('操作失败')
  }
}

const handleToggleStatus = async (row: PromotionRule) => {
  try {
    await togglePromotionRule(row.id)
    toast.success('状态更新成功')
    loadTableData()
  } catch {
    toast.error('状态更新失败')
  }
}

const handleSelectionChange = (row: PromotionRule, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择数据')
    return
  }
  try {
    await Promise.all(selectedRows.value.map(row => updatePromotionRule(row.id, { status: 'enabled' })))
    toast.success('批量启用成功')
    loadTableData()
  } catch {
    toast.error('批量操作失败')
  }
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择数据')
    return
  }
  try {
    await Promise.all(selectedRows.value.map(row => updatePromotionRule(row.id, { status: 'disabled' })))
    toast.success('批量禁用成功')
    loadTableData()
  } catch {
    toast.error('批量操作失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择数据')
    return
  }
  try {
    if (confirm('确定要删除选中的优惠规则吗？')) {
      await Promise.all(selectedRows.value.map(row => deletePromotionRule(row.id)))
      toast.success('批量删除成功')
      loadTableData()
    }
  } catch {
    toast.error('批量操作失败')
  }
}

const resetForm = () => {
  Object.assign(formData, {
    id: 0,
    name: '',
    description: '',
    type: 'full_reduction',
    condition: {
      minAmount: 0,
      minQuantity: undefined,
      firstOrderOnly: false,
      userLevelLimit: undefined
    },
    discount: {
      type: 'reduction',
      value: 0,
      maxDiscount: undefined,
      couponAmount: undefined
    },
    startTime: '',
    endTime: '',
    applicableCategories: [],
    applicableProducts: [],
    applicableServices: [],
    usageLimit: undefined,
    usedCount: 0,
    status: 'enabled'
  })
  formErrors.value = {}
}

const handleTypeChange = () => {
  if (formData.type === 'full_reduction') {
    formData.discount.type = 'reduction'
  } else if (formData.type === 'discount') {
    formData.discount.type = 'discount'
  } else if (formData.type === 'coupon') {
    formData.discount.type = 'coupon'
  }
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  switch (status) {
    case 'enabled':
      return 'default'
    case 'disabled':
      return 'destructive'
    default:
      return 'outline'
  }
}

const getRuleTypeLabel = (type: string) => {
  const option = ruleTypeOptions.find(opt => opt.value === type)
  return option?.label || type
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span class="mx-2">/</span>
      <span class="text-foreground font-medium">优惠规则</span>
    </nav>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>优惠规则管理</CardTitle>
          <Button @click="handleAdd"><Plus class="mr-2 h-4 w-4" />添加优惠规则</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-6">
          <div class="space-y-2">
            <div class="relative w-[200px]">
              <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input v-model="searchForm.keyword" placeholder="请输入规则名称" class="pl-8" @keyup.enter="handleSearch" />
            </div>
          </div>

          <Select v-model="searchForm.type">
            <SelectTrigger class="w-[120px]">
              <SelectValue placeholder="优惠类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="item in ruleTypeOptions" :key="item.value" :value="item.value">
                {{ item.label }}
              </SelectItem>
            </SelectContent>
          </Select>

          <Select v-model="searchForm.status">
            <SelectTrigger class="w-[120px]">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="enabled">启用</SelectItem>
              <SelectItem value="disabled">禁用</SelectItem>
            </SelectContent>
          </Select>

          <div class="flex gap-2">
            <Button @click="handleSearch">搜索</Button>
            <Button variant="outline" @click="handleReset">重置</Button>
          </div>

          <div class="flex gap-2 ml-auto">
            <Button variant="secondary" :disabled="selectedRows.length === 0" @click="handleBatchEnable">批量启用</Button>
            <Button variant="outline" :disabled="selectedRows.length === 0" @click="handleBatchDisable">批量禁用</Button>
            <Button variant="destructive" :disabled="selectedRows.length === 0" @click="handleBatchDelete">批量删除</Button>
          </div>
        </div>

        <div class="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-[55px]"></TableHead>
                <TableHead class="w-[80px]">ID</TableHead>
                <TableHead>规则名称</TableHead>
                <TableHead class="w-[100px]">优惠类型</TableHead>
                <TableHead>优惠条件</TableHead>
                <TableHead>优惠力度</TableHead>
                <TableHead class="w-[180px]">使用时间</TableHead>
                <TableHead class="w-[120px]">使用进度</TableHead>
                <TableHead class="w-[100px]">状态</TableHead>
                <TableHead class="w-[220px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in tableData" :key="row.id">
                <TableCell>
                  <Checkbox :checked="selectedRows.some(r => r.id === row.id)" @update:checked="(checked: boolean) => handleSelectionChange(row, checked)" />
                </TableCell>
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.name }}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{{ getRuleTypeLabel(row.type) }}</Badge>
                </TableCell>
                <TableCell>
                  <div class="flex items-center gap-1">
                    <span v-if="row.condition.minAmount > 0">满¥{{ row.condition.minAmount }}</span>
                    <span v-if="row.condition.minQuantity">/ {{ row.condition.minQuantity }}件</span>
                    <Badge v-if="row.condition.firstOrderOnly" variant="outline" class="ml-1">首单</Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <div v-if="row.discount.type === 'reduction'">
                    减¥{{ row.discount.value }}
                    <span v-if="row.discount.maxDiscount">(最高¥{{ row.discount.maxDiscount }})</span>
                  </div>
                  <div v-else-if="row.discount.type === 'discount'">
                    {{ row.discount.value }}折
                    <span v-if="row.discount.maxDiscount">(最高减¥{{ row.discount.maxDiscount }})</span>
                  </div>
                  <div v-else-if="row.discount.type === 'coupon'">
                    ¥{{ row.discount.couponAmount }}券
                  </div>
                </TableCell>
                <TableCell>
                  <div class="text-xs text-muted-foreground">
                    <div>{{ row.startTime }}</div>
                    <div>{{ row.endTime }}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div v-if="row.usageLimit">
                    {{ row.usedCount }}/{{ row.usageLimit }}
                  </div>
                  <div v-else>无限制</div>
                </TableCell>
                <TableCell>
                  <Badge :variant="getStatusBadgeVariant(row.status)">
                    {{ row.status === 'enabled' ? '启用' : '禁用' }}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div class="flex gap-2">
                    <Button variant="link" class="p-0 h-auto" @click="handleEdit(row)">编辑</Button>
                    <Button variant="link" class="p-0 h-auto" @click="handleToggleStatus(row)">
                      {{ row.status === 'enabled' ? '禁用' : '启用' }}
                    </Button>
                    <Button variant="link" class="p-0 h-auto text-destructive" @click="handleDelete(row)">删除</Button>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-if="tableData.length === 0">
                <TableCell colspan="10" class="text-center text-muted-foreground">暂无数据</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div class="flex items-center justify-end mt-4 gap-2">
          <span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span>
          <Select :model-value="pagination.pageSize.toString()" @update:model-value="pagination.pageSize = parseInt($event); loadTableData()">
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
          <Button variant="outline" size="sm" :disabled="pagination.page === 1" @click="pagination.page--; loadTableData()">上一页</Button>
          <span class="text-sm">第 {{ pagination.page }} 页</span>
          <Button variant="outline" size="sm" :disabled="pagination.page * pagination.pageSize >= pagination.total" @click="pagination.page++; loadTableData()">下一页</Button>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible" @update:open="!$event && resetForm()">
      <DialogContent class="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-6 py-4">
          <div class="space-y-2">
            <Label>规则名称 <span class="text-destructive">*</span></Label>
            <Input v-model="formData.name" placeholder="请输入规则名称" maxlength="100" />
            <p v-if="formErrors.name" class="text-sm text-destructive">{{ formErrors.name }}</p>
          </div>

          <div class="space-y-2">
            <Label>描述</Label>
            <Input v-model="formData.description" type="textarea" placeholder="请输入规则描述" />
          </div>

          <div class="space-y-2">
            <Label>优惠类型 <span class="text-destructive">*</span></Label>
            <Select v-model="formData.type" @update:model-value="handleTypeChange">
              <SelectTrigger>
                <SelectValue placeholder="请选择优惠类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in ruleTypeOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
            <p v-if="formErrors.type" class="text-sm text-destructive">{{ formErrors.type }}</p>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-medium mb-4">优惠条件</h4>
            <div class="space-y-4">
              <div class="space-y-2">
                <Label>最低金额</Label>
                <div class="flex items-center gap-2">
                  <Input v-model="formData.condition.minAmount" type="number" placeholder="最低消费金额" :min="0" step="0.01" class="flex-1" />
                  <span class="text-sm text-muted-foreground">元</span>
                </div>
              </div>

              <div class="space-y-2">
                <Label>最低数量</Label>
                <div class="flex items-center gap-2">
                  <Input v-model="formData.condition.minQuantity" type="number" placeholder="最低购买数量" :min="1" class="flex-1" />
                  <span class="text-sm text-muted-foreground">件</span>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <Switch v-model="formData.condition.firstOrderOnly" />
                <Label>首单限制</Label>
                <span class="text-xs text-muted-foreground">仅首单用户可用</span>
              </div>

              <div class="space-y-2">
                <Label>用户等级</Label>
                <Input v-model="formData.condition.userLevelLimit" type="number" placeholder="最低用户等级要求" :min="1" />
              </div>
            </div>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-medium mb-4">优惠配置</h4>
            <div class="space-y-4">
              <div class="space-y-2">
                <Label>优惠方式</Label>
                <Select v-model="formData.discount.type">
                  <SelectTrigger>
                    <SelectValue placeholder="请选择优惠方式" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="item in discountTypeOptions" :key="item.value" :value="item.value">
                      {{ item.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div class="space-y-2">
                <Label>{{ formData.discount.type === 'discount' ? '折扣率' : '优惠金额' }}</Label>
                <div class="flex items-center gap-2">
                  <Input v-model="formData.discount.value" type="number" placeholder="请输入数值" :min="0" step="0.01" class="flex-1" />
                  <span class="text-sm text-muted-foreground">{{ formData.discount.type === 'discount' ? '折' : '元' }}</span>
                </div>
              </div>

              <div v-if="formData.discount.type === 'reduction' || formData.discount.type === 'discount'" class="space-y-2">
                <Label>最高优惠</Label>
                <div class="flex items-center gap-2">
                  <Input v-model="formData.discount.maxDiscount" type="number" placeholder="最高优惠金额" :min="0" step="0.01" class="flex-1" />
                  <span class="text-sm text-muted-foreground">元</span>
                </div>
              </div>

              <div v-if="formData.discount.type === 'coupon'" class="space-y-2">
                <Label>券面额</Label>
                <div class="flex items-center gap-2">
                  <Input v-model="formData.discount.couponAmount" type="number" placeholder="优惠券面额" :min="0" step="0.01" class="flex-1" />
                  <span class="text-sm text-muted-foreground">元</span>
                </div>
              </div>
            </div>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-medium mb-4">适用范围</h4>
            <div class="space-y-2">
              <Label>适用类目</Label>
              <div class="grid grid-cols-2 gap-3 mt-2">
                <div v-for="item in categoryOptions" :key="item.value" class="flex items-center gap-2">
                  <Checkbox :checked="formData.applicableCategories.includes(item.value)" @update:checked="(checked: boolean) => {
                    if (checked) { formData.applicableCategories.push(item.value) } else { formData.applicableCategories = formData.applicableCategories.filter((c: number) => c !== item.value) }
                  }" />
                  <Label>{{ item.label }}</Label>
                </div>
              </div>
            </div>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-medium mb-4">使用时间</h4>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label>开始时间 <span class="text-destructive">*</span></Label>
                <Input v-model="formData.startTime" type="datetime-local" />
                <p v-if="formErrors.startTime" class="text-sm text-destructive">{{ formErrors.startTime }}</p>
              </div>
              <div class="space-y-2">
                <Label>结束时间 <span class="text-destructive">*</span></Label>
                <Input v-model="formData.endTime" type="datetime-local" />
                <p v-if="formErrors.endTime" class="text-sm text-destructive">{{ formErrors.endTime }}</p>
              </div>
            </div>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-medium mb-4">使用限制</h4>
            <div class="space-y-2">
              <Label>使用次数限制</Label>
              <Input v-model="formData.usageLimit" type="number" placeholder="总使用次数限制 (不填为无限制)" :min="1" />
            </div>
          </div>

          <div class="flex items-center gap-2">
            <Label>状态:</Label>
            <div class="flex gap-4">
              <div class="flex items-center gap-2">
                <input type="radio" :value="'enabled'" v-model="formData.status" id="status-enabled" class="w-4 h-4" />
                <Label for="status-enabled">启用</Label>
              </div>
              <div class="flex items-center gap-2">
                <input type="radio" :value="'disabled'" v-model="formData.status" id="status-disabled" class="w-4 h-4" />
                <Label for="status-disabled">禁用</Label>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
