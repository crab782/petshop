<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getCategoryAccessRuleDetail } from '@/api/categoryAccessRule'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'

interface Condition {
  id?: number
  conditionType: string
  operator: string
  value: string | number | string[]
  description?: string
}

interface CategoryAccessRule {
  id: number
  ruleName: string
  description: string
  categoryIds: number[]
  categoryNames: string[]
  ruleType: string
  conditionCombination: 'AND' | 'OR'
  conditions: Condition[]
  enabled: boolean
  createdAt: string
  updatedAt: string
}

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const ruleDetail = ref<CategoryAccessRule | null>(null)

const ruleTypeMap: Record<string, string> = {
  QUALIFICATION: '资质类型',
  CERTIFICATION: '认证状态',
  BUSINESS_YEARS: '经营年限',
  CREDIT_SCORE: '信用评分',
  SERVICE_COUNT: '服务数量',
  SALES_AMOUNT: '销售金额'
}

const conditionTypeMap: Record<string, string> = {
  HAS_QUALIFICATION: '拥有资质',
  CERTIFICATION_STATUS: '认证状态',
  BUSINESS_YEARS_GREATER: '经营年限大于',
  BUSINESS_YEARS_LESS: '经营年限小于',
  CREDIT_SCORE_GREATER: '信用评分大于',
  CREDIT_SCORE_LESS: '信用评分小于',
  SERVICE_COUNT_GREATER: '服务数量大于',
  SERVICE_COUNT_LESS: '服务数量小于',
  SALES_AMOUNT_GREATER: '销售金额大于',
  SALES_AMOUNT_LESS: '销售金额小于'
}

const loadRuleDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    ElMessage.error('规则 ID 不能为空')
    return
  }

  loading.value = true
  try {
    const data = await getCategoryAccessRuleDetail(id)
    ruleDetail.value = data
  } catch (error: any) {
    ElMessage.error(error.message || '加载规则详情失败')
    console.error('Error loading rule detail:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.push({ path: '/admin/category-access-rules' })
}

const handleEdit = () => {
  router.push({ path: '/admin/category-access-rules/edit', query: { id: ruleDetail.value?.id } })
}

onMounted(() => {
  loadRuleDetail()
})
</script>

<template>
  <div class="category-access-rule-detail-container">
    <div class="page-header">
      <div class="header-left">
        <el-button link @click="handleBack">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <h2 class="page-title">准入规则详情</h2>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleEdit">编辑规则</el-button>
      </div>
    </div>

    <el-card shadow="hover" v-loading="loading">
      <el-descriptions
        v-if="ruleDetail"
        :column="2"
        border
      >
        <el-descriptions-item label="规则 ID">
          {{ ruleDetail.id }}
        </el-descriptions-item>
        <el-descriptions-item label="规则名称">
          {{ ruleDetail.ruleName }}
        </el-descriptions-item>
        <el-descriptions-item label="规则描述" :span="2">
          {{ ruleDetail.description || '无' }}
        </el-descriptions-item>
        <el-descriptions-item label="适用类目" :span="2">
          <el-tag
            v-for="(name, index) in ruleDetail.categoryNames"
            :key="index"
            size="small"
            style="margin-right: 5px; margin-bottom: 5px"
          >
            {{ name }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="规则类型">
          {{ ruleTypeMap[ruleDetail.ruleType] || ruleDetail.ruleType }}
        </el-descriptions-item>
        <el-descriptions-item label="条件组合方式">
          <el-tag :type="ruleDetail.conditionCombination === 'AND' ? 'primary' : 'warning'" size="small">
            {{ ruleDetail.conditionCombination }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="启用状态">
          <el-tag :type="ruleDetail.enabled ? 'success' : 'info'" size="small">
            {{ ruleDetail.enabled ? '启用' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ ruleDetail.createdAt }}
        </el-descriptions-item>
        <el-descriptions-item label="更新时间">
          {{ ruleDetail.updatedAt }}
        </el-descriptions-item>
      </el-descriptions>

      <el-divider v-if="ruleDetail" />

      <div v-if="ruleDetail" class="conditions-section">
        <h3 class="section-title">规则条件</h3>
        <el-table
          v-if="ruleDetail.conditions && ruleDetail.conditions.length > 0"
          :data="ruleDetail.conditions"
          border
        >
          <el-table-column prop="conditionType" label="条件类型" width="200">
            <template #default="{ row }">
              {{ conditionTypeMap[row.conditionType] || row.conditionType }}
            </template>
          </el-table-column>
          <el-table-column prop="operator" label="操作符" width="120" />
          <el-table-column prop="value" label="条件值" min-width="200">
            <template #default="{ row }">
              <span v-if="Array.isArray(row.value)">
                {{ row.value.join(', ') }}
              </span>
              <span v-else>
                {{ row.value }}
              </span>
            </template>
          </el-table-column>
        </el-table>
        <el-empty v-else description="暂无条件" />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.category-access-rule-detail-container {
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

.header-actions {
  display: flex;
  gap: 12px;
}

.conditions-section {
  margin-top: 20px;
}

.section-title {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}
</style>
