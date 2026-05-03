<script setup lang="ts">
import { ref, reactive } from 'vue'
import { toast } from 'sonner'
import {
  validateCategoryAccess,
  getMerchants,
  getServiceCategories
} from '@/api/categoryAccessRule'
import { Search, RefreshCw, Check, X, AlertCircle } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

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
    toast.error(error.message || '加载商家列表失败')
    console.error('Error loading merchants:', error)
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
    toast.error('请选择商家')
    return
  }
  if (!searchForm.categoryId) {
    toast.error('请选择类目')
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
    toast.error(error.message || '校验失败')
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

loadMerchants()
loadCategoryTree()
</script>

<template>
  <div class="p-6">
    <div class="mb-6">
      <h2 class="text-xl font-semibold">商家资质校验</h2>
    </div>

    <Card class="mb-6">
      <CardContent class="pt-6">
        <div class="space-y-4">
          <div class="space-y-2">
            <Label required>选择商家</Label>
            <div class="flex items-center gap-3">
              <Button type="button" @click="handleOpenMerchantSelect">
                选择商家
              </Button>
              <span v-if="searchForm.merchantName" class="text-sm text-green-600">
                已选择：{{ searchForm.merchantName }}
              </span>
              <span v-else class="text-sm text-muted-foreground">
                未选择商家
              </span>
            </div>
          </div>

          <div class="space-y-2">
            <Label required>选择类目</Label>
            <div class="flex items-center gap-3">
              <Button type="button" @click="handleOpenCategorySelect">
                选择类目
              </Button>
              <span v-if="searchForm.categoryName" class="text-sm text-green-600">
                已选择：{{ searchForm.categoryName }}
              </span>
              <span v-else class="text-sm text-muted-foreground">
                未选择类目
              </span>
            </div>
          </div>

          <div class="flex gap-3">
            <Button :disabled="validating" @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              {{ validating ? '校验中...' : '开始校验' }}
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card v-if="validationResult">
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>校验结果</CardTitle>
          <Badge :variant="validationResult.passed ? 'success' : 'destructive'" class="text-sm px-3 py-1">
            <Check v-if="validationResult.passed" class="h-4 w-4 mr-1" />
            <X v-else class="h-4 w-4 mr-1" />
            {{ validationResult.passed ? '校验通过' : '校验不通过' }}
          </Badge>
        </div>
      </CardHeader>
      <CardContent class="space-y-6">
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <span class="text-sm text-muted-foreground">商家名称</span>
            <div class="font-medium">{{ validationResult.merchantName }}</div>
          </div>
          <div class="space-y-1">
            <span class="text-sm text-muted-foreground">适用类目</span>
            <div class="font-medium">{{ validationResult.categoryName }}</div>
          </div>
          <div class="space-y-1 col-span-2">
            <span class="text-sm text-muted-foreground">校验时间</span>
            <div>{{ validationResult.validatedAt }}</div>
          </div>
        </div>

        <hr v-if="validationResult.passedRules.length > 0" class="border-border" />

        <div v-if="validationResult.passedRules.length > 0">
          <h4 class="font-medium mb-4 flex items-center gap-2">
            <Check class="h-4 w-4 text-green-500" />
            通过的规则 ({{ validationResult.passedRules.length }})
          </h4>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b">
                  <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-24">规则 ID</th>
                  <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">规则名称</th>
                  <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-32">规则类型</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="rule in validationResult.passedRules" :key="rule.ruleId" class="border-b last:border-0 hover:bg-muted/50">
                  <td class="py-3 px-4 text-sm">{{ rule.ruleId }}</td>
                  <td class="py-3 px-4 text-sm">{{ rule.ruleName }}</td>
                  <td class="py-3 px-4 text-sm">{{ ruleTypeMap[rule.ruleType] || rule.ruleType }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <hr v-if="validationResult.failedRules.length > 0" class="border-border" />

        <div v-if="validationResult.failedRules.length > 0">
          <h4 class="font-medium mb-4 flex items-center gap-2">
            <X class="h-4 w-4 text-red-500" />
            未通过的规则 ({{ validationResult.failedRules.length }})
          </h4>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b">
                  <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-24">规则 ID</th>
                  <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">规则名称</th>
                  <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-32">规则类型</th>
                  <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">失败原因</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="rule in validationResult.failedRules" :key="rule.ruleId" class="border-b last:border-0">
                  <td class="py-3 px-4 text-sm">{{ rule.ruleId }}</td>
                  <td class="py-3 px-4 text-sm">{{ rule.ruleName }}</td>
                  <td class="py-3 px-4 text-sm">{{ ruleTypeMap[rule.ruleType] || rule.ruleType }}</td>
                  <td class="py-3 px-4">
                    <div v-for="(condition, index) in rule.failedConditions" :key="index" class="mb-2 last:mb-0">
                      <div class="flex items-start gap-2 p-2 bg-red-50 dark:bg-red-950 rounded text-sm">
                        <AlertCircle class="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                        <div class="flex flex-wrap gap-x-4 gap-y-1">
                          <span class="font-medium">{{ condition.conditionType }}</span>
                          <span class="text-blue-500 font-medium">{{ condition.operator }}</span>
                          <span class="text-green-600">期望值：{{ condition.expectedValue }}</span>
                          <span class="text-red-500">实际值：{{ condition.actualValue }}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-if="validationResult.passed && validationResult.passedRules.length === 0" class="py-8 text-center text-muted-foreground">
          该类目下暂无准入规则
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="merchantDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>选择商家</DialogTitle>
        </DialogHeader>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-20">商家 ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">商家名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-28">联系人</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-36">联系电话</th>
              </tr>
            </thead>
            <tbody>
              <tr 
                v-for="merchant in merchantsList" 
                :key="merchant.id" 
                class="border-b last:border-0 hover:bg-muted/50 cursor-pointer"
                @click="handleSelectMerchant(merchant)"
              >
                <td class="py-3 px-4 text-sm">{{ merchant.id }}</td>
                <td class="py-3 px-4 text-sm">{{ merchant.name }}</td>
                <td class="py-3 px-4 text-sm">{{ merchant.contactPerson }}</td>
                <td class="py-3 px-4 text-sm">{{ merchant.phone }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="categoryDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>选择类目</DialogTitle>
        </DialogHeader>
        <div class="max-h-[400px] overflow-y-auto">
          <div v-for="node in categoryTree" :key="node.id">
            <div 
              class="py-2 px-3 hover:bg-muted rounded cursor-pointer"
              @click="handleSelectCategory(node)"
            >
              {{ node.name }}
            </div>
            <div v-if="node.children && node.children.length > 0" class="ml-4">
              <div 
                v-for="child in node.children" 
                :key="child.id"
                class="py-2 px-3 hover:bg-muted rounded cursor-pointer"
                @click="handleSelectCategory(child)"
              >
                {{ child.name }}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
