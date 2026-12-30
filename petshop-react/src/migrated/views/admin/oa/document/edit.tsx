// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/document/edit.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElButtonGroup, ElCard, ElCol, ElCompat, ElDatePicker, ElDivider, ElForm, ElFormItem, ElIcon, ElInput, ElLink, ElOption, ElRow, ElSelect, ElSpace, ElTable, ElTableColumn, ElUpload } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed, nextTick } from '@/migration/compat'
import { toast } from 'sonner'
import { useRoute, useRouter } from '@/migration/compat/router'
import {
  ArrowLeft,
  Upload,
  Trash2,
  FileText,
  Plus,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image as ImageIcon,
  Table
} from '@/migration/compat/icons'
import { getDocumentDetail, saveDocument, uploadAttachment } from '@/api/admin/oa/document'
import './edit.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { OrderedList, Delete } from '@/migration/compat/icons'


export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-i9ml7j document-edit"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem to={{ path: '/admin/oa' }}>OA 管理</ElBreadcrumbItem>
<ElBreadcrumbItem to={{ path: '/admin/oa/document' }}>公文管理</ElBreadcrumbItem>
<ElBreadcrumbItem >{editMode.value ? '编辑公文' : '新建公文'}</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"edit-card"} shadow={"hover"} loading={loading.value} vSlotHeader={() => (<><div className={"card-header"}><ElButton icon={ArrowLeft} onClick={handleBack}>返回</ElButton>
<span className={"page-title"}>{editMode.value ? '编辑公文' : '新建公文'}</span></div></>)}><ElForm className={"document-form"} ref={__bindRef(formRef)} model={form.value} rules={formRules} label-width={"120px"}><ElRow gutter={20}><ElCol span={24}><ElFormItem label={"公文标题"} prop={"title"}><ElInput modelValue={form.value?.title} onUpdate={(v) => { form.value.title = v }} placeholder={"请输入公文标题"} maxLength={"200"} show-word-limit={true} /></ElFormItem></ElCol></ElRow>
<ElRow gutter={20}><ElCol span={12}><ElFormItem label={"发文字号"} prop={"docNumber"}><ElInput modelValue={form.value?.docNumber} onUpdate={(v) => { form.value.docNumber = v }} placeholder={"例如：〔2024〕001 号"} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"公文类型"} prop={"type"}><ElSelect modelValue={form.value?.type} onUpdate={(v) => { form.value.type = v }} placeholder={"请选择公文类型"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(docTypes)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem></ElCol></ElRow>
<ElRow gutter={20}><ElCol span={12}><ElFormItem label={"部门"} prop={"department"}><ElSelect modelValue={form.value?.department} onUpdate={(v) => { form.value.department = v }} placeholder={"请选择部门"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(departments)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"作者"} prop={"author"}><ElInput modelValue={form.value?.author} onUpdate={(v) => { form.value.author = v }} placeholder={"请输入作者姓名"} maxLength={"50"} /></ElFormItem></ElCol></ElRow>
<ElRow gutter={20}><ElCol span={12}><ElFormItem label={"发布日期"} prop={"publishDate"}><ElDatePicker modelValue={form.value?.publishDate} onUpdate={(v) => { form.value.publishDate = v }} type={"datetime"} placeholder={"选择发布日期"} format={"YYYY-MM-DD HH:mm:ss"} value-format={"YYYY-MM-DD HH:mm:ss"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"当前状态"} prop={"status"}><ElSelect modelValue={form.value?.status} onUpdate={(v) => { form.value.status = v }} placeholder={"请选择状态"} disabled={!editMode.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"草稿"} value={"draft"} />
<ElOption label={"已发布"} value={"published"} />
<ElOption label={"已归档"} value={"archived"} /></ElSelect></ElFormItem></ElCol></ElRow>
<ElFormItem label={"公文内容"} prop={"content"}><div className={cn("editor-container", { 'is-focus': isEditorFocus.value })}><div className={"editor-toolbar"}><ElButtonGroup ><ElButton icon={Bold} size={"small"} onClick={(e) => { execCommand('bold') }} title={"加粗"} />
<ElButton icon={Italic} size={"small"} onClick={(e) => { execCommand('italic') }} title={"斜体"} />
<ElButton icon={Underline} size={"small"} onClick={(e) => { execCommand('underline') }} title={"下划线"} /></ElButtonGroup>
<ElDivider direction={"vertical"} />
<ElButtonGroup ><ElButton icon={List} size={"small"} onClick={(e) => { execCommand('insertUnorderedList') }} title={"无序列表"} />
<ElButton icon={OrderedList} size={"small"} onClick={(e) => { execCommand('insertOrderedList') }} title={"有序列表"} /></ElButtonGroup>
<ElDivider direction={"vertical"} />
<ElButtonGroup ><ElButton icon={LinkIcon} size={"small"} onClick={handleInsertLink} title={"插入链接"} />
<ElButton icon={ImageIcon} size={"small"} onClick={handleInsertImage} title={"插入图片"} />
<ElButton icon={Table} size={"small"} onClick={handleInsertTable} title={"插入表格"} /></ElButtonGroup></div>
<div className={"editor-content"} ref={__bindRef(editorRef)} contentEditable={"true"} onInput={handleEditorInput} onFocus={handleEditorFocus} onBlur={handleEditorBlur} placeholder={"请输入公文正文内容..."} /></div></ElFormItem>
<ElFormItem label={"附件管理"}><ElUpload className={"upload-demo"} httpRequest={(file: any) => handleUpload(file.file)} showFileList={false} beforeUpload={(file: File) => file.size < 50 * 1024 * 1024} vSlotTip={() => (<><div className={"el-upload__tip"}> 单个文件不超过 50MB，支持 PDF、Word、Excel 等格式 </div></>)}><ElButton type={"primary"} icon={Plus}> 上传附件 </ElButton></ElUpload>
{form.value?.attachments.length > 0 ? (<ElTable data={form.value?.attachments} stripe={true} style={["margin-top: 16px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"name"} label={"附件名称"} min-width={"200"} vSlotDefault={({ row }) => (<><ElLink type={"primary"} underline={false} href={row.url} target={"_blank"}><ElIcon ><ElCompat __tag="Document"></ElCompat></ElIcon>
 
{row.name}</ElLink></>)} />
<ElTableColumn prop={"size"} label={"文件大小"} width={"120"} vSlotDefault={({ row }) => (<>{formatFileSize(row.size)}</>)} />
<ElTableColumn prop={"uploadTime"} label={"上传时间"} width={"180"} vSlotDefault={({ row }) => (<>{row.uploadTime ? new Date(row.uploadTime).toLocaleString('zh-CN') : '-'}</>)} />
<ElTableColumn label={"操作"} width={"120"} vSlotDefault={({ row, $index }) => (<><ElButton type={"danger"} size={"small"} icon={Delete} onClick={(e) => { handleRemoveAttachment($index) }}> 删除 </ElButton></>)} /></ElTable>) : null}</ElFormItem>
<ElFormItem ><ElSpace ><ElButton onClick={handleBack}>取消</ElButton>
<ElButton type={"info"} loading={submitLoading.value} onClick={handleSaveDraft}> 保存草稿 </ElButton>
<ElButton type={"primary"} loading={submitLoading.value} onClick={handleSubmitForApproval}>{editMode.value ? '保存并更新' : '创建并发布'}</ElButton>
{editMode.value && form.value?.status === 'draft' ? (<ElButton type={"success"} loading={submitLoading.value} onClick={handlePublish}> 发布公文 </ElButton>) : null}</ElSpace></ElFormItem></ElForm></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
