<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isAudit ? '应用审核' : '应用详情' }}</span>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-descriptions title="应用信息" :column="2" border>
        <el-descriptions-item label="应用 ID">{{ application.id }}</el-descriptions-item>
        <el-descriptions-item label="应用名称">{{ application.name }}</el-descriptions-item>
        <el-descriptions-item label="图标">
          <el-image v-if="application.icon" :src="application.icon" :preview-src-list="[application.icon]" style="width: 50px; height: 50px" />
        </el-descriptions-item>
        <el-descriptions-item label="分类">{{ application.category }}</el-descriptions-item>
        <el-descriptions-item label="所有者">{{ application.ownerName }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(application.status)">
            {{ getStatusText(application.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ application.description }}</el-descriptions-item>
        <el-descriptions-item label="回调地址" :span="2">{{ application.callbackUrl }}</el-descriptions-item>
        <el-descriptions-item label="IP 白名单" :span="2">
          <el-tag v-for="ip in application.ipWhitelist" :key="ip" style="margin-right: 8px">
            {{ ip }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ application.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ application.updatedAt }}</el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <el-form
        v-if="isAudit && application.status === 'pending'"
        :model="auditForm"
        label-width="100px"
        style="margin-top: 20px"
      >
        <h3>审核操作</h3>
        <el-form-item label="审核结果">
          <el-radio-group v-model="auditForm.status">
            <el-radio label="approved">通过</el-radio>
            <el-radio label="rejected">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="拒绝原因" v-if="auditForm.status === 'rejected'">
          <el-input
            v-model="auditForm.reason"
            type="textarea"
            :rows="4"
            placeholder="请输入拒绝原因"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmitAudit" :loading="submitting">提交审核</el-button>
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
import { getApplicationById, auditApplication, type Application } from '@/api/open-api/application'

const router = useRouter()
const route = useRoute()

const isAudit = computed(() => route.query.action === 'audit')

const application = reactive<Application>({
  id: 0,
  name: '',
  description: '',
  icon: '',
  ownerId: 0,
  ownerName: '',
  category: '',
  status: 'pending',
  callbackUrl: '',
  ipWhitelist: [],
  createdAt: '',
  updatedAt: ''
})

const auditForm = reactive({
  status: 'approved' as 'approved' | 'rejected',
  reason: ''
})

const submitting = ref(false)

const fetchData = async () => {
  const id = Number(route.query.id)
  if (!id) {
    ElMessage.error('应用 ID 无效')
    return
  }

  try {
    const data = await getApplicationById(id)
    Object.assign(application, data)
  } catch (error) {
    ElMessage.error('获取应用详情失败')
  }
}

const handleSubmitAudit = async () => {
  if (auditForm.status === 'rejected' && !auditForm.reason) {
    ElMessage.warning('请输入拒绝原因')
    return
  }

  submitting.value = true
  try {
    await auditApplication(application.id, auditForm)
    ElMessage.success('审核成功')
    handleBack()
  } catch (error) {
    ElMessage.error('审核失败')
  } finally {
    submitting.value = false
  }
}

const handleBack = () => {
  router.back()
}

const getStatusType = (status: string) => {
  const types: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return texts[status] || status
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

.el-descriptions {
  margin-top: 20px;
}

h3 {
  margin-bottom: 20px;
}
</style>
