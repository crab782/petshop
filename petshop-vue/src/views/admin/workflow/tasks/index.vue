<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>我的任务</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div class="border-b border-gray-200 mb-4">
          <nav class="-mb-px flex space-x-8" aria-label="Tabs">
            <button
              v-for="tab in tabs"
              :key="tab.name"
              @click="handleTabChange(tab.name)"
              :class="[
                activeTab === tab.name
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors'
              ]"
            >
              {{ tab.label }}
            </button>
          </nav>
        </div>

        <div v-if="activeTab === 'pending'">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">任务名称</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">流程名称</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">业务主键</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">优先级</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">到期时间</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-if="pendingLoading">
                  <td colspan="7" class="px-6 py-4 text-center text-gray-500">加载中...</td>
                </tr>
                <tr v-else-if="pendingTasks.length === 0">
                  <td colspan="7" class="px-6 py-4 text-center text-gray-500">暂无数据</td>
                </tr>
                <tr v-for="row in pendingTasks" :key="row.taskId" class="hover:bg-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.taskName }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.processName }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.businessKey }}</td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <Badge v-if="row.priority === 'high'" variant="destructive">高</Badge>
                    <Badge v-else-if="row.priority === 'medium'" variant="secondary">中</Badge>
                    <Badge v-else variant="outline">低</Badge>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.createTime }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm" :class="{ 'text-red-500 font-medium': isOverdue(row.dueDate) }">
                    {{ row.dueDate || '-' }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    <Button variant="link" size="sm" @click="viewTask(row)">查看</Button>
                    <Button v-if="!row.assignee" variant="link" size="sm" @click="claimTask(row)">认领</Button>
                    <Button v-if="row.assignee" variant="link" size="sm" class="text-green-600" @click="completeTask(row)">办理</Button>
                    <Button v-if="row.assignee" variant="link" size="sm" class="text-yellow-600" @click="transferTask(row)">转办</Button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-else>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">任务名称</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">流程名称</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">业务主键</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">完成时间</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-if="completedLoading">
                  <td colspan="6" class="px-6 py-4 text-center text-gray-500">加载中...</td>
                </tr>
                <tr v-else-if="completedTasks.length === 0">
                  <td colspan="6" class="px-6 py-4 text-center text-gray-500">暂无数据</td>
                </tr>
                <tr v-for="row in completedTasks" :key="row.taskId" class="hover:bg-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.taskName }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.processName }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.businessKey }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.createTime }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.endTime }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm">
                    <Button variant="link" size="sm" @click="viewTask(row)">查看</Button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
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

    <Dialog :open="taskDialogVisible" @update:open="taskDialogVisible = $event">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{{ currentTask?.taskName }}</DialogTitle>
        </DialogHeader>
        <div v-if="currentTask" class="p-5">
          <div class="grid grid-cols-2 gap-4">
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">任务名称</div>
              <div class="font-medium">{{ currentTask.taskName }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">流程名称</div>
              <div class="font-medium">{{ currentTask.processName }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">业务主键</div>
              <div class="font-medium">{{ currentTask.businessKey }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">任务状态</div>
              <Badge :variant="currentTask.status === 'PENDING' ? 'secondary' : 'default'">
                {{ currentTask.status === 'PENDING' ? '待处理' : '已完成' }}
              </Badge>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">创建时间</div>
              <div class="font-medium">{{ currentTask.createTime }}</div>
            </div>
            <div class="border rounded-lg p-3">
              <div class="text-sm text-gray-500">到期时间</div>
              <div class="font-medium">{{ currentTask.dueDate || '-' }}</div>
            </div>
            <div class="border rounded-lg p-3 col-span-2">
              <div class="text-sm text-gray-500">任务描述</div>
              <div class="font-medium">{{ currentTask.description || '-' }}</div>
            </div>
          </div>

          <div class="border-t my-4 pt-4">
            <h4 class="font-medium mb-3">任务评论</h4>
            <div class="max-h-72 overflow-y-auto">
              <div v-for="comment in comments" :key="comment.id" class="p-2.5 border-b">
                <div class="flex justify-between mb-1">
                  <span class="font-medium">{{ comment.userName }}</span>
                  <span class="text-gray-400 text-xs">{{ comment.createTime }}</span>
                </div>
                <div class="text-gray-600">{{ comment.message }}</div>
              </div>
              <div v-if="comments.length === 0" class="text-center text-gray-400 py-8">
                暂无评论
              </div>
            </div>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-medium mb-3">添加评论</h4>
            <textarea
              v-model="newComment"
              rows="3"
              placeholder="请输入评论内容"
              class="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="taskDialogVisible = false">取消</Button>
          <Button :disabled="!newComment.trim()" @click="addComment">添加评论</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="completeDialogVisible" @update:open="completeDialogVisible = $event">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>办理任务</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="flex items-center space-x-4">
            <Label>审批意见</Label>
            <div class="flex space-x-4">
              <label class="flex items-center">
                <input type="radio" v-model="completeForm.approved" :value="true" class="mr-2" />
                同意
              </label>
              <label class="flex items-center">
                <input type="radio" v-model="completeForm.approved" :value="false" class="mr-2" />
                拒绝
              </label>
            </div>
          </div>
          <div>
            <Label>审批备注</Label>
            <textarea
              v-model="completeForm.comment"
              rows="3"
              placeholder="请输入审批备注"
              class="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="completeDialogVisible = false">取消</Button>
          <Button :disabled="submitting" @click="submitComplete">
            {{ submitting ? '提交中...' : '提交' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="transferDialogVisible" @update:open="transferDialogVisible = $event">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>转办任务</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div>
            <Label>目标用户</Label>
            <Select v-model="transferForm.targetUserId">
              <SelectTrigger class="mt-1">
                <SelectValue placeholder="请选择用户" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user1">张三</SelectItem>
                <SelectItem value="user2">李四</SelectItem>
                <SelectItem value="user3">王五</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>转办原因</Label>
            <textarea
              v-model="transferForm.reason"
              rows="3"
              placeholder="请输入转办原因"
              class="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="transferDialogVisible = false">取消</Button>
          <Button :disabled="submitting" @click="submitTransfer">
            {{ submitting ? '提交中...' : '确定' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { workflowApi, type TaskDTO, type TaskCommentDTO } from '@/api/workflow'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/composables/useToast'

const toast = useToast()

const tabs = [
  { name: 'pending', label: '待办任务' },
  { name: 'completed', label: '已办任务' }
]

const activeTab = ref('pending')
const pendingLoading = ref(false)
const completedLoading = ref(false)
const pendingTasks = ref<TaskDTO[]>([])
const completedTasks = ref<TaskDTO[]>([])

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const taskDialogVisible = ref(false)
const currentTask = ref<TaskDTO | null>(null)
const comments = ref<TaskCommentDTO[]>([])
const newComment = ref('')

const completeDialogVisible = ref(false)
const submitting = ref(false)
const completeForm = ref({
  approved: true,
  comment: ''
})

const transferDialogVisible = ref(false)
const transferForm = ref({
  targetUserId: '',
  reason: ''
})

const loadData = async () => {
  if (activeTab.value === 'pending') {
    await loadPendingTasks()
  } else {
    await loadCompletedTasks()
  }
}

const loadPendingTasks = async () => {
  pendingLoading.value = true
  try {
    const response = await workflowApi.listMyTasks(undefined, pagination.page, pagination.size)
    pendingTasks.value = response.data.data
    pagination.total = response.data.total
  } catch (error: any) {
    toast.error(error.message || '加载数据失败')
  } finally {
    pendingLoading.value = false
  }
}

const loadCompletedTasks = async () => {
  completedLoading.value = true
  try {
    const response = await workflowApi.listMyTasks('completed', pagination.page, pagination.size)
    completedTasks.value = response.data.data
    pagination.total = response.data.total
  } catch (error: any) {
    toast.error(error.message || '加载数据失败')
  } finally {
    completedLoading.value = false
  }
}

const handleTabChange = (tabName: string) => {
  activeTab.value = tabName
  pagination.page = 1
  loadData()
}

const viewTask = async (row: TaskDTO) => {
  currentTask.value = row
  taskDialogVisible.value = true
  
  try {
    const response = await workflowApi.getTaskComments(row.taskId)
    comments.value = response.data
  } catch (error: any) {
    toast.error(error.message || '加载评论失败')
  }
}

const claimTask = async (row: TaskDTO) => {
  try {
    await workflowApi.claimTask(row.taskId)
    toast.success('认领成功')
    loadData()
  } catch (error: any) {
    toast.error(error.message || '认领失败')
  }
}

const completeTask = (row: TaskDTO) => {
  currentTask.value = row
  completeForm.value = {
    approved: true,
    comment: ''
  }
  completeDialogVisible.value = true
}

const submitComplete = async () => {
  if (!currentTask.value) return
  
  submitting.value = true
  try {
    await workflowApi.completeTask(currentTask.value.taskId, {
      taskId: currentTask.value.taskId,
      approved: completeForm.value.approved,
      comment: completeForm.value.comment
    })
    toast.success('办理成功')
    completeDialogVisible.value = false
    loadData()
  } catch (error: any) {
    toast.error(error.message || '办理失败')
  } finally {
    submitting.value = false
  }
}

const transferTask = (row: TaskDTO) => {
  currentTask.value = row
  transferForm.value = {
    targetUserId: '',
    reason: ''
  }
  transferDialogVisible.value = true
}

const submitTransfer = async () => {
  if (!currentTask.value || !transferForm.value.targetUserId) {
    toast.warning('请选择目标用户')
    return
  }
  
  submitting.value = true
  try {
    await workflowApi.transferTask(currentTask.value.taskId, {
      taskId: currentTask.value.taskId,
      targetUserId: transferForm.value.targetUserId,
      reason: transferForm.value.reason
    })
    toast.success('转办成功')
    transferDialogVisible.value = false
    loadData()
  } catch (error: any) {
    toast.error(error.message || '转办失败')
  } finally {
    submitting.value = false
  }
}

const addComment = async () => {
  if (!currentTask.value || !newComment.value.trim()) return
  
  try {
    await workflowApi.addTaskComment(currentTask.value.taskId, newComment.value.trim())
    toast.success('评论成功')
    newComment.value = ''
    
    const response = await workflowApi.getTaskComments(currentTask.value.taskId)
    comments.value = response.data
  } catch (error: any) {
    toast.error(error.message || '评论失败')
  }
}

const isOverdue = (dueDate: string) => {
  if (!dueDate) return false
  return new Date(dueDate) < new Date()
}

onMounted(() => {
  loadData()
})
</script>
