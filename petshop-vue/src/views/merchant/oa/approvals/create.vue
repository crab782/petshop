<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2, Upload, FileText } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { CreateApprovalData, Staff } from '@/api/oa'
import { createApproval, getStaffList } from '@/api/oa'

const router = useRouter()
const submitting = ref(false)

const formData = reactive<CreateApprovalData>({
  type: '',
  name: '',
  reason: '',
  attachments: [],
  nodes: []
})

const typeOptions = [
  { value: 'leave', label: '请假审批' },
  { value: 'expense', label: '费用报销' },
  { value: 'purchase', label: '采购申请' },
  { value: 'contract', label: '合同审批' },
  { value: 'other', label: '其他' }
]

const staffList = ref<Staff[]>([])
const attachmentFiles = ref<File[]>([])

const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

const addNode = () => {
  formData.nodes.push({ approverId: 0 })
}

const removeNode = (index: number) => {
  formData.nodes.splice(index, 1)
}

const handleFileUpload = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files) {
    for (const file of Array.from(input.files)) {
      attachmentFiles.value.push(file)
      if (!formData.attachments) formData.attachments = []
      formData.attachments.push(file.name)
    }
    toast.success(`已添加 ${input.files.length} 个文件`)
  }
}

const removeAttachment = (index: number) => {
  if (formData.attachments) {
    formData.attachments.splice(index, 1)
    attachmentFiles.value.splice(index, 1)
  }
}

const submitForm = async () => {
  if (!formData.type || !formData.name || !formData.reason) {
    toast.error('请填写必填项')
    return
  }
  
  if (formData.nodes.length === 0) {
    toast.warning('请至少添加一个审批节点')
    return
  }
  
  submitting.value = true
  try {
    await createApproval(formData)
    toast.success('创建审批成功')
    router.push('/merchant/oa/approvals')
  } catch (error) {
    console.error('创建审批失败:', error)
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  getStaffListData()
})
</script>

<template>
  <div class="approval-create max-w-3xl mx-auto">
    <Card>
      <CardHeader>
        <div class="flex items-center gap-4">
          <Button variant="ghost" @click="goBack" class="flex items-center gap-2">
            <ArrowLeft class="w-4 h-4" />
            返回
          </Button>
          <h2 class="text-xl font-semibold flex-1">创建审批</h2>
        </div>
      </CardHeader>
      <CardContent>
        <div class="space-y-6 max-w-xl">
          <div class="space-y-2">
            <label class="text-sm font-medium">审批类型 <span class="text-red-500">*</span></label>
            <Select v-model="formData.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择审批类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in typeOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">审批名称 <span class="text-red-500">*</span></label>
            <input
              v-model="formData.name"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="请输入审批名称"
              maxlength="100"
            />
            <div class="text-xs text-muted-foreground text-right">{{ formData.name?.length || 0 }}/100</div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">申请原因 <span class="text-red-500">*</span></label>
            <textarea
              v-model="formData.reason"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[120px] focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="请输入申请原因"
              maxlength="1000"
            ></textarea>
            <div class="text-xs text-muted-foreground text-right">{{ formData.reason?.length || 0 }}/1000</div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">附件上传</label>
            <div class="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer" @click="$refs.fileInput?.click()">
              <Upload class="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
              <div class="text-sm text-muted-foreground">将文件拖到此处，或<em class="text-primary">点击上传</em></div>
              <div class="text-xs text-muted-foreground mt-1">只能上传 jpg/png/pdf 文件，且不超过 10MB</div>
              <input ref="fileInput" type="file" multiple accept=".jpg,.jpeg,.png,.pdf" class="hidden" @change="handleFileUpload" />
            </div>
            <div v-if="formData.attachments && formData.attachments.length > 0" class="space-y-2">
              <div v-for="(file, index) in formData.attachments" :key="index" class="flex items-center justify-between p-3 bg-muted rounded-md">
                <div class="flex items-center gap-2">
                  <FileText class="w-4 h-4 text-muted-foreground" />
                  <span class="text-sm">{{ file }}</span>
                </div>
                <Button variant="ghost" size="sm" @click="removeAttachment(index)" class="text-destructive">
                  <Trash2 class="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">审批节点配置</label>
            <div class="space-y-3">
              <div v-for="(node, index) in formData.nodes" :key="index" class="flex items-center gap-3 p-3 bg-muted rounded-md">
                <span class="text-sm font-medium w-16">节点 {{ index + 1 }}</span>
                <Select v-model="node.approverId">
                  <SelectTrigger class="flex-1">
                    <SelectValue placeholder="请选择审批人" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="staff in staffList" :key="staff.id" :value="staff.id">
                      {{ staff.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Button v-if="formData.nodes.length > 1" variant="ghost" size="sm" @click="removeNode(index)" class="text-destructive">
                  <Trash2 class="w-4 h-4" />
                </Button>
              </div>
              <Button variant="outline" @click="addNode" class="flex items-center gap-2">
                <Plus class="w-4 h-4" />
                添加节点
              </Button>
            </div>
          </div>

          <div class="flex gap-2 pt-4">
            <Button @click="submitForm" :loading="submitting">提交审批</Button>
            <Button variant="outline" @click="goBack">取消</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
