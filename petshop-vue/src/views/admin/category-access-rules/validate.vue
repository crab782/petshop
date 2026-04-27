<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import {
  validateCategoryAccess,
  getMerchants,
  getServiceCategories
} from '@/api/categoryAccessRule'
import {
  Search,
  Refresh,
  Check,
  Close,
  Warning
} from '@element-plus/icons-vue'

interface ValidationResult {
  passed: boolean
  merchantId: number
  merchantName: string
  categoryId: number
  categoryName: string
  failedRules: FailedRule[]
  passedRules: PassedRule[]
  validatedAt: string
}

interface FailedRule {
  ruleId: number
  ruleName: string
  ruleType: string
  failedConditions: FailedCondition[]
}

interface FailedCondition {
  conditionType: string
  operator: string
  expectedValue: string | number
  actualValue: string | number
  description: string
}

interface PassedRule {
  ruleId: number
  ruleName: string
  ruleType: string
}

const loading = ref(false)
const validating = ref(false)
const validationResult = ref<ValidationResult | null>(null)

const searchForm = reactive({
  merchantId: undefined as number | undefined,
  merchantName: '',
  categoryId: undefined as number | undefined,
  categoryName: ''
})

const merchantsList = ref<any[]>([])
const categoryTree = ref<any[]>([])
const merchantDialogVisible = ref(false)
const categoryDialogVisible = ref(false)

const ruleTypeMap: Record<string, string> = {
  QUALIFICATION: '资质类型',
  CERTIFICATION: '认证状态',
  BUSINESS_YEARS: '经营年限',
  CREDIT_SCORE: '信用评分',
  SERVICE_COUNT: '服务数量',
  SALES_AMOUNT: '销售金额'
}

const loadMerchants = async () => {
  try {
    const params = {
      page: 1,
      pageSize: 100,
      status: 'approved'
    }
    const data = await getMerchants(params)
    merchantsList.value = data.records || []
  } catch (error: any) {
    ElMessage.error(error.message || '加载商家列表失败')
    console.error('Error loading merchants:', error)
  }
}

const loadCategoryTree = async () => {
  try {
    const data = await getServiceCategories()
    categoryTree.value = data || []
  } catch (error: any) {
    ElMessage.error(error.message || '加载类目树失败')
    console.error('Error loading category tree:', error)
  }
}

const handleOpenMerchantSelect = () => {
  merchantDialogVisible.value = true
}

const handleSelectMerchant = (merchant: any) => {
  searchForm.merchantId = merchant.id
  searchForm.merchantName = merchant.name
  merchantDialogVisible.value = false
}

const handleOpenCategorySelect = () => {
  categoryDialogVisible.value = true
}

const handleSelectCategory = (category: any) => {
  searchForm.categoryId = category.id
  searchForm.categoryName = category.name
  categoryDialogVisible.value = false
}

const handleSearch = async () => {
  if (!searchForm.merchantId) {
    ElMessage.error('请选择商家')
    return
  }
  if (!searchForm.categoryId) {
    ElMessage.error('请选择类目')
    return
  }

  validating.value = true
  validationResult.value = null
  try {
    const params = {
      merchantId: searchForm.merchantId,
      categoryId: searchForm.categoryId
    }
    const data = await validateCategoryAccess(params)
    validationResult.value = data
  } catch (error: any) {
    ElMessage.error(error.message || '校验失败')
    console.error('Error validating category access:', error)
  } finally {
    validating.value = false
  }
}

const handleReset = () => {
  searchForm.merchantId = undefined
  searchForm.merchantName = ''
  searchForm.categoryId = undefined
  searchForm.categoryName = ''
  validationResult.value = null
}

const filterCategoryTree = (data: any[], keyword: string) => {
  if (!keyword) return data
  return data.filter((node: any) => {
    const matched = node.name.toLowerCase().includes(keyword.toLowerCase())
    if (node.children && node.children.length > 0) {
      const filteredChildren = filterCategoryTree(node.children, keyword)
      return matched || filteredChildren.length > 0
    }
    return matched
  })
}
</script>

<template>
  <div class="category-access-validate-container">
    <div class="page-header">
      <h2 class="page-title">商家资质校验</h2>
    </div>

    <el-card shadow="hover" class="search-card">
      <el-form :model="searchForm" label-width="120px">
        <el-form-item label="选择商家" required>
          <div style="display: flex; gap: 10px; align-items: center">
            <el-button type="primary" @click="handleOpenMerchantSelect">
              选择商家
            </el-button>
            <span v-if="searchForm.merchantName" style="color: #67c23a">
              已选择：{{ searchForm.merchantName }}
            </span>
            <span v-else style="color: #909399">
              未选择商家
            </span>
          </div>
        </el-form-item>

        <el-form-item label="选择类目" required>
          <div style="display: flex; gap: 10px; align-items: center">
            <el-button type="primary" @click="handleOpenCategorySelect">
              选择类目
            </el-button>
            <span v-if="searchForm.categoryName" style="color: #67c23a">
              已选择：{{ searchForm.categoryName }}
            </span>
            <span v-else style="color: #909399">
              未选择类目
            </span>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="validating" @click="handleSearch">
            <el-icon><Search /></el-icon>
            {{ validating ? '校验中...' : '开始校验' }}
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card
      v-if="validationResult"
      shadow="hover"
      class="result-card"
      v-loading="validating"
    >
      <template #header>
        <div class="result-header">
          <span class="result-title">校验结果</span>
          <el-tag
            :type="validationResult.passed ? 'success' : 'danger'"
            size="large"
          >
            <el-icon style="margin-right: 5px">
              <Check v-if="validationResult.passed" />
              <Close v-else />
            </el-icon>
            {{ validationResult.passed ? '校验通过' : '校验不通过' }}
          </el-tag>
        </div>
      </template>

      <div class="result-info">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="商家名称">
            {{ validationResult.merchantName }}
          </el-descriptions-item>
          <el-descriptions-item label="适用类目">
            {{ validationResult.categoryName }}
          </el-descriptions-item>
          <el-descriptions-item label="校验时间" :span="2">
            {{ validationResult.validatedAt }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <el-divider v-if="validationResult.passedRules.length > 0" />

      <div v-if="validationResult.passedRules.length > 0" class="passed-rules">
        <h4 class="section-title">
          <el-icon color="#67c23a"><Check /></el-icon>
          通过的规则 ({{ validationResult.passedRules.length }})
        </h4>
        <el-table :data="validationResult.passedRules" border size="small">
          <el-table-column prop="ruleId" label="规则 ID" width="100" />
          <el-table-column prop="ruleName" label="规则名称" min-width="200" />
          <el-table-column prop="ruleType" label="规则类型" width="120">
            <template #default="{ row }">
              {{ ruleTypeMap[row.ruleType] || row.ruleType }}
            </template>
          </el-table-column>
        </el-table>
      </div>

      <el-divider v-if="validationResult.failedRules.length > 0" />

      <div v-if="validationResult.failedRules.length > 0" class="failed-rules">
        <h4 class="section-title">
          <el-icon color="#f56c6c"><Close /></el-icon>
          未通过的规则 ({{ validationResult.failedRules.length }})
        </h4>
        <el-table :data="validationResult.failedRules" border>
          <el-table-column prop="ruleId" label="规则 ID" width="100" />
          <el-table-column prop="ruleName" label="规则名称" min-width="200" />
          <el-table-column prop="ruleType" label="规则类型" width="120">
            <template #default="{ row }">
              {{ ruleTypeMap[row.ruleType] || row.ruleType }}
            </template>
          </el-table-column>
          <el-table-column label="失败原因" min-width="400">
            <template #default="{ row }">
              <div v-for="(condition, index) in row.failedConditions" :key="index" class="failed-condition">
                <el-alert
                  type="error"
                  :closable="false"
                  show-icon
                  style="margin-bottom: 10px"
                >
                  <template #title>
                    <div class="condition-detail">
                      <span class="condition-type">
                        {{ condition.conditionType }}
                      </span>
                      <span class="condition-operator">
                        {{ condition.operator }}
                      </span>
                      <span class="condition-value">
                        期望值：{{ condition.expectedValue }}
                      </span>
                      <span class="condition-actual">
                        实际值：{{ condition.actualValue }}
                      </span>
                    </div>
                  </template>
                </el-alert>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div v-if="validationResult.passed && validationResult.passedRules.length === 0" class="empty-result">
        <el-empty description="该类目下暂无准入规则" />
      </div>
    </el-card>

    <el-dialog
      v-model="merchantDialogVisible"
      title="选择商家"
      width="600px"
    >
      <el-table
        :data="merchantsList"
        @row-click="handleSelectMerchant"
        style="cursor: pointer"
      >
        <el-table-column prop="id" label="商家 ID" width="80" />
        <el-table-column prop="name" label="商家名称" min-width="200" />
        <el-table-column prop="contactPerson" label="联系人" width="120" />
        <el-table-column prop="phone" label="联系电话" width="150" />
      </el-table>
    </el-dialog>

    <el-dialog
      v-model="categoryDialogVisible"
      title="选择类目"
      width="500px"
    >
      <el-tree
        :data="categoryTree"
        :props="{ label: 'name', children: 'children' }"
        node-key="id"
        @node-click="handleSelectCategory"
        style="cursor: pointer"
      />
    </el-dialog>
  </div>
</template>

<style scoped>
.category-access-validate-container {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.search-card {
  margin-bottom: 20px;
}

.result-card {
  background: #fff;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.result-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.result-info {
  margin-bottom: 20px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 15px 0;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.passed-rules {
  margin-top: 20px;
}

.failed-rules {
  margin-top: 20px;
}

.failed-condition {
  margin-bottom: 10px;
}

.condition-detail {
  display: flex;
  gap: 15px;
  align-items: center;
  flex-wrap: wrap;
}

.condition-type {
  font-weight: 600;
  color: #303133;
}

.condition-operator {
  color: #409eff;
  font-weight: 600;
}

.condition-value {
  color: #67c23a;
}

.condition-actual {
  color: #f56c6c;
}

.empty-result {
  padding: 40px 0;
}
</style>
