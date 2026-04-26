<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  createDocument,
  updateDocument,
  getDocumentDetail,
  type Document
} from '@/api/admin/oa'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitLoading = ref(false)
const isEdit = ref(false)
const currentId = ref<number | null>(null)

const formData = ref({
  title: '',
  type: '',
  secretLevel: 'public',
  priority: 'normal',
  content: '',
  readScope: [] as number[],
  tags: [] as string[],
  attachments: [] as Array<{ name: string; url: string; size: number; type: string }>
})

const tagInput = ref('')

const typeOptions = [
  { value: 'notice', label: '通知' },
  { value: 'announcement', label: '公告' },
  { value: 'policy', label: '制度' },
  { value: 'report', label: '报告' },
  { value: 'circular', label: '通报' },
  { value: 'decision', label: '决定' },
  { value: 'other', label: '其他' }
]

const secretLevelOptions = [
  { value: 'public', label: '公开' },
  { value: 'internal', label: '内部' },
  { value: 'confidential', label: '机密' },
  { value: 'secret', label: '秘密' },
  { value: 'top_secret', label: '绝密' }
]

const priorityOptions = [
  { value: 'normal', label: '普通' },
  { value: 'urgent', label: '紧急' },
  { value: 'very_urgent', label: '特急' }
]

const readScopeOptions = [
  { value: 1, label: '全体员工' },
  { value: 2, label: '管理层' },
  { value: 3, label: '财务部' },
  { value: 4, label: '人事部' },
  { value: 5, label: '技术部' },
  { value: 6, label: '销售部' }
]

const loadDocument = async () => {
  const id = route.query.id as string
  if (!id) {
    isEdit.value = false
    return
  }

  isEdit.value = true
  currentId.value = parseInt(id)
  loading.value = true

  try {
    const data = await getDocumentDetail(currentId.value)
    formData.value = {
      title: data.title,
      type: data.type,
      secretLevel: data.secretLevel,
      priority: data.priority,
      content: data.content,
      readScope: data.readScope || [],
      tags: data.tags || [],
      attachments: data.attachments?.map(a => ({
        name: a.name,
        url: a.url,
        size: a.size,
        type: a.type
      })) || []
    }
  } catch (error) {
    ElMessage.error('加载公文详情失败')
  } finally {
    loading.value = false
  }
}

const handleAddTag = () => {
  if (tagInput.value.trim() && !formData.value.tags.includes(tagInput.value.trim())) {
    formData.value.tags.push(tagInput.value.trim())
    tagInput.value = ''
  }
}

const handleRemoveTag = (tag: string) => {
  formData.value.tags = formData.value.tags.filter(t => t !== tag)
}

const handleFileUpload = (file: File) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    formData.value.attachments.push({
      name: file.name,
      url: e.target?.result as string,
      size: file.size,
      type: file.type
    })
    ElMessage.success(`文件 ${file.name} 上传成功`)
  }
  reader.readAsDataURL(file)
  return false
}

const handleRemoveAttachment = (index: number) => {
  formData.value.attachments.splice(index, 1)
}

const handleSubmit = async () => {
  if (!formData.value.title.trim()) {
    ElMessage.warning('请输入公文标题')
    return
  }
  if (!formData.value.type) {
    ElMessage.warning('请选择公文类型')
    return
  }
  if (!formData.value.content.trim()) {
    ElMessage.warning('请输入公文内容')
    return
  }

  submitLoading.value = true

  try {
    if (isEdit.value && currentId.value !== null) {
      await updateDocument(currentId.value, formData.value)
      ElMessage.success('更新成功')
    } else {
      await createDocument(formData.value)
      ElMessage.success('创建成功')
    }
    router.push('/admin/document')
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    submitLoading.value = false
  }
}

const handleCancel = () => {
  router.back()
}

onMounted(() => {
  loadDocument()
})
</script>

<template>
  <div class="document-create">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/document' }">公文管理</el-breadcrumb-item>
      <el-breadcrumb-item>{{ isEdit ? '编辑公文' : '创建公文' }}</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="form-card" v-loading="loading">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="公文标题" required>
          <el-input
            v-model="formData.title"
            placeholder="请输入公文标题"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="公文类型" required>
          <el-select v-model="formData.type" placeholder="请选择公文类型" style="width: 100%">
            <el-option
              v-for="option in typeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="密级">
              <el-select v-model="formData.secretLevel" placeholder="请选择密级" style="width: 100%">
                <el-option
                  v-for="option in secretLevelOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="紧急程度">
              <el-select v-model="formData.priority" placeholder="请选择紧急程度" style="width: 100%">
                <el-option
                  v-for="option in priorityOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="阅读范围">
          <el-select
            v-model="formData.readScope"
            placeholder="请选择阅读范围"
            multiple
            collapse-tags
            collapse-tags-tooltip
            style="width: 100%"
          >
            <el-option
              v-for="option in readScopeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="标签">
          <el-tag
            v-for="tag in formData.tags"
            :key="tag"
            closable
            :disable-transitions="false"
            style="margin-right: 8px"
            @close="handleRemoveTag(tag)"
          >
            {{ tag }}
          </el-tag>
          <el-input
            v-model="tagInput"
            placeholder="输入标签后按 Enter 键添加"
            style="width: 200px"
            @keyup.enter="handleAddTag"
          />
        </el-form-item>

        <el-form-item label="公文内容" required>
          <el-input
            v-model="formData.content"
            type="textarea"
            placeholder="请输入公文内容"
            :rows="15"
            maxlength="10000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="附件">
          <el-upload
            class="upload-demo"
            action="#"
            :auto-upload="false"
            :on-change="(file: any) => handleFileUpload(file.raw)"
            :show-file-list="true"
            :file-list="formData.attachments.map((a, index) => ({
              name: a.name,
              url: a.url,
              size: a.size
            }))"
          >
            <el-button type="primary">选择文件</el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持 pdf, doc, docx, xls, xlsx, jpg, png 等格式，文件大小不超过 10MB
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
            {{ isEdit ? '保存修改' : '创建公文' }}
          </el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.document-create {
  padding: 0;
}

.form-card {
  margin-top: 20px;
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
