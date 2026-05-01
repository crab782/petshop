<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>消息模板管理</CardTitle>
          <Button @click="handleCreate">
            <Plus class="w-4 h-4 mr-1" />
            新建模板
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">模板名称</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">模板编码</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标题模板</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">发送渠道</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">版本</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="loading">
                <td colspan="8" class="px-6 py-4 text-center text-gray-500">加载中...</td>
              </tr>
              <tr v-else-if="templates.length === 0">
                <td colspan="8" class="px-6 py-4 text-center text-gray-500">暂无数据</td>
              </tr>
              <tr v-for="row in templates" :key="row.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.name }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.code }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge :variant="getTypeBadgeVariant(row.type)">{{ getTypeName(row.type) }}</Badge>
                </td>
                <td class="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{{ row.title }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex gap-1 flex-wrap">
                    <Badge v-for="channel in parseChannels(row.channels)" :key="channel" variant="outline">
                      {{ getChannelName(channel) }}
                    </Badge>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge :variant="row.status === 'active' ? 'default' : 'secondary'">
                    {{ row.status === 'active' ? '启用' : '禁用' }}
                  </Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.version }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <Button variant="link" size="sm" @click="handleEdit(row)">编辑</Button>
                  <Button variant="link" size="sm" class="text-green-600" @click="handlePreview(row)">预览</Button>
                  <Button variant="link" size="sm" class="text-yellow-600" @click="handleVersions(row)">版本</Button>
                  <Button
                    variant="link"
                    size="sm"
                    :class="row.status === 'active' ? 'text-red-600' : 'text-green-600'"
                    @click="handleToggleStatus(row)"
                  >
                    {{ row.status === 'active' ? '禁用' : '启用' }}
                  </Button>
                  <Button variant="link" size="sm" class="text-red-600" @click="handleDelete(row)">删除</Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="editVisible" @update:open="editVisible = $event">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{{ editForm.id ? '编辑模板' : '新建模板' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label>模板名称 <span class="text-red-500">*</span></Label>
              <Input v-model="editForm.name" placeholder="请输入模板名称" class="mt-1" />
            </div>
            <div>
              <Label>模板编码 <span class="text-red-500">*</span></Label>
              <Input v-model="editForm.code" placeholder="请输入模板编码" :disabled="!!editForm.id" class="mt-1" />
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label>模板类型 <span class="text-red-500">*</span></Label>
              <Select v-model="editForm.type">
                <SelectTrigger class="mt-1">
                  <SelectValue placeholder="请选择类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="system">系统消息</SelectItem>
                  <SelectItem value="order">订单消息</SelectItem>
                  <SelectItem value="payment">支付消息</SelectItem>
                  <SelectItem value="appointment">预约消息</SelectItem>
                  <SelectItem value="promotion">促销消息</SelectItem>
                  <SelectItem value="reminder">提醒消息</SelectItem>
                  <SelectItem value="marketing">营销消息</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>发送渠道 <span class="text-red-500">*</span></Label>
              <Select v-model="editForm.channelList" multiple>
                <SelectTrigger class="mt-1">
                  <SelectValue placeholder="请选择渠道" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_app">站内信</SelectItem>
                  <SelectItem value="email">邮件</SelectItem>
                  <SelectItem value="sms">短信</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>标题模板 <span class="text-red-500">*</span></Label>
            <Input v-model="editForm.title" placeholder="请输入标题模板，支持变量如 {userName}" class="mt-1" />
          </div>

          <div>
            <Label>内容模板 <span class="text-red-500">*</span></Label>
            <textarea
              v-model="editForm.content"
              rows="5"
              placeholder="请输入内容模板，支持变量如 {orderNo}、{amount}"
              class="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
          </div>

          <div>
            <Label>变量说明</Label>
            <Input v-model="editForm.variables" placeholder='JSON格式，如 {"userName": "用户名"}' class="mt-1" />
          </div>

          <div>
            <Label>描述</Label>
            <textarea
              v-model="editForm.description"
              rows="2"
              placeholder="模板描述"
              class="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="editVisible = false">取消</Button>
          <Button :disabled="saving" @click="handleSave">{{ saving ? '保存中...' : '保存' }}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="previewVisible" @update:open="previewVisible = $event">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>模板预览</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div>
            <Label>变量值</Label>
            <div v-for="(value, key) in previewForm.variables" :key="key" class="mt-2">
              <div class="flex items-center">
                <span class="w-24 text-sm text-gray-500">{{ key }}</span>
                <Input v-model="previewForm.variables[key]" :placeholder="`请输入 ${key}`" class="flex-1" />
              </div>
            </div>
          </div>
          <Button @click="doPreview">预览</Button>
          
          <div class="border-t pt-4">
            <h4 class="font-medium mb-3">预览结果</h4>
            <div class="border rounded-lg p-4 space-y-2">
              <div>
                <span class="text-sm text-gray-500">标题：</span>
                <span class="font-medium">{{ previewResult.title }}</span>
              </div>
              <div>
                <span class="text-sm text-gray-500">内容：</span>
                <div class="whitespace-pre-wrap mt-1">{{ previewResult.content }}</div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog :open="versionsVisible" @update:open="versionsVisible = $event">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>版本历史</DialogTitle>
        </DialogHeader>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">版本号</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">模板名称</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标题模板</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="versionsLoading">
                <td colspan="6" class="px-6 py-4 text-center text-gray-500">加载中...</td>
              </tr>
              <tr v-for="row in versions" :key="row.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.version }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.name }}</td>
                <td class="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{{ row.title }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge :variant="row.status === 'active' ? 'default' : 'secondary'">
                    {{ row.status === 'active' ? '启用' : '禁用' }}
                  </Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(row.createdAt) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <Button variant="link" size="sm" @click="handleViewVersion(row)">查看</Button>
                  <Button
                    v-if="row.status !== 'active'"
                    variant="link"
                    size="sm"
                    class="text-green-600"
                    @click="handleActivateVersion(row)"
                  >
                    启用
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog :open="confirmDialogVisible" @update:open="confirmDialogVisible = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>提示</DialogTitle>
        </DialogHeader>
        <p class="text-gray-600">确定删除该模板吗？</p>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialogVisible = false">取消</Button>
          <Button variant="destructive" @click="confirmDelete">删除</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import templateApi, { type MessageTemplate, type CreateTemplateRequest } from '@/api/admin/message-template'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/composables/useToast'
import { Plus } from 'lucide-vue-next'

const toast = useToast()

const loading = ref(false)
const saving = ref(false)
const templates = ref<MessageTemplate[]>([])
const editVisible = ref(false)
const previewVisible = ref(false)
const versionsVisible = ref(false)
const versionsLoading = ref(false)
const versions = ref<MessageTemplate[]>([])
const confirmDialogVisible = ref(false)
const deleteTarget = ref<MessageTemplate | null>(null)

const editForm = reactive<CreateTemplateRequest & { id?: number; channelList: string[] }>({
  name: '',
  code: '',
  type: '',
  channels: [],
  channelList: [],
  title: '',
  content: '',
  variables: '',
  description: ''
})

const previewForm = reactive({
  templateId: 0,
  variables: {} as Record<string, string>
})

const previewResult = reactive({
  title: '',
  content: ''
})

const loadTemplates = async () => {
  loading.value = true
  try {
    const { data } = await templateApi.getTemplates()
    templates.value = data
  } catch (error) {
    toast.error('加载模板列表失败')
  } finally {
    loading.value = false
  }
}

const handleCreate = () => {
  Object.assign(editForm, {
    id: undefined,
    name: '',
    code: '',
    type: '',
    channels: [],
    channelList: [],
    title: '',
    content: '',
    variables: '',
    description: ''
  })
  editVisible.value = true
}

const handleEdit = (row: MessageTemplate) => {
  Object.assign(editForm, {
    id: row.id,
    name: row.name,
    code: row.code,
    type: row.type,
    channels: row.channels,
    channelList: parseChannels(row.channels),
    title: row.title,
    content: row.content,
    variables: row.variables,
    description: row.description
  })
  editVisible.value = true
}

const handleSave = async () => {
  if (!editForm.name || !editForm.code || !editForm.type || !editForm.title || !editForm.content) {
    toast.warning('请填写必填项')
    return
  }
  
  saving.value = true
  try {
    const data: CreateTemplateRequest = {
      name: editForm.name,
      code: editForm.code,
      type: editForm.type,
      channels: editForm.channelList,
      title: editForm.title,
      content: editForm.content,
      variables: editForm.variables,
      description: editForm.description
    }

    if (editForm.id) {
      await templateApi.updateTemplate(editForm.id, data)
      toast.success('更新成功')
    } else {
      await templateApi.createTemplate(data, 1)
      toast.success('创建成功')
    }
    
    editVisible.value = false
    loadTemplates()
  } catch (error) {
    toast.error('保存失败')
  } finally {
    saving.value = false
  }
}

const handleDelete = (row: MessageTemplate) => {
  deleteTarget.value = row
  confirmDialogVisible.value = true
}

const confirmDelete = async () => {
  if (!deleteTarget.value) return
  try {
    await templateApi.deleteTemplate(deleteTarget.value.id!)
    toast.success('删除成功')
    confirmDialogVisible.value = false
    loadTemplates()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleStatus = async (row: MessageTemplate) => {
  const newStatus = row.status === 'active' ? 'inactive' : 'active'
  try {
    await templateApi.toggleStatus(row.id!, newStatus)
    toast.success('状态更新成功')
    loadTemplates()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const handlePreview = async (row: MessageTemplate) => {
  previewForm.templateId = row.id!
  
  const variables: Record<string, string> = {}
  const varMatches = [...row.content.matchAll(/\{(\w+)\}/g), ...row.title.matchAll(/\{(\w+)\}/g)]
  const uniqueVars = [...new Set(varMatches.map(m => m[1]))]
  uniqueVars.forEach(v => {
    variables[v] = ''
  })
  previewForm.variables = variables
  
  previewResult.title = row.title
  previewResult.content = row.content
  previewVisible.value = true
}

const doPreview = async () => {
  try {
    const { data } = await templateApi.previewTemplate(previewForm.templateId, previewForm.variables)
    previewResult.content = data
    
    const template = templates.value.find(t => t.id === previewForm.templateId)
    if (template) {
      previewResult.title = template.title
      Object.entries(previewForm.variables).forEach(([key, value]) => {
        previewResult.title = previewResult.title.replace(new RegExp(`\\{${key}\\}`, 'g'), value)
      })
    }
  } catch (error) {
    toast.error('预览失败')
  }
}

const handleVersions = async (row: MessageTemplate) => {
  versionsVisible.value = true
  versionsLoading.value = true
  try {
    const { data } = await templateApi.getTemplateVersions(row.code)
    versions.value = data
  } catch (error) {
    toast.error('加载版本历史失败')
  } finally {
    versionsLoading.value = false
  }
}

const handleViewVersion = (row: MessageTemplate) => {
  handleEdit(row)
  versionsVisible.value = false
}

const handleActivateVersion = async (row: MessageTemplate) => {
  try {
    await templateApi.toggleStatus(row.id!, 'active')
    toast.success('版本已启用')
    handleVersions(templates.value.find(t => t.code === row.code)!)
  } catch (error) {
    toast.error('启用失败')
  }
}

const parseChannels = (channels?: string) => {
  if (!channels) return []
  try {
    return JSON.parse(channels)
  } catch {
    return channels.split(',')
  }
}

const getTypeName = (type?: string) => {
  const typeMap: Record<string, string> = {
    system: '系统消息',
    order: '订单消息',
    payment: '支付消息',
    appointment: '预约消息',
    promotion: '促销消息',
    reminder: '提醒消息',
    marketing: '营销消息'
  }
  return typeMap[type || ''] || type
}

const getTypeBadgeVariant = (type?: string) => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    system: 'secondary',
    order: 'default',
    payment: 'default',
    appointment: 'outline',
    promotion: 'destructive',
    reminder: 'outline'
  }
  return variantMap[type || ''] || 'secondary'
}

const getChannelName = (channel: string) => {
  const channelMap: Record<string, string> = {
    in_app: '站内信',
    email: '邮件',
    sms: '短信'
  }
  return channelMap[channel] || channel
}

const formatDate = (date?: string) => {
  if (!date) return ''
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  loadTemplates()
})
</script>
