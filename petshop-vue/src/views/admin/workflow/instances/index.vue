<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>流程实例管理</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex items-center space-x-4 mb-5">
          <div class="flex items-center space-x-2">
            <Label>流程状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-40">
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="RUNNING">运行中</SelectItem>
                <SelectItem value="SUSPENDED">已挂起</SelectItem>
                <SelectItem value="COMPLETED">已完成</SelectItem>
                <SelectItem value="TERMINATED">已终止</SelectItem>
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
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">流程标题</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">流程名称</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">业务主键</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">发起人</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">开始时间</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">结束时间</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="loading">
                <td colspan="8" class="px-6 py-4 text-center text-gray-500">加载中...</td>
              </tr>
              <tr v-else-if="tableData.length === 0">
                <td colspan="8" class="px-6 py-4 text-center text-gray-500">暂无数据</td>
              </tr>
              <tr v-for="row in tableData" :key="row.processInstanceId" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.title }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.processName }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.businessKey }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.initiatorName }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge v-if="row.status === 'RUNNING'" variant="default">运行中</Badge>
                  <Badge v-else-if="row.status === 'SUSPENDED'" variant="secondary">已挂起</Badge>
                  <Badge v-else-if="row.status === 'COMPLETED'" variant="outline">已完成</Badge>
                  <Badge v-else-if="row.status === 'TERMINATED'" variant="destructive">已终止</Badge>
                  <Badge v-else>{{ row.status }}</Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.startTime }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.endTime }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <Button variant="link" size="sm" @click="viewDetail(row)">查看</Button>
                  <Button variant="link" size="sm" @click="viewDiagram(row)">流程图</Button>
                  <Button variant="link" size="sm" @click="viewMonitor(row)">监控</Button>
                  <Button
                    v-if="row.status === 'RUNNING'"
                    variant="link"
                    size="sm"
                    class="text-yellow-600"
                    @click="suspendInstance(row)"
                  >
                    挂起
                  </Button>
                  <Button
                    v-if="row.status === 'SUSPENDED'"
                    variant="link"
                    size="sm"
                    class="text-green-600"
                    @click="activateInstance(row)"
                  >
                    激活
                  </Button>
                  <Button
                    v-if="row.status === 'RUNNING' || row.status === 'SUSPENDED'"
                    variant="link"
                    size="sm"
                    class="text-red-600"
                    @click="terminateInstance(row)"
                  >
                    终止
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="mt-4 flex items-center justify-between">
          <div class="text-sm text-gray-500">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center space-x-2">
            <select
              v-model="pagination.size"
              @change="loadData"
              class="border border-gray-300 rounded-md px-2 py-1 text-sm"
            >
              <option :value="10">10条/页</option>
              <option :value="20">20条/页</option>
              <option :value="50">50条/页</option>
              <option :value="100">100条/页</option>
            </select>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === 1"
              @click="pagination.page--; loadData()"
            >
              上一页
            </Button>
            <span class="text-sm text-gray-500">第 {{ pagination.page }} 页</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page * pagination.size >= pagination.total"
              @click="pagination.page++; loadData()"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="diagramDialogVisible" @update:open="diagramDialogVisible = $event">
      <DialogContent class="max-w-4xl">
        <DialogHeader>
          <DialogTitle>流程图</DialogTitle>
        </DialogHeader>
        <div class="text-center">
          <img v-if="diagramUrl" :src="diagramUrl" alt="流程图" class="max-w-full max-h-96 mx-auto" />
        </div>
      </DialogContent>
    </Dialog>

    <Dialog :open="monitorDialogVisible" @update:open="monitorDialogVisible = $event">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>流程监控</DialogTitle>
        </DialogHeader>
        <div v-if="monitorData" class="p-5">
          <div class="grid grid-cols-2 gap-4">
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">流程名称</div>
              <div class="font-medium">{{ monitorData.processName }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">流程状态</div>
              <Badge :variant="monitorData.status === 'RUNNING' ? 'default' : 'outline'">
                {{ monitorData.status }}
              </Badge>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">当前节点</div>
              <div class="font-medium">{{ monitorData.currentNode }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">任务总数</div>
              <div class="font-medium">{{ monitorData.statistics.totalTasks }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">已完成任务</div>
              <div class="font-medium">{{ monitorData.statistics.completedTasks }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">待处理任务</div>
              <div class="font-medium">{{ monitorData.statistics.pendingTasks }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">平均耗时</div>
              <div class="font-medium">{{ formatDuration(monitorData.statistics.averageDuration) }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">预计剩余时间</div>
              <div class="font-medium">{{ formatDuration(monitorData.statistics.estimatedRemainingTime) }}</div>
            </div>
          </div>
        </div>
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

    <Dialog :open="promptDialogVisible" @update:open="promptDialogVisible = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>{{ promptTitle }}</DialogTitle>
        </DialogHeader>
        <div>
          <Input v-model="promptValue" :placeholder="promptPlaceholder" />
        </div>
        <DialogFooter>
          <Button variant="outline" @click="promptDialogVisible = false">取消</Button>
          <Button @click="promptAction">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { workflowApi, type ProcessInstanceDTO, type ProcessMonitorDTO } from '@/api/workflow'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const toast = useToast()

const loading = ref(false)
const tableData = ref<ProcessInstanceDTO[]>([])

const searchForm = ref({
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const diagramDialogVisible = ref(false)
const diagramUrl = ref('')

const monitorDialogVisible = ref(false)
const monitorData = ref<ProcessMonitorDTO | null>(null)

const confirmDialogVisible = ref(false)
const confirmTitle = ref('')
const confirmMessage = ref('')
const confirmCallback = ref<() => void>(() => {})

const promptDialogVisible = ref(false)
const promptTitle = ref('')
const promptPlaceholder = ref('')
const promptValue = ref('')
const promptCallback = ref<(value: string) => void>(() => {})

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

const showPrompt = (title: string, placeholder: string, callback: (value: string) => void) => {
  promptTitle.value = title
  promptPlaceholder.value = placeholder
  promptValue.value = ''
  promptCallback.value = callback
  promptDialogVisible.value = true
}

const promptAction = () => {
  if (!promptValue.value.trim()) {
    toast.warning('请输入终止原因')
    return
  }
  promptDialogVisible.value = false
  promptCallback.value(promptValue.value)
}

const loadData = async () => {
  loading.value = true
  try {
    const response = await workflowApi.listProcessInstances(
      searchForm.value.status,
      pagination.page,
      pagination.size
    )
    tableData.value = response.data.data
    pagination.total = response.data.total
  } catch (error: any) {
    toast.error(error.message || '加载数据失败')
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.value.status = ''
  pagination.page = 1
  loadData()
}

const viewDetail = (row: ProcessInstanceDTO) => {
  router.push(`/admin/workflow/instances/${row.processInstanceId}`)
}

const viewDiagram = async (row: ProcessInstanceDTO) => {
  try {
    const response = await workflowApi.getProcessDiagram(row.processInstanceId)
    const blob = new Blob([response.data], { type: 'image/png' })
    diagramUrl.value = URL.createObjectURL(blob)
    diagramDialogVisible.value = true
  } catch (error: any) {
    toast.error(error.message || '加载流程图失败')
  }
}

const viewMonitor = async (row: ProcessInstanceDTO) => {
  try {
    const response = await workflowApi.getProcessMonitor(row.processInstanceId)
    monitorData.value = response.data
    monitorDialogVisible.value = true
  } catch (error: any) {
    toast.error(error.message || '加载监控数据失败')
  }
}

const suspendInstance = (row: ProcessInstanceDTO) => {
  showConfirm('提示', '确定要挂起该流程实例吗？', async () => {
    try {
      await workflowApi.suspendProcessInstance(row.processInstanceId)
      toast.success('挂起成功')
      loadData()
    } catch (error: any) {
      toast.error(error.message || '挂起失败')
    }
  })
}

const activateInstance = (row: ProcessInstanceDTO) => {
  showConfirm('提示', '确定要激活该流程实例吗？', async () => {
    try {
      await workflowApi.activateProcessInstance(row.processInstanceId)
      toast.success('激活成功')
      loadData()
    } catch (error: any) {
      toast.error(error.message || '激活失败')
    }
  })
}

const terminateInstance = (row: ProcessInstanceDTO) => {
  showPrompt('终止流程', '请输入终止原因', async (value) => {
    try {
      await workflowApi.terminateProcessInstance(row.processInstanceId, value)
      toast.success('终止成功')
      loadData()
    } catch (error: any) {
      toast.error(error.message || '终止失败')
    }
  })
}

const formatDuration = (milliseconds: number) => {
  if (!milliseconds) return '-'
  
  const seconds = Math.floor(milliseconds / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  
  if (days > 0) {
    return `${days}天 ${hours % 24}小时`
  } else if (hours > 0) {
    return `${hours}小时 ${minutes % 60}分钟`
  } else if (minutes > 0) {
    return `${minutes}分钟 ${seconds % 60}秒`
  } else {
    return `${seconds}秒`
  }
}

onMounted(() => {
  loadData()
})
</script>
