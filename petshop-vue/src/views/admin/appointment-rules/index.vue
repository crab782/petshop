<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, Clock, Calendar } from 'lucide-vue-next'
import {
  getAppointmentRules,
  createAppointmentRule,
  updateAppointmentRule,
  deleteAppointmentRule,
  toggleAppointmentRule,
  type AppointmentRule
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
import Switch from '@/components/ui/switch/Switch.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'

defineOptions({
  name: 'AppointmentRules'
})

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加预约规则')
const formRef = ref()

const searchForm = reactive({
  keyword: '',
  status: ''
})

const tableData = ref<AppointmentRule[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<AppointmentRule[]>([])

const formData = reactive<AppointmentRule>({
  id: 0,
  name: '',
  description: '',
  advanceBookingDays: 1,
  cancelDeadlineHours: 2,
  maxAppointmentsPerDay: 10,
  minAppointmentInterval: 30,
  allowSameDayBooking: true,
  status: 'enabled'
})

const formErrors = reactive<Record<string, string>>({})

const loadTableData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      status: searchForm.status
    }
    const data = await getAppointmentRules(params)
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
  dialogTitle.value = '添加预约规则'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: AppointmentRule) => {
  dialogTitle.value = '编辑预约规则'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleDelete = async (row: AppointmentRule) => {
  if (!confirm('确定要删除该预约规则吗？')) return
  try {
    await deleteAppointmentRule(row.id)
    toast.success('删除成功')
    loadTableData()
  } catch {
    toast.error('删除失败')
  }
}

const validateForm = (): boolean => {
  formErrors.name = ''
  formErrors.advanceBookingDays = ''
  formErrors.cancelDeadlineHours = ''
  formErrors.maxAppointmentsPerDay = ''
  formErrors.minAppointmentInterval = ''
  
  let valid = true
  
  if (!formData.name.trim()) {
    formErrors.name = '请输入规则名称'
    valid = false
  } else if (formData.name.length > 100) {
    formErrors.name = '规则名称不能超过 100 个字符'
    valid = false
  }
  
  if (!formData.advanceBookingDays || formData.advanceBookingDays < 0) {
    formErrors.advanceBookingDays = '请输入提前预约天数'
    valid = false
  }
  
  if (!formData.cancelDeadlineHours || formData.cancelDeadlineHours < 0) {
    formErrors.cancelDeadlineHours = '请输入取消截止时间'
    valid = false
  }
  
  if (!formData.maxAppointmentsPerDay || formData.maxAppointmentsPerDay <= 0) {
    formErrors.maxAppointmentsPerDay = '请输入每日最大预约数'
    valid = false
  }
  
  if (!formData.minAppointmentInterval || formData.minAppointmentInterval <= 0) {
    formErrors.minAppointmentInterval = '请输入最小预约间隔'
    valid = false
  }
  
  return valid
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    if (formData.id) {
      await updateAppointmentRule(formData.id, formData)
      toast.success('更新成功')
    } else {
      await createAppointmentRule(formData)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    loadTableData()
  } catch {
    toast.error('操作失败')
  }
}

const handleToggleStatus = async (row: AppointmentRule) => {
  try {
    await toggleAppointmentRule(row.id)
    toast.success('状态更新成功')
    loadTableData()
  } catch {
    toast.error('状态更新失败')
  }
}

const handleSelectionChange = (row: AppointmentRule, isSelected: boolean) => {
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
    await Promise.all(selectedRows.value.map(row => updateAppointmentRule(row.id, { status: 'enabled' })))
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
    await Promise.all(selectedRows.value.map(row => updateAppointmentRule(row.id, { status: 'disabled' })))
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
  if (!confirm('确定要删除选中的预约规则吗？')) return
  try {
    await Promise.all(selectedRows.value.map(row => deleteAppointmentRule(row.id)))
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
    advanceBookingDays: 1,
    cancelDeadlineHours: 2,
    maxAppointmentsPerDay: 10,
    minAppointmentInterval: 30,
    allowSameDayBooking: true,
    status: 'enabled'
  })
  formErrors.name = ''
  formErrors.advanceBookingDays = ''
  formErrors.cancelDeadlineHours = ''
  formErrors.maxAppointmentsPerDay = ''
  formErrors.minAppointmentInterval = ''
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
          <h2 class="text-2xl font-bold text-gray-900">预约规则管理</h2>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            添加预约规则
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
                  <TableHead>提前预约</TableHead>
                  <TableHead>取消截止</TableHead>
                  <TableHead>每日限额</TableHead>
                  <TableHead>最小间隔</TableHead>
                  <TableHead>当日预约</TableHead>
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
                    <div class="flex items-center gap-1">
                      <Calendar class="w-4 h-4 text-gray-400" />
                      {{ row.advanceBookingDays }} 天
                    </div>
                  </TableCell>
                  <TableCell>
                    <div class="flex items-center gap-1">
                      <Clock class="w-4 h-4 text-gray-400" />
                      {{ row.cancelDeadlineHours }} 小时
                    </div>
                  </TableCell>
                  <TableCell>{{ row.maxAppointmentsPerDay }}</TableCell>
                  <TableCell>{{ row.minAppointmentInterval }} 分钟</TableCell>
                  <TableCell>
                    <Switch :checked="row.allowSameDayBooking" :disabled="true" />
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
                <Calendar class="w-4 h-4" />
                <h4 class="text-base font-semibold text-gray-900">预约设置</h4>
              </div>
              
              <div class="space-y-3">
                <div>
                  <Label>提前预约天数</Label>
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      v-model="formData.advanceBookingDays"
                      :min="0"
                      :max="30"
                      :class="formErrors.advanceBookingDays ? 'border-red-500' : 'border'"
                      class="w-full rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span class="text-sm text-gray-500">天</span>
                  </div>
                  <p v-if="formErrors.advanceBookingDays" class="text-sm text-red-500 mt-1">{{ formErrors.advanceBookingDays }}</p>
                  <p class="text-xs text-gray-500 mt-1">用户需要提前多少天预约</p>
                </div>

                <div>
                  <Label>取消截止时间</Label>
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      v-model="formData.cancelDeadlineHours"
                      :min="0"
                      :max="72"
                      :class="formErrors.cancelDeadlineHours ? 'border-red-500' : 'border'"
                      class="w-full rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span class="text-sm text-gray-500">小时</span>
                  </div>
                  <p v-if="formErrors.cancelDeadlineHours" class="text-sm text-red-500 mt-1">{{ formErrors.cancelDeadlineHours }}</p>
                  <p class="text-xs text-gray-500 mt-1">预约开始前多少小时可以取消</p>
                </div>

                <div>
                  <Label>每日最大预约数</Label>
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      v-model="formData.maxAppointmentsPerDay"
                      :min="1"
                      :max="100"
                      :class="formErrors.maxAppointmentsPerDay ? 'border-red-500' : 'border'"
                      class="w-full rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span class="text-sm text-gray-500">次</span>
                  </div>
                  <p v-if="formErrors.maxAppointmentsPerDay" class="text-sm text-red-500 mt-1">{{ formErrors.maxAppointmentsPerDay }}</p>
                  <p class="text-xs text-gray-500 mt-1">每天最多允许的预约次数</p>
                </div>

                <div>
                  <Label>最小预约间隔</Label>
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      v-model="formData.minAppointmentInterval"
                      :min="15"
                      :max="240"
                      :class="formErrors.minAppointmentInterval ? 'border-red-500' : 'border'"
                      class="w-full rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span class="text-sm text-gray-500">分钟</span>
                  </div>
                  <p v-if="formErrors.minAppointmentInterval" class="text-sm text-red-500 mt-1">{{ formErrors.minAppointmentInterval }}</p>
                  <p class="text-xs text-gray-500 mt-1">两次预约之间的最小时间间隔</p>
                </div>

                <div class="flex items-center gap-2">
                  <Switch v-model="formData.allowSameDayBooking" />
                  <Label>允许当日预约</Label>
                  <span class="text-xs text-gray-500">允许用户预约当天的服务</span>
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
