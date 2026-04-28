<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑应用' : '创建应用' }}</span>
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
        <el-form-item label="应用名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入应用名称" maxlength="50" show-word-limit />
        </el-form-item>
        <el-form-item label="应用图标" prop="icon">
          <el-input v-model="form.icon" placeholder="请输入图标 URL" />
          <el-image v-if="form.icon" :src="form.icon" style="width: 100px; height: 100px; margin-top: 10px; border-radius: 8px" />
        </el-form-item>
        <el-form-item label="应用描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入应用描述"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="form.category" placeholder="请选择应用分类">
            <el-option label="电商应用" value="ecommerce" />
            <el-option label="社交应用" value="social" />
            <el-option label="工具应用" value="tool" />
            <el-option label="企业应用" value="enterprise" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="回调地址" prop="callbackUrl">
          <el-input v-model="form.callbackUrl" placeholder="请输入回调地址，如：https://example.com/callback" />
        </el-form-item>
        <el-form-item label="IP 白名单">
          <el-tag
            v-for="(ip, index) in form.ipWhitelist"
            :key="index"
            closable
            @close="handleRemoveIp(index)"
            style="margin-right: 8px"
          >
            {{ ip }}
          </el-tag>
          <el-input
            v-model="newIp"
            placeholder="输入 IP 后按回车添加"
            style="width: 200px; display: inline-block"
            @keyup.enter="handleAddIp"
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
import { getApplicationById, createApplication, updateApplication, type Application } from '@/api/open-api/application'

const router = useRouter()
const route = useRoute()
const formRef = ref<FormInstance>()

const isEdit = computed(() => !!route.query.id)

const form = reactive<Partial<Application>>({
  name: '',
  icon: '',
  description: '',
  category: '',
  callbackUrl: '',
  ipWhitelist: []
})

const newIp = ref('')

const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入应用名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入应用描述', trigger: 'blur' },
    { max: 200, message: '不能超过 200 个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择应用分类', trigger: 'change' }
  ],
  callbackUrl: [
    { required: true, message: '请输入回调地址', trigger: 'blur' },
    { type: 'url', message: '请输入有效的 URL', trigger: 'blur' }
  ]
})

const submitting = ref(false)

const fetchData = async () => {
  const id = Number(route.query.id)
  if (isEdit.value && id) {
    try {
      const data = await getApplicationById(id)
      Object.assign(form, data)
    } catch (error) {
      ElMessage.error('获取应用详情失败')
    }
  }
}

const handleAddIp = () => {
  if (newIp.value && !form.ipWhitelist?.includes(newIp.value)) {
    form.ipWhitelist?.push(newIp.value)
    newIp.value = ''
  }
}

const handleRemoveIp = (index: number) => {
  form.ipWhitelist?.splice(index, 1)
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      if (isEdit.value && form.id) {
        await updateApplication(form.id, form)
        ElMessage.success('更新成功')
      } else {
        await createApplication(form)
        ElMessage.success('创建成功')
      }
      handleBack()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
    } finally {
      submitting.value = false
    }
  })
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  if (!isEdit.value) {
    form.ipWhitelist = []
  }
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
