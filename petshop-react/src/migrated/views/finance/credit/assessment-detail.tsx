// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/finance/credit/assessment-detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import { ArrowLeft, Check } from '@/migration/compat/icons'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  getAssessmentById,
  getCreditLevelColor,
  getRiskLevelColor,
  getRiskLevelText,
  CREDIT_LEVELS,
  type CreditAssessment
} from '@/api/finance/credit'

export const AssessmentDetail = AssessmentDetailPage
export default function AssessmentDetailPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const route = getRoute()
const loading = ref(false)
const assessment = ref<CreditAssessment | null>(null)

const creditLevels = CREDIT_LEVELS

const scorePercentage = computed(() => {
  if (!assessment.value) return 0
  return ((assessment.value.creditScore - 300) / 600) * 100
})

const isValid = computed(() => {
  if (!assessment.value) return false
  const validUntil = new Date(assessment.value.validUntil)
  return validUntil >= new Date()
})

const isCurrentLevel = (level: typeof CREDIT_LEVELS[0]) => {
  if (!assessment.value) return false
  return assessment.value.creditLevel === level.level
}

const loadAssessment = async () => {
  const id = route.params.id as string
  if (!id) {
    router.back()
    return
  }

  loading.value = true
  try {
    assessment.value = await getAssessmentById(parseInt(id))
  } catch (error) {
    console.error('加载评估详情失败:', error)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatAssessmentData = (data: string) => {
  if (!data) return '无数据'
  try {
    return JSON.stringify(JSON.parse(data), null, 2)
  } catch {
    return data
  }
}

onMounted(() => {
  loadAssessment()
})

    return { __jsx: () => (
<div className={"vs-lkuwh1 p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >信用评估详情</CardTitle>
<Button variant={"outline"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button></div></CardHeader>
<CardContent ><div className={"flex justify-center items-center py-10"}><svg className={"animate-spin h-8 w-8 text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>
null
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
