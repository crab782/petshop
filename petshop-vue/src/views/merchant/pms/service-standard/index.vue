<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Plus } from 'lucide-vue-next'
import {
  updateServiceStandard,
  getServiceItemDetail,
  type PmsServiceStandard,
  type ServiceStandardUpdateRequest,
  type PmsServiceItem
} from '@/api/pms/serviceItem'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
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

const route = useRoute()
const router = useRouter()

const serviceItemId = ref<number>(0)
const standard = ref<PmsServiceStandard | null>(null)
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('编辑服务标准')

const formData = ref<ServiceStandardUpdateRequest>({
  standardName: '',
  standardType: 'quality',
  standardContent: '',
  status: 1
})

const serviceItem = ref<PmsServiceItem | null>(null)

const standardTypes = [
  { value: 'quality', label: '质量标准' },
  { value: 'hygiene', label: '卫生标准' },
  { value: 'safety', label: '安全标准' },
  { value: 'service', label: '服务标准' },
  { value: 'technical', label: '技术标准' },
  { value: 'other', label: '其他标准' }
]

const fetchStandard = async () => {
  if (!serviceItemId.value) return

  loading.value = true
  try {
    standard.value = null
  } catch (error) {
    toast.error('获取服务标准失败')
    console.error('获取服务标准失败:', error)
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

const handleEdit = () => {
  if (standard.value) {
    formData.value = {
      standardName: standard.value.standardName,
      standardType: standard.value.standardType,
      standardContent: standard.value.standardContent,
      status: standard.value.status
    }
  } else {
    formData.value = {
      standardName: '',
      standardType: 'quality',
      standardContent: '',
      status: 1
    }
  }
  dialogTitle.value = standard.value ? '编辑服务标准' : '添加服务标准'
  dialogVisible.value = true
}

const handleSave = async () => {
  if (!formData.value.standardName) {
    toast.error('请输入标准名称')
    return
  }
  if (!formData.value.standardContent) {
    toast.error('请输入标准要求')
    return
  }

  loading.value = true
  try {
    await updateServiceStandard(serviceItemId.value, formData.value)
    toast.success('服务标准保存成功')
    dialogVisible.value = false
    fetchStandard()
  } catch (error) {
    toast.error('保存服务标准失败')
    console.error('保存服务标准失败:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const getStandardTypeLabel = (type: string) => {
  return standardTypes.find(t => t.value === type)?.label || type
}

onMounted(() => {
  loadServiceItem()
  fetchStandard()
})
</script>

<template>
  <div class="pms-service-standard">
    <div class="page-header">
      <h2 class="page-title">服务标准管理</h2>
      <div class="header-actions">
        <Button variant="outline" @click="handleBack">
          <ArrowLeft class="w-4 h-4 mr-1" />
          返回
        </Button>
        <Button @click="handleEdit">
          <Plus class="w-4 h-4 mr-1" />
          {{ standard ? '编辑标准' : '添加标准' }}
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
          <span class="font-medium">{{ serviceItem.duration }}分钟</span>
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

    <div class="standard-card p-4 rounded-lg border bg-card">
      <div class="card-header flex justify-between items-center mb-4">
        <span class="text-base font-semibold">质量标准</span>
      </div>

      <div v-if="loading" class="flex justify-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>

      <div v-else-if="standard" class="standard-content">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div class="p-3 rounded-lg bg-gray-50/50">
            <span class="text-muted-foreground">标准名称：</span>
            <span class="font-medium">{{ standard.standardName }}</span>
          </div>
          <div class="p-3 rounded-lg bg-gray-50/50">
            <span class="text-muted-foreground">标准类型：</span>
            <Badge variant="outline">{{ getStandardTypeLabel(standard.standardType) }}</Badge>
          </div>
          <div class="p-3 rounded-lg bg-gray-50/50 md:col-span-2">
            <span class="text-muted-foreground">标准要求：</span>
            <p class="mt-1 whitespace-pre-wrap">{{ standard.standardContent }}</p>
          </div>
          <div class="p-3 rounded-lg bg-gray-50/50">
            <span class="text-muted-foreground">状态：</span>
            <Badge :variant="standard.status === 1 ? 'success' : 'secondary'">
              {{ standard.status === 1 ? '启用' : '禁用' }}
            </Badge>
          </div>
          <div class="p-3 rounded-lg bg-gray-50/50">
            <span class="text-muted-foreground">更新时间：</span>
            <span>{{ standard.updatedAt ? new Date(standard.updatedAt).toLocaleString('zh-CN') : '-' }}</span>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-12 text-muted-foreground">
        暂无服务标准，请点击「添加标准」添加
      </div>
    </div>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
          <DialogDescription>
            请填写服务标准的详细信息
          </DialogDescription>
        </DialogHeader>

        <div class="grid gap-4 py-4">
          <div class="grid gap-2">
            <Label for="standardName">标准名称</Label>
            <Input
              id="standardName"
              v-model="formData.standardName"
              placeholder="请输入标准名称"
              maxlength="100"
            />
          </div>

          <div class="grid gap-2">
            <Label>标准类型</Label>
            <div class="flex flex-wrap gap-4">
              <label
                v-for="type in standardTypes"
                :key="type.value"
                class="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="radio"
                  :value="type.value"
                  v-model="formData.standardType"
                  class="h-4 w-4"
                />
                <span class="text-sm">{{ type.label }}</span>
              </label>
            </div>
          </div>

          <div class="grid gap-2">
            <Label for="standardContent">标准要求</Label>
            <textarea
              id="standardContent"
              v-model="formData.standardContent"
              placeholder="请输入标准要求的详细内容"
              maxlength="2000"
              rows="6"
              class="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            ></textarea>
          </div>

          <div class="flex items-center justify-between">
            <Label for="status">启用状态</Label>
            <div class="flex items-center gap-2">
              <Switch
                :checked="formData.status === 1"
                @update:checked="formData.status = $event ? 1 : 0"
              />
              <span class="text-sm text-muted-foreground">
                {{ formData.status === 1 ? '启用' : '禁用' }}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button :disabled="loading" @click="handleSave">保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.pms-service-standard {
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
