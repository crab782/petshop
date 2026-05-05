﻿<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Edit, Trash2, FlaskConical, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

interface RiskRule {
  id: number
  name: string
  type: string
  description?: string
  expression: string
  priority: number
  status: string
  version: number
  lastTriggeredAt?: string
  createdAt: string
  updatedAt: string
}

const loading = ref(false)
const dialogVisible = ref(false)
const testDialogVisible = ref(false)
const editMode = ref(false)
const testResult = ref<any>(null)
const testLoading = ref(false)

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<RiskRule[]>([])

const formData = reactive({
  id: null as number | null,
  name: '',
  type: 'brush_order',
  description: '',
  expression: '{}',
  priority: 0,
  status: 'enabled'
})

const testFormData = reactive({
  inputData: '{}'
})

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  onConfirm: () => {}
})

const typeOptions = [
  { value: 'brush_order', label: '刷单检测' },
  { value: 'price_abnormal', label: '价格异常' },
  { value: 'content_audit', label: '内容审核' },
  { value: 'user_behavior', label: '用户行为' },
  { value: 'transaction', label: '交易风控' },
  { value: 'custom', label: '自定义' }
]

const statusOptions = [
  { value: 'enabled', label: '启用' },
  { value: 'disabled', label: '禁用' }
]

const totalPages = computed(() => {
  return Math.ceil(pagination.total / pagination.pageSize)
})

const fetchRules = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: (pagination.page - 1).toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.keyword && { keyword: searchForm.keyword }),
      ...(searchForm.type && { type: searchForm.type }),
      ...(searchForm.status && { status: searchForm.status })
    })
    
    const response = await fetch(`/api/risk-control/rules?${params}`)
    if (!response.ok) throw new Error('获取规则列表失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    toast.error('获取规则列表失败')
    console.error('Error fetching rules:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchRules()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  pagination.page = 1
  fetchRules()
}

const handleAdd = () => {
  editMode.value = false
  formData.id = null
  formData.name = ''
  formData.type = 'brush_order'
  formData.description = ''
  formData.expression = '{}'
  formData.priority = 0
  formData.status = 'enabled'
  dialogVisible.value = true
}

const handleEdit = (row: RiskRule) => {
  editMode.value = true
  formData.id = row.id
  formData.name = row.name
  formData.type = row.type
  formData.description = row.description || ''
  formData.expression = row.expression
  formData.priority = row.priority
  formData.status = row.status
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formData.name.trim()) {
    toast.error('请输入规则名称')
    return
  }
  
  try {
    JSON.parse(formData.expression)
  } catch {
    toast.error('请输入有效的 JSON 格式规则表达式')
    return
  }
  
  try {
    const url = editMode.value 
      ? `/api/risk-control/rules/${formData.id}`
      : '/api/risk-control/rules'
    
    const method = editMode.value ? 'PUT' : 'POST'
    
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
    
    if (!response.ok) throw new Error('操作失败')
    
    toast.success(editMode.value ? '更新成功' : '添加成功')
    dialogVisible.value = false
    fetchRules()
  } catch (error) {
    toast.error(editMode.value ? '更新失败' : '添加失败')
    console.error('Error submitting form:', error)
  }
}

const showConfirm = (title: string, message: string, onConfirm: () => void) => {
  confirmDialog.value = {
    visible: true,
    title,
    message,
    onConfirm
  }
}

const handleConfirm = () => {
  confirmDialog.value.onConfirm()
  confirmDialog.value.visible = false
}

const handleDelete = (row: RiskRule) => {
  showConfirm(
    '删除确认',
    '确定要删除该规则吗？',
    async () => {
      try {
        const response = await fetch(`/api/risk-control/rules/${row.id}`, {
          method: 'DELETE'
        })
        
        if (!response.ok) throw new Error('删除失败')
        
        toast.success('删除成功')
        fetchRules()
      } catch (error) {
        toast.error('删除失败')
        console.error('Error deleting:', error)
      }
    }
  )
}

const handleStatusChange = async (row: RiskRule) => {
  try {
    const response = await fetch(`/api/risk-control/rules/${row.id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: row.status })
    })
    
    if (!response.ok) throw new Error('更新状态失败')
    
    toast.success('更新状态成功')
  } catch (error) {
    toast.error('更新状态失败')
    row.status = row.status === 'enabled' ? 'disabled' : 'enabled'
    console.error('Error updating status:', error)
  }
}

const handleTest = (row: RiskRule) => {
  formData.id = row.id
  testFormData.inputData = '{}'
  testResult.value = null
  testDialogVisible.value = true
}

const handleRunTest = async () => {
  if (!formData.id) return
  
  testLoading.value = true
  testResult.value = null
  
  try {
    const inputData = JSON.parse(testFormData.inputData)
    
    const response = await fetch(`/api/risk-control/rules/${formData.id}/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputData })
    })
    
    if (!response.ok) throw new Error('测试失败')
    
    const data = await response.json()
    if (data.code === 200) {
      testResult.value = data.data
      toast.success('测试完成')
    }
  } catch (error: any) {
    if (error.message.includes('JSON')) {
      toast.error('请输入有效的 JSON 格式测试数据')
    } else {
      toast.error('测试失败')
    }
    console.error('Error running test:', error)
  } finally {
    testLoading.value = false
  }
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchRules()
}

const handlePageSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchRules()
}

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const getStatusColor = (status: string) => {
  return status === 'enabled' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

onMounted(() => {
  fetchRules()
})
</script>

<template>
  <div class="rules-page space-y-6">
    <Card>
      <CardHeader class="pb-4">
        <div class="flex justify-between items-center">
          <CardTitle class="text-xl">风控规则配置</CardTitle>
          <Button @click="handleAdd">
            <Plus class="h-4 w-4 mr-2" />
            添加规则
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-6">
          <div class="flex-1 min-w-[200px]">
            <Label class="text-sm font-medium mb-2 block">规则名称</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchForm.keyword"
                placeholder="请输入规则名称"
                class="pl-10"
              />
            </div>
          </div>
          <div class="w-[180px]">
            <Label class="text-sm font-medium mb-2 block">规则类型</Label>
            <Select v-model="searchForm.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in typeOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="w-[150px]">
            <Label class="text-sm font-medium mb-2 block">状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger>
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in statusOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>

        <div class="rounded-md border">
          <div class="relative">
            <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
              <div class="flex items-center gap-2">
                <div class="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <span class="text-sm text-muted-foreground">加载中...</span>
              </div>
            </div>
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[150px]">规则名称</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[120px]">类型</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[150px]">描述</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">优先级</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">版本</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">状态</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[160px]">最后触发</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[160px]">创建时间</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[220px]">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in tableData"
                  :key="row.id"
                  class="border-b transition-colors hover:bg-muted/50"
                >
                  <td class="p-4">{{ row.id }}</td>
                  <td class="p-4 font-medium">{{ row.name }}</td>
                  <td class="p-4">{{ getTypeLabel(row.type) }}</td>
                  <td class="p-4 text-muted-foreground truncate max-w-[150px]" :title="row.description">{{ row.description || '-' }}</td>
                  <td class="p-4">{{ row.priority }}</td>
                  <td class="p-4">{{ row.version }}</td>
                  <td class="p-4">
                    <Switch
                      :model-value="row.status === 'enabled'"
                      @update:model-value="(val: boolean) => { row.status = val ? 'enabled' : 'disabled'; handleStatusChange(row) }"
                    />
                  </td>
                  <td class="p-4 text-muted-foreground">{{ row.lastTriggeredAt || '-' }}</td>
                  <td class="p-4 text-muted-foreground">{{ row.createdAt }}</td>
                  <td class="p-4">
                    <div class="flex items-center gap-2">
                      <Button variant="outline" size="sm" @click="handleEdit(row)">
                        <Edit class="h-4 w-4 mr-1" />
                        编辑
                      </Button>
                      <Button variant="default" size="sm" class="bg-green-600 hover:bg-green-700" @click="handleTest(row)">
                        <FlaskConical class="h-4 w-4 mr-1" />
                        测试
                      </Button>
                      <Button variant="destructive" size="sm" @click="handleDelete(row)">
                        <Trash2 class="h-4 w-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </td>
                </tr>
                <tr v-if="tableData.length === 0 && !loading">
                  <td colspan="10" class="p-8 text-center text-muted-foreground">
                    暂无数据
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <span>共 {{ pagination.total }} 条</span>
            <span>每页</span>
            <select
              v-model="pagination.pageSize"
              class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
              @change="handlePageSizeChange(pagination.pageSize)"
            >
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page === 1"
              @click="handlePageChange(pagination.page - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <div class="flex items-center gap-1 mx-2">
              <span class="text-sm">{{ pagination.page }}</span>
              <span class="text-sm text-muted-foreground">/</span>
              <span class="text-sm text-muted-foreground">{{ totalPages }}</span>
            </div>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page >= totalPages"
              @click="handlePageChange(pagination.page + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page >= totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>{{ editMode ? '编辑规则' : '添加规则' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
          <div class="space-y-2">
            <Label for="name">规则名称</Label>
            <Input id="name" v-model="formData.name" placeholder="请输入规则名称" />
          </div>
          <div class="space-y-2">
            <Label>规则类型</Label>
            <Select v-model="formData.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择规则类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in typeOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label for="description">规则描述</Label>
            <textarea
              id="description"
              v-model="formData.description"
              rows="3"
              class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入规则描述"
            />
          </div>
          <div class="space-y-2">
            <Label for="priority">优先级 (0-100)</Label>
            <Input id="priority" v-model.number="formData.priority" type="number" :min="0" :max="100" />
          </div>
          <div class="space-y-2">
            <Label for="expression">规则表达式</Label>
            <textarea
              id="expression"
              v-model="formData.expression"
              rows="8"
              class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"
              placeholder="请输入 JSON 格式的规则表达式"
            />
            <p class="text-xs text-muted-foreground">
              提示：规则表达式使用 JSON 格式，定义风控规则的判断条件和动作
            </p>
          </div>
          <div class="space-y-2">
            <Label>状态</Label>
            <div class="flex gap-4">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="formData.status" value="enabled" class="h-4 w-4" />
                <span>启用</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="formData.status" value="disabled" class="h-4 w-4" />
                <span>禁用</span>
              </label>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="testDialogVisible">
      <DialogContent class="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>规则测试</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
          <div class="space-y-2">
            <Label for="testData">测试数据</Label>
            <textarea
              id="testData"
              v-model="testFormData.inputData"
              rows="8"
              class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"
              placeholder="请输入 JSON 格式的测试数据"
            />
          </div>
          <div v-if="testResult" class="space-y-2">
            <Label>测试结果</Label>
            <pre class="bg-muted p-4 rounded-md text-sm font-mono overflow-auto max-h-[300px]">{{ JSON.stringify(testResult, null, 2) }}</pre>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="testDialogVisible = false">关闭</Button>
          <Button @click="handleRunTest" :disabled="testLoading">
            <FlaskConical class="h-4 w-4 mr-2" />
            运行测试
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="confirmDialog.visible">
      <DialogContent class="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{{ confirmDialog.title }}</DialogTitle>
          <DialogDescription>{{ confirmDialog.message }}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialog.visible = false">
            取消
          </Button>
          <Button variant="destructive" @click="handleConfirm">
            确定
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
