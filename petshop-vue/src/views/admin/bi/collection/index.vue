<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Database, Upload, RefreshCw, Edit, Trash2, Play, Square, FileText } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
const showDeleteConfirm = ref(false)
const deleteTarget = ref<{ type: 'datasource' | 'task', id: number } | null>(null)

const dataSourceForm = reactive({
  id: undefined as number | undefined,
  name: '',
  type: 'database' as 'database' | 'api' | 'file' | 'stream',
  status: 'active' as 'active' | 'inactive' | 'error',
  description: '',
  config: {}
})

const taskForm = reactive({
  id: undefined as number | undefined,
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

const tabs = [
  { value: 'tasks', label: '采集任务' },
  { value: 'datasources', label: '数据源管理' }
]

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
    console.error('加载数据源失败')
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
    console.error('加载采集任务失败')
  } finally {
    loading.value = false
  }
}

const handleAddDataSource = () => {
  Object.assign(dataSourceForm, {
    id: undefined,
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
    } else {
      await createDataSource(dataSourceForm)
    }
    dataSourceFormVisible.value = false
    loadDataSources()
  } catch (error) {
    console.error('保存数据源失败')
  }
}

const handleDeleteConfirm = (type: 'datasource' | 'task', id: number) => {
  deleteTarget.value = { type, id }
  showDeleteConfirm.value = true
}

const handleDelete = async () => {
  if (!deleteTarget.value) return
  try {
    if (deleteTarget.value.type === 'datasource') {
      await deleteDataSource(deleteTarget.value.id)
      loadDataSources()
    } else {
      await deleteCollectionTask(deleteTarget.value.id)
      loadTasks()
    }
    showDeleteConfirm.value = false
    deleteTarget.value = null
  } catch (error) {
    console.error('删除失败')
  }
}

const handleTestDataSource = async (row: DataSource) => {
  try {
    const res = await testDataSourceConnection(row.id)
    if (res.success) {
      console.log('连接测试成功')
    } else {
      console.error('连接测试失败')
    }
  } catch (error) {
    console.error('连接测试失败')
  }
}

const handleAddTask = () => {
  Object.assign(taskForm, {
    id: undefined,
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
    } else {
      await createCollectionTask(taskForm)
    }
    taskFormVisible.value = false
    loadTasks()
  } catch (error) {
    console.error('保存任务失败')
  }
}

const handleExecuteTask = async (row: CollectionTask) => {
  try {
    const res = await executeCollectionTask(row.id)
    if (res.success) {
      loadTasks()
    }
  } catch (error) {
    console.error('任务执行失败')
  }
}

const handleToggleTask = async (row: CollectionTask) => {
  try {
    const newStatus = row.status === 'running' ? 'paused' : 'active'
    await toggleCollectionTask(row.id, newStatus)
    loadTasks()
  } catch (error) {
    console.error('状态更新失败')
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, any> = {
    pending: 'secondary',
    running: 'default',
    completed: 'default',
    failed: 'destructive',
    active: 'default',
    inactive: 'secondary',
    error: 'destructive'
  }
  return variants[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待处理',
    running: '运行中',
    completed: '已完成',
    failed: '失败',
    active: '正常',
    inactive: '停用',
    error: '异常'
  }
  return texts[status] || status
}

const getTypeBadgeVariant = (type: string) => {
  const variants: Record<string, any> = {
    full: 'default',
    incremental: 'secondary',
    realtime: 'outline',
    database: 'default',
    api: 'secondary',
    file: 'outline',
    stream: 'destructive'
  }
  return variants[type] || 'secondary'
}

const getTypeText = (type: string) => {
  const texts: Record<string, string> = {
    full: '全量',
    incremental: '增量',
    realtime: '实时',
    database: '数据库',
    api: 'API',
    file: '文件',
    stream: '流式'
  }
  return texts[type] || type
}

onMounted(() => {
  loadTasks()
})
</script>

<template>
  <div class="bi-collection space-y-6">
    <h2 class="text-2xl font-bold text-gray-900">数据采集管理</h2>

    <div class="flex gap-1 border-b">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        @click="activeTab = tab.value; activeTab === 'tasks' ? loadTasks() : loadDataSources()"
        :class="[
          'px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px',
          activeTab === tab.value
            ? 'border-primary text-primary'
            : 'border-transparent text-gray-500 hover:text-gray-700'
        ]"
      >
        {{ tab.label }}
      </button>
    </div>

    <Card v-if="activeTab === 'tasks'">
      <CardContent class="pt-6">
        <div class="flex justify-between items-center flex-wrap gap-4 mb-4">
          <div class="flex flex-wrap gap-3 items-end">
            <div class="space-y-2">
              <Label>关键字</Label>
              <Input v-model="searchForm.keyword" placeholder="任务名称" class="w-[200px]" />
            </div>
            <div class="space-y-2">
              <Label>状态</Label>
              <Select v-model="searchForm.status">
                <SelectTrigger class="w-[120px]">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">待处理</SelectItem>
                  <SelectItem value="running">运行中</SelectItem>
                  <SelectItem value="completed">已完成</SelectItem>
                  <SelectItem value="failed">失败</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>类型</Label>
              <Select v-model="searchForm.type">
                <SelectTrigger class="w-[120px]">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full">全量</SelectItem>
                  <SelectItem value="incremental">增量</SelectItem>
                  <SelectItem value="realtime">实时</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button @click="loadTasks">查询</Button>
            <Button variant="outline" @click="Object.assign(searchForm, { keyword: '', status: '', type: '' })">重置</Button>
          </div>
          <div class="flex gap-2">
            <Button @click="handleAddTask">
              <Upload class="w-4 h-4 mr-2" />
              新建任务
            </Button>
            <Button variant="outline" @click="loadTasks">
              <RefreshCw class="w-4 h-4 mr-2" />
              刷新
            </Button>
          </div>
        </div>

        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">任务 ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">任务名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">数据源</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">采集类型</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">采集频率</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">最后运行结果</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">下次运行时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="loading">
                <td colspan="9" class="px-4 py-8 text-center text-gray-500">
                  <RefreshCw class="w-5 h-5 animate-spin mx-auto" />
                </td>
              </tr>
              <tr v-else-if="taskList.length === 0">
                <td colspan="9" class="px-4 py-8 text-center text-gray-500">暂无数据</td>
              </tr>
              <tr v-for="row in taskList" :key="row.id" class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm">{{ row.id }}</td>
                <td class="px-4 py-3 text-sm">{{ row.name }}</td>
                <td class="px-4 py-3 text-sm">{{ row.dataSourceName }}</td>
                <td class="px-4 py-3 text-sm">
                  <Badge :variant="getTypeBadgeVariant(row.type)">{{ getTypeText(row.type) }}</Badge>
                </td>
                <td class="px-4 py-3 text-sm">
                  <Badge :variant="getStatusBadgeVariant(row.status)">{{ getStatusText(row.status) }}</Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ row.schedule }}</td>
                <td class="px-4 py-3 text-sm">
                  <Badge :variant="row.lastRunResult?.success ? 'default' : 'destructive'">
                    {{ row.lastRunResult?.success ? '成功' : '失败' }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ row.nextRunTime }}</td>
                <td class="px-4 py-3 text-sm">
                  <div class="flex gap-2">
                    <Button size="sm" variant="ghost" @click="handleExecuteTask(row)">
                      <Play class="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost" @click="handleToggleTask(row)">
                      <Square class="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost" @click="handleEditTask(row)">
                      <Edit class="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost" @click="handleDeleteConfirm('task', row.id)">
                      <Trash2 class="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-end items-center gap-4 mt-4">
          <span class="text-sm text-gray-500">共 {{ pagination.total }} 条</span>
        </div>
      </CardContent>
    </Card>

    <Card v-if="activeTab === 'datasources'">
      <CardContent class="pt-6">
        <div class="flex justify-end gap-2 mb-4">
          <Button @click="handleAddDataSource">
            <Upload class="w-4 h-4 mr-2" />
            添加数据源
          </Button>
          <Button variant="outline" @click="loadDataSources">
            <RefreshCw class="w-4 h-4 mr-2" />
            刷新
          </Button>
        </div>

        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">数据源名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">类型</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">描述</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">最后同步时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">记录总数</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="loading">
                <td colspan="7" class="px-4 py-8 text-center text-gray-500">
                  <RefreshCw class="w-5 h-5 animate-spin mx-auto" />
                </td>
              </tr>
              <tr v-else-if="dataSourceList.length === 0">
                <td colspan="7" class="px-4 py-8 text-center text-gray-500">暂无数据</td>
              </tr>
              <tr v-for="row in dataSourceList" :key="row.id" class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm">{{ row.name }}</td>
                <td class="px-4 py-3 text-sm">
                  <Badge :variant="getTypeBadgeVariant(row.type)">{{ getTypeText(row.type) }}</Badge>
                </td>
                <td class="px-4 py-3 text-sm">
                  <Badge :variant="getStatusBadgeVariant(row.status)">{{ getStatusText(row.status) }}</Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ row.description }}</td>
                <td class="px-4 py-3 text-sm">{{ row.lastSyncTime }}</td>
                <td class="px-4 py-3 text-sm">{{ row.totalRecords }}</td>
                <td class="px-4 py-3 text-sm">
                  <div class="flex gap-2">
                    <Button size="sm" variant="ghost" @click="handleTestDataSource(row)">测试</Button>
                    <Button size="sm" variant="ghost" @click="handleEditDataSource(row)">
                      <Edit class="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost" @click="handleDeleteConfirm('datasource', row.id)">
                      <Trash2 class="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dataSourceFormVisible">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ dataSourceForm.id ? '编辑数据源' : '添加数据源' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>数据源名称 <span class="text-red-500">*</span></Label>
            <Input v-model="dataSourceForm.name" placeholder="请输入数据源名称" />
          </div>
          <div class="space-y-2">
            <Label>类型 <span class="text-red-500">*</span></Label>
            <Select v-model="dataSourceForm.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="database">数据库</SelectItem>
                <SelectItem value="api">API</SelectItem>
                <SelectItem value="file">文件</SelectItem>
                <SelectItem value="stream">流式</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>状态 <span class="text-red-500">*</span></Label>
            <Select v-model="dataSourceForm.status">
              <SelectTrigger>
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">正常</SelectItem>
                <SelectItem value="inactive">停用</SelectItem>
                <SelectItem value="error">异常</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>描述</Label>
            <textarea
              v-model="dataSourceForm.description"
              class="w-full border rounded-md px-3 py-2 min-h-[80px]"
              placeholder="请输入描述信息"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dataSourceFormVisible = false">取消</Button>
          <Button @click="handleSaveDataSource">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="taskFormVisible">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ taskForm.id ? '编辑采集任务' : '添加采集任务' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>任务名称 <span class="text-red-500">*</span></Label>
            <Input v-model="taskForm.name" placeholder="请输入任务名称" />
          </div>
          <div class="space-y-2">
            <Label>数据源 <span class="text-red-500">*</span></Label>
            <Select v-model="taskForm.dataSourceId">
              <SelectTrigger>
                <SelectValue placeholder="请选择数据源" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="ds in dataSourceList" :key="ds.id" :value="ds.id">
                  {{ ds.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>采集类型 <span class="text-red-500">*</span></Label>
            <Select v-model="taskForm.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择采集类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="full">全量采集</SelectItem>
                <SelectItem value="incremental">增量采集</SelectItem>
                <SelectItem value="realtime">实时采集</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>采集频率</Label>
            <Input v-model="taskForm.schedule" placeholder="例如：每天 02:00 或 */5 * * * *" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="taskFormVisible = false">取消</Button>
          <Button @click="handleSaveTask">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="showDeleteConfirm">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>确认删除</DialogTitle>
          <DialogDescription>
            确定要删除该{{ deleteTarget?.type === 'datasource' ? '数据源' : '任务' }}吗？此操作不可撤销。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="showDeleteConfirm = false">取消</Button>
          <Button variant="destructive" @click="handleDelete">确定删除</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
