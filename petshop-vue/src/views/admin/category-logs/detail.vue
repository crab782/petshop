<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getCategoryLogDetail } from '@/api/categoryLog'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'

interface CategoryLog {
  id: number
  operatorName: string
  operatorId: number
  operationType: string
  operationModule: string
  operationDescription: string
  operationDetail: string
  ipAddress: string
  requestUrl: string
  requestMethod: string
  requestParams: string
  responseStatus: number
  executionTime: number
  status: string
  errorMessage: string
  createdAt: string
  location?: string
}

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const logDetail = ref<CategoryLog | null>(null)

const operationTypeMap: Record<string, string> = {
  CREATE: '创建',
  UPDATE: '修改',
  DELETE: '删除',
  QUERY: '查询',
  EXPORT: '导出',
  IMPORT: '导入',
  AUDIT: '审核',
  APPROVE: '通过',
  REJECT: '拒绝'
}

const operationModuleMap: Record<string, string> = {
  CATEGORY: '分类管理',
  SERVICE: '服务管理',
  PRODUCT: '商品管理',
  USER: '用户管理',
  MERCHANT: '商家管理',
  ORDER: '订单管理',
  APPOINTMENT: '预约管理',
  REVIEW: '评价管理',
  SYSTEM: '系统管理'
}

const statusMap: Record<string, { label: string; type: string }> = {
  success: { label: '成功', type: 'success' },
  failure: { label: '失败', type: 'danger' }
}

const loadLogDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    ElMessage.error('日志 ID 不能为空')
    return
  }

  loading.value = true
  try {
    const res = await getCategoryLogDetail(id)
    if (res.code === 200) {
      logDetail.value = res.data
    } else {
      ElMessage.error(res.message || '加载日志详情失败')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '加载日志详情失败')
    console.error('Error loading log detail:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.push({ path: '/admin/category-logs' })
}

const formatJSON = (jsonString: string) => {
  try {
    if (!jsonString) return '无'
    const obj = typeof jsonString === 'string' ? JSON.parse(jsonString) : jsonString
    return JSON.stringify(obj, null, 2)
  } catch {
    return jsonString || '无'
  }
}

onMounted(() => {
  loadLogDetail()
})
</script>

<template>
  <div class="category-log-detail-container">
    <div class="page-header">
      <div class="header-left">
        <el-button link @click="handleBack">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <h2 class="page-title">操作日志详情</h2>
      </div>
    </div>

    <el-card shadow="hover" v-loading="loading">
      <el-descriptions
        v-if="logDetail"
        :column="2"
        border
      >
        <el-descriptions-item label="日志 ID">
          {{ logDetail.id }}
        </el-descriptions-item>
        <el-descriptions-item label="操作人">
          {{ logDetail.operatorName }}
        </el-descriptions-item>
        <el-descriptions-item label="操作人 ID">
          {{ logDetail.operatorId }}
        </el-descriptions-item>
        <el-descriptions-item label="操作模块">
          <el-tag size="small" type="info">
            {{ operationModuleMap[logDetail.operationModule] || logDetail.operationModule }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作类型">
          <el-tag
            size="small"
            :type="logDetail.operationType === 'DELETE' ? 'danger' : logDetail.operationType === 'CREATE' ? 'success' : 'warning'"
          >
            {{ operationTypeMap[logDetail.operationType] || logDetail.operationType }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作状态">
          <el-tag :type="statusMap[logDetail.status]?.type || 'info'" size="small">
            {{ statusMap[logDetail.status]?.label || logDetail.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="请求 URL" :span="2">
          <el-tag size="small">{{ logDetail.requestMethod }}</el-tag>
          <span style="margin-left: 10px">{{ logDetail.requestUrl }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="IP 地址">
          {{ logDetail.ipAddress }}
        </el-descriptions-item>
        <el-descriptions-item label="地理位置">
          {{ logDetail.location || '未知' }}
        </el-descriptions-item>
        <el-descriptions-item label="执行耗时">
          {{ logDetail.executionTime }} ms
        </el-descriptions-item>
        <el-descriptions-item label="响应状态">
          <el-tag :type="logDetail.responseStatus === 200 ? 'success' : 'danger'" size="small">
            {{ logDetail.responseStatus }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作时间">
          {{ logDetail.createdAt }}
        </el-descriptions-item>
        <el-descriptions-item label="操作描述" :span="2">
          {{ logDetail.operationDescription || '无' }}
        </el-descriptions-item>
      </el-descriptions>

      <el-divider v-if="logDetail" />

      <div v-if="logDetail" class="detail-section">
        <h3 class="section-title">请求参数</h3>
        <el-input
          type="textarea"
          :model-value="formatJSON(logDetail.requestParams)"
          :rows="6"
          readonly
          class="json-content"
        />
      </div>

      <el-divider v-if="logDetail && logDetail.errorMessage" />

      <div v-if="logDetail && logDetail.errorMessage" class="detail-section">
        <h3 class="section-title" style="color: #f56c6c">错误信息</h3>
        <el-alert
          :title="logDetail.errorMessage"
          type="error"
          :closable="false"
          show-icon
        />
      </div>

      <el-divider v-if="logDetail && logDetail.operationDetail" />

      <div v-if="logDetail && logDetail.operationDetail" class="detail-section">
        <h3 class="section-title">操作详情</h3>
        <el-input
          type="textarea"
          :model-value="logDetail.operationDetail"
          :rows="4"
          readonly
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.category-log-detail-container {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.detail-section {
  margin-top: 20px;
}

.section-title {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.json-content {
  font-family: 'Courier New', Courier, monospace;
  font-size: 13px;
}
</style>
