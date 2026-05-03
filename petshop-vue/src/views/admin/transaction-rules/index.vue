<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, Wallet, CreditCard } from 'lucide-vue-next'
import {
  getTransactionRules,
  createTransactionRule,
  updateTransactionRule,
  deleteTransactionRule,
  toggleTransactionRule,
  type TransactionRule,
  type PaymentMethod,
  type RefundPolicy,
  type TransactionLimits
} from '@/api/admin/platformSetting'
import Card from '@/components/ui/card/Card.vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import Table from '@/components/ui/table/Table.vue'
import TableHeader from '@/components/ui/table/TableHeader.vue'
import TableBody from '@/components/ui/table/TableBody.vue'
import TableRow from '@/components/ui/table/TableRow.vue'
import TableHead from '@/components/ui/table/TableHead.vue'
import TableCell from '@/components/ui/table/TableCell.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Label from '@/components/ui/label/Label.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'

defineOptions({
  name: 'TransactionRules'
})

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加交易规则')
const formRef = ref()

const searchForm = reactive({
  keyword: '',
  status: ''
})

const tableData = ref<TransactionRule[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<TransactionRule[]>([])

const formData = reactive<TransactionRule>({
  id: 0,
  name: '',
  description: '',
  paymentMethods: [
    { type: 'wechat', enabled: true },
    { type: 'alipay', enabled: true },
    { type: 'bank_card', enabled: false },
    { type: 'balance', enabled: true }
  ],
  refundPolicy: {
    autoRefundDays: 7,
    manualRefundDays: 15,
    refundFeeRate: 0,
    allowPartialRefund: true
  },
  transactionLimits: {
    minAmount: 1,
    maxAmount: 10000,
    dailyLimit: 50000
  },
  status: 'enabled'
})

const formErrors = reactive<Record<string, string>>({})

const paymentMethodOptions = [
  { value: 'wechat', label: '微信支付' },
  { value: 'alipay', label: '支付宝' },
  { value: 'bank_card', label: '银行卡' },
  { value: 'balance', label: '余额支付' }
]

const loadTableData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      status: searchForm.status
    }
    const data = await getTransactionRules(params)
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
  searchForm.status = ''
  pagination.page = 1
  loadTableData()
}

const handleAdd = () => {
  dialogTitle.value = '添加交易规则'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: TransactionRule) => {
  dialogTitle.value = '编辑交易规则'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleDelete = async (row: TransactionRule) => {
  if (!confirm('确定要删除该交易规则吗？')) return
  try {
    await deleteTransactionRule(row.id)
    toast.success('删除成功')
    loadTableData()
  } catch {
    toast.error('删除失败')
  }
}

const validateForm = (): boolean => {
  formErrors.name = ''
  formErrors.minAmount = ''
  formErrors.maxAmount = ''
  formErrors.dailyLimit = ''
  
  let valid = true
  
  if (!formData.name.trim()) {
    formErrors.name = '请输入规则名称'
    valid = false
  } else if (formData.name.length > 100) {
    formErrors.name = '规则名称不能超过 100 个字符'
    valid = false
  }
  
  if (!formData.transactionLimits.minAmount || formData.transactionLimits.minAmount < 0) {
    formErrors.minAmount = '请输入最小交易金额'
    valid = false
  }
  
  if (!formData.transactionLimits.maxAmount || formData.transactionLimits.maxAmount < 0) {
    formErrors.maxAmount = '请输入最大交易金额'
    valid = false
  }
  
  if (!formData.transactionLimits.dailyLimit || formData.transactionLimits.dailyLimit < 0) {
    formErrors.dailyLimit = '请输入日交易限额'
    valid = false
  }
  
  return valid
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    if (formData.id) {
      await updateTransactionRule(formData.id, formData)
      toast.success('更新成功')
    } else {
      await createTransactionRule(formData)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    loadTableData()
  } catch {
    toast.error('操作失败')
  }
}

const handleToggleStatus = async (row: TransactionRule) => {
  try {
    await toggleTransactionRule(row.id)
    toast.success('状态更新成功')
    loadTableData()
  } catch {
    toast.error('状态更新失败')
  }
}

const handleSelectionChange = (row: TransactionRule, isSelected: boolean) => {
  if (isSelected) {
    selectedRows.value.push(row)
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
    await Promise.all(selectedRows.value.map(row => updateTransactionRule(row.id, { status: 'enabled' })))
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
    await Promise.all(selectedRows.value.map(row => updateTransactionRule(row.id, { status: 'disabled' })))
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
  if (!confirm('确定要删除选中的交易规则吗？')) return
  try {
    await Promise.all(selectedRows.value.map(row => deleteTransactionRule(row.id)))
    toast.success('批量删除成功')
    loadTableData()
  } catch {
    toast.error('批量操作失败')
  }
}

const resetForm = () => {
  Object.assign(formData, {
    id: 0,
    name: '',
    description: '',
    paymentMethods: [
      { type: 'wechat', enabled: true },
      { type: 'alipay', enabled: true },
      { type: 'bank_card', enabled: false },
      { type: 'balance', enabled: true }
    ],
    refundPolicy: {
      autoRefundDays: 7,
      manualRefundDays: 15,
      refundFeeRate: 0,
      allowPartialRefund: true
    },
    transactionLimits: {
      minAmount: 1,
      maxAmount: 10000,
      dailyLimit: 50000
    },
    status: 'enabled'
  })
  formErrors.name = ''
  formErrors.minAmount = ''
  formErrors.maxAmount = ''
  formErrors.dailyLimit = ''
}

const getPaymentMethodsText = (methods: PaymentMethod[]) => {
  const enabledMethods = methods.filter(m => m.enabled)
  if (enabledMethods.length === 0) return '未启用任何支付方式'
  
  return enabledMethods.map(m => {
    const option = paymentMethodOptions.find(opt => opt.value === m.type)
    return option?.label || m.type
  }).join(', ')
}

const getStatusBadgeVariant = (status: string) => {
  return status === 'enabled' ? 'default' : 'destructive'
}

const getStatusText = (status: string) => {
  return status === 'enabled' ? '启用' : '禁用'
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="p-5">
    <div class="flex flex-col gap-5">
      <Card>
        <div class="flex items-center justify-between p-4">
          <h2 class="text-2xl font-bold text-gray-900">交易规则管理</h2>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            添加交易规则
          </Button>
        </div>
      </Card>

      <Card>
        <div class="p-4">
          <div class="flex flex-wrap gap-3 mb-4">
            <div class="flex items-center gap-2">
              <Search class="w-4 h-4 text-gray-400" />
              <Input
                v-model="searchForm.keyword"
                placeholder="请输入规则名称"
                class="w-50"
                @keyup.enter="handleSearch"
              />
            </div>
            <Select v-model="searchForm.status" placeholder="状态" class="w-30">
              <SelectItem value="enabled">启用</SelectItem>
              <SelectItem value="disabled">禁用</SelectItem>
            </Select>
            <Button @click="handleSearch">搜索</Button>
            <Button variant="outline" @click="handleReset">重置</Button>
          </div>

          <div class="flex gap-2 mb-4">
            <Button
              variant="outline"
              @click="handleBatchEnable"
              :disabled="selectedRows.length === 0"
            >
              批量启用
            </Button>
            <Button
              variant="outline"
              @click="handleBatchDisable"
              :disabled="selectedRows.length === 0"
            >
              批量禁用
            </Button>
            <Button
              variant="destructive"
              @click="handleBatchDelete"
              :disabled="selectedRows.length === 0"
            >
              批量删除
            </Button>
          </div>

          <div class="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-12">
                    <Checkbox @change="(checked: boolean) => {
                      if (checked) {
                        selectedRows.value = [...tableData]
                      } else {
                        selectedRows.value = []
                      }
                    }" />
                  </TableHead>
                  <TableHead class="w-16">ID</TableHead>
                  <TableHead>规则名称</TableHead>
                  <TableHead>描述</TableHead>
                  <TableHead>支付方式</TableHead>
                  <TableHead>退款政策</TableHead>
                  <TableHead>交易限额</TableHead>
                  <TableHead class="w-20">状态</TableHead>
                  <TableHead class="w-40">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in tableData" :key="row.id">
                  <TableCell>
                    <Checkbox
                      :checked="selectedRows.some(r => r.id === row.id)"
                      @change="(checked: boolean) => handleSelectionChange(row, checked)"
                    />
                  </TableCell>
                  <TableCell>{{ row.id }}</TableCell>
                  <TableCell>{{ row.name }}</TableCell>
                  <TableCell class="max-w-40 truncate" :title="row.description">{{ row.description }}</TableCell>
                  <TableCell>
                    <div class="flex flex-wrap gap-1">
                      <Badge
                        v-for="method in row.paymentMethods.filter(m => m.enabled)"
                        :key="method.type"
                        variant="outline"
                      >
                        {{ paymentMethodOptions.find(opt => opt.value === method.type)?.label }}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div class="text-xs text-gray-600">
                      <div>自动退款：{{ row.refundPolicy.autoRefundDays }}天</div>
                      <div>手续费：{{ row.refundPolicy.refundFeeRate }}%</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div class="text-xs text-gray-600">
                      <div>¥{{ row.transactionLimits.minAmount }} - ¥{{ row.transactionLimits.maxAmount }}</div>
                      <div>日限额：¥{{ row.transactionLimits.dailyLimit }}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge :variant="getStatusBadgeVariant(row.status)">
                      {{ getStatusText(row.status) }}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div class="flex gap-2">
                      <Button variant="link" size="sm" @click="handleEdit(row)">
                        <Edit class="w-4 h-4 mr-1" />
                        编辑
                      </Button>
                      <Button variant="link" size="sm" @click="handleToggleStatus(row)">
                        {{ row.status === 'enabled' ? '禁用' : '启用' }}
                      </Button>
                      <Button variant="link" size="sm" @click="handleDelete(row)">
                        <Trash2 class="w-4 h-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div class="flex justify-between items-center mt-4 pt-4 border-t">
            <span class="text-sm text-gray-500">共 {{ pagination.total }} 条</span>
            <div class="flex gap-2">
              <Select v-model="pagination.pageSize" class="w-20" @change="loadTableData">
                <SelectItem value="10">10/页</SelectItem>
                <SelectItem value="20">20/页</SelectItem>
                <SelectItem value="50">50/页</SelectItem>
                <SelectItem value="100">100/页</SelectItem>
              </Select>
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.page === 1"
                @click="() => { pagination.page--; loadTableData() }"
              >
                上一页
              </Button>
              <span class="text-sm">第 {{ pagination.page }} 页</span>
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.page * pagination.pageSize >= pagination.total"
                @click="() => { pagination.page++; loadTableData() }"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>

    <Dialog v-model:open="dialogVisible" @close="resetForm">
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div class="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div class="p-6 border-b">
            <h3 class="text-lg font-semibold text-gray-900">{{ dialogTitle }}</h3>
          </div>
          
          <div class="p-6 space-y-4">
            <div>
              <Label>规则名称</Label>
              <Input
                v-model="formData.name"
                placeholder="请输入规则名称"
                maxlength="100"
                :class="formErrors.name ? 'border-red-500' : ''"
              />
              <p v-if="formErrors.name" class="text-sm text-red-500 mt-1">{{ formErrors.name }}</p>
            </div>

            <div>
              <Label>描述</Label>
              <textarea
                v-model="formData.description"
                placeholder="请输入规则描述"
                rows="3"
                maxlength="500"
                class="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div class="border-t pt-4">
              <div class="flex items-center gap-2 mb-4">
                <CreditCard class="w-4 h-4" />
                <h4 class="text-base font-semibold text-gray-900">支付方式配置</h4>
              </div>
              
              <div class="space-y-3">
                <div
                  v-for="method in paymentMethodOptions"
                  :key="method.value"
                  class="flex justify-between items-center p-3 border rounded"
                >
                  <Checkbox
                    :checked="formData.paymentMethods.find(m => m.type === method.value)?.enabled || false"
                    @change="(checked: boolean) => {
                      const pm = formData.paymentMethods.find(m => m.type === method.value)
                      if (pm) pm.enabled = checked
                    }"
                  >
                    {{ method.label }}
                  </Checkbox>
                </div>
              </div>
            </div>

            <div class="border-t pt-4">
              <div class="flex items-center gap-2 mb-4">
                <Wallet class="w-4 h-4" />
                <h4 class="text-base font-semibold text-gray-900">退款政策</h4>
              </div>
              
              <div class="space-y-3">
                <div>
                  <Label>自动退款天数</Label>
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      v-model="formData.refundPolicy.autoRefundDays"
                      :min="0"
                      :max="365"
                      class="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span class="text-sm text-gray-500">天</span>
                  </div>
                  <p class="text-xs text-gray-500 mt-1">确认收货后此天数内可申请自动退款</p>
                </div>

                <div>
                  <Label>手动退款天数</Label>
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      v-model="formData.refundPolicy.manualRefundDays"
                      :min="0"
                      :max="365"
                      class="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span class="text-sm text-gray-500">天</span>
                  </div>
                  <p class="text-xs text-gray-500 mt-1">超过自动退款天数后，此天数内可申请人工审核退款</p>
                </div>

                <div>
                  <Label>退款手续费率</Label>
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      v-model="formData.refundPolicy.refundFeeRate"
                      :min="0"
                      :max="100"
                      class="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span class="text-sm text-gray-500">%</span>
                  </div>
                  <p class="text-xs text-gray-500 mt-1">退款时收取的手续费比例</p>
                </div>

                <div class="flex items-center gap-2">
                  <Switch v-model="formData.refundPolicy.allowPartialRefund" />
                  <Label>允许部分退款</Label>
                  <span class="text-xs text-gray-500">允许用户申请部分金额退款</span>
                </div>
              </div>
            </div>

            <div class="border-t pt-4">
              <div class="flex items-center gap-2 mb-4">
                <Wallet class="w-4 h-4" />
                <h4 class="text-base font-semibold text-gray-900">交易限额</h4>
              </div>
              
              <div class="space-y-3">
                <div>
                  <Label>最小交易金额</Label>
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      v-model="formData.transactionLimits.minAmount"
                      :min="0"
                      :class="formErrors.minAmount ? 'border-red-500' : 'border'"
                      class="w-full rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span class="text-sm text-gray-500">元</span>
                  </div>
                  <p v-if="formErrors.minAmount" class="text-sm text-red-500 mt-1">{{ formErrors.minAmount }}</p>
                  <p class="text-xs text-gray-500 mt-1">单笔订单的最小金额</p>
                </div>

                <div>
                  <Label>最大交易金额</Label>
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      v-model="formData.transactionLimits.maxAmount"
                      :min="0"
                      :class="formErrors.maxAmount ? 'border-red-500' : 'border'"
                      class="w-full rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span class="text-sm text-gray-500">元</span>
                  </div>
                  <p v-if="formErrors.maxAmount" class="text-sm text-red-500 mt-1">{{ formErrors.maxAmount }}</p>
                  <p class="text-xs text-gray-500 mt-1">单笔订单的最大金额</p>
                </div>

                <div>
                  <Label>日交易限额</Label>
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      v-model="formData.transactionLimits.dailyLimit"
                      :min="0"
                      :class="formErrors.dailyLimit ? 'border-red-500' : 'border'"
                      class="w-full rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span class="text-sm text-gray-500">元</span>
                  </div>
                  <p v-if="formErrors.dailyLimit" class="text-sm text-red-500 mt-1">{{ formErrors.dailyLimit }}</p>
                  <p class="text-xs text-gray-500 mt-1">单个用户每日累计交易限额</p>
                </div>
              </div>
            </div>

            <div class="border-t pt-4">
              <div class="flex items-center gap-2 mb-4">
                <h4 class="text-base font-semibold text-gray-900">其他设置</h4>
              </div>
              
              <div class="flex items-center gap-2">
                <Label>状态</Label>
                <Select v-model="formData.status" class="w-30">
                  <SelectItem value="enabled">启用</SelectItem>
                  <SelectItem value="disabled">禁用</SelectItem>
                </Select>
              </div>
            </div>
          </div>

          <div class="p-6 border-t flex justify-end gap-2">
            <Button variant="outline" @click="dialogVisible = false">取消</Button>
            <Button @click="handleSubmit">确定</Button>
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>
