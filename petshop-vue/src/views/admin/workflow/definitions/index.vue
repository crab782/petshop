<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>流程定义管理</CardTitle>
          <Button @click="showCreateDialog">
            <Plus class="w-4 h-4 mr-1" />
            新建流程
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex items-center space-x-4 mb-5">
          <div class="flex items-center space-x-2">
            <Label>流程分类</Label>
            <Select v-model="searchForm.category">
              <SelectTrigger class="w-40">
                <SelectValue placeholder="请选择分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="approval">审批流程</SelectItem>
                <SelectItem value="business">业务流程</SelectItem>
                <SelectItem value="management">管理流程</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button @click="loadData">查询</Button>
          <Button variant="outline" @click="resetSearch">重置</Button>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">流程名称</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">流程标识</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">分类</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">版本</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="loading">
                <td colspan="7" class="px-6 py-4 text-center text-gray-500">加载中...</td>
              </tr>
              <tr v-else-if="tableData.length === 0">
                <td colspan="7" class="px-6 py-4 text-center text-gray-500">暂无数据</td>
              </tr>
              <tr v-for="row in tableData" :key="row.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.processName }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.processKey }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge v-if="row.category === 'approval'" variant="default">审批流程</Badge>
                  <Badge v-else-if="row.category === 'business'" variant="secondary">业务流程</Badge>
                  <Badge v-else-if="row.category === 'management'" variant="outline">管理流程</Badge>
                  <Badge v-else>{{ row.category }}</Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.version }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge v-if="!row.suspended" variant="default">已激活</Badge>
                  <Badge v-else variant="destructive">已挂起</Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.createTime }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <Button variant="link" size="sm" @click="viewDetail(row)">查看</Button>
                  <Button variant="link" size="sm" @click="designProcess(row)">设计</Button>
                  <Button
                    variant="link"
                    size="sm"
                    :class="row.suspended ? 'text-green-600' : 'text-yellow-600'"
                    @click="toggleStatus(row)"
                  >
                    {{ row.suspended ? '激活' : '挂起' }}
                  </Button>
                  <Button variant="link" size="sm" @click="exportProcess(row)">导出</Button>
                  <Button variant="link" size="sm" class="text-red-600" @click="deleteProcess(row)">删除</Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="createDialogVisible" @update:open="createDialogVisible = $event">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>新建流程定义</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div>
            <Label>流程标识 <span class="text-red-500">*</span></Label>
            <Input
              v-model="createForm.processKey"
              placeholder="请输入流程标识"
              class="mt-1"
              :class="{ 'border-red-500': createErrors.processKey }"
            />
            <p v-if="createErrors.processKey" class="text-red-500 text-xs mt-1">{{ createErrors.processKey }}</p>
          </div>
          <div>
            <Label>流程名称 <span class="text-red-500">*</span></Label>
            <Input
              v-model="createForm.processName"
              placeholder="请输入流程名称"
              class="mt-1"
              :class="{ 'border-red-500': createErrors.processName }"
            />
            <p v-if="createErrors.processName" class="text-red-500 text-xs mt-1">{{ createErrors.processName }}</p>
          </div>
          <div>
            <Label>流程分类 <span class="text-red-500">*</span></Label>
            <Select v-model="createForm.category">
              <SelectTrigger class="mt-1" :class="{ 'border-red-500': createErrors.category }">
                <SelectValue placeholder="请选择分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="approval">审批流程</SelectItem>
                <SelectItem value="business">业务流程</SelectItem>
                <SelectItem value="management">管理流程</SelectItem>
              </SelectContent>
            </Select>
            <p v-if="createErrors.category" class="text-red-500 text-xs mt-1">{{ createErrors.category }}</p>
          </div>
          <div>
            <Label>流程描述</Label>
            <textarea
              v-model="createForm.description"
              rows="3"
              placeholder="请输入流程描述"
              class="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="createDialogVisible = false">取消</Button>
          <Button :disabled="createLoading" @click="createProcess">
            {{ createLoading ? '创建中...' : '创建并设计' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="confirmDialogVisible" @update:open="confirmDialogVisible = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>{{ confirmTitle }}</DialogTitle>
        </DialogHeader>
        <p class="text-gray-600">{{ confirmMessage }}</p>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialogVisible = false">取消</Button>
          <Button @click="confirmAction">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { workflowApi, type ProcessDefinitionDTO, type ProcessDefinitionCreateRequest } from '@/api/workflow'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/composables/useToast'
import { Plus } from 'lucide-vue-next'

const router = useRouter()
const toast = useToast()

const loading = ref(false)
const tableData = ref<ProcessDefinitionDTO[]>([])

const searchForm = ref({
  category: ''
})

const createDialogVisible = ref(false)
const createLoading = ref(false)
const createForm = ref<ProcessDefinitionCreateRequest>({
  processKey: '',
  processName: '',
  category: '',
  description: '',
  bpmnXml: ''
})

const createErrors = ref<Record<string, string>>({})

const confirmDialogVisible = ref(false)
const confirmTitle = ref('')
const confirmMessage = ref('')
const confirmCallback = ref<() => void>(() => {})

const showConfirm = (title: string, message: string, callback: () => void) => {
  confirmTitle.value = title
  confirmMessage.value = message
  confirmCallback.value = callback
  confirmDialogVisible.value = true
}

const confirmAction = () => {
  confirmDialogVisible.value = false
  confirmCallback.value()
}

const loadData = async () => {
  loading.value = true
  try {
    const response = await workflowApi.listProcessDefinitions(searchForm.value.category)
    tableData.value = response.data
  } catch (error: any) {
    toast.error(error.message || '加载数据失败')
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.value.category = ''
  loadData()
}

const showCreateDialog = () => {
  createForm.value = {
    processKey: '',
    processName: '',
    category: '',
    description: '',
    bpmnXml: ''
  }
  createErrors.value = {}
  createDialogVisible.value = true
}

const validateCreateForm = () => {
  const errors: Record<string, string> = {}
  if (!createForm.value.processKey) {
    errors.processKey = '请输入流程标识'
  }
  if (!createForm.value.processName) {
    errors.processName = '请输入流程名称'
  }
  if (!createForm.value.category) {
    errors.category = '请选择流程分类'
  }
  createErrors.value = errors
  return Object.keys(errors).length === 0
}

const createProcess = async () => {
  if (!validateCreateForm()) return
  
  const defaultBpmn = `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
             xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
             xmlns:activiti="http://activiti.org/bpmn"
             targetNamespace="http://petshop.com/workflow">
  <process id="${createForm.value.processKey}" name="${createForm.value.processName}" isExecutable="true">
    <startEvent id="startEvent" name="开始"/>
    <endEvent id="endEvent" name="结束"/>
  </process>
</definitions>`
  
  createForm.value.bpmnXml = defaultBpmn
  
  createLoading.value = true
  try {
    const response = await workflowApi.deployProcess(createForm.value)
    toast.success('创建成功')
    createDialogVisible.value = false
    loadData()
    router.push(`/admin/workflow/designer/${response.data.id}`)
  } catch (error: any) {
    toast.error(error.message || '创建失败')
  } finally {
    createLoading.value = false
  }
}

const viewDetail = (row: ProcessDefinitionDTO) => {
  router.push(`/admin/workflow/definitions/${row.id}`)
}

const designProcess = (row: ProcessDefinitionDTO) => {
  router.push(`/admin/workflow/designer/${row.id}`)
}

const toggleStatus = (row: ProcessDefinitionDTO) => {
  const action = row.suspended ? '激活' : '挂起'
  showConfirm('提示', `确定要${action}该流程定义吗？`, async () => {
    try {
      if (row.suspended) {
        await workflowApi.activateProcessDefinition(row.id.toString())
      } else {
        await workflowApi.suspendProcessDefinition(row.id.toString())
      }
      
      toast.success(`${action}成功`)
      loadData()
    } catch (error: any) {
      toast.error(error.message || `${action}失败`)
    }
  })
}

const exportProcess = async (row: ProcessDefinitionDTO) => {
  try {
    const response = await workflowApi.exportProcessDefinition(row.id.toString())
    const blob = new Blob([response.data], { type: 'application/xml' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${row.processKey}.bpmn20.xml`
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error: any) {
    toast.error(error.message || '导出失败')
  }
}

const deleteProcess = (row: ProcessDefinitionDTO) => {
  showConfirm('警告', '确定要删除该流程定义吗？删除后无法恢复！', async () => {
    try {
      await workflowApi.deleteProcessDefinition(row.id.toString())
      toast.success('删除成功')
      loadData()
    } catch (error: any) {
      toast.error(error.message || '删除失败')
    }
  })
}

onMounted(() => {
  loadData()
})
</script>
