// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/material/upload.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElAlert, ElButton, ElCard, ElCol, ElCompat, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElProgress, ElRadio, ElRow, ElScrollbar, ElSelect, ElTag, ElTree, ElUpload } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Upload, Plus, FileText, Image, Video, Headphones, Folder } from '@/migration/compat/icons'
import { uploadMaterial, getCategoryTree, type MaterialCategory } from '@/api/admin/oa/material'
import './upload.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'
import { ElMessage } from '@/migration/compat/element'
import { Picture, VideoCamera, Headset } from '@/migration/compat/icons'



export default function UploadPage() {
  const __vm = useCompatSetup(() => {
type UploadProps = any
const uploadRef = ref<any>(null) /* 自动声明：模板 ref 未在 script 中定义 */





const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitting = ref(false)
const categoryTree = ref<MaterialCategory[]>([])
const expandedKeys = ref<number[]>([])

const formRef = ref()
const form = ref({
  categoryId: null as number | null,
  title: '',
  description: '',
  type: '' as string,
  permission: 'public' as string,
  visibleDepartments: [] as number[],
  tags: [] as string[],
  tagInput: ''
})

const rules = {
  categoryId: [
    { required: true, message: '请选择分类', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入素材标题', trigger: 'blur' },
    { min: 2, max: 100, message: '标题长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择素材类型', trigger: 'change' }
  ],
  permission: [
    { required: true, message: '请选择访问权限', trigger: 'change' }
  ]
}

const materialTypes = [
  { label: '文档', value: 'document', icon: Document },
  { label: '图片', value: 'image', icon: Picture },
  { label: '视频', value: 'video', icon: VideoCamera },
  { label: '音频', value: 'audio', icon: Headset },
  { label: '压缩包', value: 'archive', icon: Folder },
  { label: '其他', value: 'other', icon: Document }
]

const permissionOptions = [
  { label: '公开', value: 'public', tip: '所有人可见' },
  { label: '内部', value: 'internal', tip: '仅内部员工可见' },
  { label: '私有', value: 'private', tip: '仅自己可见' },
  { label: '部门', value: 'department', tip: '指定部门可见' }
]

const fileList = ref<any[]>([])
const uploadDialogVisible = ref(false)
const uploadProgress = ref(0)
const uploading = ref(false)

const selectedCategory = computed(() => {
  if (!form.value.categoryId) return null
  return findCategory(categoryTree.value, form.value.categoryId)
})

const findCategory = (categories: MaterialCategory[], id: number): MaterialCategory | null => {
  for (const category of categories) {
    if (category.id === id) return category
    if (category.children) {
      const found = findCategory(category.children, id)
      if (found) return found
    }
  }
  return null
}

const loadCategoryTree = async () => {
  try {
    const res = await getCategoryTree()
    categoryTree.value = res.data?.list || []
    expandedKeys.value = categoryTree.value.map(c => c.id)
  } catch (error) {
    console.error('加载分类树失败:', error)
    ElMessage.error('加载分类树失败')
  }
}

const handleCategorySelect = (data: MaterialCategory) => {
  form.value.categoryId = data.id
}

const handleBack = () => {
  router.back()
}

const handleTypeSelect = (type: string) => {
  form.value.type = type
}

const handlePermissionSelect = (permission: string) => {
  form.value.permission = permission
  if (permission !== 'department') {
    form.value.visibleDepartments = []
  }
}

const handleAddTag = () => {
  const tag = form.value.tagInput.trim()
  if (tag && !form.value.tags.includes(tag)) {
    form.value.tags.push(tag)
    form.value.tagInput = ''
  }
}

const handleRemoveTag = (tag: string) => {
  form.value.tags = form.value.tags.filter(t => t !== tag)
}

const handleBeforeUpload: UploadProps['beforeUpload'] = (file) => {
  const maxSize = 500 * 1024 * 1024 // 500MB
  if (file.size > maxSize) {
    ElMessage.error('文件大小不能超过 500MB')
    return false
  }
  return true
}

const handleFileChange = (file: any) => {
  if (file.status === 'ready') {
    uploadDialogVisible.value = true
  }
}

const handleUpload = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch {
    ElMessage.error('请填写完整的表单信息')
    return
  }

  if (fileList.value.length === 0) {
    ElMessage.error('请选择要上传的文件')
    return
  }

  const file = fileList.value[0].raw
  if (!file) {
    ElMessage.error('文件无效')
    return
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('categoryId', String(form.value.categoryId))
  formData.append('title', form.value.title)
  formData.append('type', form.value.type)
  formData.append('permission', form.value.permission)
  if (form.value.description) {
    formData.append('description', form.value.description)
  }
  if (form.value.tags.length > 0) {
    formData.append('tags', JSON.stringify(form.value.tags))
  }
  if (form.value.permission === 'department' && form.value.visibleDepartments.length > 0) {
    formData.append('visibleDepartments', JSON.stringify(form.value.visibleDepartments))
  }

  uploading.value = true
  uploadProgress.value = 0

  try {
    const xhr = new XMLHttpRequest()
    
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        uploadProgress.value = Math.round((event.loaded / event.total) * 100)
      }
    })

    xhr.addEventListener('load', () => {
      uploading.value = false
      if (xhr.status === 200) {
        ElMessage.success('上传成功')
        router.push('/admin/oa/material')
      } else {
        ElMessage.error('上传失败')
      }
    })

    xhr.addEventListener('error', () => {
      uploading.value = false
      ElMessage.error('上传失败')
    })

    xhr.open('POST', '/api/admin/oa/materials/upload')
    xhr.setRequestHeader('Authorization', `Bearer ${localStorage.getItem('token')}`)
    xhr.send(formData)
  } catch (error) {
    console.error('上传失败:', error)
    uploading.value = false
    ElMessage.error('上传失败')
  }
}

const handleCancel = () => {
  uploadDialogVisible.value = false
  fileList.value = []
}

const handleRemove = () => {
  fileList.value = []
}

const handleSubmit = () => {
  handleUpload()
}

onMounted(() => {
  loadCategoryTree()
})

    return { __jsx: () => (
<div className={"vs-indfm4 upload-container"}><ElCard className={"header-card"}><div className={"header-content"}><ElButton icon={ArrowLeft} text={true} onClick={handleBack}> 返回 </ElButton>
<span className={"page-title"}>上传素材</span></div></ElCard>
<ElRow gutter={20} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={12}><ElCard className={"form-card"} vSlotHeader={() => (<><span >基本信息</span></>)}><ElForm ref={__bindRef(formRef)} model={form.value} rules={rules} label-width={"100px"} label-position={"top"}><ElFormItem label={"素材分类"} prop={"categoryId"}><ElScrollbar height={"300px"}><ElTree data={categoryTree.value} props={{
                    children: 'children',
                    label: 'name'
                  }} expandOnClickNode={false} defaultExpandedKeys={expandedKeys.value} node-key={"id"} onNodeClick={handleCategorySelect} vSlotDefault={({ node, data }) => (<><span className={cn("tree-node", { selected: form.value?.categoryId === data.id })}><ElIcon ><Folder  /></ElIcon>
<span >{node.label}</span></span></>)} /></ElScrollbar>
{selectedCategory.value ? (<div className={"selected-category"}> 已选择：
{selectedCategory.value?.name}</div>) : null}</ElFormItem>
<ElFormItem label={"素材标题"} prop={"title"}><ElInput modelValue={form.value?.title} onUpdate={(v) => { form.value.title = v }} placeholder={"请输入素材标题"} maxLength={"100"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"素材描述"} prop={"description"}><ElInput modelValue={form.value?.description} onUpdate={(v) => { form.value.description = v }} type={"textarea"} rows={4} placeholder={"请输入素材描述（可选）"} maxLength={"500"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"素材类型"} prop={"type"}><div className={"type-grid"}>{(materialTypes)?.map((item) => (<div key={item.value} onClick={(e) => { handleTypeSelect(item.value) }} className={cn("type-item", { selected: form.value?.type === item.value })}><ElIcon size={32}><DynamicComponent is={item.icon} /></ElIcon>
<span >{item.label}</span></div>))}</div></ElFormItem>
<ElFormItem label={"访问权限"} prop={"permission"}><div className={"permission-grid"}>{(permissionOptions)?.map((item) => (<div key={item.value} onClick={(e) => { handlePermissionSelect(item.value) }} className={cn("permission-item", { selected: form.value?.permission === item.value })}><div className={"permission-header"}><span className={"permission-label"}>{item.label}</span>
<ElRadio modelValue={form.value?.permission} label={item.value} /></div>
<div className={"permission-tip"}>{item.tip}</div></div>))}</div></ElFormItem>
{form.value?.permission === 'department' ? (<ElFormItem label={"可见部门"} prop={"visibleDepartments"}><ElSelect modelValue={form.value?.visibleDepartments} onUpdate={(v) => { form.value.visibleDepartments = v }} multiple={true} placeholder={"请选择可见部门"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"行政部"} value={"1"} />
<ElOption label={"技术部"} value={"2"} />
<ElOption label={"市场部"} value={"3"} />
<ElOption label={"运营部"} value={"4"} /></ElSelect></ElFormItem>) : null}
<ElFormItem label={"标签"} prop={"tags"}><div className={"tags-container"}>{(form.value?.tags)?.map((tag) => (<ElTag key={tag} closable={true} onClose={(e) => { handleRemoveTag(tag) }} style={["margin-right: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{tag}</ElTag>))}
<ElInput className={"tag-input"} modelValue={form.value?.tagInput} onUpdate={(v) => { form.value.tagInput = v }} placeholder={"输入标签后按回车"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleAddTag)(e) }} /></div></ElFormItem></ElForm></ElCard></ElCol>
<ElCol span={12}><ElCard className={"upload-card"} vSlotHeader={() => (<><span >文件上传</span></>)}><div className={"upload-area"}><ElUpload ref={__bindRef(uploadRef)} autoUpload={false} onChange={handleFileChange} onRemove={handleRemove} beforeUpload={handleBeforeUpload} limit={1} drag={true} vSlotTip={() => (<><div className={"el-upload__tip"}> 支持单个文件上传，最大 500MB </div></>)}><ElIcon className={"el-icon--upload"}><Upload  /></ElIcon>
<div className={"el-upload__text"}> 将文件拖到此处，或
<em >点击上传</em></div></ElUpload></div>
{fileList.value?.length > 0 ? (<div className={"file-info"}><div className={"file-detail"}><ElIcon size={40}>{form.value?.type === 'document' ? (<ElCompat __tag="Document"></ElCompat>) : ((form.value?.type === 'image' ? (<ElCompat __tag="Picture"></ElCompat>) : ((form.value?.type === 'video' ? (<ElCompat __tag="VideoCamera"></ElCompat>) : ((form.value?.type === 'audio' ? (<ElCompat __tag="Headset"></ElCompat>) : (<Folder  />)))))))}
{form.value?.type === 'image' ? (<ElCompat __tag="Picture"></ElCompat>) : ((form.value?.type === 'video' ? (<ElCompat __tag="VideoCamera"></ElCompat>) : ((form.value?.type === 'audio' ? (<ElCompat __tag="Headset"></ElCompat>) : (<Folder  />)))))}
{form.value?.type === 'video' ? (<ElCompat __tag="VideoCamera"></ElCompat>) : ((form.value?.type === 'audio' ? (<ElCompat __tag="Headset"></ElCompat>) : (<Folder  />)))}
{form.value?.type === 'audio' ? (<ElCompat __tag="Headset"></ElCompat>) : (<Folder  />)}
null</ElIcon>
<div className={"file-meta"}><div className={"file-name"}>{fileList.value[0].name}</div>
<div className={"file-size"}>{(fileList.value[0].size / 1024 / 1024).toFixed(2)}
 MB</div></div></div></div>) : null}
<div className={"upload-tips"}><h4 >上传说明：</h4>
<ul ><li >支持格式：PDF, Word, Excel, PPT, JPG, PNG, MP4, MP3 等常见格式</li>
<li >文件大小：单个文件最大 500MB</li>
<li >批量上传：如需批量上传，请使用批量上传功能</li>
<li >版本管理：同一素材可多次上传，系统会自动管理版本</li></ul></div></ElCard>
<ElCard style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotHeader={() => (<><span >操作提示</span></>)}><div className={"tips-content"}><ElAlert title={"请确保填写完整信息"} type={"info"} closable={false} show-icon={true} style={["margin-bottom: 12px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<ElAlert title={"选择合适的访问权限"} type={"warning"} closable={false} show-icon={true} style={["margin-bottom: 12px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<ElAlert title={"上传完成后不可修改文件"} type={"error"} closable={false} show-icon={true} /></div></ElCard></ElCol></ElRow>
<div className={"footer-actions"}><ElButton onClick={handleBack}>取消</ElButton>
<ElButton type={"primary"} loading={uploading.value} disabled={fileList.value?.length === 0} onClick={handleSubmit}>{uploading.value ? '上传中...' : '开始上传'}</ElButton></div>
<ElDialog modelValue={uploadDialogVisible.value} onUpdate={(v) => { uploadDialogVisible.value = v }} title={"确认上传"} width={"500px"} closeOnClickModal={false} vSlotFooter={() => (<>{!uploading.value ? (<ElButton onClick={handleCancel}>取消</ElButton>) : null}
{!uploading.value ? (<ElButton type={"primary"} loading={uploading.value} onClick={handleUpload}> 确定 </ElButton>) : null}</>)}>{uploading.value ? (<div className={"upload-progress"}><ElProgress type={"circle"} percentage={uploadProgress.value} status={uploadProgress.value === 100 ? 'success' : undefined} />
<div className={"progress-text"}>{uploadProgress.value === 100 ? '上传完成' : '正在上传...'}</div></div>) : (<div ><p >确定要上传该文件吗？</p>
<p className={"file-notice"}>文件：
{fileList.value[0]?.name}</p></div>)}
null</ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
