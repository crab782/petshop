<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import type { Document, CreateDocumentData, Staff } from '@/api/oa'
import { createDocument, updateDocument, getDocumentById, getStaffList } from '@/api/oa'

const route = useRoute()
const router = useRouter()
const formRef = ref()

// 加载状态
const loading = ref(false)
const submitting = ref(false)

// 表单数据
const formData = reactive<CreateDocumentData>({
  title: '',
  type: '',
  content: '',
  readScope: []
})

// 表单验证规则
const rules = {
  title: [
    { required: true, message: '请输入公文标题', trigger: 'blur' },
    { min: 2, max: 255, message: '长度在 2 到 255 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择公文类型', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入公文内容', trigger: 'blur' }
  ]
}

// 公文类型选项
const typeOptions = [
  { value: 'notice', label: '通知' },
  { value: 'announcement', label: '公告' },
  { value: 'policy', label: '政策' },
  { value: 'report', label: '报告' },
  { value: 'other', label: '其他' }
]

// 员工列表
const staffList = ref<Staff[]>([])

// 是否为编辑模式
const isEdit = ref(false)
const documentId = ref<number | undefined>()

// 获取员工列表
const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

// 获取公文详情（编辑模式）
const getDocumentDetail = async (id: number) => {
  loading.value = true
  try {
    const doc = await getDocumentById(id)
    formData.title = doc.title
    formData.type = doc.type
    formData.content = doc.content
    formData.readScope = doc.readScope || []
  } catch (error) {
    console.error('获取公文详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    submitting.value = true
    try {
      if (isEdit.value && documentId.value) {
        await updateDocument(documentId.value, formData as Partial<Document>)
        ElMessage.success('更新成功')
      } else {
        await createDocument(formData)
        ElMessage.success('发布成功')
      }
      router.push('/merchant/oa/documents')
    } catch (error) {
      console.error('提交公文失败:', error)
    } finally {
      submitting.value = false
    }
  })
}

// 返回列表
const goBack = () => {
  router.back()
}

// 初始化
onMounted(async () => {
  await getStaffListData()
  
  const id = route.query.id as string
  if (id) {
    isEdit.value = true
    documentId.value = Number(id)
    await getDocumentDetail(documentId.value)
  }
})
</script>

<template>
  <div class="document-create">
    <el-card shadow="never" v-loading="loading">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="goBack">
            返回
          </el-button>
          <h2>{{ isEdit ? '编辑公文' : '发布公文' }}</h2>
        </div>
      </template>

      <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px">
        <el-form-item label="公文标题" prop="title">
          <el-input
            v-model="formData.title"
            placeholder="请输入公文标题"
            maxlength="255"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="公文类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择公文类型" style="width: 100%">
            <el-option
              v-for="option in typeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="公文内容" prop="content">
          <el-input
            v-model="formData.content"
            type="textarea"
            :rows="15"
            placeholder="请输入公文内容"
          />
        </el-form-item>

        <el-form-item label="阅读范围">
          <el-select
            v-model="formData.readScope"
            multiple
            placeholder="请选择阅读范围（可选）"
            style="width: 100%"
          >
            <el-option
              v-for="staff in staffList"
              :key="staff.id"
              :label="staff.name"
              :value="staff.id"
            />
          </el-select>
          <div class="form-item-tip">不选择则默认为所有人可见</div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="submitForm">
            {{ isEdit ? '保存' : '发布' }}
          </el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.document-create {
  padding: 20px;
  max-width: 900px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.form-item-tip {
  margin-top: 5px;
  font-size: 12px;
  color: #909399;
}
</style>
