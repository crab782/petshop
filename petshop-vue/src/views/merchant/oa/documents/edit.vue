<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import type { Document, CreateDocumentData, Staff } from '@/api/merchant/oa/document'
import { updateDocument, getDocumentDetail, getDocumentList } from '@/api/merchant/oa/document'

const route = useRoute()
const router = useRouter()
const formRef = ref()

// 加载状态
const loading = ref(false)
const submitting = ref(false)

// 表单数据
const formData = reactive<Partial<CreateDocumentData>>({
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

// 公文 ID
const documentId = ref<number>()

// 获取员工列表
const getStaffListData = async () => {
  try {
    const res = await getDocumentList({ page: 1, pageSize: 100 })
    // 这里应该调用获取员工列表的 API，暂时使用空数组
    staffList.value = []
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

// 获取公文详情
const getDocumentDetailData = async (id: number) => {
  loading.value = true
  try {
    const doc = await getDocumentDetail(id)
    formData.title = doc.title
    formData.type = doc.type
    formData.content = doc.content
    formData.readScope = doc.readScope || []
  } catch (error) {
    console.error('获取公文详情失败:', error)
    ElMessage.error('获取公文详情失败')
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
      if (documentId.value) {
        await updateDocument(documentId.value, formData)
        ElMessage.success('更新成功')
        router.push('/merchant/oa/documents')
      }
    } catch (error: any) {
      console.error('更新公文失败:', error)
      ElMessage.error(error.message || '更新失败')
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
  if (!id) {
    ElMessage.error('公文 ID 不能为空')
    router.back()
    return
  }
  
  documentId.value = Number(id)
  await getDocumentDetailData(documentId.value)
})
</script>

<template>
  <div class="document-edit">
    <el-card shadow="never" v-loading="loading">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="goBack">
            返回
          </el-button>
          <h2>编辑公文</h2>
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
            保存
          </el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.document-edit {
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
