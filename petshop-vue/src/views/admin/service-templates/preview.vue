<template>
  <div class="service-template-preview">
    <div class="preview-header">
      <el-page-header @back="handleBack">
        <template #content>
          <span class="page-title">模板预览</span>
        </template>
      </el-page-header>
      <div class="header-actions">
        <el-button @click="handleEdit">
          <el-icon><Edit /></el-icon>
          编辑模板
        </el-button>
        <el-button type="primary" @click="handleApply">
          <el-icon><Check /></el-icon>
          应用此模板
        </el-button>
      </div>
    </div>

    <div v-loading="loading" class="preview-body">
      <el-row :gutter="20">
        <el-col :span="16">
          <el-card class="template-card">
            <template #header>
              <div class="template-header">
                <div class="template-title">
                  <h2>{{ templateData.name }}</h2>
                  <el-tag :type="getCategoryTagType(templateData.category)">
                    {{ getCategoryLabel(templateData.category) }}
                  </el-tag>
                </div>
              </div>
            </template>

            <div class="template-description">
              <el-icon><Document /></el-icon>
              <span>{{ templateData.description || '暂无描述' }}</span>
            </div>

            <el-divider />

            <div class="template-stats">
              <el-statistic title="服务项数量" :value="templateData.serviceItems.length" />
              <el-statistic title="总时长" :value="formatDuration(totalDuration)" />
              <el-statistic title="总价格" :value="totalPrice" :precision="2">
                <template #suffix>
                  <span style="font-size: 14px">元</span>
                </template>
              </el-statistic>
              <el-statistic title="使用次数" :value="templateData.usageCount" />
            </div>

            <el-divider content-position="left">
              <span class="section-title">服务项明细</span>
            </el-divider>

            <el-table :data="sortedServiceItems" border stripe class="service-items-table">
              <el-table-column label="序号" width="60" type="index" align="center" />
              <el-table-column prop="name" label="服务名称" min-width="180" />
              <el-table-column prop="description" label="服务描述" min-width="250" show-overflow-tooltip />
              <el-table-column prop="price" label="价格" width="120" align="right">
                <template #default="{ row }">
                  <span class="price">¥{{ row.price.toFixed(2) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="duration" label="时长" width="120" align="right">
                <template #default="{ row }">
                  {{ row.duration }}分钟
                </template>
              </el-table-column>
            </el-table>

            <div class="price-breakdown">
              <h4>价格明细</h4>
              <el-descriptions :column="1" border size="small">
                <el-descriptions-item label="服务项数量">
                  {{ templateData.serviceItems.length }} 个
                </el-descriptions-item>
                <el-descriptions-item label="总时长">
                  {{ formatDuration(totalDuration) }}
                </el-descriptions-item>
                <el-descriptions-item label="原价总计">
                  <span class="original-price">¥{{ totalPrice.toFixed(2) }}</span>
                </el-descriptions-item>
                <el-descriptions-item label="优惠">
                  <span class="discount">-¥0.00</span>
                </el-descriptions-item>
                <el-descriptions-item label="应付总额" label-class-name="total-label">
                  <span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </el-card>

          <el-card class="usage-info-card" style="margin-top: 20px">
            <template #header>
              <span class="card-title">模板使用说明</span>
            </template>

            <el-timeline>
              <el-timeline-item timestamp="步骤 1" placement="top" type="primary">
                <el-card>
                  <h4>确认模板信息</h4>
                  <p>仔细查看模板包含的服务项、价格和时长，确保符合您的需求。</p>
                </el-card>
              </el-timeline-item>
              <el-timeline-item timestamp="步骤 2" placement="top" type="primary">
                <el-card>
                  <h4>点击应用模板</h4>
                  <p>点击右上角"应用此模板"按钮，开始创建服务。</p>
                </el-card>
              </el-timeline-item>
              <el-timeline-item timestamp="步骤 3" placement="top" type="primary">
                <el-card>
                  <h4>自定义配置</h4>
                  <p>根据实际需求调整服务项的价格、时长等信息。</p>
                </el-card>
              </el-timeline-item>
              <el-timeline-item timestamp="步骤 4" placement="top" type="primary">
                <el-card>
                  <h4>完成创建</h4>
                  <p>确认信息无误后保存，模板将自动应用到您的店铺。</p>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card class="apply-card">
            <template #header>
              <span class="card-title">应用模板</span>
            </template>

            <div class="apply-form">
              <el-form label-width="100px" size="default">
                <el-form-item label="模板名称">
                  <span>{{ templateData.name }}</span>
                </el-form-item>
                <el-form-item label="适用类目">
                  <el-tag :type="getCategoryTagType(templateData.category)">
                    {{ getCategoryLabel(templateData.category) }}
                  </el-tag>
                </el-form-item>
                <el-form-item label="服务项数量">
                  <span>{{ templateData.serviceItems.length }} 个</span>
                </el-form-item>
                <el-form-item label="总时长">
                  <span>{{ formatDuration(totalDuration) }}</span>
                </el-form-item>
                <el-form-item label="总价格">
                  <span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
                </el-form-item>
                <el-form-item label="使用次数">
                  <span>{{ templateData.usageCount }} 次</span>
                </el-form-item>
              </el-form>

              <el-divider />

              <el-alert
                title="应用提示"
                description="应用模板后，您可以根据实际需求对服务项进行个性化调整。"
                type="info"
                :closable="false"
                show-icon
                style="margin-bottom: 20px"
              />

              <el-button
                type="primary"
                size="large"
                style="width: 100%"
                @click="handleApply"
              >
                <el-icon><Check /></el-icon>
                立即应用
              </el-button>
            </div>
          </el-card>

          <el-card class="tips-card" style="margin-top: 20px">
            <template #header>
              <span class="card-title">温馨提示</span>
            </template>

            <ul class="tips-list">
              <li>模板应用后会自动创建相应的服务项目</li>
              <li>您可以根据实际需求调整价格和服务内容</li>
              <li>同一模板可以多次应用创建不同服务</li>
              <li>模板使用次数越多，说明越受商家欢迎</li>
              <li>如有疑问，可联系客服获取帮助</li>
            </ul>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-dialog v-model="applyDialogVisible" title="应用模板" width="600px">
      <div class="apply-dialog-content">
        <el-form :model="applyForm" label-width="100px">
          <el-form-item label="选择店铺">
            <el-select
              v-model="applyForm.merchantId"
              placeholder="请选择要应用的店铺"
              style="width: 100%"
            >
              <el-option
                v-for="merchant in merchantList"
                :key="merchant.id"
                :label="merchant.name"
                :value="merchant.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="价格调整">
            <el-radio-group v-model="applyForm.priceAdjustment">
              <el-radio :label="1">不调整</el-radio>
              <el-radio :label="0.9">9 折</el-radio>
              <el-radio :label="0.85">85 折</el-radio>
              <el-radio :label="0.8">8 折</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="备注说明">
            <el-input
              v-model="applyForm.remark"
              type="textarea"
              :rows="3"
              placeholder="请输入备注说明（选填）"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="applyDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="applyLoading" @click="confirmApply">
          确定应用
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Edit, Check, Document } from '@element-plus/icons-vue'
import type { Component } from 'vue'
import {
  getServiceTemplateDetail,
  applyServiceTemplate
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

interface Merchant {
  id: number | string
  name: string
}

interface ApplyForm {
  merchantId: string
  priceAdjustment: number
  remark: string
}

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const applyLoading = ref(false)
const applyDialogVisible = ref(false)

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

const merchantList = ref<Merchant[]>([
  { id: '1', name: '测试店铺 1' },
  { id: '2', name: '测试店铺 2' }
])

const applyForm = reactive<ApplyForm>({
  merchantId: '',
  priceAdjustment: 1,
  remark: ''
})

const totalDuration = computed(() => {
  return templateData.serviceItems.reduce((sum, item) => sum + item.duration, 0)
})

const totalPrice = computed(() => {
  return templateData.serviceItems.reduce((sum, item) => sum + item.price, 0)
})

const sortedServiceItems = computed(() => {
  return [...templateData.serviceItems].sort((a, b) => a.sort - b.sort)
})

const categoryMap: Record<string, { label: string; type: string }> = {
  grooming: { label: '宠物美容', type: 'primary' },
  medical: { label: '宠物医疗', type: 'danger' },
  training: { label: '宠物训练', type: 'warning' },
  boarding: { label: '宠物寄养', type: 'info' },
  photography: { label: '宠物摄影', type: 'success' },
  other: { label: '其他', type: 'info' }
}

const getCategoryLabel = (category: string): string => {
  return categoryMap[category]?.label || category
}

const getCategoryTagType = (category: string): string => {
  return categoryMap[category]?.type || 'info'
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

const handleBack = () => {
  router.back()
}

const handleEdit = () => {
  router.push(`/admin/service-templates/edit?id=${templateData.id}`)
}

const handleApply = () => {
  if (templateData.status !== 'enabled') {
    ElMessage.warning('该模板已禁用，无法应用')
    return
  }
  applyDialogVisible.value = true
}

const confirmApply = async () => {
  if (!applyForm.merchantId) {
    ElMessage.warning('请选择要应用的店铺')
    return
  }

  applyLoading.value = true
  try {
    await applyServiceTemplate(templateData.id, {
      merchantId: applyForm.merchantId,
      customization: {
        priceAdjustment: applyForm.priceAdjustment,
        remark: applyForm.remark
      }
    })
    
    ElMessage.success('模板应用成功')
    applyDialogVisible.value = false
    router.push('/admin/service-templates')
  } catch (error) {
    ElMessage.error('模板应用失败')
  } finally {
    applyLoading.value = false
  }
}

onMounted(() => {
  if (route.query.id) {
    loadTemplateDetail()
  } else {
    ElMessage.error('模板 ID 不能为空')
    router.back()
  }
})
</script>

<style scoped lang="scss">
.service-template-preview {
  padding: 20px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  .header-actions {
    display: flex;
    gap: 10px;
  }
}

.preview-body {
  min-height: 500px;
}

.template-header {
  .template-title {
    display: flex;
    align-items: center;
    gap: 15px;

    h2 {
      margin: 0;
      font-size: 20px;
      color: var(--el-text-color-primary);
    }
  }
}

.template-description {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 15px;
  background: var(--el-fill-color-light);
  border-radius: 4px;
  color: var(--el-text-color-regular);
  margin-bottom: 20px;

  .el-icon {
    flex-shrink: 0;
    color: var(--el-color-primary);
  }
}

.template-stats {
  display: flex;
  justify-content: space-around;
  padding: 20px 0;
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
}

.service-items-table {
  margin-bottom: 20px;
}

.price-breakdown {
  h4 {
    margin: 0 0 15px;
    font-size: 14px;
    font-weight: 500;
  }

  .original-price {
    text-decoration: line-through;
    color: var(--el-text-color-secondary);
  }

  .discount {
    color: var(--el-color-danger);
  }

  .total-label {
    font-weight: 500;
  }

  .total-price {
    font-size: 18px;
    font-weight: 600;
    color: var(--el-color-danger);
  }
}

.card-title {
  font-size: 16px;
  font-weight: 500;
}

.apply-form {
  .total-price {
    font-size: 18px;
    font-weight: 600;
    color: var(--el-color-danger);
  }
}

.tips-list {
  margin: 0;
  padding-left: 20px;

  li {
    margin-bottom: 10px;
    color: var(--el-text-color-regular);
    line-height: 1.6;
  }
}

.apply-dialog-content {
  padding: 10px 0;
}

.price {
  color: var(--el-color-danger);
  font-weight: 500;
}
</style>
