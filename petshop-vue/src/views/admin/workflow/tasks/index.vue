<template>
  <div class="workflow-tasks">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>我的任务</span>
        </div>
      </template>

      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="待办任务" name="pending">
          <el-table :data="pendingTasks" v-loading="pendingLoading" stripe>
            <el-table-column prop="taskName" label="任务名称" />
            <el-table-column prop="processName" label="流程名称" />
            <el-table-column prop="businessKey" label="业务主键" width="150" />
            <el-table-column prop="priority" label="优先级" width="80">
              <template #default="{ row }">
                <el-tag v-if="row.priority === 'high'" type="danger">高</el-tag>
                <el-tag v-else-if="row.priority === 'medium'" type="warning">中</el-tag>
                <el-tag v-else type="info">低</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180" />
            <el-table-column prop="dueDate" label="到期时间" width="180">
              <template #default="{ row }">
                <span :class="{ 'overdue': isOverdue(row.dueDate) }">
                  {{ row.dueDate || '-' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="280" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="viewTask(row)">查看</el-button>
                <el-button link type="primary" @click="claimTask(row)" v-if="!row.assignee">
                  认领
                </el-button>
                <el-button link type="success" @click="completeTask(row)" v-if="row.assignee">
                  办理
                </el-button>
                <el-button link type="warning" @click="transferTask(row)" v-if="row.assignee">
                  转办
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="已办任务" name="completed">
          <el-table :data="completedTasks" v-loading="completedLoading" stripe>
            <el-table-column prop="taskName" label="任务名称" />
            <el-table-column prop="processName" label="流程名称" />
            <el-table-column prop="businessKey" label="业务主键" width="150" />
            <el-table-column prop="createTime" label="创建时间" width="180" />
            <el-table-column prop="endTime" label="完成时间" width="180" />
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="viewTask(row)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadData"
        @current-change="loadData"
        class="pagination"
      />
    </el-card>

    <el-dialog v-model="taskDialogVisible" :title="currentTask?.taskName" width="800px">
      <div v-if="currentTask" class="task-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="任务名称">{{ currentTask.taskName }}</el-descriptions-item>
          <el-descriptions-item label="流程名称">{{ currentTask.processName }}</el-descriptions-item>
          <el-descriptions-item label="业务主键">{{ currentTask.businessKey }}</el-descriptions-item>
          <el-descriptions-item label="任务状态">
            <el-tag :type="currentTask.status === 'PENDING' ? 'warning' : 'success'">
              {{ currentTask.status === 'PENDING' ? '待处理' : '已完成' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentTask.createTime }}</el-descriptions-item>
          <el-descriptions-item label="到期时间">{{ currentTask.dueDate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="任务描述" :span="2">
            {{ currentTask.description || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">任务评论</el-divider>
        
        <div class="comments-section">
          <div v-for="comment in comments" :key="comment.id" class="comment-item">
            <div class="comment-header">
              <span class="comment-user">{{ comment.userName }}</span>
              <span class="comment-time">{{ comment.createTime }}</span>
            </div>
            <div class="comment-message">{{ comment.message }}</div>
          </div>
          <el-empty v-if="comments.length === 0" description="暂无评论" />
        </div>

        <el-divider content-position="left">添加评论</el-divider>
        
        <el-input
          v-model="newComment"
          type="textarea"
          :rows="3"
          placeholder="请输入评论内容"
        />
      </div>
      <template #footer>
        <el-button @click="taskDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="addComment" :disabled="!newComment.trim()">
          添加评论
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="completeDialogVisible" title="办理任务" width="600px">
      <el-form :model="completeForm" label-width="80px">
        <el-form-item label="审批意见">
          <el-radio-group v-model="completeForm.approved">
            <el-radio :label="true">同意</el-radio>
            <el-radio :label="false">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审批备注">
          <el-input
            v-model="completeForm.comment"
            type="textarea"
            :rows="3"
            placeholder="请输入审批备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="completeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitComplete" :loading="submitting">
          提交
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="transferDialogVisible" title="转办任务" width="500px">
      <el-form :model="transferForm" label-width="80px">
        <el-form-item label="目标用户">
          <el-select v-model="transferForm.targetUserId" placeholder="请选择用户" filterable>
            <el-option label="张三" value="user1" />
            <el-option label="李四" value="user2" />
            <el-option label="王五" value="user3" />
          </el-select>
        </el-form-item>
        <el-form-item label="转办原因">
          <el-input
            v-model="transferForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入转办原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="transferDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitTransfer" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { workflowApi, type TaskDTO, type TaskCommentDTO } from '@/api/workflow'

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
    ElMessage.error(error.message || '加载数据失败')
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
    ElMessage.error(error.message || '加载数据失败')
  } finally {
    completedLoading.value = false
  }
}

const handleTabChange = () => {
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
    ElMessage.error(error.message || '加载评论失败')
  }
}

const claimTask = async (row: TaskDTO) => {
  try {
    await workflowApi.claimTask(row.taskId)
    ElMessage.success('认领成功')
    loadData()
  } catch (error: any) {
    ElMessage.error(error.message || '认领失败')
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
    ElMessage.success('办理成功')
    completeDialogVisible.value = false
    loadData()
  } catch (error: any) {
    ElMessage.error(error.message || '办理失败')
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
    ElMessage.warning('请选择目标用户')
    return
  }
  
  submitting.value = true
  try {
    await workflowApi.transferTask(currentTask.value.taskId, {
      taskId: currentTask.value.taskId,
      targetUserId: transferForm.value.targetUserId,
      reason: transferForm.value.reason
    })
    ElMessage.success('转办成功')
    transferDialogVisible.value = false
    loadData()
  } catch (error: any) {
    ElMessage.error(error.message || '转办失败')
  } finally {
    submitting.value = false
  }
}

const addComment = async () => {
  if (!currentTask.value || !newComment.value.trim()) return
  
  try {
    await workflowApi.addTaskComment(currentTask.value.taskId, newComment.value.trim())
    ElMessage.success('评论成功')
    newComment.value = ''
    
    const response = await workflowApi.getTaskComments(currentTask.value.taskId)
    comments.value = response.data
  } catch (error: any) {
    ElMessage.error(error.message || '评论失败')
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

<style scoped>
.workflow-tasks {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.task-detail {
  padding: 20px;
}

.comments-section {
  max-height: 300px;
  overflow-y: auto;
}

.comment-item {
  padding: 10px;
  border-bottom: 1px solid #eee;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
}

.comment-user {
  font-weight: 500;
}

.comment-time {
  color: #999;
  font-size: 12px;
}

.comment-message {
  color: #666;
}

.overdue {
  color: #f56c6c;
  font-weight: 500;
}
</style>
