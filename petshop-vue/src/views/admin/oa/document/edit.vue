<script setup lang="ts">
import { ref, onMounted, computed, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  Upload,
  Delete,
  Document,
  Plus,
  Bold,
  Italic,
  Underline,
  List,
  OrderedList,
  Link as LinkIcon,
  Image as ImageIcon,
  Table
} from '@element-plus/icons-vue'
import { getDocumentDetail, saveDocument, uploadAttachment } from '@/api/admin/oa/document'

interface Attachment {
  id?: number
  name: string
  url: string
  size: number
  uploadTime?: string
}

interface DocumentForm {
  title: string
  docNumber: string
  type: string
  department: string
  author: string
  content: string
  publishDate: string
  status: 'draft' | 'published' | 'archived'
  attachments: Attachment[]
}

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)
const formRef = ref()
const editMode = ref(false)
const editorRef = ref<HTMLElement>()
const isEditorFocus = ref(false)

const documentId = computed(() => {
  return Number(route.params.id) || 0
})

const form = ref<DocumentForm>({
  title: '',
  docNumber: '',
  type: '',
  department: '',
  author: '',
  content: '',
  publishDate: '',
  status: 'draft',
  attachments: []
})

const docTypes = [
  { label: '通知', value: 'notice' },
  { label: '公告', value: 'announcement' },
  { label: '制度', value: 'regulation' },
  { label: '计划', value: 'plan' }
]

const departments = [
  { label: '总经办', value: 'general_manager' },
  { label: '人力资源部', value: 'hr' },
  { label: '财务部', value: 'finance' },
  { label: '行政部', value: 'admin' },
  { label: '市场部', value: 'marketing' },
  { label: '技术部', value: 'tech' },
  { label: '运营部', value: 'operation' }
]

const formRules = {
  title: [
    { required: true, message: '请输入公文标题', trigger: 'blur' },
    { min: 2, max: 200, message: '长度在 2 到 200 个字符', trigger: 'blur' }
  ],
  docNumber: [
    { required: true, message: '请输入发文字号', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择公文类型', trigger: 'change' }
  ],
  department: [
    { required: true, message: '请选择部门', trigger: 'change' }
  ],
  author: [
    { required: true, message: '请输入作者', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入公文内容', trigger: 'blur' }
  ],
  publishDate: [
    { required: true, message: '请选择发布日期', trigger: 'change' }
  ]
}

const loadDocument = async () => {
  if (documentId.value === 0) {
    editMode.value = false
    const today = new Date().toISOString().slice(0, 16).replace('T', ' ')
    form.value.publishDate = today
    return
  }

  loading.value = true
  try {
    const res = await getDocumentDetail(documentId.value)
    const doc = res.data
    form.value = {
      title: doc.title,
      docNumber: doc.docNumber,
      type: doc.type,
      department: doc.department,
      author: doc.author,
      content: doc.content,
      publishDate: doc.publishDate,
      status: doc.status,
      attachments: doc.attachments || []
    }
    editMode.value = true
    await nextTick()
    if (editorRef.value) {
      editorRef.value.innerHTML = doc.content
    }
  } catch (error) {
    ElMessage.error('加载公文详情失败')
    console.error('Error loading document:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const execCommand = (command: string, value: string | undefined = undefined) => {
  document.execCommand(command, false, value)
  editorRef.value?.focus()
  updateContent()
}

const updateContent = () => {
  if (editorRef.value) {
    form.value.content = editorRef.value.innerHTML
  }
}

const handleInsertLink = () => {
  const url = prompt('请输入链接地址：')
  if (url) {
    execCommand('createLink', url)
  }
}

const handleInsertImage = () => {
  const url = prompt('请输入图片地址：')
  if (url) {
    execCommand('insertImage', url)
  }
}

const handleInsertTable = () => {
  const rows = prompt('请输入行数：', '3')
  const cols = prompt('请输入列数：', '3')
  if (rows && cols) {
    const rowCount = parseInt(rows)
    const colCount = parseInt(cols)
    if (rowCount > 0 && colCount > 0) {
      let tableHtml = '<table border="1" style="border-collapse: collapse; width: 100%;">'
      for (let i = 0; i < rowCount; i++) {
        tableHtml += '<tr>'
        for (let j = 0; j < colCount; j++) {
          tableHtml += '<td style="border: 1px solid #ccc; padding: 8px;">&nbsp;</td>'
        }
        tableHtml += '</tr>'
      }
      tableHtml += '</table>'
      execCommand('insertHTML', tableHtml)
    }
  }
}

const handleUpload = async (file: File) => {
  if (file.size > 50 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过 50MB')
    return false
  }

  const formData = new FormData()
  formData.append('file', file)

  try {
    const res = await uploadAttachment(formData)
    if (res.data) {
      form.value.attachments.push({
        id: res.data.id,
        name: res.data.name,
        url: res.data.url,
        size: res.data.size,
        uploadTime: res.data.uploadTime
      })
      ElMessage.success('上传成功')
    }
  } catch (error) {
    ElMessage.error('上传失败')
    console.error('Error uploading file:', error)
  }

  return false
}

const handleRemoveAttachment = (index: number) => {
  form.value.attachments.splice(index, 1)
}

const validateForm = (): boolean => {
  if (!form.value.title.trim()) {
    ElMessage.warning('请输入公文标题')
    return false
  }
  if (!form.value.docNumber.trim()) {
    ElMessage.warning('请输入发文字号')
    return false
  }
  if (!form.value.type) {
    ElMessage.warning('请选择公文类型')
    return false
  }
  if (!form.value.department) {
    ElMessage.warning('请选择部门')
    return false
  }
  if (!form.value.author.trim()) {
    ElMessage.warning('请输入作者')
    return false
  }
  if (!form.value.content.trim()) {
    ElMessage.warning('请输入公文内容')
    return false
  }
  if (!form.value.publishDate) {
    ElMessage.warning('请选择发布日期')
    return false
  }
  return true
}

const submitForm = async (status?: string) => {
  if (!validateForm()) return

  submitLoading.value = true
  try {
    const url = editMode.value
      ? `/api/admin/oa/documents/${documentId.value}`
      : '/api/admin/oa/documents'
    const method = editMode.value ? 'PUT' : 'POST'

    const payload = {
      ...form.value,
      status: status || form.value.status
    }

    await saveDocument(url, method, payload)

    ElMessage.success(editMode.value ? '更新成功' : '创建成功')
    router.push('/admin/oa/document')
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('Error saving document:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleSaveDraft = () => {
  submitForm('draft')
}

const handleSubmitForApproval = () => {
  submitForm('published')
}

const handlePublish = () => {
  ElMessageBox.confirm(
    '确定要发布此公文吗？发布后将通知相关人员阅读，且无法再修改！',
    '发布确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    submitForm('published')
  }).catch(() => {
    // cancelled
  })
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const getDepartmentLabel = (value: string) => {
  const option = departments.find(opt => opt.value === value)
  return option?.label || value
}

const getTypeLabel = (value: string) => {
  const option = docTypes.find(opt => opt.value === value)
  return option?.label || value
}

const handleEditorInput = () => {
  updateContent()
}

const handleEditorFocus = () => {
  isEditorFocus.value = true
}

const handleEditorBlur = () => {
  isEditorFocus.value = false
}

onMounted(async () => {
  await loadDocument()
})
</script>

<template>
  <div class="document-edit">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa' }">OA 管理</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa/document' }">公文管理</el-breadcrumb-item>
      <el-breadcrumb-item>{{ editMode ? '编辑公文' : '新建公文' }}</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="edit-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" @click="handleBack">返回</el-button>
          <span class="page-title">{{ editMode ? '编辑公文' : '新建公文' }}</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="120px"
        class="document-form"
      >
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="公文标题" prop="title">
              <el-input
                v-model="form.title"
                placeholder="请输入公文标题"
                maxlength="200"
                show-word-limit
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发文字号" prop="docNumber">
              <el-input
                v-model="form.docNumber"
                placeholder="例如：〔2024〕001 号"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="公文类型" prop="type">
              <el-select
                v-model="form.type"
                placeholder="请选择公文类型"
                style="width: 100%"
              >
                <el-option
                  v-for="item in docTypes"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="部门" prop="department">
              <el-select
                v-model="form.department"
                placeholder="请选择部门"
                style="width: 100%"
              >
                <el-option
                  v-for="item in departments"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="作者" prop="author">
              <el-input
                v-model="form.author"
                placeholder="请输入作者姓名"
                maxlength="50"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发布日期" prop="publishDate">
              <el-date-picker
                v-model="form.publishDate"
                type="datetime"
                placeholder="选择发布日期"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="当前状态" prop="status">
              <el-select
                v-model="form.status"
                placeholder="请选择状态"
                style="width: 100%"
                :disabled="!editMode"
              >
                <el-option label="草稿" value="draft" />
                <el-option label="已发布" value="published" />
                <el-option label="已归档" value="archived" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="公文内容" prop="content">
          <div class="editor-container" :class="{ 'is-focus': isEditorFocus }">
            <div class="editor-toolbar">
              <el-button-group>
                <el-button :icon="Bold" size="small" @click="execCommand('bold')" title="加粗" />
                <el-button :icon="Italic" size="small" @click="execCommand('italic')" title="斜体" />
                <el-button :icon="Underline" size="small" @click="execCommand('underline')" title="下划线" />
              </el-button-group>
              <el-divider direction="vertical" />
              <el-button-group>
                <el-button :icon="List" size="small" @click="execCommand('insertUnorderedList')" title="无序列表" />
                <el-button :icon="OrderedList" size="small" @click="execCommand('insertOrderedList')" title="有序列表" />
              </el-button-group>
              <el-divider direction="vertical" />
              <el-button-group>
                <el-button :icon="LinkIcon" size="small" @click="handleInsertLink" title="插入链接" />
                <el-button :icon="ImageIcon" size="small" @click="handleInsertImage" title="插入图片" />
                <el-button :icon="Table" size="small" @click="handleInsertTable" title="插入表格" />
              </el-button-group>
            </div>
            <div
              ref="editorRef"
              class="editor-content"
              contenteditable="true"
              @input="handleEditorInput"
              @focus="handleEditorFocus"
              @blur="handleEditorBlur"
              placeholder="请输入公文正文内容..."
            ></div>
          </div>
        </el-form-item>

        <el-form-item label="附件管理">
          <el-upload
            class="upload-demo"
            :http-request="(file: any) => handleUpload(file.file)"
            :show-file-list="false"
            :before-upload="(file: File) => file.size < 50 * 1024 * 1024"
          >
            <el-button type="primary" :icon="Plus">
              上传附件
            </el-button>
            <template #tip>
              <div class="el-upload__tip">
                单个文件不超过 50MB，支持 PDF、Word、Excel 等格式
              </div>
            </template>
          </el-upload>

          <el-table
            v-if="form.attachments.length > 0"
            :data="form.attachments"
            stripe
            style="margin-top: 16px"
          >
            <el-table-column prop="name" label="附件名称" min-width="200">
              <template #default="{ row }">
                <el-link type="primary" :underline="false" :href="row.url" target="_blank">
                  <el-icon><Document /></el-icon>
                  {{ row.name }}
                </el-link>
              </template>
            </el-table-column>
            <el-table-column prop="size" label="文件大小" width="120">
              <template #default="{ row }">
                {{ formatFileSize(row.size) }}
              </template>
            </el-table-column>
            <el-table-column prop="uploadTime" label="上传时间" width="180">
              <template #default="{ row }">
                {{ row.uploadTime ? new Date(row.uploadTime).toLocaleString('zh-CN') : '-' }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ row, $index }">
                <el-button
                  type="danger"
                  size="small"
                  :icon="Delete"
                  @click="handleRemoveAttachment($index)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>

        <el-form-item>
          <el-space>
            <el-button @click="handleBack">取消</el-button>
            <el-button
              type="info"
              :loading="submitLoading"
              @click="handleSaveDraft"
            >
              保存草稿
            </el-button>
            <el-button
              type="primary"
              :loading="submitLoading"
              @click="handleSubmitForApproval"
            >
              {{ editMode ? '保存并更新' : '创建并发布' }}
            </el-button>
            <el-button
              v-if="editMode && form.status === 'draft'"
              type="success"
              :loading="submitLoading"
              @click="handlePublish"
            >
              发布公文
            </el-button>
          </el-space>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.document-edit {
  padding: 0;
}

.edit-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.document-form {
  padding: 20px 0;
}

.editor-container {
  width: 100%;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  transition: border-color 0.3s;
}

.editor-container.is-focus {
  border-color: #409eff;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #dcdfe6;
}

.editor-content {
  min-height: 400px;
  padding: 16px;
  outline: none;
  line-height: 1.8;
  font-size: 14px;
}

.editor-content:empty::before {
  content: attr(placeholder);
  color: #c0c4cc;
}

.editor-content :deep(img) {
  max-width: 100%;
  height: auto;
}

.editor-content :deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin: 16px 0;
}

.editor-content :deep(td),
.editor-content :deep(th) {
  border: 1px solid #dcdfe6;
  padding: 8px 12px;
}

.upload-demo {
  width: 100%;
}

.el-upload__tip {
  margin-top: 8px;
  color: #909399;
  font-size: 12px;
}
</style>
