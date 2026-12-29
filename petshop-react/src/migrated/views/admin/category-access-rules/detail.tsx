// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/category-access-rules/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getCategoryAccessRuleDetail } from '@/api/categoryAccessRule'
import { getRoute, getRouter } from '@/migration/compat/router'
import { ArrowLeft, Edit } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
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

const route = getRoute()
const router = getRouter()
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

    return { __jsx: () => (
<div className={"vs-kh524j p-6"}><div className={"flex justify-between items-center mb-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>准入规则详情</h2></div>
<Button onClick={handleEdit}><Edit className={"h-4 w-4 mr-2"} />
 编辑规则 </Button></div>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
