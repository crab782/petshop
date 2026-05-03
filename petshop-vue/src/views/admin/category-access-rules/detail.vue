<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { getCategoryAccessRuleDetail } from '@/api/categoryAccessRule'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Edit } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'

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
    toast.error('规则 ID 不能为空')
    return
  }

  loading.value = true
  try {
    const data = await getCategoryAccessRuleDetail(id)
    ruleDetail.value = data
  } catch (error: any) {
    toast.error(error.message || '加载规则详情失败')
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
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" @click="handleBack">
          <ArrowLeft class="h-4 w-4 mr-2" />
          返回
        </Button>
        <h2 class="text-xl font-semibold">准入规则详情</h2>
      </div>
      <Button @click="handleEdit">
        <Edit class="h-4 w-4 mr-2" />
        编辑规则
      </Button>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="ruleDetail" class="space-y-6">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">规则 ID</span>
              <div class="font-medium">{{ ruleDetail.id }}</div>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">规则名称</span>
              <div class="font-medium">{{ ruleDetail.ruleName }}</div>
            </div>
            <div class="space-y-1 col-span-2">
              <span class="text-sm text-muted-foreground">规则描述</span>
              <div>{{ ruleDetail.description || '无' }}</div>
            </div>
            <div class="space-y-1 col-span-2">
              <span class="text-sm text-muted-foreground">适用类目</span>
              <div class="flex flex-wrap gap-2">
                <Badge 
                  v-for="(name, index) in ruleDetail.categoryNames" 
                  :key="index"
                  variant="secondary"
                >
                  {{ name }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">规则类型</span>
              <div>{{ ruleTypeMap[ruleDetail.ruleType] || ruleDetail.ruleType }}</div>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">条件组合方式</span>
              <Badge :variant="ruleDetail.conditionCombination === 'AND' ? 'default' : 'warning'">
                {{ ruleDetail.conditionCombination }}
              </Badge>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">启用状态</span>
              <Badge :variant="ruleDetail.enabled ? 'success' : 'secondary'">
                {{ ruleDetail.enabled ? '启用' : '禁用' }}
              </Badge>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">创建时间</span>
              <div>{{ ruleDetail.createdAt }}</div>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">更新时间</span>
              <div>{{ ruleDetail.updatedAt }}</div>
            </div>
          </div>

          <hr class="border-border" />

          <div>
            <h3 class="text-lg font-semibold mb-4">规则条件</h3>
            <div v-if="ruleDetail.conditions && ruleDetail.conditions.length > 0" class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b">
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-48">条件类型</th>
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-32">操作符</th>
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">条件值</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(condition, index) in ruleDetail.conditions" :key="index" class="border-b last:border-0 hover:bg-muted/50">
                    <td class="py-3 px-4 text-sm">{{ conditionTypeMap[condition.conditionType] || condition.conditionType }}</td>
                    <td class="py-3 px-4 text-sm">{{ condition.operator }}</td>
                    <td class="py-3 px-4 text-sm">
                      <span v-if="Array.isArray(condition.value)">
                        {{ condition.value.join(', ') }}
                      </span>
                      <span v-else>{{ condition.value }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="py-8 text-center text-muted-foreground">
              暂无条件
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
