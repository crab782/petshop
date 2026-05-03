<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getCategoryAccessRuleDetail,
  createCategoryAccessRule,
  updateCategoryAccessRule,
  getServiceCategories
} from '@/api/categoryAccessRule'
import { useRouter, useRoute } from 'vue-router'
import { Plus, Trash2, Check, X, FolderTree } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Label from '@/components/ui/label/Label.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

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

interface CategoryNode {
  id: number
  name: string
  children?: CategoryNode[]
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

const categoryTree = ref<CategoryNode[]>([])
const categoryDialogVisible = ref(false)
const tempSelectedCategories = ref<number[]>([])
const expandedCategories = ref<Set<number>>(new Set())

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
    toast.error(error.message || '加载规则详情失败')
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
    toast.error(error.message || '加载类目树失败')
    console.error('Error loading category tree:', error)
  }
}

const handleOpenCategorySelect = () => {
  tempSelectedCategories.value = [...ruleForm.value.categoryIds]
  expandedCategories.value = new Set(categoryTree.value.map(c => c.id))
  categoryDialogVisible.value = true
}

const toggleCategory = (categoryId: number) => {
  const index = tempSelectedCategories.value.indexOf(categoryId)
  if (index > -1) {
    tempSelectedCategories.value.splice(index, 1)
  } else {
    tempSelectedCategories.value.push(categoryId)
  }
}

const toggleExpand = (categoryId: number) => {
  if (expandedCategories.value.has(categoryId)) {
    expandedCategories.value.delete(categoryId)
  } else {
    expandedCategories.value.add(categoryId)
  }
}

const isCategorySelected = (categoryId: number) => {
  return tempSelectedCategories.value.includes(categoryId)
}

const isCategoryExpanded = (categoryId: number) => {
  return expandedCategories.value.has(categoryId)
}

const handleConfirmCategories = () => {
  const selectedNames: string[] = []
  const findSelectedNames = (nodes: CategoryNode[]) => {
    for (const node of nodes) {
      if (tempSelectedCategories.value.includes(node.id)) {
        selectedNames.push(node.name)
      }
      if (node.children) {
        findSelectedNames(node.children)
      }
    }
  }
  findSelectedNames(categoryTree.value)
  
  ruleForm.value.categoryIds = [...tempSelectedCategories.value]
  ruleForm.value.categoryNames = selectedNames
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
    toast.error('请输入规则名称')
    return false
  }
  if (ruleForm.value.categoryIds.length === 0) {
    toast.error('请选择适用类目')
    return false
  }
  if (!ruleForm.value.ruleType) {
    toast.error('请选择规则类型')
    return false
  }
  if (ruleForm.value.conditions.length === 0) {
    toast.error('请至少添加一个条件')
    return false
  }
  for (const condition of ruleForm.value.conditions) {
    if (!condition.conditionType) {
      toast.error('请选择条件类型')
      return false
    }
    if (condition.value === '' || condition.value === null) {
      toast.error('请设置条件值')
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
      toast.success('更新成功')
    } else {
      await createCategoryAccessRule(data)
      toast.success('创建成功')
    }
    router.push({ path: '/admin/category-access-rules' })
  } catch (error: any) {
    toast.error(error.message || (isEdit.value ? '更新失败' : '创建失败'))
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
  <div class="category-access-rule-edit-container p-6 space-y-6">
    <div class="page-header">
      <h2 class="text-xl font-semibold text-foreground">
        {{ isEdit ? '编辑准入规则' : '新建准入规则' }}
      </h2>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
        
        <form v-else class="space-y-6">
          <div class="grid grid-cols-1 gap-6">
            <div class="space-y-2">
              <Label required>规则名称</Label>
              <Input
                v-model="ruleForm.ruleName"
                placeholder="请输入规则名称"
                class="max-w-[400px]"
              />
            </div>

            <div class="space-y-2">
              <Label>规则描述</Label>
              <textarea
                v-model="ruleForm.description"
                placeholder="请输入规则描述"
                rows="3"
                class="flex min-h-[80px] w-full max-w-[600px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div class="space-y-2">
              <Label required>适用类目</Label>
              <div class="flex items-center gap-3">
                <Button type="button" @click="handleOpenCategorySelect">
                  <FolderTree class="h-4 w-4 mr-2" />
                  选择类目
                </Button>
                <span v-if="ruleForm.categoryNames.length > 0" class="text-sm text-green-600">
                  已选择：{{ ruleForm.categoryNames.join('、') }}
                </span>
                <span v-else class="text-sm text-muted-foreground">
                  未选择类目
                </span>
              </div>
            </div>

            <div class="space-y-2">
              <Label required>规则类型</Label>
              <Select v-model="ruleForm.ruleType">
                <SelectTrigger class="max-w-[300px]">
                  <SelectValue placeholder="请选择规则类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="option in ruleTypeOptions"
                    :key="option.value"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="space-y-2">
              <Label required>条件组合方式</Label>
              <div class="flex flex-col gap-3">
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    v-model="ruleForm.conditionCombination"
                    value="AND"
                    class="h-4 w-4 text-primary"
                  />
                  <span class="text-sm">并且 (AND) - 所有条件都需满足</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    v-model="ruleForm.conditionCombination"
                    value="OR"
                    class="h-4 w-4 text-primary"
                  />
                  <span class="text-sm">或者 (OR) - 任一条件满足即可</span>
                </label>
              </div>
            </div>

            <hr class="border-border" />

            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <Label required>规则条件配置</Label>
                <Button type="button" size="sm" @click="addCondition">
                  <Plus class="h-4 w-4 mr-2" />
                  添加条件
                </Button>
              </div>

              <div
                v-for="(condition, index) in ruleForm.conditions"
                :key="index"
                class="bg-muted/50 rounded-lg p-4 space-y-4"
              >
                <div class="flex items-center justify-between">
                  <span class="font-medium text-foreground">条件 {{ index + 1 }}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    class="text-destructive hover:text-destructive"
                    @click="removeCondition(index)"
                  >
                    <Trash2 class="h-4 w-4 mr-1" />
                    删除
                  </Button>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div class="space-y-2">
                    <Label required>条件类型</Label>
                    <Select v-model="condition.conditionType">
                      <SelectTrigger>
                        <SelectValue placeholder="请选择条件类型" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem
                          v-for="option in conditionTypeOptions"
                          :key="option.value"
                          :value="option.value"
                        >
                          {{ option.label }}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div class="space-y-2">
                    <Label required>操作符</Label>
                    <Select v-model="condition.operator">
                      <SelectTrigger>
                        <SelectValue placeholder="请选择操作符" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem
                          v-for="option in operatorOptions"
                          :key="option.value"
                          :value="option.value"
                        >
                          {{ option.label }}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div class="space-y-2">
                    <Label required>条件值</Label>
                    <Input
                      v-if="getConditionValueInputType(condition.conditionType) === 'text'"
                      v-model="condition.value"
                      placeholder="请输入条件值"
                    />
                    <Input
                      v-else-if="getConditionValueInputType(condition.conditionType) === 'number'"
                      type="number"
                      v-model="condition.value"
                      placeholder="请输入数值"
                      step="0.01"
                      min="0"
                    />
                    <Select
                      v-else-if="getConditionValueInputType(condition.conditionType) === 'select'"
                      v-model="condition.value"
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="请选择条件值" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem
                          v-for="option in getConditionValueOptions(condition.conditionType)"
                          :key="option.value"
                          :value="option.value"
                        >
                          {{ option.label }}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div
                v-if="ruleForm.conditions.length === 0"
                class="flex flex-col items-center justify-center py-16 text-muted-foreground"
              >
                <div class="text-4xl mb-4">📋</div>
                <p>暂无条件，请点击「添加条件」按钮添加</p>
              </div>
            </div>

            <div class="space-y-2">
              <Label>启用状态</Label>
              <div class="flex items-center gap-3">
                <Switch v-model:checked="ruleForm.enabled" />
                <span class="text-sm text-muted-foreground">
                  {{ ruleForm.enabled ? '启用' : '禁用' }}
                </span>
              </div>
            </div>

            <hr class="border-border" />

            <div class="flex items-center gap-3">
              <Button type="button" :disabled="saving" @click="handleSubmit">
                {{ saving ? '保存中...' : '保存' }}
              </Button>
              <Button type="button" variant="outline" @click="handleCancel">取消</Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>

    <Dialog v-model:open="categoryDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>选择适用类目</DialogTitle>
        </DialogHeader>
        <div class="max-h-[400px] overflow-y-auto">
          <div v-if="categoryTree.length === 0" class="text-center py-8 text-muted-foreground">
            暂无类目数据
          </div>
          <div v-else class="space-y-1">
            <template v-for="node in categoryTree" :key="node.id">
              <div class="flex items-center gap-2 py-2 px-3 rounded hover:bg-muted">
                <button
                  v-if="node.children && node.children.length > 0"
                  type="button"
                  class="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-foreground"
                  @click="toggleExpand(node.id)"
                >
                  <span :class="isCategoryExpanded(node.id) ? 'rotate-90' : ''">▶</span>
                </button>
                <span v-else class="w-5"></span>
                <input
                  type="checkbox"
                  :checked="isCategorySelected(node.id)"
                  @change="toggleCategory(node.id)"
                  class="h-4 w-4 rounded border-gray-300"
                />
                <span class="text-sm">{{ node.name }}</span>
              </div>
              <div v-if="node.children && node.children.length > 0 && isCategoryExpanded(node.id)" class="ml-6">
                <div
                  v-for="child in node.children"
                  :key="child.id"
                  class="flex items-center gap-2 py-2 px-3 rounded hover:bg-muted"
                >
                  <span class="w-5"></span>
                  <input
                    type="checkbox"
                    :checked="isCategorySelected(child.id)"
                    @change="toggleCategory(child.id)"
                    class="h-4 w-4 rounded border-gray-300"
                  />
                  <span class="text-sm">{{ child.name }}</span>
                </div>
              </div>
            </template>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="categoryDialogVisible = false">取消</Button>
          <Button @click="handleConfirmCategories">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
