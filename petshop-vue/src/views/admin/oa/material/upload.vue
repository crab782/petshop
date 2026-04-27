<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox, type UploadProps } from 'element-plus'
import { ArrowLeft, Upload, Plus, Document, Picture, VideoCamera, Headset, Folder } from '@element-plus/icons-vue'
import { uploadMaterial, getCategoryTree, type MaterialCategory } from '@/api/admin/oa/material'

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
</script>

<template>
  <div class="upload-container">
    <el-card class="header-card">
      <div class="header-content">
        <el-button :icon="ArrowLeft" text @click="handleBack">
          返回
        </el-button>
        <span class="page-title">上传素材</span>
      </div>
    </el-card>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card class="form-card">
          <template #header>
            <span>基本信息</span>
          </template>

          <el-form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="100px"
            label-position="top"
          >
            <el-form-item label="素材分类" prop="categoryId">
              <el-scrollbar height="300px">
                <el-tree
                  :data="categoryTree"
                  :props="{
                    children: 'children',
                    label: 'name'
                  }"
                  :expand-on-click-node="false"
                  :default-expanded-keys="expandedKeys"
                  node-key="id"
                  @node-click="handleCategorySelect"
                >
                  <template #default="{ node, data }">
                    <span
                      class="tree-node"
                      :class="{ selected: form.categoryId === data.id }"
                    >
                      <el-icon><Folder /></el-icon>
                      <span>{{ node.label }}</span>
                    </span>
                  </template>
                </el-tree>
              </el-scrollbar>
              <div v-if="selectedCategory" class="selected-category">
                已选择：{{ selectedCategory.name }}
              </div>
            </el-form-item>

            <el-form-item label="素材标题" prop="title">
              <el-input
                v-model="form.title"
                placeholder="请输入素材标题"
                maxlength="100"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="素材描述" prop="description">
              <el-input
                v-model="form.description"
                type="textarea"
                :rows="4"
                placeholder="请输入素材描述（可选）"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="素材类型" prop="type">
              <div class="type-grid">
                <div
                  v-for="item in materialTypes"
                  :key="item.value"
                  class="type-item"
                  :class="{ selected: form.type === item.value }"
                  @click="handleTypeSelect(item.value)"
                >
                  <el-icon :size="32"><component :is="item.icon" /></el-icon>
                  <span>{{ item.label }}</span>
                </div>
              </div>
            </el-form-item>

            <el-form-item label="访问权限" prop="permission">
              <div class="permission-grid">
                <div
                  v-for="item in permissionOptions"
                  :key="item.value"
                  class="permission-item"
                  :class="{ selected: form.permission === item.value }"
                  @click="handlePermissionSelect(item.value)"
                >
                  <div class="permission-header">
                    <span class="permission-label">{{ item.label }}</span>
                    <el-radio :model-value="form.permission" :label="item.value" />
                  </div>
                  <div class="permission-tip">{{ item.tip }}</div>
                </div>
              </div>
            </el-form-item>

            <el-form-item
              v-if="form.permission === 'department'"
              label="可见部门"
              prop="visibleDepartments"
            >
              <el-select
                v-model="form.visibleDepartments"
                multiple
                placeholder="请选择可见部门"
                style="width: 100%"
              >
                <el-option label="行政部" value="1" />
                <el-option label="技术部" value="2" />
                <el-option label="市场部" value="3" />
                <el-option label="运营部" value="4" />
              </el-select>
            </el-form-item>

            <el-form-item label="标签" prop="tags">
              <div class="tags-container">
                <el-tag
                  v-for="tag in form.tags"
                  :key="tag"
                  closable
                  @close="handleRemoveTag(tag)"
                  style="margin-right: 8px"
                >
                  {{ tag }}
                </el-tag>
                <el-input
                  v-model="form.tagInput"
                  placeholder="输入标签后按回车"
                  class="tag-input"
                  @keyup.enter="handleAddTag"
                />
              </div>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="upload-card">
          <template #header>
            <span>文件上传</span>
          </template>

          <div class="upload-area">
            <el-upload
              ref="uploadRef"
              :auto-upload="false"
              :on-change="handleFileChange"
              :on-remove="handleRemove"
              :before-upload="handleBeforeUpload"
              :limit="1"
              drag
            >
              <el-icon class="el-icon--upload"><Upload /></el-icon>
              <div class="el-upload__text">
                将文件拖到此处，或<em>点击上传</em>
              </div>
              <template #tip>
                <div class="el-upload__tip">
                  支持单个文件上传，最大 500MB
                </div>
              </template>
            </el-upload>
          </div>

          <div v-if="fileList.length > 0" class="file-info">
            <div class="file-detail">
              <el-icon :size="40">
                <Document v-if="form.type === 'document'" />
                <Picture v-else-if="form.type === 'image'" />
                <VideoCamera v-else-if="form.type === 'video'" />
                <Headset v-else-if="form.type === 'audio'" />
                <Folder v-else />
              </el-icon>
              <div class="file-meta">
                <div class="file-name">{{ fileList[0].name }}</div>
                <div class="file-size">{{ (fileList[0].size / 1024 / 1024).toFixed(2) }} MB</div>
              </div>
            </div>
          </div>

          <div class="upload-tips">
            <h4>上传说明：</h4>
            <ul>
              <li>支持格式：PDF, Word, Excel, PPT, JPG, PNG, MP4, MP3 等常见格式</li>
              <li>文件大小：单个文件最大 500MB</li>
              <li>批量上传：如需批量上传，请使用批量上传功能</li>
              <li>版本管理：同一素材可多次上传，系统会自动管理版本</li>
            </ul>
          </div>
        </el-card>

        <el-card style="margin-top: 20px">
          <template #header>
            <span>操作提示</span>
          </template>
          <div class="tips-content">
            <el-alert
              title="请确保填写完整信息"
              type="info"
              :closable="false"
              show-icon
              style="margin-bottom: 12px"
            />
            <el-alert
              title="选择合适的访问权限"
              type="warning"
              :closable="false"
              show-icon
              style="margin-bottom: 12px"
            />
            <el-alert
              title="上传完成后不可修改文件"
              type="error"
              :closable="false"
              show-icon
            />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <div class="footer-actions">
      <el-button @click="handleBack">取消</el-button>
      <el-button
        type="primary"
        :loading="uploading"
        :disabled="fileList.length === 0"
        @click="handleSubmit"
      >
        {{ uploading ? '上传中...' : '开始上传' }}
      </el-button>
    </div>

    <el-dialog
      v-model="uploadDialogVisible"
      title="确认上传"
      width="500px"
      :close-on-click-modal="false"
    >
      <div v-if="uploading" class="upload-progress">
        <el-progress
          type="circle"
          :percentage="uploadProgress"
          :status="uploadProgress === 100 ? 'success' : undefined"
        />
        <div class="progress-text">
          {{ uploadProgress === 100 ? '上传完成' : '正在上传...' }}
        </div>
      </div>
      <div v-else>
        <p>确定要上传该文件吗？</p>
        <p class="file-notice">文件：{{ fileList[0]?.name }}</p>
      </div>
      <template #footer>
        <el-button v-if="!uploading" @click="handleCancel">取消</el-button>
        <el-button
          v-if="!uploading"
          type="primary"
          :loading="uploading"
          @click="handleUpload"
        >
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.upload-container {
  padding: 20px;
}

.header-card {
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-title {
  font-size: 18px;
  font-weight: 500;
  color: #303133;
}

.form-card,
.upload-card {
  margin-bottom: 20px;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
}

.tree-node:hover {
  background: #f5f7fa;
}

.tree-node.selected {
  background: #ecf5ff;
  color: #409eff;
}

.selected-category {
  margin-top: 8px;
  padding: 8px;
  background: #f0f9eb;
  border-radius: 4px;
  color: #67c23a;
  font-size: 13px;
}

.type-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.type-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  border: 2px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.type-item:hover {
  border-color: #409eff;
  background: #ecf5ff;
}

.type-item.selected {
  border-color: #409eff;
  background: #ecf5ff;
  color: #409eff;
}

.permission-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.permission-item {
  padding: 16px;
  border: 2px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.permission-item:hover {
  border-color: #409eff;
}

.permission-item.selected {
  border-color: #409eff;
  background: #ecf5ff;
}

.permission-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.permission-label {
  font-weight: 500;
}

.permission-tip {
  font-size: 12px;
  color: #909399;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.tag-input {
  width: 150px;
}

.upload-area {
  margin-bottom: 20px;
}

.file-info {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 20px;
}

.file-detail {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file-meta {
  flex: 1;
}

.file-name {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.file-size {
  font-size: 12px;
  color: #909399;
}

.upload-tips {
  padding: 16px;
  background: #fdf6ec;
  border-radius: 8px;
}

.upload-tips h4 {
  margin: 0 0 12px 0;
  color: #e6a23c;
}

.upload-tips ul {
  margin: 0;
  padding-left: 20px;
}

.upload-tips li {
  margin-bottom: 8px;
  color: #606266;
  font-size: 13px;
  line-height: 1.6;
}

.tips-content {
  padding: 8px 0;
}

.footer-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px 24px;
  background: #fff;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  z-index: 100;
}

.upload-progress {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 0;
}

.progress-text {
  margin-top: 16px;
  font-size: 14px;
  color: #606266;
}

.file-notice {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
  color: #606266;
  font-size: 13px;
}
</style>
