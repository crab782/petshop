﻿﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Plus, Edit, Delete, RefreshCw, X } from 'lucide-vue-next'
import type {
  ApprovalProcess,
  ApprovalProcessNode,
  ApprovalProcessQuery,
  CreateApprovalProcessData,
  Staff
} from '@/api/oa'
import {
  getApprovalProcesses,
  getApprovalProcessById,
  createApprovalProcess,
  updateApprovalProcess,
  deleteApprovalProcess,
  getStaffList
} from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'

const router = useRouter()

const loading = ref(false)
const dialogOpen = ref(false)
const dialogTitle = ref('新增流程')
const formRef = ref<HTMLFormElement>()

const processList = ref<ApprovalProcess[]>([])
const total = ref(0)

const queryParams = reactive<ApprovalProcessQuery>({
  page: 1,
  pageSize: 10,
  keyword: undefined,
  status: undefined
})

const statusOptions = [
  { value: 'active', label: '启用中' },
  { value: 'inactive', label: '已禁用' }
]

const formData = ref<CreateApprovalProcessData>({
  name: '',
  description: '',
  type: '',
  status: 'active',
  nodes: []
})

const typeOptions = [
  { value: 'leave', label: '请假审批' },
  { value: 'expense', label: '费用报销' },
  { value: 'purchase', label: '采购申请' },
  { value: 'contract', label: '合同审批' },
  { value: 'other', label: '其他' }
]

const staffList = ref<Staff[]>([])

const getProcessList = async () => {
  loading.value = true
  try {
    const res = await getApprovalProcesses(queryParams)
    processList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取流程列表失败:', error)
  } finally {
    loading.value = false
  }
}

const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res || []
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

const resetQuery = () => {
  queryParams.page = 1
  queryParams.keyword = undefined
  queryParams.status = undefined
  getProcessList()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  getProcessList()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getProcessList()
}

const handleAdd = () => {
  dialogTitle.value = '新增流程'
  formData.value = {
    name: '',
    description: '',
    type: '',
    status: 'active',
    nodes: [{ order: 1, nodeName: '审批节点 1', approverId: 0 }]
  }
  dialogOpen.value = true
}

const handleEdit = async (row: ApprovalProcess) => {
  dialogTitle.value = '编辑流程'
  try {
    const data = await getApprovalProcessById(row.id)
    formData.value = {
      name: data.name,
      description: data.description || '',
      type: data.type,
      status: data.status,
      nodes: data.nodes || []
    }
    dialogOpen.value = true
  } catch (error) {
    console.error('获取流程详情失败:', error)
  }
}

const handleDelete = async (row: ApprovalProcess) => {
  if (!confirm('确定要删除该流程吗？')) return

  try {
    await deleteApprovalProcess(row.id)
    toast.success('删除成功')
    getProcessList()
  } catch (error: any) {
    console.error('删除流程失败:', error)
  }
}

const addNode = () => {
  const order = formData.value.nodes.length + 1
  formData.value.nodes.push({
    order,
    approverId: 0,
    nodeName: `审批节点 ${order}`
  })
}

const removeNode = (index: number) => {
  if (formData.value.nodes.length <= 1) {
    toast.warning('至少保留一个节点')
    return
  }
  formData.value.nodes.splice(index, 1)
  formData.value.nodes.forEach((node, idx) => {
    node.order = idx + 1
    node.nodeName = `审批节点 ${idx + 1}`
  })
}

const submitForm = async () => {
  if (!formRef.value) return

  if (!formData.value.name || formData.value.name.length < 2 || formData.value.name.length > 100) {
    toast.error('请输入2到100个字符的流程名称')
    return
  }
  if (!formData.value.type) {
    toast.error('请选择流程类型')
    return
  }
  if (formData.value.nodes.length === 0) {
    toast.warning('请至少添加一个审批节点')
    return
  }

  try {
    if (formData.value.id) {
      await updateApprovalProcess(formData.value.id, formData.value)
      toast.success('更新成功')
    } else {
      await createApprovalProcess(formData.value)
      toast.success('创建成功')
    }
    dialogOpen.value = false
    getProcessList()
  } catch (error) {
    console.error('提交流程失败:', error)
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  getProcessList()
  getStaffListData()
})
</script>

<template>
  <div class="p-6">
    <Card class="shadow-sm">
      <CardHeader class="flex flex-row items-center justify-between pb-4">
        <CardTitle class="text-xl">审批流程配置</CardTitle>
        <Button variant="default" @click="handleAdd">
          <Plus class="w-4 h-4 mr-2" />
          新增流程
        </Button>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 mb-6">
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium">关键字</label>
            <Input
              v-model="queryParams.keyword"
              placeholder="搜索流程名称"
              class="w-[200px]"
              @keyup.enter="getProcessList"
            />
          </div>
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium">状态</label>
            <Select v-model:model-value="(queryParams.status as any)">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in statusOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button variant="default" @click="getProcessList">
              <Search class="w-4 h-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" @click="resetQuery">
              <RefreshCw class="w-4 h-4 mr-2" />
              重置
            </Button>
          </div>
        </div>

        <div class="rounded-md border overflow-hidden">
          <div v-if="loading" class="flex items-center justify-center h-40">
            <div class="text-muted-foreground">加载中...</div>
          </div>
          <table v-else class="w-full">
            <thead class="bg-muted">
              <tr>
                <th class="text-left px-4 py-3 text-sm font-medium">ID</th>
                <th class="text-left px-4 py-3 text-sm font-medium">流程名称</th>
                <th class="text-left px-4 py-3 text-sm font-medium">类型</th>
                <th class="text-left px-4 py-3 text-sm font-medium">节点数</th>
                <th class="text-left px-4 py-3 text-sm font-medium">状态</th>
                <th class="text-left px-4 py-3 text-sm font-medium">创建时间</th>
                <th class="text-left px-4 py-3 text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in processList" :key="row.id" class="border-t hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ row.id }}</td>
                <td class="px-4 py-3 text-sm">{{ row.name }}</td>
                <td class="px-4 py-3 text-sm">
                  {{ typeOptions.find(opt => opt.value === row.type)?.label || row.type }}
                </td>
                <td class="px-4 py-3 text-sm">{{ row.nodeCount }}</td>
                <td class="px-4 py-3 text-sm">
                  <Badge :variant="row.status === 'active' ? 'outline' : 'secondary'">
                    {{ statusOptions.find(opt => opt.value === row.status)?.label || row.status }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ formatDate(row.createdAt) }}</td>
                <td class="px-4 py-3 text-sm">
                  <div class="flex gap-1">
                    <Button variant="link" size="sm" @click="handleEdit(row)">
                      <Edit class="w-3 h-3 mr-1" />
                      编辑
                    </Button>
                    <Button variant="link" size="sm" class="text-destructive" @click="handleDelete(row)">
                      <Delete class="w-3 h-3 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
              <tr v-if="processList.length === 0">
                <td colspan="7" class="px-4 py-8 text-center text-muted-foreground">暂无数据</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ total }} 条记录，每页
            <Select v-model:model-value="(queryParams.pageSize as any)">
              <SelectTrigger class="w-[80px] mx-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            条
          </div>
          <div class="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="queryParams.page <= 1"
              @click="handlePageChange(queryParams.page - 1)"
            >
              上一页
            </Button>
            <span class="flex items-center px-3 text-sm">
              {{ queryParams.page }} / {{ Math.ceil(total / queryParams.pageSize) || 1 }}
            </span>
            <Button
              variant="outline"
              size="sm"
              :disabled="queryParams.page >= Math.ceil(total / queryParams.pageSize)"
              @click="handlePageChange(queryParams.page + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="dialogOpen" @update:open="(val) => { if (!val) dialogOpen = false }">
      <DialogContent class="max-w-[700px]">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
          <DialogDescription>配置审批流程基本信息和审批节点</DialogDescription>
        </DialogHeader>
        <form ref="formRef" class="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          <div class="space-y-2">
            <label class="text-sm font-medium">流程名称</label>
            <Input
              v-model="formData.name"
              placeholder="请输入流程名称"
              maxlength="100"
            />
            <p class="text-xs text-muted-foreground">{{ (formData.name || '').length }}/100</p>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">流程类型</label>
            <Select v-model:model-value="formData.type as any">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="请选择流程类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in typeOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">流程描述</label>
            <textarea
              v-model="formData.description"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入流程描述（选填）"
              maxlength="500"
            />
            <p class="text-xs text-muted-foreground">{{ (formData.description || '').length }}/500</p>
          </div>

          <div class="flex items-center justify-between">
            <label class="text-sm font-medium">状态</label>
            <div class="flex items-center gap-2">
              <Switch
                :model-value="formData.status === 'active'"
                @update:model-value="(val) => formData.status = val ? 'active' : 'inactive'"
              />
              <span class="text-sm text-muted-foreground">
                {{ formData.status === 'active' ? '启用' : '禁用' }}
              </span>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">审批节点配置</label>
            <div class="space-y-3">
              <div
                v-for="(node, index) in formData.nodes"
                :key="index"
                class="flex items-center gap-3 p-3 rounded-md bg-muted"
              >
                <span class="text-sm font-semibold min-w-[100px]">{{ node.nodeName }}</span>
                <Select v-model:model-value="(node.approverId as any)">
                  <SelectTrigger class="w-[200px]">
                    <SelectValue placeholder="请选择审批人" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="staff in staffList"
                      :key="staff.id"
                      :value="(staff.id as any)"
                    >
                      {{ staff.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  v-model="node.nodeName"
                  placeholder="节点名称"
                  class="w-[150px]"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  class="text-destructive"
                  @click="removeNode(index)"
                >
                  <X class="w-4 h-4" />
                </Button>
              </div>
              <Button type="button" variant="outline" @click="addNode">
                <Plus class="w-4 h-4 mr-2" />
                添加节点
              </Button>
            </div>
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" @click="dialogOpen = false">取消</Button>
          <Button @click="submitForm">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
