<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  getExceptionRules,
  createExceptionRule,
  updateExceptionRule,
  deleteExceptionRule,
  toggleExceptionRule,
  type ExceptionRule
} from '@/api/admin/exception-management'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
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
import { Plus, Pencil, Trash2, Loader2, Mail, MessageSquare, Bell } from 'lucide-vue-next'

const loading = ref(false)
const rules = ref<ExceptionRule[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('新增规则')
const editingRuleId = ref<number | null>(null)
const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  onConfirm: () => {}
})

const ruleForm = reactive<Partial<ExceptionRule>>({
  name: '',
  description: '',
  type: 'system',
  level: 'warning',
  module: '',
  errorCodePattern: '',
  keywords: [],
  threshold: 1,
  timeWindow: 60,
  autoAssign: false,
  assignedTo: undefined,
  notifyEmail: false,
  notifySms: false,
  notifyDingtalk: false,
  escalationLevel: 1,
  escalationThreshold: 5,
  escalationTime: 30,
  enabled: true,
  priority: 0
})

const exceptionTypeOptions = [
  { value: 'system', label: '系统异常' },
  { value: 'business', label: '业务异常' },
  { value: 'data', label: '数据异常' },
  { value: 'security', label: '安全异常' },
  { value: 'performance', label: '性能异常' },
  { value: 'other', label: '其他异常' }
]

const exceptionLevelOptions = [
  { value: 'critical', label: '严重' },
  { value: 'major', label: '主要' },
  { value: 'minor', label: '次要' },
  { value: 'warning', label: '警告' },
  { value: 'info', label: '提示' }
]

const fetchRules = async () => {
  loading.value = true
  try {
    rules.value = await getExceptionRules()
  } catch (error) {
    toast.error('获取规则列表失败')
    console.error('Error fetching rules:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  dialogTitle.value = '新增规则'
  editingRuleId.value = null
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: ExceptionRule) => {
  dialogTitle.value = '编辑规则'
  editingRuleId.value = row.id
  Object.assign(ruleForm, row)
  dialogVisible.value = true
}

const handleSave = async () => {
  if (!ruleForm.name) {
    toast.error('请输入规则名称')
    return
  }
  
  try {
    if (editingRuleId.value) {
      await updateExceptionRule(editingRuleId.value, ruleForm)
      toast.success('更新成功')
    } else {
      await createExceptionRule(ruleForm)
      toast.success('创建成功')
    }
    
    dialogVisible.value = false
    fetchRules()
  } catch (error) {
    toast.error('保存失败')
  }
}

const showConfirm = (title: string, message: string, onConfirm: () => void) => {
  confirmDialog.value = {
    visible: true,
    title,
    message,
    onConfirm
  }
}

const handleConfirm = () => {
  confirmDialog.value.onConfirm()
  confirmDialog.value.visible = false
}

const handleDelete = async (row: ExceptionRule) => {
  showConfirm(
    '删除确认',
    '确定要删除此规则吗？',
    async () => {
      try {
        await deleteExceptionRule(row.id)
        toast.success('删除成功')
        fetchRules()
      } catch (error) {
        toast.error('删除失败')
      }
    }
  )
}

const handleToggle = async (row: ExceptionRule) => {
  try {
    await toggleExceptionRule(row.id)
    toast.success('操作成功')
    fetchRules()
  } catch (error) {
    toast.error('操作失败')
  }
}

const resetForm = () => {
  Object.assign(ruleForm, {
    name: '',
    description: '',
    type: 'system',
    level: 'warning',
    module: '',
    errorCodePattern: '',
    keywords: [],
    threshold: 1,
    timeWindow: 60,
    autoAssign: false,
    assignedTo: undefined,
    notifyEmail: false,
    notifySms: false,
    notifyDingtalk: false,
    escalationLevel: 1,
    escalationThreshold: 5,
    escalationTime: 30,
    enabled: true,
    priority: 0
  })
}

onMounted(() => {
  fetchRules()
})
</script>

<template>
  <div class="exception-rules-page space-y-6">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle class="text-lg">异常规则配置</CardTitle>
          <Button @click="handleAdd">
            <Plus class="h-4 w-4 mr-2" />
            新增规则
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="rounded-md border">
          <div class="relative">
            <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
              <div class="flex items-center gap-2">
                <Loader2 class="h-4 w-4 animate-spin" />
                <span class="text-sm text-muted-foreground">加载中...</span>
              </div>
            </div>
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[150px]">规则名称</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">类型</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">级别</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[120px]">模块</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">阈值</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">时间窗口 (秒)</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[150px]">通知方式</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">状态</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">优先级</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[220px]">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in rules"
                  :key="row.id"
                  class="border-b transition-colors hover:bg-muted/50"
                >
                  <td class="p-4">{{ row.id }}</td>
                  <td class="p-4 font-medium">{{ row.name }}</td>
                  <td class="p-4">
                    {{ exceptionTypeOptions.find((opt) => opt.value === row.type)?.label }}
                  </td>
                  <td class="p-4">
                    {{ exceptionLevelOptions.find((opt) => opt.value === row.level)?.label }}
                  </td>
                  <td class="p-4 text-muted-foreground">{{ row.module || '-' }}</td>
                  <td class="p-4">{{ row.threshold }}</td>
                  <td class="p-4">{{ row.timeWindow }}</td>
                  <td class="p-4">
                    <div class="flex flex-wrap gap-1">
                      <Badge v-if="row.notifyEmail" variant="outline" class="text-xs">邮件</Badge>
                      <Badge v-if="row.notifySms" variant="outline" class="text-xs">短信</Badge>
                      <Badge v-if="row.notifyDingtalk" variant="outline" class="text-xs">钉钉</Badge>
                    </div>
                  </td>
                  <td class="p-4">
                    <Badge
                      :variant="row.enabled ? 'default' : 'secondary'"
                      :class="row.enabled ? 'bg-green-100 text-green-800 hover:bg-green-100' : ''"
                    >
                      {{ row.enabled ? '启用' : '禁用' }}
                    </Badge>
                  </td>
                  <td class="p-4">{{ row.priority }}</td>
                  <td class="p-4">
                    <div class="flex items-center gap-2">
                      <Button variant="outline" size="sm" @click="handleEdit(row)">
                        <Pencil class="h-4 w-4 mr-1" />
                        编辑
                      </Button>
                      <Switch
                        :checked="row.enabled"
                        @update:checked="handleToggle(row)"
                      />
                      <Button variant="destructive" size="sm" @click="handleDelete(row)">
                        <Trash2 class="h-4 w-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </td>
                </tr>
                <tr v-if="rules.length === 0 && !loading">
                  <td colspan="11" class="p-8 text-center text-muted-foreground">
                    暂无数据
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="grid grid-cols-2 gap-4 py-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">规则名称 <span class="text-red-500">*</span></label>
            <Input v-model="ruleForm.name" placeholder="请输入规则名称" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">优先级 <span class="text-red-500">*</span></label>
            <Input v-model.number="ruleForm.priority" type="number" :min="0" :max="100" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">异常类型 <span class="text-red-500">*</span></label>
            <Select v-model="ruleForm.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择异常类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in exceptionTypeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">异常级别 <span class="text-red-500">*</span></label>
            <Select v-model="ruleForm.level">
              <SelectTrigger>
                <SelectValue placeholder="请选择异常级别" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in exceptionLevelOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="col-span-2 space-y-2">
            <label class="text-sm font-medium">规则描述</label>
            <textarea
              v-model="ruleForm.description"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入规则描述"
              :rows="3"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">模块</label>
            <Input v-model="ruleForm.module" placeholder="匹配模块，留空匹配所有" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">错误码模式</label>
            <Input v-model="ruleForm.errorCodePattern" placeholder="错误码正则表达式" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">触发阈值</label>
            <Input v-model.number="ruleForm.threshold" type="number" :min="1" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">时间窗口 (秒)</label>
            <Input v-model.number="ruleForm.timeWindow" type="number" :min="1" />
          </div>
          <div class="col-span-2 space-y-2">
            <label class="text-sm font-medium">自动分配</label>
            <div class="flex items-center gap-3">
              <Switch v-model:checked="ruleForm.autoAssign" />
              <span class="text-sm text-muted-foreground">启用后自动分配给指定处理人</span>
            </div>
          </div>
          <div class="col-span-2 space-y-2">
            <label class="text-sm font-medium">通知方式</label>
            <div class="flex items-center gap-6">
              <label class="flex items-center gap-2 cursor-pointer">
                <Checkbox v-model:checked="ruleForm.notifyEmail" />
                <Mail class="h-4 w-4" />
                <span class="text-sm">邮件通知</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <Checkbox v-model:checked="ruleForm.notifySms" />
                <MessageSquare class="h-4 w-4" />
                <span class="text-sm">短信通知</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <Checkbox v-model:checked="ruleForm.notifyDingtalk" />
                <Bell class="h-4 w-4" />
                <span class="text-sm">钉钉通知</span>
              </label>
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">升级级别</label>
            <Input v-model.number="ruleForm.escalationLevel" type="number" :min="1" :max="5" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">升级阈值</label>
            <Input v-model.number="ruleForm.escalationThreshold" type="number" :min="1" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSave">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="confirmDialog.visible">
      <DialogContent class="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{{ confirmDialog.title }}</DialogTitle>
          <DialogDescription>{{ confirmDialog.message }}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialog.visible = false">
            取消
          </Button>
          <Button variant="destructive" @click="handleConfirm">
            确定
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
