<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Collection, Upload, Refresh, Edit, Delete, VideoPlay, Stop, Document } from '@element-plus/icons-vue'
import type { DataSource, CollectionTask } from '@/api/bi/collection'
import {
  getDataSources,
  getCollectionTasks,
  createDataSource,
  updateDataSource,
  deleteDataSource,
  testDataSourceConnection,
  createCollectionTask,
  updateCollectionTask,
  deleteCollectionTask,
  executeCollectionTask,
  toggleCollectionTask
} from '@/api/bi/collection'

const loading = ref(false)
const dataSourceList = ref<DataSource[]>([])
const taskList = ref<CollectionTask[]>([])
const activeTab = ref('tasks')

const dataSourceFormVisible = ref(false)
const taskFormVisible = ref(false)
const currentDataSource = ref<Partial<DataSource>>({})
const currentTask = ref<Partial<CollectionTask>>({})

const dataSourceForm = reactive({
  name: '',
  type: 'database' as 'database' | 'api' | 'file' | 'stream',
  status: 'active' as 'active' | 'inactive' | 'error',
  description: '',
  config: {}
})

const taskForm = reactive({
  name: '',
  dataSourceId: 0,
  type: 'full' as 'full' | 'incremental' | 'realtime',
  status: 'pending' as 'pending' | 'running' | 'completed' | 'failed',
  schedule: ''
})

const searchForm = reactive({
  keyword: '',
  status: '',
  type: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const loadDataSources = async () => {
  loading.value = true
  try {
    const res = await getDataSources({
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    dataSourceList.value = res.list || []
    pagination.total = res.total || 0
  } catch (error) {
    ElMessage.error('加载数据源失败')
  } finally {
    loading.value = false
  }
}

const loadTasks = async () => {
  loading.value = true
  try {
    const res = await getCollectionTasks({
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    taskList.value = res.list || []
    pagination.total = res.total || 0
  } catch (error) {
    ElMessage.error('加载采集任务失败')
  } finally {
    loading.value = false
  }
}

const handleAddDataSource = () => {
  Object.assign(dataSourceForm, {
    name: '',
    type: 'database',
    status: 'active',
    description: '',
    config: {}
  })
  dataSourceFormVisible.value = true
}

const handleEditDataSource = (row: DataSource) => {
  Object.assign(dataSourceForm, row)
  dataSourceFormVisible.value = true
}

const handleSaveDataSource = async () => {
  try {
    if (dataSourceForm.id) {
      await updateDataSource(dataSourceForm.id, dataSourceForm)
      ElMessage.success('更新数据源成功')
    } else {
      await createDataSource(dataSourceForm)
      ElMessage.success('创建数据源成功')
    }
    dataSourceFormVisible.value = false
    loadDataSources()
  } catch (error) {
    ElMessage.error('保存数据源失败')
  }
}

const handleDeleteDataSource = async (row: DataSource) => {
  try {
    await ElMessageBox.confirm('确定要删除该数据源吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteDataSource(row.id)
    ElMessage.success('删除成功')
    loadDataSources()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleTestDataSource = async (row: DataSource) => {
  try {
    const res = await testDataSourceConnection(row.id)
    if (res.success) {
      ElMessage.success('连接测试成功')
    } else {
      ElMessage.error('连接测试失败')
    }
  } catch (error) {
    ElMessage.error('连接测试失败')
  }
}

const handleAddTask = () => {
  Object.assign(taskForm, {
    name: '',
    dataSourceId: 0,
    type: 'full',
    status: 'pending',
    schedule: ''
  })
  taskFormVisible.value = true
}

const handleEditTask = (row: CollectionTask) => {
  Object.assign(taskForm, row)
  taskFormVisible.value = true
}

const handleSaveTask = async () => {
  try {
    if (taskForm.id) {
      await updateCollectionTask(taskForm.id, taskForm)
      ElMessage.success('更新任务成功')
    } else {
      await createCollectionTask(taskForm)
      ElMessage.success('创建任务成功')
    }
    taskFormVisible.value = false
    loadTasks()
  } catch (error) {
    ElMessage.error('保存任务失败')
  }
}

const handleDeleteTask = async (row: CollectionTask) => {
  try {
    await ElMessageBox.confirm('确定要删除该任务吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteCollectionTask(row.id)
    ElMessage.success('删除成功')
    loadTasks()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleExecuteTask = async (row: CollectionTask) => {
  try {
    const res = await executeCollectionTask(row.id)
    if (res.success) {
      ElMessage.success('任务执行成功')
      loadTasks()
    } else {
      ElMessage.error('任务执行失败')
    }
  } catch (error) {
    ElMessage.error('任务执行失败')
  }
}

const handleToggleTask = async (row: CollectionTask) => {
  try {
    const newStatus = row.status === 'running' ? 'paused' : 'active'
    await toggleCollectionTask(row.id, newStatus)
    ElMessage.success('状态更新成功')
    loadTasks()
  } catch (error) {
    ElMessage.error('状态更新失败')
  }
}

const getStatusTagType = (status: string) => {
  const types: Record<string, any> = {
    pending: 'info',
    running: 'warning',
    completed: 'success',
    failed: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待处理',
    running: '运行中',
    completed: '已完成',
    failed: '失败'
  }
  return texts[status] || status
}

onMounted(() => {
  loadTasks()
})
</script>

<template>
  <div class="bi-collection">
    <h2 class="page-title">数据采集管理</h2>

    <el-tabs v-model="activeTab" class="mb-4">
      <el-tab-pane label="采集任务" name="tasks" />
      <el-tab-pane label="数据源管理" name="datasources" />
    </el-tabs>

    <el-card shadow="hover" v-if="activeTab === 'tasks'">
      <div class="toolbar">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="关键字">
            <el-input v-model="searchForm.keyword" placeholder="任务名称" clearable />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择" clearable>
              <el-option label="待处理" value="pending" />
              <el-option label="运行中" value="running" />
              <el-option label="已完成" value="completed" />
              <el-option label="失败" value="failed" />
            </el-select>
          </el-form-item>
          <el-form-item label="类型">
            <el-select v-model="searchForm.type" placeholder="请选择" clearable>
              <el-option label="全量" value="full" />
              <el-option label="增量" value="incremental" />
              <el-option label="实时" value="realtime" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadTasks">查询</el-button>
            <el-button @click="Object.assign(searchForm, { keyword: '', status: '', type: '' })">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="actions">
          <el-button type="primary" @click="handleAddTask">
            <el-icon><Upload /></el-icon>
            新建任务
          </el-button>
          <el-button @click="loadTasks">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>

      <el-table :data="taskList" v-loading="loading" style="width: 100%; margin-top: 16px">
        <el-table-column prop="id" label="任务 ID" width="80" />
        <el-table-column prop="name" label="任务名称" />
        <el-table-column prop="dataSourceName" label="数据源" />
        <el-table-column prop="type" label="采集类型">
          <template #default="{ row }">
            <el-tag v-if="row.type === 'full'" type="primary">全量</el-tag>
            <el-tag v-else-if="row.type === 'incremental'" type="success">增量</el-tag>
            <el-tag v-else-if="row.type === 'realtime'" type="warning">实时</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="schedule" label="采集频率" />
        <el-table-column label="最后运行结果" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.lastRunResult?.success" type="success">成功</el-tag>
            <el-tag v-else type="danger">失败</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="nextRunTime" label="下次运行时间" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleExecuteTask(row)">
              <el-icon><VideoPlay /></el-icon>
              执行
            </el-button>
            <el-button link type="warning" @click="handleToggleTask(row)">
              <el-icon><Stop /></el-icon>
              {{ row.status === 'running' ? '暂停' : '恢复' }}
            </el-button>
            <el-button link type="primary" @click="handleEditTask(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button link type="danger" @click="handleDeleteTask(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadTasks"
        @current-change="loadTasks"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-card shadow="hover" v-if="activeTab === 'datasources'">
      <div class="toolbar">
        <div class="actions">
          <el-button type="primary" @click="handleAddDataSource">
            <el-icon><Upload /></el-icon>
            添加数据源
          </el-button>
          <el-button @click="loadDataSources">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>

      <el-table :data="dataSourceList" v-loading="loading" style="width: 100%; margin-top: 16px">
        <el-table-column prop="name" label="数据源名称" />
        <el-table-column prop="type" label="类型">
          <template #default="{ row }">
            <el-tag v-if="row.type === 'database'" type="primary">数据库</el-tag>
            <el-tag v-else-if="row.type === 'api'" type="success">API</el-tag>
            <el-tag v-else-if="row.type === 'file'" type="warning">文件</el-tag>
            <el-tag v-else-if="row.type === 'stream'" type="danger">流式</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'active'" type="success">正常</el-tag>
            <el-tag v-else-if="row.status === 'inactive'" type="info">停用</el-tag>
            <el-tag v-else-if="row.status === 'error'" type="danger">异常</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column prop="lastSyncTime" label="最后同步时间" />
        <el-table-column prop="totalRecords" label="记录总数" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleTestDataSource(row)">测试</el-button>
            <el-button link type="primary" @click="handleEditDataSource(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDeleteDataSource(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadDataSources"
        @current-change="loadDataSources"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="dataSourceFormVisible" :title="dataSourceForm.id ? '编辑数据源' : '添加数据源'" width="600px">
      <el-form :model="dataSourceForm" label-width="100px">
        <el-form-item label="数据源名称" required>
          <el-input v-model="dataSourceForm.name" placeholder="请输入数据源名称" />
        </el-form-item>
        <el-form-item label="类型" required>
          <el-select v-model="dataSourceForm.type" placeholder="请选择类型">
            <el-option label="数据库" value="database" />
            <el-option label="API" value="api" />
            <el-option label="文件" value="file" />
            <el-option label="流式" value="stream" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" required>
          <el-select v-model="dataSourceForm.status" placeholder="请选择状态">
            <el-option label="正常" value="active" />
            <el-option label="停用" value="inactive" />
            <el-option label="异常" value="error" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="dataSourceForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入描述信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dataSourceFormVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveDataSource">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="taskFormVisible" :title="taskForm.id ? '编辑采集任务' : '添加采集任务'" width="600px">
      <el-form :model="taskForm" label-width="100px">
        <el-form-item label="任务名称" required>
          <el-input v-model="taskForm.name" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="数据源" required>
          <el-select v-model="taskForm.dataSourceId" placeholder="请选择数据源">
            <el-option
              v-for="ds in dataSourceList"
              :key="ds.id"
              :label="ds.name"
              :value="ds.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="采集类型" required>
          <el-select v-model="taskForm.type" placeholder="请选择采集类型">
            <el-option label="全量采集" value="full" />
            <el-option label="增量采集" value="incremental" />
            <el-option label="实时采集" value="realtime" />
          </el-select>
        </el-form-item>
        <el-form-item label="采集频率">
          <el-input v-model="taskForm.schedule" placeholder="例如：每天 02:00 或 */5 * * * *" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="taskFormVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveTask">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.bi-collection {
  padding: 0;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 24px;
  color: #333;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 16px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.actions {
  display: flex;
  gap: 12px;
}

.mb-4 {
  margin-bottom: 16px;
}
</style>
