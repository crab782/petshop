<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Eye, ChevronUp, ChevronDown, Pencil, Trash2 } from 'lucide-vue-next'
import {
  getServiceProcesses,
  addServiceProcess,
  updateServiceProcess,
  deleteServiceProcess,
  getServiceItemDetail,
  type PmsServiceProcess,
  type ServiceProcessCreateRequest,
  type PmsServiceItem
} from '@/api/pms/serviceItem'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'

const route = useRoute()
const router = useRouter()

const serviceItemId = ref<number>(0)
const processes = ref<PmsServiceProcess[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const previewVisible = ref(false)
const dialogTitle = ref('添加流程步骤')
const isEdit = ref(false)
const editingIndex = ref(-1)

const formData = ref<ServiceProcessCreateRequest>({
  stepName: '',
  stepOrder: 1,
  description: '',
  estimatedDuration: 0
})

const serviceItem = ref<PmsServiceItem | null>(null)

const fetchProcesses = async () => {
  if (!serviceItemId.value) return

  loading.value = true
  try {
    processes.value = await getServiceProcesses(serviceItemId.value)
    processes.value.sort((a, b) => a.stepOrder - b.stepOrder)
  } catch (error) {
    toast.error('获取服务流程列表失败')
    console.error('获取服务流程列表失败:', error)
  } finally {
    loading.value = false
  }
}

const loadServiceItem = async () => {
  const id = route.query.serviceItemId as string
  if (!id) {
    toast.warning('未指定服务项目')
    router.back()
    return
  }

  serviceItemId.value = parseInt(id)
  loading.value = true
  try {
    serviceItem.value = await getServiceItemDetail(serviceItemId.value)
  } catch (error) {
    toast.error('获取服务项目信息失败')
    console.error('获取服务项目信息失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '添加流程步骤'
  editingIndex.value = -1
  formData.value = {
    stepName: '',
    stepOrder: processes.value.length > 0
      ? Math.max(...processes.value.map(p => p.stepOrder)) + 1
      : 1,
    description: '',
    estimatedDuration: 0
  }
  dialogVisible.value = true
}

const handleEdit = (row: PmsServiceProcess, index: number) => {
  isEdit.value = true
  dialogTitle.value = '编辑流程步骤'
  editingIndex.value = index
  formData.value = {
    stepName: row.stepName,
    stepOrder: row.stepOrder,
    description: row.description || '',
    estimatedDuration: row.estimatedDuration || 0
  }
  dialogVisible.value = true
}

const handleDelete = async (row: PmsServiceProcess, index: number) => {
  if (!confirm(`确定要删除步骤"${row.stepName}"吗？`)) return

  processes.value.splice(index, 1)
  processes.value.forEach((p, i) => {
    p.stepOrder = i + 1
  })
  toast.success('删除成功')
}

const handleMoveUp = (index: number) => {
  if (index === 0) {
    toast.warning('已经是第一个步骤')
    return
  }

  const temp = processes.value[index]
  processes.value[index] = processes.value[index - 1]
  processes.value[index - 1] = temp

  processes.value.forEach((p, i) => {
    p.stepOrder = i + 1
  })
}

const handleMoveDown = (index: number) => {
  if (index === processes.value.length - 1) {
    toast.warning('已经是最后一个步骤')
    return
  }

  const temp = processes.value[index]
  processes.value[index] = processes.value[index + 1]
  processes.value[index + 1] = temp

  processes.value.forEach((p, i) => {
    p.stepOrder = i + 1
  })
}

const handleSave = async () => {
  if (!formData.value.stepName) {
    toast.error('请输入步骤名称')
    return
  }

  loading.value = true
  try {
    if (isEdit.value && editingIndex.value >= 0) {
      const process = processes.value[editingIndex.value]
      await updateServiceProcess(process.id, formData.value)

      processes.value[editingIndex.value] = {
        ...process,
        ...formData.value
      }
      toast.success('流程步骤更新成功')
    } else {
      const newProcess: PmsServiceProcess = {
        id: Date.now(),
        serviceItemId: serviceItemId.value,
        ...formData.value
      }
      processes.value.push(newProcess)

      await addServiceProcess(serviceItemId.value, formData.value)
      toast.success('流程步骤添加成功')
    }

    dialogVisible.value = false
    fetchProcesses()
  } catch (error) {
    toast.error(isEdit.value ? '更新流程步骤失败' : '添加流程步骤失败')
    console.error('保存流程步骤失败:', error)
  } finally {
    loading.value = false
  }
}

const handlePreview = () => {
  previewVisible.value = true
}

const formatDuration = (minutes: number | undefined) => {
  if (!minutes) return '-'
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  loadServiceItem()
  fetchProcesses()
})
</script>

<template>
  <div class="pms-service-process">
    <div class="page-header">
      <h2 class="page-title">服务流程管理</h2>
      <div class="header-actions">
        <Button variant="outline" @click="handleBack">
          <ArrowLeft class="w-4 h-4 mr-1" />
          返回
        </Button>
        <Button @click="handleAdd">
          <Plus class="w-4 h-4 mr-1" />
          添加步骤
        </Button>
        <Button variant="secondary" @click="handlePreview">
          <Eye class="w-4 h-4 mr-1" />
          流程预览
        </Button>
      </div>
    </div>

    <div v-if="serviceItem" class="service-info-card mb-4 p-4 rounded-lg border bg-card">
      <h3 class="text-base font-semibold mb-3">当前服务项目</h3>
      <div class="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
        <div>
          <span class="text-muted-foreground">服务名称：</span>
          <span class="font-medium">{{ serviceItem.name }}</span>
        </div>
        <div>
          <span class="text-muted-foreground">服务编码：</span>
          <span class="font-medium">{{ serviceItem.code || '-' }}</span>
        </div>
        <div>
          <span class="text-muted-foreground">服务价格：</span>
          <span class="font-medium">¥{{ serviceItem.price }}</span>
        </div>
        <div>
          <span class="text-muted-foreground">服务时长：</span>
          <span class="font-medium">{{ formatDuration(serviceItem.duration) }}</span>
        </div>
        <div>
          <span class="text-muted-foreground">服务类型：</span>
          <span class="font-medium">{{ serviceItem.type || '其他' }}</span>
        </div>
        <div>
          <span class="text-muted-foreground">状态：</span>
          <Badge :variant="serviceItem.status === 1 ? 'success' : 'secondary'">
            {{ serviceItem.status === 1 ? '启用' : '禁用' }}
          </Badge>
        </div>
      </div>
    </div>

    <div class="process-card p-4 rounded-lg border bg-card">
      <div class="card-header flex justify-between items-center mb-4">
        <span class="text-base font-semibold">流程步骤</span>
        <Badge variant="outline">共 {{ processes.length }} 个步骤</Badge>
      </div>

      <div v-if="loading" class="flex justify-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>

      <div v-else-if="processes.length === 0" class="text-center py-12 text-muted-foreground">
        暂无流程步骤，请点击「添加步骤」添加
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b bg-gray-50/50">
              <th class="h-10 px-4 text-center font-medium text-gray-500 w-20">顺序</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">步骤名称</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">操作说明</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500 w-32">预计时长</th>
              <th class="h-10 px-4 text-center font-medium text-gray-500 w-48">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(process, index) in processes" :key="process.id" class="border-b transition-colors hover:bg-gray-50/30">
              <td class="px-4 py-3 text-center">
                <Badge :variant="index < 3 ? 'warning' : 'outline'">{{ index + 1 }}</Badge>
              </td>
              <td class="px-4 py-3">{{ process.stepName }}</td>
              <td class="px-4 py-3 max-w-xs truncate">{{ process.description || '-' }}</td>
              <td class="px-4 py-3">{{ formatDuration(process.estimatedDuration) }}</td>
              <td class="px-4 py-3">
                <div class="flex gap-1 justify-center">
                  <Button variant="ghost" size="sm" :disabled="index === 0" @click="handleMoveUp(index)">
                    <ChevronUp class="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" :disabled="index === processes.length - 1" @click="handleMoveDown(index)">
                    <ChevronDown class="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" @click="handleEdit(process, index)">
                    <Pencil class="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" @click="handleDelete(process, index)">
                    <Trash2 class="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
          <DialogDescription>
            请填写流程步骤的详细信息
          </DialogDescription>
        </DialogHeader>

        <div class="grid gap-4 py-4">
          <div class="grid gap-2">
            <Label for="stepName">步骤名称</Label>
            <Input
              id="stepName"
              v-model="formData.stepName"
              placeholder="请输入步骤名称"
              maxlength="100"
            />
          </div>

          <div class="grid gap-2">
            <Label for="stepOrder">步骤顺序</Label>
            <Input
              id="stepOrder"
              v-model.number="formData.stepOrder"
              type="number"
              min="1"
              placeholder="请输入步骤顺序"
            />
          </div>

          <div class="grid gap-2">
            <Label for="description">操作说明</Label>
            <textarea
              id="description"
              v-model="formData.description"
              placeholder="请输入操作说明"
              maxlength="500"
              rows="3"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            ></textarea>
          </div>

          <div class="grid gap-2">
            <Label for="estimatedDuration">预计时长（分钟）</Label>
            <Input
              id="estimatedDuration"
              v-model.number="formData.estimatedDuration"
              type="number"
              min="1"
              step="5"
              placeholder="请输入预计时长"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button :disabled="loading" @click="handleSave">保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="previewVisible">
      <DialogContent class="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>流程预览</DialogTitle>
        </DialogHeader>

        <div v-if="processes.length > 0" class="process-preview py-4">
          <div v-for="(process, index) in processes" :key="process.id" class="preview-item flex items-start mb-6 last:mb-0">
            <div class="step-number w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
              {{ index + 1 }}
            </div>
            <div class="step-content flex-1 ml-4 p-3 bg-gray-50 rounded-lg">
              <div class="step-name font-semibold text-base mb-2">{{ process.stepName }}</div>
              <div v-if="process.description" class="step-desc text-sm text-muted-foreground mb-2">{{ process.description }}</div>
              <div class="step-duration text-xs text-muted-foreground">{{ formatDuration(process.estimatedDuration) }}</div>
            </div>
          </div>
        </div>

        <div v-else class="text-center py-8 text-muted-foreground">
          暂无流程步骤
        </div>

        <DialogFooter>
          <Button variant="outline" @click="previewVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.pms-service-process {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}
</style>
