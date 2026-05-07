﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Bell, Plus, Edit, Trash2, Check, Close, Search, RefreshCw } from 'lucide-vue-next'
import {
  getWarningConfigList,
  createWarningConfig,
  updateWarningConfig,
  deleteWarningConfig,
  toggleWarningConfigStatus,
  type WarningConfig
} from '@/api/risk/warning-management'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const queryForm = reactive({
  keyword: '',
  warningType: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<WarningConfig[]>([])
const loading = ref(false)

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const form = reactive({
  id: undefined as number | undefined,
  name: '',
  warningType: '',
  warningLevel: 'medium',
  description: '',
  threshold: 0,
  checkFrequency: 'daily',
  notifyMethods: [] as string[],
  notifyTargets: [] as string[],
  status: 'active'
})

const rules = {
  name: [{ required: true, message: '请输入预警名称', trigger: 'blur' }],
  warningType: [{ required: true, message: '请选择预警类型', trigger: 'change' }],
  warningLevel: [{ required: true, message: '请选择预警级别', trigger: 'change' }],
  threshold: [{ required: true, message: '请输入阈值', trigger: 'blur' }],
  checkFrequency: [{ required: true, message: '请选择检测频率', trigger: 'change' }]
}

const warningTypeOptions = [
  { label: '交易预警', value: 'transaction' },
  { label: '内容预警', value: 'content' },
  { label: '资质预警', value: 'qualification' },
  { label: '数据预警', value: 'data' },
  { label: '安全预警', value: 'security' },
  { label: '用户预警', value: 'user' },
  { label: '商家预警', value: 'merchant' },
  { label: '系统预警', value: 'system' }
]

const warningLevelOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '严重', value: 'critical' }
]

const checkFrequencyOptions = [
  { label: '实时', value: 'realtime' },
  { label: '每小时', value: 'hourly' },
  { label: '每天', value: 'daily' },
  { label: '每周', value: 'weekly' },
  { label: '每月', value: 'monthly' }
]

const notifyMethodOptions = [
  { label: '站内信', value: 'system' },
  { label: '邮件', value: 'email' },
  { label: '短信', value: 'sms' },
  { label: '微信', value: 'wechat' }
]

const notifyTargetOptions = [
  { label: '平台管理员', value: 'admin' },
  { label: '风控人员', value: 'risk_controller' },
  { label: '客服人员', value: 'customer_service' },
  { label: '商家', value: 'merchant' }
]

const getWarningTypeText = (type: string) => {
  const option = warningTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getWarningLevelText = (level: string) => {
  const option = warningLevelOptions.find(item => item.value === level)
  return option?.label || level
}

const getWarningLevelTag = (level: string) => {
  const tagMap: Record<string, string> = {
    low: 'secondary',
    medium: 'outline',
    high: 'destructive',
    critical: 'destructive'
  }
  return tagMap[level] || 'default'
}

const getCheckFrequencyText = (frequency: string) => {
  const option = checkFrequencyOptions.find(item => item.value === frequency)
  return option?.label || frequency
}

const getStatusText = (status: string) => {
  return status === 'active' ? '启用' : '禁用'
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: queryForm.keyword,
      warningType: queryForm.warningType,
      status: queryForm.status
    }
    const res = await getWarningConfigList(params as any)
    tableData.value = res as any
    pagination.total = tableData.value.length
  } catch (error) {
    toast.error('获取配置列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  queryForm.keyword = ''
  queryForm.warningType = ''
  queryForm.status = ''
  handleSearch()
}

const handleAdd = () => {
  dialogTitle.value = '新增预警配置'
  form.id = undefined
  form.name = ''
  form.warningType = ''
  form.warningLevel = 'medium'
  form.description = ''
  form.threshold = 0
  form.checkFrequency = 'daily'
  form.notifyMethods = []
  form.notifyTargets = []
  form.status = 'active'
  dialogVisible.value = true
}

const handleEdit = (row: WarningConfig) => {
  dialogTitle.value = '编辑预警配置'
  form.id = row.id
  form.name = row.name
  form.warningType = row.warningType
  form.warningLevel = row.warningLevel
  form.description = row.description || ''
  form.threshold = row.threshold
  form.checkFrequency = row.checkFrequency
  form.notifyMethods = row.notifyMethods ? row.notifyMethods.split(',') : []
  form.notifyTargets = row.notifyTargets ? row.notifyTargets.split(',') : []
  form.status = row.status
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!form.name) {
    toast.warning('请输入预警名称')
    return
  }
  if (!form.warningType) {
    toast.warning('请选择预警类型')
    return
  }
  if (!form.warningLevel) {
    toast.warning('请选择预警级别')
    return
  }
  if (!form.threshold) {
    toast.warning('请输入阈值')
    return
  }
  if (!form.checkFrequency) {
    toast.warning('请选择检测频率')
    return
  }

  formLoading.value = true
  try {
    const data = {
      ...form,
      notifyMethods: form.notifyMethods.join(','),
      notifyTargets: form.notifyTargets.join(',')
    }
    if (form.id) {
      await updateWarningConfig(form.id, data as any)
      toast.success('更新成功')
    } else {
      await createWarningConfig(data as any)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleDelete = async (row: WarningConfig) => {
  if (confirm('确定要删除该预警配置吗？')) {
    try {
      await deleteWarningConfig(row.id)
      toast.success('删除成功')
      fetchData()
    } catch (error) {
      toast.error('删除失败')
    }
  }
}

const handleToggleStatus = async (row: WarningConfig) => {
  try {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    await toggleWarningConfigStatus(row.id, newStatus)
    toast.success('状态更新成功')
    fetchData()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const toggleNotifyMethod = (method: string) => {
  const index = form.notifyMethods.indexOf(method)
  if (index > -1) {
    form.notifyMethods.splice(index, 1)
  } else {
    form.notifyMethods.push(method)
  }
}

const toggleNotifyTarget = (target: string) => {
  const index = form.notifyTargets.indexOf(target)
  if (index > -1) {
    form.notifyTargets.splice(index, 1)
  } else {
    form.notifyTargets.push(target)
  }
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="p-5 space-y-5">
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Bell class="w-5 h-5" />
          预警配置管理
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">预警名称</label>
            <Input
              v-model="queryForm.keyword"
              placeholder="请输入预警名称"
              class="w-48"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">预警类型</label>
            <Select v-model="queryForm.warningType" @update:model-value="handleSearch">
              <SelectTrigger class="w-36">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in warningTypeOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">状态</label>
            <Select v-model="queryForm.status" @update:model-value="handleSearch">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">启用</SelectItem>
                <SelectItem value="inactive">禁用</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-2" />
              重置
            </Button>
          </div>
        </div>

        <div class="mb-4">
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            新增配置
          </Button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="bg-muted/50 border-b">
                <th class="p-3 text-left font-medium">预警名称</th>
                <th class="p-3 text-left font-medium w-28">预警类型</th>
                <th class="p-3 text-left font-medium w-24">预警级别</th>
                <th class="p-3 text-center font-medium w-24">阈值</th>
                <th class="p-3 text-left font-medium w-28">检测频率</th>
                <th class="p-3 text-left font-medium w-24">状态</th>
                <th class="p-3 text-left font-medium w-36">创建时间</th>
                <th class="p-3 text-left font-medium w-52">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in tableData"
                :key="row.id"
                class="border-b hover:bg-muted/50 transition-colors"
              >
                <td class="p-3">
                  <div class="font-medium">{{ row.name }}</div>
                  <div class="text-sm text-muted-foreground">{{ row.description }}</div>
                </td>
                <td class="p-3">
                  <Badge variant="outline">{{ getWarningTypeText(row.warningType) }}</Badge>
                </td>
                <td class="p-3">
                  <Badge :variant="getWarningLevelTag(row.warningLevel)">
                    {{ getWarningLevelText(row.warningLevel) }}
                  </Badge>
                </td>
                <td class="p-3 text-center">{{ row.threshold }}</td>
                <td class="p-3">{{ getCheckFrequencyText(row.checkFrequency) }}</td>
                <td class="p-3">
                  <Switch
                    :checked="row.status === 'active'"
                    @update:checked="handleToggleStatus(row)"
                  />
                </td>
                <td class="p-3">{{ row.createTime }}</td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button variant="link" size="sm" @click="handleEdit(row)">
                      <Edit class="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                    <Button variant="link" size="sm" class="text-destructive" @click="handleDelete(row)">
                      <Trash2 class="w-4 h-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between p-4 border-t">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === 1"
              @click="pagination.page--; fetchData()"
            >
              上一页
            </Button>
            <span class="text-sm">第 {{ pagination.page }} 页</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="tableData.length < pagination.pageSize"
              @click="pagination.page++; fetchData()"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium">预警名称 <span class="text-destructive">*</span></label>
              <Input v-model="form.name" placeholder="请输入预警名称" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">预警类型 <span class="text-destructive">*</span></label>
              <Select v-model="form.warningType">
                <SelectTrigger>
                  <SelectValue placeholder="请选择预警类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="item in warningTypeOptions"
                    :key="item.value"
                    :value="item.value"
                  >
                    {{ item.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">预警级别 <span class="text-destructive">*</span></label>
              <Select v-model="form.warningLevel">
                <SelectTrigger>
                  <SelectValue placeholder="请选择预警级别" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="item in warningLevelOptions"
                    :key="item.value"
                    :value="item.value"
                  >
                    {{ item.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">阈值 <span class="text-destructive">*</span></label>
              <Input v-model.number="form.threshold" type="number" placeholder="请输入阈值" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">检测频率 <span class="text-destructive">*</span></label>
              <Select v-model="form.checkFrequency">
                <SelectTrigger>
                  <SelectValue placeholder="请选择检测频率" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="item in checkFrequencyOptions"
                    :key="item.value"
                    :value="item.value"
                  >
                    {{ item.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">状态</label>
              <Select v-model="form.status">
                <SelectTrigger>
                  <SelectValue placeholder="请选择状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">启用</SelectItem>
                  <SelectItem value="inactive">禁用</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">描述</label>
            <textarea
              v-model="form.description"
              class="w-full h-20 p-2 border rounded-md resize-none"
              placeholder="请输入描述"
            ></textarea>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">通知方式</label>
            <div class="flex flex-wrap gap-2">
              <Button
                v-for="item in notifyMethodOptions"
                :key="item.value"
                :variant="form.notifyMethods.includes(item.value) ? 'default' : 'outline'"
                size="sm"
                @click="toggleNotifyMethod(item.value)"
              >
                <Check v-if="form.notifyMethods.includes(item.value)" class="w-4 h-4 mr-1" />
                {{ item.label }}
              </Button>
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">通知对象</label>
            <div class="flex flex-wrap gap-2">
              <Button
                v-for="item in notifyTargetOptions"
                :key="item.value"
                :variant="form.notifyTargets.includes(item.value) ? 'default' : 'outline'"
                size="sm"
                @click="toggleNotifyTarget(item.value)"
              >
                <Check v-if="form.notifyTargets.includes(item.value)" class="w-4 h-4 mr-1" />
                {{ item.label }}
              </Button>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button :loading="formLoading" @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
