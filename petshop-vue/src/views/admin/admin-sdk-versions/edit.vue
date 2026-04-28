<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑 SDK 版本' : '发布 SDK 版本' }}</span>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        style="max-width: 700px"
      >
        <el-form-item label="编程语言" prop="language">
          <el-select v-model="form.language" placeholder="请选择编程语言">
            <el-option label="JavaScript/TypeScript" value="javascript" />
            <el-option label="Python" value="python" />
            <el-option label="Java" value="java" />
            <el-option label="Go" value="go" />
            <el-option label="PHP" value="php" />
            <el-option label="C#" value="csharp" />
          </el-select>
        </el-form-item>
        <el-form-item label="版本号" prop="version">
          <el-input v-model="form.version" placeholder="请输入版本号，如：1.0.0" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入版本描述"
          />
        </el-form-item>
        <el-form-item label="下载地址" prop="downloadUrl">
          <el-input v-model="form.downloadUrl" placeholder="请输入下载地址" />
        </el-form-item>
        <el-form-item label="文档地址" prop="documentationUrl">
          <el-input v-model="form.documentationUrl" placeholder="请输入文档地址" />
        </el-form-item>
        <el-form-item label="更新日志" prop="changelog">
          <el-input
            v-model="form.changelog"
            type="textarea"
            :rows="5"
            placeholder="请输入更新日志"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">提交</el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { getSdkVersionById, createSdkVersion, updateSdkVersion, type SdkVersion } from '@/api/open-api/sdk'

const router = useRouter()
const route = useRoute()
const formRef = ref<FormInstance>()

const isEdit = computed(() => route.query.action === 'edit')

const form = reactive<Partial<SdkVersion>>({
  language: '',
  version: '',
  description: '',
  downloadUrl: '',
  documentationUrl: '',
  changelog: '',
  status: 'published'
})

const rules = reactive<FormRules>({
  language: [{ required: true, message: '请选择编程语言', trigger: 'change' }],
  version: [{ required: true, message: '请输入版本号', trigger: 'blur' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }],
  downloadUrl: [{ required: true, message: '请输入下载地址', trigger: 'blur' }],
  documentationUrl: [{ required: true, message: '请输入文档地址', trigger: 'blur' }]
})

const submitting = ref(false)

const fetchData = async () => {
  const id = Number(route.query.id)
  if (isEdit.value && id) {
    try {
      const data = await getSdkVersionById(id)
      Object.assign(form, data)
    } catch (error) {
      ElMessage.error('获取 SDK 版本详情失败')
    }
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      if (isEdit.value && form.id) {
        await updateSdkVersion(form.id, form)
        ElMessage.success('更新成功')
      } else {
        await createSdkVersion(form)
        ElMessage.success('发布成功')
      }
      handleBack()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '发布失败')
    } finally {
      submitting.value = false
    }
  })
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
