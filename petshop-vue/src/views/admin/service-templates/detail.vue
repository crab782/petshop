<template>
  <div class="service-template-detail">
    <el-page-header @back="handleBack">
      <template #content>
        <span class="page-title">服务模板详情</span>
      </template>
    </el-page-header>

    <div v-loading="loading" class="detail-content">
      <el-row :gutter="20" style="margin-top: 20px">
        <el-col :span="16">
          <el-card class="info-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">基本信息</span>
                <el-tag :type="templateData.status === 'enabled' ? 'success' : 'info'">
                  {{ templateData.status === 'enabled' ? '已启用' : '已禁用' }}
                </el-tag>
              </div>
            </template>

            <el-descriptions :column="2" border>
              <el-descriptions-item label="模板 ID">{{ templateData.id }}</el-descriptions-item>
              <el-descriptions-item label="模板名称">{{ templateData.name }}</el-descriptions-item>
              <el-descriptions-item label="适用类目" :span="2">
                <el-tag :type="getCategoryTagType(templateData.category)">
                  {{ getCategoryLabel(templateData.category) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="模板描述" :span="2">
                {{ templateData.description || '暂无描述' }}
              </el-descriptions-item>
              <el-descriptions-item label="创建时间">
                {{ formatDate(templateData.createdAt) }}
              </el-descriptions-item>
              <el-descriptions-item label="更新时间">
                {{ formatDate(templateData.updatedAt) }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>

          <el-card class="service-items-card" style="margin-top: 20px">
            <template #header>
              <div class="card-header">
                <span class="card-title">服务项列表</span>
                <el-button type="primary" size="small" @click="handleEditTemplate">
                  编辑模板
                </el-button>
              </div>
            </template>

            <el-table :data="templateData.serviceItems" border stripe>
              <el-table-column label="序号" width="60" type="index" align="center" />
              <el-table-column prop="name" label="服务名称" min-width="180" />
              <el-table-column prop="description" label="服务描述" min-width="200" show-overflow-tooltip />
              <el-table-column prop="price" label="价格 (元)" width="120" align="right">
                <template #default="{ row }">
                  <span class="price-text">¥{{ row.price.toFixed(2) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="duration" label="时长 (分钟)" width="120" align="right" />
              <el-table-column prop="sort" label="排序" width="80" align="center" />
            </el-table>

            <div class="service-items-summary">
              <el-statistic title="服务项数量" :value="templateData.serviceItems.length" />
              <el-statistic title="总时长 (分钟)" :value="totalDuration" />
              <el-statistic title="总价 (元)" :value="totalPrice" :precision="2" />
            </div>
          </el-card>

          <el-card class="usage-stats-card" style="margin-top: 20px">
            <template #header>
              <span class="card-title">使用统计</span>
            </template>

            <el-row :gutter="20">
              <el-col :span="8">
                <el-statistic title="使用次数" :value="usageStats.usageCount" />
              </el-col>
              <el-col :span="8">
                <el-statistic title="创建服务数" :value="usageStats.serviceCount" />
              </el-col>
              <el-col :span="8">
                <el-statistic title="最近使用时间" :value="formatRelativeTime(usageStats.lastUsedAt)" />
              </el-col>
            </el-row>

            <el-divider />

            <div class="merchant-list">
              <h4 class="section-title">使用商家列表</h4>
              <el-table :data="usageStats.merchants" border style="margin-top: 15px">
                <el-table-column prop="merchantName" label="商家名称" min-width="200" />
                <el-table-column prop="serviceCount" label="创建服务数" width="120" align="center" />
                <el-table-column prop="appliedAt" label="应用时间" width="180" align="center">
                  <template #default="{ row }">
                    {{ formatDate(row.appliedAt) }}
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card class="actions-card">
            <template #header>
              <span class="card-title">快捷操作</span>
            </template>

            <div class="action-buttons">
              <el-button type="primary" style="width: 100%" @click="handleEditTemplate">
                编辑模板
              </el-button>
              <el-button style="width: 100%" @click="handleCopyTemplate">
                复制模板
              </el-button>
              <el-button style="width: 100%" @click="handlePreview">
                预览模板
              </el-button>
              <el-button
                :type="templateData.status === 'enabled' ? 'warning' : 'success'"
                style="width: 100%"
                @click="handleToggleStatus"
              >
                {{ templateData.status === 'enabled' ? '禁用模板' : '启用模板' }}
              </el-button>
              <el-divider />
              <el-button type="danger" plain style="width: 100%" @click="handleDelete">
                删除模板
              </el-button>
            </div>
          </el-card>

          <el-card class="category-card" style="margin-top: 20px">
            <template #header>
              <span class="card-title">类目信息</span>
            </template>

            <div class="category-info">
              <el-icon :size="48" :color="getCategoryColor(templateData.category)">
                <component :is="getCategoryIcon(templateData.category)" />
              </el-icon>
              <div class="category-text">
                <h4>{{ getCategoryLabel(templateData.category) }}</h4>
                <p>适用商家数量：{{ usageStats.merchantCount || 0 }}</p>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-dialog v-model="previewVisible" title="模板预览" width="800px">
      <div class="preview-content">
        <h3>{{ templateData.name }}</h3>
        <p class="preview-description">{{ templateData.description }}</p>
        <el-divider />
        <div class="preview-meta">
          <span>类目：{{ getCategoryLabel(templateData.category) }}</span>
          <span>服务项：{{ templateData.serviceItems.length }} 个</span>
          <span>总时长：{{ formatDuration(totalDuration) }}</span>
          <span>总价：¥{{ totalPrice.toFixed(2) }}</span>
        </div>
        <el-divider />
        <el-table :data="templateData.serviceItems" border stripe>
          <el-table-column prop="name" label="服务名称" />
          <el-table-column prop="description" label="描述" show-overflow-tooltip />
          <el-table-column prop="price" label="价格 (元)" align="right">
            <template #default="{ row }">¥{{ row.price.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="duration" label="时长 (分钟)" align="right" />
        </el-table>
      </div>
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Shop,
  MedicineBottle,
  Education,
  House,
  Camera,
  QuestionFilled
} from '@element-plus/icons-vue'
import type { Component } from 'vue'
import {
  getServiceTemplateDetail,
  getServiceTemplateUsageStats,
  deleteServiceTemplate,
  toggleServiceTemplate,
  copyServiceTemplate
} from '@/api/serviceTemplate'

interface ServiceItem {
  name: string
  description: string
  price: number
  duration: number
  sort: number
}

interface TemplateData {
  id: number | string
  name: string
  description: string
  category: string
  status: 'enabled' | 'disabled'
  serviceItems: ServiceItem[]
  serviceItemCount: number
  usageCount: number
  createdAt: string
  updatedAt: string
}

interface UsageStats {
  usageCount: number
  serviceCount: number
  merchantCount: number
  lastUsedAt: string
  merchants: Array<{
    merchantName: string
    serviceCount: number
    appliedAt: string
  }>
}

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const previewVisible = ref(false)

const templateData = reactive<TemplateData>({
  id: '',
  name: '',
  description: '',
  category: '',
  status: 'enabled',
  serviceItems: [],
  serviceItemCount: 0,
  usageCount: 0,
  createdAt: '',
  updatedAt: ''
})

const usageStats = reactive<UsageStats>({
  usageCount: 0,
  serviceCount: 0,
  merchantCount: 0,
  lastUsedAt: '',
  merchants: []
})

const totalDuration = computed(() => {
  return templateData.serviceItems.reduce((sum, item) => sum + item.duration, 0)
})

const totalPrice = computed(() => {
  return templateData.serviceItems.reduce((sum, item) => sum + item.price, 0)
})

const categoryMap: Record<string, { label: string; type: string; icon: Component; color: string }> = {
  grooming: { label: '宠物美容', type: 'primary', icon: Shop, color: '#409EFF' },
  medical: { label: '宠物医疗', type: 'danger', icon: MedicineBottle, color: '#F56C6C' },
  training: { label: '宠物训练', type: 'warning', icon: Education, color: '#E6A23C' },
  boarding: { label: '宠物寄养', type: 'info', icon: House, color: '#909399' },
  photography: { label: '宠物摄影', type: 'success', icon: Camera, color: '#67C23A' },
  other: { label: '其他', type: 'info', icon: QuestionFilled, color: '#909399' }
}

const getCategoryLabel = (category: string): string => {
  return categoryMap[category]?.label || category
}

const getCategoryTagType = (category: string): string => {
  return categoryMap[category]?.type || 'info'
}

const getCategoryIcon = (category: string): Component => {
  return categoryMap[category]?.icon || QuestionFilled
}

const getCategoryColor = (category: string): string => {
  return categoryMap[category]?.color || '#909399'
}

const formatDate = (dateString: string): string => {
  if (!dateString) return '暂无数据'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatRelativeTime = (dateString: string): string => {
  if (!dateString) return '暂无数据'
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days === 0) return '今天'
  if (days === 1) return '1 天前'
  if (days < 7) return `${days}天前`
  if (days < 30) return `${Math.floor(days / 7)}周前`
  if (days < 365) return `${Math.floor(days / 30)}月前`
  return `${Math.floor(days / 365)}年前`
}

const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours > 0) {
    return `${hours}小时${mins}分钟`
  }
  return `${mins}分钟`
}

const loadTemplateDetail = async () => {
  loading.value = true
  try {
    const res = await getServiceTemplateDetail(route.query.id)
    const data = res.data
    
    Object.assign(templateData, data)
  } catch (error) {
    ElMessage.error('加载模板详情失败')
  } finally {
    loading.value = false
  }
}

const loadUsageStats = async () => {
  try {
    const res = await getServiceTemplateUsageStats(route.query.id)
    const data = res.data
    Object.assign(usageStats, data)
  } catch (error) {
    console.error('加载使用统计失败', error)
  }
}

const handleBack = () => {
  router.back()
}

const handleEditTemplate = () => {
  router.push(`/admin/service-templates/edit?id=${templateData.id}`)
}

const handleCopyTemplate = async () => {
  try {
    await ElMessageBox.confirm('确定要复制该模板吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await copyServiceTemplate(templateData.id)
    ElMessage.success('复制成功')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('复制失败')
    }
  }
}

const handlePreview = () => {
  previewVisible.value = true
}

const handleToggleStatus = async () => {
  const newStatus = templateData.status === 'enabled' ? 'disabled' : 'enabled'
  const action = newStatus === 'enabled' ? '启用' : '禁用'
  
  try {
    await ElMessageBox.confirm(`确定要${action}该模板吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await toggleServiceTemplate(templateData.id, { status: newStatus })
    templateData.status = newStatus
    ElMessage.success(`${action}成功`)
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
    }
  }
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除该模板吗？此操作不可恢复！', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteServiceTemplate(templateData.id)
    ElMessage.success('删除成功')
    router.push('/admin/service-templates')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  if (route.query.id) {
    loadTemplateDetail()
    loadUsageStats()
  } else {
    ElMessage.error('模板 ID 不能为空')
    router.back()
  }
})
</script>

<style scoped lang="scss">
.service-template-detail {
  padding: 20px;
}

.page-title {
  font-size: 18px;
  font-weight: 500;
}

.detail-content {
  min-height: 500px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 500;
}

.price-text {
  color: var(--el-color-danger);
  font-weight: 500;
}

.service-items-summary {
  display: flex;
  gap: 40px;
  padding: 20px;
  background: var(--el-fill-color-light);
  border-radius: 4px;
  margin-top: 20px;
}

.section-title {
  margin: 0 0 15px;
  font-size: 14px;
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.category-info {
  display: flex;
  align-items: center;
  gap: 15px;

  .category-text {
    h4 {
      margin: 0 0 8px;
      font-size: 16px;
      color: var(--el-text-color-primary);
    }

    p {
      margin: 0;
      font-size: 13px;
      color: var(--el-text-color-secondary);
    }
  }
}

.preview-content {
  h3 {
    margin: 0 0 10px;
    color: var(--el-text-color-primary);
  }

  .preview-description {
    color: var(--el-text-color-secondary);
    margin: 0 0 20px;
  }

  .preview-meta {
    display: flex;
    gap: 20px;
    color: var(--el-text-color-regular);
    margin-bottom: 20px;
  }
}
</style>
