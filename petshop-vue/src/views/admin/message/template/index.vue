<template>
  <div class="template-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>消息模板管理</span>
          <el-button type="primary" @click="handleCreate">
            <el-icon><Plus /></el-icon>新建模板
          </el-button>
        </div>
      </template>

      <el-table :data="templates" v-loading="loading" style="width: 100%">
        <el-table-column prop="name" label="模板名称" min-width="150" />
        <el-table-column prop="code" label="模板编码" width="150" />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)" size="small">
              {{ getTypeName(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题模板" min-width="200" />
        <el-table-column label="发送渠道" width="150">
          <template #default="{ row }">
            <el-tag v-for="channel in parseChannels(row.channels)" :key="channel" size="small" style="margin-right: 4px">
              {{ getChannelName(channel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'" size="small">
              {{ row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="version" label="版本" width="80" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" text size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="success" text size="small" @click="handlePreview(row)">预览</el-button>
            <el-button type="warning" text size="small" @click="handleVersions(row)">版本</el-button>
            <el-button 
              :type="row.status === 'active' ? 'danger' : 'success'" 
              text 
              size="small" 
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 'active' ? '禁用' : '启用' }}
            </el-button>
            <el-button type="danger" text size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="editVisible" :title="editForm.id ? '编辑模板' : '新建模板'" width="700px">
      <el-form :model="editForm" :rules="rules" ref="formRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="模板名称" prop="name">
              <el-input v-model="editForm.name" placeholder="请输入模板名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="模板编码" prop="code">
              <el-input v-model="editForm.code" placeholder="请输入模板编码" :disabled="!!editForm.id" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="模板类型" prop="type">
              <el-select v-model="editForm.type" placeholder="请选择类型" style="width: 100%">
                <el-option label="系统消息" value="system" />
                <el-option label="订单消息" value="order" />
                <el-option label="支付消息" value="payment" />
                <el-option label="预约消息" value="appointment" />
                <el-option label="促销消息" value="promotion" />
                <el-option label="提醒消息" value="reminder" />
                <el-option label="营销消息" value="marketing" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发送渠道" prop="channels">
              <el-select v-model="editForm.channelList" multiple placeholder="请选择渠道" style="width: 100%">
                <el-option label="站内信" value="in_app" />
                <el-option label="邮件" value="email" />
                <el-option label="短信" value="sms" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="标题模板" prop="title">
          <el-input v-model="editForm.title" placeholder="请输入标题模板，支持变量如 {userName}" />
        </el-form-item>

        <el-form-item label="内容模板" prop="content">
          <el-input 
            v-model="editForm.content" 
            type="textarea" 
            :rows="5" 
            placeholder="请输入内容模板，支持变量如 {orderNo}、{amount}" 
          />
        </el-form-item>

        <el-form-item label="变量说明">
          <el-input v-model="editForm.variables" placeholder="JSON格式，如 {&quot;userName&quot;: &quot;用户名&quot;}" />
        </el-form-item>

        <el-form-item label="描述">
          <el-input v-model="editForm.description" type="textarea" :rows="2" placeholder="模板描述" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="previewVisible" title="模板预览" width="600px">
      <el-form :model="previewForm" label-width="80px">
        <el-form-item label="变量值">
          <div v-for="(value, key) in previewForm.variables" :key="key" style="margin-bottom: 10px">
            <el-input v-model="previewForm.variables[key]" :placeholder="`请输入 ${key}`">
              <template #prepend>{{ key }}</template>
            </el-input>
          </div>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="doPreview">预览</el-button>
        </el-form-item>
      </el-form>

      <el-divider>预览结果</el-divider>
      
      <el-descriptions :column="1" border>
        <el-descriptions-item label="标题">{{ previewResult.title }}</el-descriptions-item>
        <el-descriptions-item label="内容">
          <div v-html="previewResult.content" style="white-space: pre-wrap"></div>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog v-model="versionsVisible" title="版本历史" width="800px">
      <el-table :data="versions" v-loading="versionsLoading">
        <el-table-column prop="version" label="版本号" width="80" />
        <el-table-column prop="name" label="模板名称" min-width="150" />
        <el-table-column prop="title" label="标题模板" min-width="200" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'" size="small">
              {{ row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" text size="small" @click="handleViewVersion(row)">查看</el-button>
            <el-button 
              v-if="row.status !== 'active'" 
              type="success" 
              text 
              size="small" 
              @click="handleActivateVersion(row)"
            >
              启用
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import templateApi, { type MessageTemplate, type CreateTemplateRequest } from '@/api/admin/message-template'

const loading = ref(false)
const saving = ref(false)
const templates = ref<MessageTemplate[]>([])
const editVisible = ref(false)
const previewVisible = ref(false)
const versionsVisible = ref(false)
const versionsLoading = ref(false)
const versions = ref<MessageTemplate[]>([])
const formRef = ref<FormInstance>()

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

const rules: FormRules = {
  name: [{ required: true, message: '请输入模板名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入模板编码', trigger: 'blur' }],
  type: [{ required: true, message: '请选择模板类型', trigger: 'change' }],
  title: [{ required: true, message: '请输入标题模板', trigger: 'blur' }],
  content: [{ required: true, message: '请输入内容模板', trigger: 'blur' }]
}

const loadTemplates = async () => {
  loading.value = true
  try {
    const { data } = await templateApi.getTemplates()
    templates.value = data
  } catch (error) {
    ElMessage.error('加载模板列表失败')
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
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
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
        ElMessage.success('更新成功')
      } else {
        await templateApi.createTemplate(data, 1)
        ElMessage.success('创建成功')
      }
      
      editVisible.value = false
      loadTemplates()
    } catch (error) {
      ElMessage.error('保存失败')
    } finally {
      saving.value = false
    }
  })
}

const handleDelete = async (row: MessageTemplate) => {
  try {
    await ElMessageBox.confirm('确定删除该模板吗？', '提示', { type: 'warning' })
    await templateApi.deleteTemplate(row.id!)
    ElMessage.success('删除成功')
    loadTemplates()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleToggleStatus = async (row: MessageTemplate) => {
  const newStatus = row.status === 'active' ? 'inactive' : 'active'
  try {
    await templateApi.toggleStatus(row.id!, newStatus)
    ElMessage.success('状态更新成功')
    loadTemplates()
  } catch (error) {
    ElMessage.error('状态更新失败')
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
    ElMessage.error('预览失败')
  }
}

const handleVersions = async (row: MessageTemplate) => {
  versionsVisible.value = true
  versionsLoading.value = true
  try {
    const { data } = await templateApi.getTemplateVersions(row.code)
    versions.value = data
  } catch (error) {
    ElMessage.error('加载版本历史失败')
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
    ElMessage.success('版本已启用')
    handleVersions(templates.value.find(t => t.code === row.code)!)
  } catch (error) {
    ElMessage.error('启用失败')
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

const getTypeTagType = (type?: string) => {
  const tagMap: Record<string, string> = {
    system: 'info',
    order: 'primary',
    payment: 'success',
    appointment: 'warning',
    promotion: 'danger',
    reminder: 'warning'
  }
  return tagMap[type || ''] || 'info'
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

<style scoped>
.template-manage {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
