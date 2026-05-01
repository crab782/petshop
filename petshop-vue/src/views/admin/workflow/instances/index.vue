<template>
  <div class="workflow-instances">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>流程实例管理</span>
        </div>
      </template>

      <el-form :inline="true" class="search-form">
        <el-form-item label="流程状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="运行中" value="RUNNING" />
            <el-option label="已挂起" value="SUSPENDED" />
            <el-option label="已完成" value="COMPLETED" />
            <el-option label="已终止" value="TERMINATED" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="title" label="流程标题" />
        <el-table-column prop="processName" label="流程名称" />
        <el-table-column prop="businessKey" label="业务主键" width="150" />
        <el-table-column prop="initiatorName" label="发起人" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'RUNNING'" type="success">运行中</el-tag>
            <el-tag v-else-if="row.status === 'SUSPENDED'" type="warning">已挂起</el-tag>
            <el-tag v-else-if="row.status === 'COMPLETED'" type="info">已完成</el-tag>
            <el-tag v-else-if="row.status === 'TERMINATED'" type="danger">已终止</el-tag>
            <el-tag v-else>{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="180" />
        <el-table-column prop="endTime" label="结束时间" width="180" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewDetail(row)">查看</el-button>
            <el-button link type="primary" @click="viewDiagram(row)">流程图</el-button>
            <el-button link type="primary" @click="viewMonitor(row)">监控</el-button>
            <el-button
              v-if="row.status === 'RUNNING'"
              link
              type="warning"
              @click="suspendInstance(row)"
            >
              挂起
            </el-button>
            <el-button
              v-if="row.status === 'SUSPENDED'"
              link
              type="success"
              @click="activateInstance(row)"
            >
              激活
            </el-button>
            <el-button
              v-if="row.status === 'RUNNING' || row.status === 'SUSPENDED'"
              link
              type="danger"
              @click="terminateInstance(row)"
            >
              终止
            </el-button>
          </template>
        </el-table-column>
      </el-table>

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

    <el-dialog v-model="diagramDialogVisible" title="流程图" width="80%">
      <div class="diagram-container">
        <img v-if="diagramUrl" :src="diagramUrl" alt="流程图" class="diagram-image" />
      </div>
    </el-dialog>

    <el-dialog v-model="monitorDialogVisible" title="流程监控" width="800px">
      <div v-if="monitorData" class="monitor-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="流程名称">{{ monitorData.processName }}</el-descriptions-item>
          <el-descriptions-item label="流程状态">
            <el-tag :type="monitorData.status === 'RUNNING' ? 'success' : 'info'">
              {{ monitorData.status }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="当前节点">{{ monitorData.currentNode }}</el-descriptions-item>
          <el-descriptions-item label="任务总数">{{ monitorData.statistics.totalTasks }}</el-descriptions-item>
          <el-descriptions-item label="已完成任务">{{ monitorData.statistics.completedTasks }}</el-descriptions-item>
          <el-descriptions-item label="待处理任务">{{ monitorData.statistics.pendingTasks }}</el-descriptions-item>
          <el-descriptions-item label="平均耗时">
            {{ formatDuration(monitorData.statistics.averageDuration) }}
          </el-descriptions-item>
          <el-descriptions-item label="预计剩余时间">
            {{ formatDuration(monitorData.statistics.estimatedRemainingTime) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { workflowApi, type ProcessInstanceDTO, type ProcessMonitorDTO } from '@/api/workflow'

const router = useRouter()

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
    ElMessage.error(error.message || '加载数据失败')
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
    ElMessage.error(error.message || '加载流程图失败')
  }
}

const viewMonitor = async (row: ProcessInstanceDTO) => {
  try {
    const response = await workflowApi.getProcessMonitor(row.processInstanceId)
    monitorData.value = response.data
    monitorDialogVisible.value = true
  } catch (error: any) {
    ElMessage.error(error.message || '加载监控数据失败')
  }
}

const suspendInstance = async (row: ProcessInstanceDTO) => {
  try {
    await ElMessageBox.confirm('确定要挂起该流程实例吗？', '提示', {
      type: 'warning'
    })
    
    await workflowApi.suspendProcessInstance(row.processInstanceId)
    ElMessage.success('挂起成功')
    loadData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '挂起失败')
    }
  }
}

const activateInstance = async (row: ProcessInstanceDTO) => {
  try {
    await ElMessageBox.confirm('确定要激活该流程实例吗？', '提示', {
      type: 'warning'
    })
    
    await workflowApi.activateProcessInstance(row.processInstanceId)
    ElMessage.success('激活成功')
    loadData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '激活失败')
    }
  }
}

const terminateInstance = async (row: ProcessInstanceDTO) => {
  try {
    const { value } = await ElMessageBox.prompt('请输入终止原因', '终止流程', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /\S+/,
      inputErrorMessage: '请输入终止原因'
    })
    
    await workflowApi.terminateProcessInstance(row.processInstanceId, value)
    ElMessage.success('终止成功')
    loadData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '终止失败')
    }
  }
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

<style scoped>
.workflow-instances {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.diagram-container {
  text-align: center;
}

.diagram-image {
  max-width: 100%;
  max-height: 600px;
}

.monitor-content {
  padding: 20px;
}
</style>
