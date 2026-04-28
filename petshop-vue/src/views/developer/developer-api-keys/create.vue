<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>创建密钥</span>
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
        <el-form-item label="所属应用" prop="applicationId">
          <el-select v-model="form.applicationId" placeholder="请选择应用" style="width: 100%">
            <el-option
              v-for="app in applications"
              :key="app.id"
              :label="app.name"
              :value="app.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="密钥名称" prop="keyName">
          <el-input v-model="form.keyName" placeholder="请输入密钥名称" maxlength="50" show-word-limit />
        </el-form-item>
        <el-form-item label="密钥类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择密钥类型">
            <el-option label="测试密钥" value="test">
              <span>测试密钥</span>
              <el-tag size="small" type="warning" style="margin-left: 8px">测试环境使用</el-tag>
            </el-option>
            <el-option label="生产密钥" value="production">
              <span>生产密钥</span>
              <el-tag size="small" type="danger" style="margin-left: 8px">生产环境使用</el-tag>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="权限范围" prop="permissions">
          <el-select
            v-model="form.permissions"
            multiple
            placeholder="请选择权限范围"
            style="width: 100%"
          >
            <el-option label="读取用户信息" value="user:read" />
            <el-option label="管理用户" value="user:write" />
            <el-option label="读取订单" value="order:read" />
            <el-option label="管理订单" value="order:write" />
            <el-option label="读取商品" value="product:read" />
            <el-option label="管理商品" value="product:write" />
            <el-option label="读取服务" value="service:read" />
            <el-option label="管理服务" value="service:write" />
          </el-select>
        </el-form-item>
        <el-form-item label="过期时间">
          <el-date-picker
            v-model="form.expiresAt"
            type="datetime"
            placeholder="选择过期时间（可选）"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">创建密钥</el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>

      <el-dialog v-model="resultDialogVisible" title="密钥创建成功" width="600px" :close-on-click-modal="false" :close-on-press-escape="false">
        <el-alert
          title="请妥善保管密钥信息"
          type="warning"
          description="密钥只会显示一次，关闭后将无法再次查看，请复制保存。"
          show-icon
          style="margin-bottom: 20px"
        />
        <el-descriptions :column="1" border>
          <el-descriptions-item label="密钥名称">{{ createdKey?.keyName }}</el-descriptions-item>
          <el-descriptions-item label="API Key">
            <div style="display: flex; justify-content: space-between; align-items: center">
              <span>{{ createdKey?.apiKey }}</span>
              <el-button size="small" @click="copyToClipboard(createdKey?.apiKey)">复制</el-button>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="Secret Key" v-if="secretKey">
            <div style="display: flex; justify-content: space-between; align-items: center">
              <span style="font-family: monospace">{{ secretKey }}</span>
              <el-button size="small" @click="copyToClipboard(secretKey)">复制</el-button>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="类型">{{ createdKey?.type === 'production' ? '生产密钥' : '测试密钥' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ createdKey?.createdAt }}</el-descriptions-item>
        </el-descriptions>
        <template #footer>
          <el-button type="primary" @click="handleCloseResult">我知道了</el-button>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { createApiKey, type CreateApiKeyParams, type ApiKey } from '@/api/open-api/api-key'
import { getMyApplications, type Application } from '@/api/open-api/application'

const router = useRouter()
const route = useRoute()

const formRef = ref<FormInstance>()

const form = reactive<CreateApiKeyParams>({
  applicationId: 0,
  keyName: '',
  type: 'test',
  permissions: [],
  expiresAt: undefined
})

const applications = ref<Application[]>([])
const submitting = ref(false)

const createdKey = ref<ApiKey | null>(null)
const secretKey = ref<string>('')
const resultDialogVisible = ref(false)

const rules = reactive<FormRules>({
  applicationId: [{ required: true, message: '请选择应用', trigger: 'change' }],
  keyName: [{ required: true, message: '请输入密钥名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择密钥类型', trigger: 'change' }],
  permissions: [{ required: true, message: '请选择权限范围', trigger: 'change', type: 'array' }]
})

const fetchApplications = async () => {
  try {
    const data = await getMyApplications({})
    applications.value = data || []
    
    const applicationId = Number(route.query.applicationId)
    if (applicationId && applications.value.find(app => app.id === applicationId)) {
      form.applicationId = applicationId
    }
  } catch (error) {
    ElMessage.error('获取应用列表失败')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const data = await createApiKey(form)
      createdKey.value = data.apiKey
      secretKey.value = data.secretKey || ''
      resultDialogVisible.value = true
    } catch (error) {
      ElMessage.error('创建密钥失败')
    } finally {
      submitting.value = false
    }
  })
}

const copyToClipboard = (text: string | undefined) => {
  if (!text) return
  navigator.clipboard.writeText(text)
  ElMessage.success('复制成功')
}

const handleCloseResult = () => {
  resultDialogVisible.value = false
  router.back()
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  fetchApplications()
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
