<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getCategoryAccessRuleDetail,
  createCategoryAccessRule,
  updateCategoryAccessRule,
  getServiceCategories
} from '@/api/categoryAccessRule'
import { useRouter, useRoute } from 'vue-router'

interface Condition {
  id?: number
  conditionType: string
  operator: string
  value: string | number | string[]
  description?: string
}

interface CategoryAccessRule {
  id?: number
  ruleName: string
  description: string
  categoryIds: number[]
  categoryNames: string[]
  ruleType: string
  conditionCombination: 'AND' | 'OR'
  conditions: Condition[]
  enabled: boolean
}

const router = useRouter()
const route = useRoute()
const loading = ref(false)
const saving = ref(false)
const ruleForm = ref<CategoryAccessRule>({
  ruleName: '',
  description: '',
  categoryIds: [],
  categoryNames: [],
  ruleType: '',
  conditionCombination: 'AND',
  conditions: [],
  enabled: true
})

const categoryTree = ref<any[]>([])
const categoryDialogVisible = ref(false)
const tempSelectedCategories = ref<any[]>([])

const ruleTypeOptions = [
  { value: 'QUALIFICATION', label: '资质类型' },
  { value: 'CERTIFICATION', label: '认证状态' },
  { value: 'BUSINESS_YEARS', label: '经营年限' },
  { value: 'CREDIT_SCORE', label: '信用评分' },
  { value: 'SERVICE_COUNT', label: '服务数量' },
  { value: 'SALES_AMOUNT', label: '销售金额' }
]

const conditionTypeOptions = [
  { value: 'HAS_QUALIFICATION', label: '拥有资质' },
  { value: 'CERTIFICATION_STATUS', label: '认证状态' },
  { value: 'BUSINESS_YEARS_GREATER', label: '经营年限大于' },
  { value: 'BUSINESS_YEARS_LESS', label: '经营年限小于' },
  { value: 'CREDIT_SCORE_GREATER', label: '信用评分大于' },
  { value: 'CREDIT_SCORE_LESS', label: '信用评分小于' },
  { value: 'SERVICE_COUNT_GREATER', label: '服务数量大于' },
  { value: 'SERVICE_COUNT_LESS', label: '服务数量小于' },
  { value: 'SALES_AMOUNT_GREATER', label: '销售金额大于' },
  { value: 'SALES_AMOUNT_LESS', label: '销售金额小于' }
]

const operatorOptions = [
  { value: '=', label: '等于' },
  { value: '!=', label: '不等于' },
  { value: '>', label: '大于' },
  { value: '<', label: '小于' },
  { value: '>=', label: '大于等于' },
  { value: '<=', label: '小于等于' },
  { value: 'IN', label: '包含在' },
  { value: 'NOT_IN', label: '不包含在' }
]

const qualificationOptions = [
  { value: 'BUSINESS_LICENSE', label: '营业执照' },
  { value: 'TRADE_LICENSE', label: '行业许可证' },
  { value: 'TAX_REGISTRATION', label: '税务登记证' },
  { value: 'ORGANIZATION_CODE', label: '组织机构代码证' },
  { value: 'SPECIAL_PERMIT', label: '特殊经营许可证' }
]

const certificationStatusOptions = [
  { value: 'CERTIFIED', label: '已认证' },
  { value: 'UNCERTIFIED', label: '未认证' },
  { value: 'PENDING', label: '认证中' },
  { value: 'REJECTED', label: '认证失败' }
]

const isEdit = computed(() => !!route.query.id)

const loadRuleDetail = async () => {
  const id = route.query.id as string
  if (!id) return

  loading.value = true
  try {
    const data = await getCategoryAccessRuleDetail(id)
    ruleForm.value = {
      ...data,
      categoryNames: data.categoryNames || []
    }
  } catch (error: any) {
    ElMessage.error(error.message || '加载规则详情失败')
    console.error('Error loading rule detail:', error)
  } finally {
    loading.value = false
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

const handleOpenCategorySelect = () => {
  tempSelectedCategories.value = [...ruleForm.value.categoryIds]
  categoryDialogVisible.value = true
}

const handleCategoryChange = (checkedNodes: any[]) => {
  tempSelectedCategories.value = checkedNodes.map((node: any) => node.id)
}

const handleConfirmCategories = () => {
  const selectedNodes = categoryTree.value.flatMap((node: any) => 
    tempSelectedCategories.value.includes(node.id) ? node : []
  )
  ruleForm.value.categoryIds = tempSelectedCategories.value
  ruleForm.value.categoryNames = selectedNodes.map((node: any) => node.name)
  categoryDialogVisible.value = false
}

const addCondition = () => {
  ruleForm.value.conditions.push({
    conditionType: '',
    operator: '=',
    value: ''
  })
}

const removeCondition = (index: number) => {
  ruleForm.value.conditions.splice(index, 1)
}

const getConditionValueInputType = (conditionType: string) => {
  if (conditionType === 'HAS_QUALIFICATION') {
    return 'select'
  }
  if (conditionType === 'CERTIFICATION_STATUS') {
    return 'select'
  }
  if (conditionType.includes('YEARS') || conditionType.includes('COUNT')) {
    return 'number'
  }
  if (conditionType.includes('AMOUNT') || conditionType.includes('SCORE')) {
    return 'number'
  }
  return 'text'
}

const getConditionValueOptions = (conditionType: string) => {
  if (conditionType === 'HAS_QUALIFICATION') {
    return qualificationOptions
  }
  if (conditionType === 'CERTIFICATION_STATUS') {
    return certificationStatusOptions
  }
  return []
}

const validateForm = () => {
  if (!ruleForm.value.ruleName) {
    ElMessage.error('请输入规则名称')
    return false
  }
  if (ruleForm.value.categoryIds.length === 0) {
    ElMessage.error('请选择适用类目')
    return false
  }
  if (!ruleForm.value.ruleType) {
    ElMessage.error('请选择规则类型')
    return false
  }
  if (ruleForm.value.conditions.length === 0) {
    ElMessage.error('请至少添加一个条件')
    return false
  }
  for (const condition of ruleForm.value.conditions) {
    if (!condition.conditionType) {
      ElMessage.error('请选择条件类型')
      return false
    }
    if (condition.value === '' || condition.value === null) {
      ElMessage.error('请设置条件值')
      return false
    }
  }
  return true
}

const handleSubmit = async () => {
  if (!validateForm()) return

  saving.value = true
  try {
    const data = {
      ...ruleForm.value,
      categoryIds: ruleForm.value.categoryIds
    }

    if (isEdit.value && ruleForm.value.id) {
      await updateCategoryAccessRule(ruleForm.value.id, data)
      ElMessage.success('更新成功')
    } else {
      await createCategoryAccessRule(data)
      ElMessage.success('创建成功')
    }
    router.push({ path: '/admin/category-access-rules' })
  } catch (error: any) {
    ElMessage.error(error.message || (isEdit.value ? '更新失败' : '创建失败'))
    console.error('Error saving rule:', error)
  } finally {
    saving.value = false
  }
}

const handleCancel = () => {
  router.push({ path: '/admin/category-access-rules' })
}

onMounted(async () => {
  await loadCategoryTree()
  if (isEdit.value) {
    await loadRuleDetail()
  }
})
</script>

<template>
  <div class="category-access-rule-edit-container">
    <div class="page-header">
      <h2 class="page-title">
        {{ isEdit ? '编辑准入规则' : '新建准入规则' }}
      </h2>
    </div>

    <el-card shadow="hover" v-loading="loading">
      <el-form
        ref="ruleFormRef"
        :model="ruleForm"
        label-width="120px"
      >
        <el-form-item label="规则名称" required>
          <el-input
            v-model="ruleForm.ruleName"
            placeholder="请输入规则名称"
            style="width: 400px"
          />
        </el-form-item>

        <el-form-item label="规则描述">
          <el-input
            v-model="ruleForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入规则描述"
            style="width: 600px"
          />
        </el-form-item>

        <el-form-item label="适用类目" required>
          <div style="display: flex; gap: 10px; align-items: center">
            <el-button type="primary" @click="handleOpenCategorySelect">
              选择类目
            </el-button>
            <span v-if="ruleForm.categoryNames.length > 0" style="color: #67c23a">
              已选择：{{ ruleForm.categoryNames.join('、') }}
            </span>
            <span v-else style="color: #909399">
              未选择类目
            </span>
          </div>
        </el-form-item>

        <el-form-item label="规则类型" required>
          <el-select
            v-model="ruleForm.ruleType"
            placeholder="请选择规则类型"
            style="width: 300px"
          >
            <el-option
              v-for="option in ruleTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="条件组合方式" required>
          <el-radio-group v-model="ruleForm.conditionCombination">
            <el-radio label="AND">
              并且 (AND) - 所有条件都需满足
            </el-radio>
            <el-radio label="OR">
              或者 (OR) - 任一条件满足即可
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-divider />

        <el-form-item label="规则条件配置" required>
          <div style="margin-bottom: 15px">
            <el-button type="primary" @click="addCondition">
              添加条件
            </el-button>
          </div>

          <div
            v-for="(condition, index) in ruleForm.conditions"
            :key="index"
            class="condition-item"
          >
            <el-card shadow="hover" class="condition-card">
              <div class="condition-header">
                <span class="condition-title">条件 {{ index + 1 }}</span>
                <el-button
                  type="danger"
                  link
                  @click="removeCondition(index)"
                >
                  删除
                </el-button>
              </div>

              <div class="condition-content">
                <el-form-item label="条件类型" required>
                  <el-select
                    v-model="condition.conditionType"
                    placeholder="请选择条件类型"
                    style="width: 250px"
                  >
                    <el-option
                      v-for="option in conditionTypeOptions"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </el-form-item>

                <el-form-item label="操作符" required>
                  <el-select
                    v-model="condition.operator"
                    placeholder="请选择操作符"
                    style="width: 150px"
                  >
                    <el-option
                      v-for="option in operatorOptions"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </el-form-item>

                <el-form-item label="条件值" required>
                  <el-input
                    v-if="getConditionValueInputType(condition.conditionType) === 'text'"
                    v-model="condition.value"
                    placeholder="请输入条件值"
                    style="width: 250px"
                  />
                  <el-input-number
                    v-else-if="getConditionValueInputType(condition.conditionType) === 'number'"
                    v-model="condition.value as number"
                    :precision="2"
                    :step="1"
                    :min="0"
                    style="width: 250px"
                  />
                  <el-select
                    v-else-if="getConditionValueInputType(condition.conditionType) === 'select'"
                    v-model="condition.value"
                    placeholder="请选择条件值"
                    style="width: 250px"
                    multiple
                    v-if="['IN', 'NOT_IN'].includes(condition.operator)"
                  >
                    <el-option
                      v-for="option in getConditionValueOptions(condition.conditionType)"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                  <el-select
                    v-else
                    v-model="condition.value"
                    placeholder="请选择条件值"
                    style="width: 250px"
                  >
                    <el-option
                      v-for="option in getConditionValueOptions(condition.conditionType)"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </el-form-item>
              </div>
            </el-card>
          </div>

          <div v-if="ruleForm.conditions.length === 0" class="empty-conditions">
            <el-empty description="暂无条件，请点击"添加条件"按钮添加" />
          </div>
        </el-form-item>

        <el-form-item label="启用状态">
          <el-switch
            v-model="ruleForm.enabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>

        <el-divider />

        <el-form-item>
          <el-button type="primary" :loading="saving" @click="handleSubmit">
            {{ saving ? '保存中...' : '保存' }}
          </el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-dialog
      v-model="categoryDialogVisible"
      title="选择适用类目"
      width="500px"
    >
      <el-tree
        :data="categoryTree"
        :props="{ label: 'name', children: 'children' }"
        show-checkbox
        node-key="id"
        :default-checked-keys="tempSelectedCategories"
        @check="handleCategoryChange"
      />
      <template #footer>
        <el-button @click="categoryDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmCategories">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.category-access-rule-edit-container {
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

.condition-item {
  margin-bottom: 15px;
}

.condition-card {
  background: #f5f7fa;
}

.condition-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.condition-title {
  font-weight: 600;
  color: #303133;
}

.condition-content {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.empty-conditions {
  padding: 40px 0;
}
</style>
