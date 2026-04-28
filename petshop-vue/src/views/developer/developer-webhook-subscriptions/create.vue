<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑订阅' : '创建订阅' }}</span>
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
        <el-form-item label="事件类型" prop="eventTypes">
          <el-select
            v-model="form.eventTypes"
            multiple
            placeholder="请选择要订阅的事件类型"
            style="width: 100%"
          >
            <el-option label="订单创建" value="order.created" />
            <el-option label="订单支付" value="order.paid" />
            <el-option label="订单完成" value="order.completed" />
            <el-option label="订单取消" value="order.cancelled" />
            <el-option label="订单退款" value="order.refunded" />
            <el-option label="商品上架" value="product.listed" />
            <el-option label="商品下架" value="product.unlisted" />
            <el-option label="商品库存变更" value="product.stock_changed" />
            <el-option label="服务预约" value="service.appointed" />
            <el-option label="服务完成" value="service.completed" />
            <el-option label="用户注册" value="user.registered" />
            <el-option label="用户登录" value="user.logged_in" />
          </el-select>
          <div style="margin-top: 5px; color: #999; font-size: 12px">
            可多选，选择要订阅的事件类型
          </div>
        </el-form-item>
        <el-form-item label="回调 URL" prop="callbackUrl">
          <el-input v-model="form.callbackUrl" placeholder="请输入接收 Webhook 的回调 URL" />
          <div style="margin-top: 5px; color: #999; font-size: 12px">
            确保该 URL 可以接收 POST 请求
          </div>
        </el-form-item>
        <el-form-item label="签名密钥" prop="secretKey">
          <el-input v-model="form.secretKey" placeholder="请输入签名密钥（可选，用于验证 Webhook 来源）" />
          <div style="margin-top: 5px; color: #999; font-size: 12px">
            建议使用随机字符串，用于验证 Webhook 请求的签名
          </div>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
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
import { getWebhookSubscriptionById, createWebhookSubscription, updateWebhookSubscription } from '@/api/open-api/webhook'
import { getMyApplications, type Application } from '@/api/open-api/application'

const router = useRouter()
const route = useRoute()

const formRef = ref<FormInstance>()

const isEdit = computed(() => !!route.query.id)

const form = reactive({
  applicationId: 0,
  eventTypes: [] as string[],
  callbackUrl: '',
  secretKey: ''
})

const applications = ref<Application[]>([])
const submitting = ref(false)

const rules = reactive<FormRules>({
  applicationId: [{ required: true, message: '请选择应用', trigger: 'change' }],
  eventTypes: [{ required: true, message: '请选择事件类型', trigger: 'change', type: 'array' }],
  callbackUrl: [
    { required: true, message: '请输入回调 URL', trigger: 'blur' },
    { type: 'url', message: '请输入有效的 URL', trigger: 'blur' }
  ]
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

const fetchData = async () => {
  const id = Number(route.query.id)
  if (isEdit.value && id) {
    try {
      const data = await getWebhookSubscriptionById(id)
      form.applicationId = data.applicationId
      form.eventTypes = data.eventTypes
      form.callbackUrl = data.callbackUrl
      form.secretKey = data.secretKey
    } catch (error) {
      ElMessage.error('获取订阅详情失败')
    }
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      if (isEdit.value && form.applicationId) {
        const id = Number(route.query.id)
        await updateWebhookSubscription(id, form)
        ElMessage.success('更新成功')
      } else {
        await createWebhookSubscription(form)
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
  fetchApplications()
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
